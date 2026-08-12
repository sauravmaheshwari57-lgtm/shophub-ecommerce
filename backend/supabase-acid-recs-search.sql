-- ============================================================
-- 1. ACID PAYMENT TRANSACTION FUNCTION
-- Atomic: cart check → order create → stock decrement → cart clear
-- All in ONE transaction. Any failure = full rollback.
-- ============================================================
CREATE OR REPLACE FUNCTION place_order_atomic(
  p_user_id         UUID,
  p_shipping_address JSONB,
  p_notes           TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order_id UUID;
  v_total    NUMERIC := 0;
  v_shipping NUMERIC := 0;
  v_tax      NUMERIC := 0;
  v_item     RECORD;
BEGIN
  -- A: Atomicity check — cart must not be empty
  IF NOT EXISTS (SELECT 1 FROM cart_items WHERE user_id = p_user_id) THEN
    RAISE EXCEPTION 'Cart is empty';
  END IF;

  -- I: Isolation — lock product rows to prevent race conditions
  --    Two users buying last item simultaneously → only one wins
  FOR v_item IN
    SELECT ci.quantity,
           p.id   AS product_id,
           p.name,
           p.price,
           p.stock,
           p.images[1] AS first_image
    FROM   cart_items ci
    JOIN   products   p ON p.id = ci.product_id
    WHERE  ci.user_id = p_user_id
    FOR UPDATE OF p   -- row-level lock on products
  LOOP
    -- C: Consistency — stock must be sufficient
    IF v_item.stock < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for "%". Available: %, Requested: %',
        v_item.name, v_item.stock, v_item.quantity;
    END IF;
    v_total := v_total + (v_item.price * v_item.quantity);
  END LOOP;

  -- Free shipping above $1 (≈₹83), else $0.59 (≈₹49)
  v_shipping := CASE WHEN v_total > 1.0 THEN 0 ELSE 0.59 END;
  v_tax      := ROUND(v_total * 0.18, 2);

  -- A: Create order record
  INSERT INTO orders (
    user_id, total_amount, shipping_amount, tax_amount,
    shipping_address, notes, status, payment_status
  ) VALUES (
    p_user_id,
    ROUND(v_total + v_shipping + v_tax, 2),
    ROUND(v_shipping, 2),
    v_tax,
    p_shipping_address,
    p_notes,
    'pending',
    'unpaid'
  )
  RETURNING id INTO v_order_id;

  -- A: Insert items + decrement stock in same transaction
  FOR v_item IN
    SELECT ci.quantity,
           p.id   AS product_id,
           p.name,
           p.price,
           p.images[1] AS first_image
    FROM   cart_items ci
    JOIN   products   p ON p.id = ci.product_id
    WHERE  ci.user_id = p_user_id
  LOOP
    INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity)
    VALUES (v_order_id, v_item.product_id, v_item.name, v_item.first_image, v_item.price, v_item.quantity);

    -- Decrement with stock guard (catches last-moment race)
    UPDATE products
    SET    stock = stock - v_item.quantity
    WHERE  id = v_item.product_id
      AND  stock >= v_item.quantity;

    IF NOT FOUND THEN
      -- D: Durability — rollback prevents partial state
      RAISE EXCEPTION 'Stock conflict for "%". Order rolled back.', v_item.name;
    END IF;
  END LOOP;

  -- A: Clear cart — only after everything succeeded
  DELETE FROM cart_items WHERE user_id = p_user_id;

  -- D: Return order info (committed to disk by caller's commit)
  RETURN jsonb_build_object(
    'id',           v_order_id,
    'total_amount', ROUND(v_total + v_shipping + v_tax, 2)
  );
END;
$$;


-- ============================================================
-- 2. RECOMMENDATIONS MODEL
-- "Customers also viewed" — same category + order frequency score
-- ============================================================
CREATE OR REPLACE FUNCTION get_recommendations(
  p_product_id UUID,
  p_limit      INT DEFAULT 8
)
RETURNS TABLE(
  id           UUID,
  name         TEXT,
  price        NUMERIC,
  compare_price NUMERIC,
  images       TEXT[],
  brand        TEXT,
  stock        INT,
  category_id  UUID,
  slug         TEXT
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_cat UUID;
BEGIN
  SELECT category_id INTO v_cat FROM products WHERE id = p_product_id;

  RETURN QUERY
  WITH popularity AS (
    SELECT product_id, COUNT(*) AS sold
    FROM   order_items
    GROUP  BY product_id
  )
  SELECT
    p.id, p.name, p.price, p.compare_price, p.images, p.brand, p.stock, p.category_id, p.slug
  FROM   products p
  LEFT   JOIN popularity pop ON pop.product_id = p.id
  WHERE  p.id       != p_product_id
    AND  p.is_active = true
    AND  p.stock     > 0
  ORDER BY
    -- Same category products first (0), others second (1)
    CASE WHEN p.category_id = v_cat THEN 0 ELSE 1 END ASC,
    -- Then by how many times ordered (popular first)
    COALESCE(pop.sold, 0) DESC,
    -- Random tie-breaker for variety
    RANDOM()
  LIMIT p_limit;
END;
$$;


-- ============================================================
-- 3. FULL-TEXT SEARCH OPTIMIZATION
-- GIN index + tsvector — 10-100x faster than ILIKE '%...%'
-- Weighted: name (A) > brand (B) > description (C)
-- ============================================================

-- Add search_vector column if not exists
ALTER TABLE products ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Function to build search vector
CREATE OR REPLACE FUNCTION build_product_search_vector(
  p_name TEXT, p_brand TEXT, p_desc TEXT
) RETURNS tsvector AS $$
  SELECT
    setweight(to_tsvector('english', coalesce(p_name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(p_brand, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(left(p_desc, 1000), '')), 'C')
$$ LANGUAGE SQL IMMUTABLE;

-- Trigger: auto-update search_vector on INSERT or UPDATE
CREATE OR REPLACE FUNCTION trg_update_product_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := build_product_search_vector(NEW.name, NEW.brand, NEW.description);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_fts_trigger ON products;
CREATE TRIGGER products_fts_trigger
BEFORE INSERT OR UPDATE OF name, brand, description
ON products
FOR EACH ROW EXECUTE FUNCTION trg_update_product_search_vector();

-- Backfill all existing products
UPDATE products
SET search_vector = build_product_search_vector(name, brand, description);

-- GIN index — makes search O(log n) instead of O(n)
CREATE INDEX IF NOT EXISTS idx_products_fts ON products USING GIN(search_vector);

-- Optional: index on price for fast price range filter
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price) WHERE is_active = true;
-- Index on category_id for fast category filter
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id) WHERE is_active = true;
