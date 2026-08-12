require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function setup() {
  const cats = [
    { name: 'Electronics', slug: 'electronics', description: 'Phones, Laptops, Gadgets', image_url: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=200' },
    { name: 'Fashion', slug: 'fashion', description: 'Clothes, Shoes, Accessories', image_url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200' },
    { name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Furniture, Appliances', image_url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200' },
    { name: 'Sports', slug: 'sports', description: 'Cricket, Football, Fitness', image_url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=200' },
    { name: 'Books', slug: 'books', description: 'Fiction, Non-fiction, Academic', image_url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=200' },
    { name: 'Beauty', slug: 'beauty', description: 'Skincare, Makeup, Perfume', image_url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=200' },
  ];

  const { data: catData, error: catError } = await admin.from('categories').upsert(cats, { onConflict: 'slug' }).select();
  if (catError) { console.log('Category error:', catError.message); return; }
  console.log('Categories added:', catData.length);

  const catMap = {};
  catData.forEach(c => catMap[c.slug] = c.id);

  const products = [
    { name: 'iPhone 15 Pro', description: 'Latest Apple flagship with A17 Pro chip, titanium design, 48MP camera system', price: 999, compare_price: 1199, stock: 50, slug: 'iphone-15-pro', category_id: catMap['electronics'], images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500'], sku: 'IPH15PRO' },
    { name: 'Samsung Galaxy S24', description: 'Samsung flagship with Galaxy AI, 200MP camera, Snapdragon 8 Gen 3 processor', price: 849, compare_price: 999, stock: 35, slug: 'samsung-s24', category_id: catMap['electronics'], images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500'], sku: 'SAMS24' },
    { name: 'MacBook Air M3', description: '15-inch MacBook Air with M3 chip, 18-hour battery, 8GB RAM, 256GB SSD', price: 1299, compare_price: 1499, stock: 20, slug: 'macbook-air-m3', category_id: catMap['electronics'], images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500'], sku: 'MBA-M3' },
    { name: 'Sony WH-1000XM5', description: 'Industry leading noise cancelling headphones, 30hr battery, Hi-Res Audio', price: 299, compare_price: 399, stock: 60, slug: 'sony-wh1000xm5', category_id: catMap['electronics'], images: ['https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500'], sku: 'SONY-WH5' },
    { name: 'iPad Pro 12.9 inch', description: 'M2 chip, Liquid Retina XDR display, Apple Pencil and Magic Keyboard support', price: 1099, compare_price: 1299, stock: 25, slug: 'ipad-pro-129', category_id: catMap['electronics'], images: ['https://images.unsplash.com/photo-1561154464-82e9adf32764?w=500'], sku: 'IPADPRO' },
    { name: 'Nike Air Max 270', description: 'Lightweight running shoes with Air Max cushioning and breathable mesh upper', price: 120, compare_price: 160, stock: 100, slug: 'nike-air-max-270', category_id: catMap['fashion'], images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'], sku: 'NIKE-AM270' },
    { name: "Levi's 501 Jeans", description: 'Classic straight fit jeans, 100% cotton denim, timeless style for all occasions', price: 69, compare_price: 89, stock: 200, slug: 'levis-501-jeans', category_id: catMap['fashion'], images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=500'], sku: 'LEVIS-501' },
    { name: 'Mens Casual T-Shirt', description: 'Premium cotton t-shirt, available in multiple colors, comfortable everyday fit', price: 29, compare_price: 45, stock: 500, slug: 'mens-casual-tshirt', category_id: catMap['fashion'], images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'], sku: 'TSHIRT-M' },
    { name: 'Adidas Hoodie', description: 'Warm fleece hoodie with kangaroo pocket, perfect for winter and casual wear', price: 65, compare_price: 85, stock: 150, slug: 'adidas-hoodie', category_id: catMap['fashion'], images: ['https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=500'], sku: 'ADI-HOOD' },
    { name: 'Instant Pot Duo 7-in-1', description: '7-in-1 electric pressure cooker, 6 quart, 14 one-touch smart programs', price: 89, compare_price: 129, stock: 75, slug: 'instant-pot-duo', category_id: catMap['home-kitchen'], images: ['https://images.unsplash.com/photo-1585515320310-259814833e62?w=500'], sku: 'INSTPOT' },
    { name: 'Dyson V15 Vacuum', description: 'Cordless vacuum with laser dust detection technology, up to 60min runtime', price: 599, compare_price: 749, stock: 30, slug: 'dyson-v15', category_id: catMap['home-kitchen'], images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'], sku: 'DYSON-V15' },
    { name: 'Nespresso Coffee Machine', description: 'Espresso machine with milk frother, 19 bar pressure, fast heat-up in 25 seconds', price: 199, compare_price: 249, stock: 45, slug: 'nespresso-machine', category_id: catMap['home-kitchen'], images: ['https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500'], sku: 'NESP-01' },
    { name: 'Premium Yoga Mat', description: 'Non-slip yoga mat, 6mm extra thick, eco-friendly TPE material with carry strap', price: 45, compare_price: 65, stock: 200, slug: 'yoga-mat-premium', category_id: catMap['sports'], images: ['https://images.unsplash.com/photo-1601925228128-4b859ec65bbe?w=500'], sku: 'YOGA-MAT' },
    { name: 'SG Cricket Bat', description: 'Professional grade English willow cricket bat, full size with grip and cover', price: 120, compare_price: 160, stock: 80, slug: 'cricket-bat-sg', category_id: catMap['sports'], images: ['https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=500'], sku: 'SG-BAT' },
    { name: 'The Alchemist', description: 'Paulo Coelho bestseller - an inspirational novel about following your personal legend', price: 12, compare_price: 18, stock: 300, slug: 'the-alchemist', category_id: catMap['books'], images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500'], sku: 'ALCH-BOOK' },
    { name: 'Atomic Habits', description: 'James Clear - Tiny Changes, Remarkable Results. The best self-improvement book', price: 15, compare_price: 22, stock: 250, slug: 'atomic-habits', category_id: catMap['books'], images: ['https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500'], sku: 'ATOM-HAB' },
    { name: 'Maybelline Matte Lipstick', description: 'Long-lasting matte lipstick, 24H color, moisturizing formula, 40 shades', price: 18, compare_price: 25, stock: 400, slug: 'maybelline-lipstick', category_id: catMap['beauty'], images: ['https://images.unsplash.com/photo-1586495777744-4e6232bf2177?w=500'], sku: 'MAY-LIP' },
    { name: 'The Ordinary Hyaluronic Serum', description: 'Hyaluronic Acid 2% + B5, deep hydration serum suitable for all skin types', price: 12, compare_price: 18, stock: 500, slug: 'the-ordinary-serum', category_id: catMap['beauty'], images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500'], sku: 'ORD-SER' },
  ];

  const { data: prodData, error: prodError } = await admin.from('products').upsert(products, { onConflict: 'slug' }).select();
  if (prodError) console.log('Product error:', prodError.message);
  else console.log('Products added:', prodData.length);
}

setup().catch(console.error);
