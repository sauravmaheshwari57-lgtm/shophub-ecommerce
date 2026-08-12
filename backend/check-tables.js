require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function check() {
  const tables = ['coupons', 'order_events', 'payment_transactions', 'refunds']
  console.log('Checking tables...')
  for (const t of tables) {
    const { error } = await s.from(t).select('id').limit(1)
    console.log(t + ':', error ? '❌ NOT EXISTS' : '✅ EXISTS')
  }
  // Check orders columns
  const { data, error } = await s.from('orders').select('coupon_code, discount_amount').limit(1)
  console.log('orders.coupon_code:', error ? '❌ MISSING' : '✅ EXISTS')
  process.exit(0)
}
check()
