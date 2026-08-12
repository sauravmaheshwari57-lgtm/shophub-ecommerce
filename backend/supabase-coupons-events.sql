-- ============================================================
-- COUPONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS coupons (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code             TEXT UNIQUE NOT NULL,
  description      TEXT,
  discount_type    TEXT CHECK (discount_type IN ('percentage','fixed')) DEFAULT 'percentage',
  discount_value   NUMERIC(10,2) NOT NULL,
  min_order_amount NUMERIC(10,2) DEFAULT 0,   -- in USD (db stores USD)
  max_discount     NUMERIC(10,2),              -- cap for percentage coupons
  max_uses         INT,                         -- NULL = unlimited
  used_count       INT DEFAULT 0,
  valid_from       TIMESTAMPTZ DEFAULT NOW(),
  valid_until      TIMESTAMPTZ,
  is_active        BOOLEAN DEFAULT true,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ORDER EVENTS TABLE (for tracking timeline with timestamps)
-- ============================================================
CREATE TABLE IF NOT EXISTS order_events (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id   UUID REFERENCES orders(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  note       TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_coupons"     ON coupons;
DROP POLICY IF EXISTS "admin_manage_coupons"    ON coupons;
DROP POLICY IF EXISTS "user_own_order_events"   ON order_events;
DROP POLICY IF EXISTS "admin_all_order_events"  ON order_events;
DROP POLICY IF EXISTS "service_order_events"    ON order_events;

CREATE POLICY "public_read_coupons"   ON coupons FOR SELECT USING (is_active = true);
CREATE POLICY "admin_manage_coupons"  ON coupons FOR ALL   USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "user_own_order_events" ON order_events FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid()));
CREATE POLICY "admin_all_order_events" ON order_events FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "service_order_events"   ON order_events FOR INSERT WITH CHECK (true);

-- ============================================================
-- SEED DEMO COUPONS
-- Amounts in USD (₹500 = $6.02, ₹1000 = $12.05)
-- ============================================================
INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_uses, valid_until) VALUES
('SAVE10',    '10% off on orders above ₹500',          'percentage', 10,   6.02,  1000, NOW() + INTERVAL '6 months'),
('FIRST50',   'Flat ₹50 off on your first order',      'fixed',      0.60, 2.41,  500,  NOW() + INTERVAL '6 months'),
('FLAT100',   'Flat ₹100 off on orders above ₹1000',   'fixed',      1.20, 12.05, 200,  NOW() + INTERVAL '3 months'),
('WELCOME20', '20% off — Welcome offer (no min)',       'percentage', 20,   0,     100,  NOW() + INTERVAL '1 month'),
('SUMMER15',  '15% off — Summer Sale',                  'percentage', 15,   4.82,  500,  NOW() + INTERVAL '2 months'),
('SHOPHUB5',  '5% off on everything — always on',      'percentage', 5,    0,     NULL, NOW() + INTERVAL '1 year')
ON CONFLICT (code) DO NOTHING;

-- Backfill order events for existing orders
INSERT INTO order_events (order_id, status, note, created_at)
SELECT id, status, 'Order created', created_at
FROM orders
WHERE NOT EXISTS (SELECT 1 FROM order_events WHERE order_id = orders.id)
ON CONFLICT DO NOTHING;
