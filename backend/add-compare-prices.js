require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function run() {
  // Fetch all products that don't have compare_price
  const { data: products, error } = await s
    .from('products')
    .select('id, price')
    .is('compare_price', null)

  if (error) { console.error(error); process.exit(1) }
  console.log(`Adding compare_price to ${products.length} products...`)

  // Discounts: 20% to 50% off
  const discounts = [0.20, 0.25, 0.30, 0.33, 0.40, 0.43, 0.46, 0.50]
  let ok = 0
  for (const p of products) {
    const disc = discounts[Math.floor(Math.random() * discounts.length)]
    // compare_price = original price (current price is already discounted)
    const comparePrice = (Number(p.price) / (1 - disc)).toFixed(2)
    const { error } = await s
      .from('products')
      .update({ compare_price: comparePrice })
      .eq('id', p.id)
    if (!error) ok++
  }
  console.log(`Done! Updated ${ok}/${products.length} products with compare prices.`)
  process.exit(0)
}
run()
