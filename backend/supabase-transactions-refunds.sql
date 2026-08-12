-- ============================================================
-- PAYMENT TRANSACTIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS payment_transactions (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id         UUID REFERENCES orders(id) ON DELETE SET NULL,
  user_id          UUID REFERENCES profiles(id) ON DELETE SET NULL,
  amount           NUMERIC(10,2) NOT NULL,
  currency         TEXT DEFAULT 'INR',
  payment_method   TEXT CHECK (payment_method IN ('cod','card','upi','netbanking','wallet')),
  status           TEXT DEFAULT 'pending' CHECK (status IN ('pending','success','failed','refunded','duplicate')),
  failure_reason   TEXT,
  bank_reference   TEXT,          -- UTR / Bank Ref No
  gateway_txn_id   TEXT,          -- Payment gateway transaction ID
  is_duplicate     BOOLEAN DEFAULT false,
  duplicate_of     UUID REFERENCES payment_transactions(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- REFUNDS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS refunds (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id   UUID REFERENCES payment_transactions(id) ON DELETE SET NULL,
  order_id         UUID REFERENCES orders(id) ON DELETE SET NULL,
  user_id          UUID REFERENCES profiles(id) ON DELETE SET NULL,
  amount           NUMERIC(10,2) NOT NULL,
  reason           TEXT CHECK (reason IN ('failed_payment','double_charge','return_request','cancelled_order','other')),
  status           TEXT DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','rejected')),
  refund_method    TEXT DEFAULT 'original_source',
  bank_reference   TEXT,          -- Refund UTR
  bank_account     TEXT,          -- Last 4 digits of account
  bank_name        TEXT,
  processed_at     TIMESTAMPTZ,
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- RLS policies
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;

-- Admin can see all
CREATE POLICY "admin_all_transactions" ON payment_transactions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "admin_all_refunds" ON refunds
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Users can see own transactions
CREATE POLICY "user_own_transactions" ON payment_transactions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "user_own_refunds" ON refunds
  FOR SELECT USING (user_id = auth.uid());

-- ============================================================
-- SEED DEMO DATA — failed txns, double charges, refunds
-- Uses real user_ids from your profiles table
-- ============================================================
DO $$
DECLARE
  v_user UUID;
  v_order UUID;
  v_txn1 UUID;
  v_txn2 UUID;
  v_txn3 UUID;
  v_txn4 UUID;
  v_txn5 UUID;
  v_txn6 UUID;
BEGIN
  -- Get a real user from profiles
  SELECT id INTO v_user FROM profiles LIMIT 1;
  -- Get a real order
  SELECT id INTO v_order FROM orders LIMIT 1;

  IF v_user IS NULL THEN
    RAISE NOTICE 'No users found, skipping seed';
    RETURN;
  END IF;

  -- 1. Failed card transaction (bank declined)
  INSERT INTO payment_transactions (id, user_id, order_id, amount, payment_method, status, failure_reason, bank_reference, gateway_txn_id, created_at)
  VALUES (
    gen_random_uuid(), v_user, v_order, 1247.00, 'card', 'failed',
    'Insufficient funds in account', NULL, 'PAY_GW_' || substr(md5(random()::text),1,12),
    NOW() - INTERVAL '2 days'
  ) RETURNING id INTO v_txn1;

  -- 2. Failed UPI transaction (timeout)
  INSERT INTO payment_transactions (id, user_id, order_id, amount, payment_method, status, failure_reason, bank_reference, gateway_txn_id, created_at)
  VALUES (
    gen_random_uuid(), v_user, v_order, 3450.00, 'upi', 'failed',
    'Transaction timed out. UPI app did not respond within 3 minutes.',
    NULL, 'UPI_' || substr(md5(random()::text),1,16), NOW() - INTERVAL '3 days'
  ) RETURNING id INTO v_txn2;

  -- 3. Failed netbanking (bank server down)
  INSERT INTO payment_transactions (id, user_id, order_id, amount, payment_method, status, failure_reason, bank_reference, gateway_txn_id, created_at)
  VALUES (
    gen_random_uuid(), v_user, v_order, 8920.00, 'netbanking', 'failed',
    'Bank server unavailable. Please retry after some time.',
    NULL, 'NB_' || substr(md5(random()::text),1,14), NOW() - INTERVAL '5 days'
  ) RETURNING id INTO v_txn3;

  -- 4. Successful transaction (original)
  INSERT INTO payment_transactions (id, user_id, order_id, amount, payment_method, status, bank_reference, gateway_txn_id, is_duplicate, created_at)
  VALUES (
    gen_random_uuid(), v_user, v_order, 2150.00, 'card', 'success',
    'UTR' || floor(random()*9000000000 + 1000000000)::text,
    'PAY_' || substr(md5(random()::text),1,12), false, NOW() - INTERVAL '1 day'
  ) RETURNING id INTO v_txn4;

  -- 5. DUPLICATE charge for same order (double debit)
  INSERT INTO payment_transactions (id, user_id, order_id, amount, payment_method, status, bank_reference, gateway_txn_id, is_duplicate, duplicate_of, created_at)
  VALUES (
    gen_random_uuid(), v_user, v_order, 2150.00, 'card', 'duplicate',
    'UTR' || floor(random()*9000000000 + 1000000000)::text,
    'PAY_DUP_' || substr(md5(random()::text),1,10), true, v_txn4, NOW() - INTERVAL '23 hours'
  ) RETURNING id INTO v_txn5;

  -- 6. Another duplicate (UPI double charge)
  INSERT INTO payment_transactions (id, user_id, order_id, amount, payment_method, status, bank_reference, gateway_txn_id, is_duplicate, created_at)
  VALUES (
    gen_random_uuid(), v_user, v_order, 560.00, 'upi', 'duplicate',
    'UTR' || floor(random()*9000000000 + 1000000000)::text,
    'UPI_DUP_' || substr(md5(random()::text),1,10), true, NULL, NOW() - INTERVAL '4 days'
  ) RETURNING id INTO v_txn6;

  -- REFUNDS for failed + duplicate transactions
  -- Refund 1: For double charge (v_txn5)
  INSERT INTO refunds (user_id, order_id, transaction_id, amount, reason, status, refund_method, bank_reference, bank_account, bank_name, notes, created_at)
  VALUES (
    v_user, v_order, v_txn5, 2150.00, 'double_charge', 'processing',
    'original_source', 'REFUND_UTR' || floor(random()*9000000000 + 1000000000)::text,
    '****4521', 'HDFC Bank', 'Double charge detected — refunding duplicate transaction',
    NOW() - INTERVAL '22 hours'
  );

  -- Refund 2: For failed UPI where bank debited (v_txn2)
  INSERT INTO refunds (user_id, order_id, transaction_id, amount, reason, status, refund_method, bank_reference, bank_account, bank_name, notes, processed_at, created_at)
  VALUES (
    v_user, v_order, v_txn2, 3450.00, 'failed_payment', 'completed',
    'original_source', 'REFUND_UTR' || floor(random()*9000000000 + 1000000000)::text,
    '****8832', 'SBI', 'UPI timeout — amount debited but order not placed. Refunded.',
    NOW() - INTERVAL '2 days', NOW() - INTERVAL '3 days'
  );

  -- Refund 3: For second duplicate (v_txn6)
  INSERT INTO refunds (user_id, order_id, transaction_id, amount, reason, status, refund_method, bank_account, bank_name, notes, created_at)
  VALUES (
    v_user, v_order, v_txn6, 560.00, 'double_charge', 'pending',
    'original_source', '****2217', 'ICICI Bank', 'Customer reported double debit via UPI. Verification in progress.',
    NOW() - INTERVAL '4 days'
  );

  -- Refund 4: Cancelled order
  INSERT INTO refunds (user_id, order_id, amount, reason, status, refund_method, bank_reference, bank_account, bank_name, notes, processed_at, created_at)
  VALUES (
    v_user, v_order, 1890.00, 'cancelled_order', 'completed',
    'original_source', 'REFUND_UTR' || floor(random()*9000000000 + 1000000000)::text,
    '****6601', 'Axis Bank', 'Order cancelled by customer within 2 hours of placement.',
    NOW() - INTERVAL '6 days', NOW() - INTERVAL '7 days'
  );

  RAISE NOTICE 'Demo data seeded successfully';
END;
$$;
