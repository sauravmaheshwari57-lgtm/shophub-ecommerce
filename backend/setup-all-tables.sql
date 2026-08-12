-- ============================================================
-- SHOPHUB — RUN THIS ONCE IN SUPABASE SQL EDITOR
-- Safe to run multiple times (IF NOT EXISTS + DROP IF EXISTS)
-- ============================================================

-- ── 1. ORDERS TABLE — add coupon columns ─────────────────────
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0;

-- ── 2. COUPONS TABLE ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code             TEXT UNIQUE NOT NULL,
  description      TEXT,
  discount_type    TEXT CHECK (discount_type IN ('percentage','fixed')) DEFAULT 'percentage',
  discount_value   NUMERIC(10,2) NOT NULL,
  min_order_amount NUMERIC(10,2) DEFAULT 0,
  max_discount     NUMERIC(10,2),
  max_uses         INT,
  used_count       INT DEFAULT 0,
  valid_from       TIMESTAMPTZ DEFAULT NOW(),
  valid_until      TIMESTAMPTZ,
  is_active        BOOLEAN DEFAULT true,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── 3. ORDER EVENTS TABLE ────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_events (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id   UUID REFERENCES orders(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  note       TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── 4. PAYMENT TRANSACTIONS TABLE ───────────────────────────
CREATE TABLE IF NOT EXISTS payment_transactions (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id         UUID REFERENCES orders(id) ON DELETE SET NULL,
  user_id          UUID REFERENCES profiles(id) ON DELETE SET NULL,
  amount           NUMERIC(10,2) NOT NULL,
  currency         TEXT DEFAULT 'INR',
  payment_method   TEXT CHECK (payment_method IN ('cod','card','upi','netbanking','wallet')),
  status           TEXT DEFAULT 'pending' CHECK (status IN ('pending','success','failed','refunded','duplicate')),
  failure_reason   TEXT,
  bank_reference   TEXT,
  gateway_txn_id   TEXT,
  is_duplicate     BOOLEAN DEFAULT false,
  duplicate_of     UUID REFERENCES payment_transactions(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── 5. REFUNDS TABLE ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS refunds (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id   UUID REFERENCES payment_transactions(id) ON DELETE SET NULL,
  order_id         UUID REFERENCES orders(id) ON DELETE SET NULL,
  user_id          UUID REFERENCES profiles(id) ON DELETE SET NULL,
  amount           NUMERIC(10,2) NOT NULL,
  reason           TEXT CHECK (reason IN ('failed_payment','double_charge','return_request','cancelled_order','other')),
  status           TEXT DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','rejected')),
  refund_method    TEXT DEFAULT 'original_source',
  bank_reference   TEXT,
  bank_account     TEXT,
  bank_name        TEXT,
  processed_at     TIMESTAMPTZ,
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── 6. RLS ENABLE ────────────────────────────────────────────
ALTER TABLE coupons             ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_events        ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE refunds             ENABLE ROW LEVEL SECURITY;

-- ── 7. DROP OLD POLICIES (safe cleanup) ──────────────────────
DROP POLICY IF EXISTS "public_read_coupons"      ON coupons;
DROP POLICY IF EXISTS "admin_manage_coupons"     ON coupons;
DROP POLICY IF EXISTS "user_own_order_events"    ON order_events;
DROP POLICY IF EXISTS "admin_all_order_events"   ON order_events;
DROP POLICY IF EXISTS "service_order_events"     ON order_events;
DROP POLICY IF EXISTS "admin_all_transactions"   ON payment_transactions;
DROP POLICY IF EXISTS "user_own_transactions"    ON payment_transactions;
DROP POLICY IF EXISTS "admin_all_refunds"        ON refunds;
DROP POLICY IF EXISTS "user_own_refunds"         ON refunds;

-- ── 8. CREATE POLICIES ───────────────────────────────────────
CREATE POLICY "public_read_coupons"   ON coupons FOR SELECT USING (is_active = true);
CREATE POLICY "admin_manage_coupons"  ON coupons FOR ALL   USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "user_own_order_events" ON order_events FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid()));
CREATE POLICY "admin_all_order_events" ON order_events FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "service_order_events"   ON order_events FOR INSERT WITH CHECK (true);

CREATE POLICY "admin_all_transactions" ON payment_transactions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "user_own_transactions"  ON payment_transactions FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "admin_all_refunds" ON refunds FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "user_own_refunds"  ON refunds FOR SELECT USING (user_id = auth.uid());

-- ── 9. SEED DEMO COUPONS ─────────────────────────────────────
INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_uses, valid_until) VALUES
('SAVE10',    '10% off on orders above ₹500',        'percentage', 10,   6.02,  1000, NOW() + INTERVAL '6 months'),
('FIRST50',   'Flat ₹50 off on your first order',    'fixed',      0.60, 2.41,  500,  NOW() + INTERVAL '6 months'),
('FLAT100',   'Flat ₹100 off on orders above ₹1000', 'fixed',      1.20, 12.05, 200,  NOW() + INTERVAL '3 months'),
('WELCOME20', '20% off — Welcome offer',             'percentage', 20,   0,     100,  NOW() + INTERVAL '1 month'),
('SUMMER15',  '15% off — Summer Sale',               'percentage', 15,   4.82,  500,  NOW() + INTERVAL '2 months'),
('SHOPHUB5',  '5% off on everything',                'percentage', 5,    0,     NULL, NOW() + INTERVAL '1 year')
ON CONFLICT (code) DO NOTHING;

-- ── 10. BACKFILL ORDER EVENTS ────────────────────────────────
INSERT INTO order_events (order_id, status, note, created_at)
SELECT id, status, 'Order created', created_at
FROM orders
WHERE NOT EXISTS (SELECT 1 FROM order_events WHERE order_id = orders.id);

-- ── 11. SEED DEMO TRANSACTIONS & REFUNDS ─────────────────────
DO $$
DECLARE
  v_user UUID;
  v_order UUID;
  v_txn1 UUID; v_txn2 UUID; v_txn3 UUID;
  v_txn4 UUID; v_txn5 UUID; v_txn6 UUID;
BEGIN
  SELECT id INTO v_user  FROM profiles LIMIT 1;
  SELECT id INTO v_order FROM orders   LIMIT 1;
  IF v_user IS NULL THEN RAISE NOTICE 'No users — skipping demo data'; RETURN; END IF;

  INSERT INTO payment_transactions (user_id, order_id, amount, payment_method, status, failure_reason, gateway_txn_id, created_at)
  VALUES (v_user, v_order, 1247.00, 'card', 'failed', 'Insufficient funds in account',
    'PAY_GW_'||substr(md5(random()::text),1,12), NOW()-INTERVAL '2 days') RETURNING id INTO v_txn1;

  INSERT INTO payment_transactions (user_id, order_id, amount, payment_method, status, failure_reason, gateway_txn_id, created_at)
  VALUES (v_user, v_order, 3450.00, 'upi', 'failed', 'Transaction timed out. UPI app did not respond.',
    'UPI_'||substr(md5(random()::text),1,16), NOW()-INTERVAL '3 days') RETURNING id INTO v_txn2;

  INSERT INTO payment_transactions (user_id, order_id, amount, payment_method, status, failure_reason, gateway_txn_id, created_at)
  VALUES (v_user, v_order, 8920.00, 'netbanking', 'failed', 'Bank server unavailable.',
    'NB_'||substr(md5(random()::text),1,14), NOW()-INTERVAL '5 days') RETURNING id INTO v_txn3;

  INSERT INTO payment_transactions (user_id, order_id, amount, payment_method, status, bank_reference, gateway_txn_id, is_duplicate, created_at)
  VALUES (v_user, v_order, 2150.00, 'card', 'success',
    'UTR'||floor(random()*9000000000+1000000000)::text,
    'PAY_'||substr(md5(random()::text),1,12), false, NOW()-INTERVAL '1 day') RETURNING id INTO v_txn4;

  INSERT INTO payment_transactions (user_id, order_id, amount, payment_method, status, bank_reference, gateway_txn_id, is_duplicate, duplicate_of, created_at)
  VALUES (v_user, v_order, 2150.00, 'card', 'duplicate',
    'UTR'||floor(random()*9000000000+1000000000)::text,
    'PAY_DUP_'||substr(md5(random()::text),1,10), true, v_txn4, NOW()-INTERVAL '23 hours') RETURNING id INTO v_txn5;

  INSERT INTO payment_transactions (user_id, order_id, amount, payment_method, status, bank_reference, gateway_txn_id, is_duplicate, created_at)
  VALUES (v_user, v_order, 560.00, 'upi', 'duplicate',
    'UTR'||floor(random()*9000000000+1000000000)::text,
    'UPI_DUP_'||substr(md5(random()::text),1,10), true, NOW()-INTERVAL '4 days') RETURNING id INTO v_txn6;

  INSERT INTO refunds (user_id, order_id, transaction_id, amount, reason, status, bank_reference, bank_account, bank_name, notes, created_at)
  VALUES (v_user, v_order, v_txn5, 2150.00, 'double_charge', 'processing',
    'REFUND_UTR'||floor(random()*9000000000+1000000000)::text,
    '****4521', 'HDFC Bank', 'Double charge — refunding duplicate', NOW()-INTERVAL '22 hours');

  INSERT INTO refunds (user_id, order_id, transaction_id, amount, reason, status, bank_reference, bank_account, bank_name, notes, processed_at, created_at)
  VALUES (v_user, v_order, v_txn2, 3450.00, 'failed_payment', 'completed',
    'REFUND_UTR'||floor(random()*9000000000+1000000000)::text,
    '****8832', 'SBI', 'UPI timeout refund', NOW()-INTERVAL '2 days', NOW()-INTERVAL '3 days');

  INSERT INTO refunds (user_id, order_id, transaction_id, amount, reason, status, bank_account, bank_name, notes, created_at)
  VALUES (v_user, v_order, v_txn6, 560.00, 'double_charge', 'pending',
    '****2217', 'ICICI Bank', 'Double UPI debit — verification pending', NOW()-INTERVAL '4 days');

  INSERT INTO refunds (user_id, order_id, amount, reason, status, bank_reference, bank_account, bank_name, notes, processed_at, created_at)
  VALUES (v_user, v_order, 1890.00, 'cancelled_order', 'completed',
    'REFUND_UTR'||floor(random()*9000000000+1000000000)::text,
    '****6601', 'Axis Bank', 'Order cancelled by customer', NOW()-INTERVAL '6 days', NOW()-INTERVAL '7 days');

  RAISE NOTICE 'Demo data seeded successfully!';
END;
$$;
