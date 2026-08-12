require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function seed() {
  // Get category IDs
  const { data: cats } = await supabase.from('categories').select('id, slug');
  const cat = {};
  cats.forEach(c => { cat[c.slug] = c.id; });

  const products = [
    // Electronics
    { name: 'Apple MacBook Air M2', description: 'Apple MacBook Air with M2 chip, 8GB RAM, 256GB SSD. Thin, light, and powerful.', price: 1099.00, compare_price: 1299.00, stock: 20, category_id: cat['electronics'], images: ['https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800'] },
    { name: 'Samsung 65" 4K Smart TV', description: 'Samsung Crystal 4K UHD Smart TV with HDR, built-in Alexa & Google Assistant.', price: 699.99, compare_price: 899.99, stock: 15, category_id: cat['electronics'], images: ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800'] },
    { name: 'Sony WH-1000XM5 Headphones', description: 'Industry-leading noise canceling wireless headphones by Sony. 30hr battery life.', price: 279.99, compare_price: 349.99, stock: 40, category_id: cat['electronics'], images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'] },
    { name: 'Apple iPad Pro 12.9"', description: 'Apple iPad Pro with M2 chip, Liquid Retina XDR display, 5G connectivity.', price: 1099.00, compare_price: 1199.00, stock: 25, category_id: cat['electronics'], images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800'] },
    { name: 'Canon EOS R50 Camera', description: 'Canon mirrorless camera 24.2MP, 4K video, Wi-Fi. Perfect for photography lovers.', price: 679.99, compare_price: 799.99, stock: 18, category_id: cat['electronics'], images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'] },
    { name: 'PlayStation 5 Console', description: 'Sony PlayStation 5 with ultra-high speed SSD, 4K gaming, haptic feedback.', price: 499.99, compare_price: null, stock: 10, category_id: cat['electronics'], images: ['https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800'] },

    // Fashion
    { name: 'Nike Air Force 1 Sneakers', description: 'Nike Air Force 1 classic white sneakers. Iconic style with Air cushioning.', price: 110.00, compare_price: 130.00, stock: 60, category_id: cat['fashion'], images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'] },
    { name: 'Adidas Ultraboost 23', description: 'Adidas running shoes with Boost cushioning. Maximum energy return and comfort.', price: 149.99, compare_price: 189.99, stock: 45, category_id: cat['fashion'], images: ['https://images.unsplash.com/photo-1556906781-9a412961d28c?w=800'] },
    { name: "Levi's 501 Original Jeans", description: "Levi's iconic 501 original fit jeans. Classic straight leg, button fly.", price: 69.99, compare_price: 89.99, stock: 80, category_id: cat['fashion'], images: ['https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=800'] },
    { name: 'Zara Floral Summer Dress', description: 'Elegant floral print midi dress. Perfect for summer occasions. Light and breezy.', price: 49.99, compare_price: 69.99, stock: 55, category_id: cat['fashion'], images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800'] },
    { name: 'Ray-Ban Aviator Sunglasses', description: 'Classic Ray-Ban Aviator sunglasses with UV400 protection. Gold frame.', price: 154.00, compare_price: 180.00, stock: 35, category_id: cat['fashion'], images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800'] },
    { name: 'Rolex Submariner Watch', description: 'Luxury Swiss watch. Waterproof up to 300m, automatic movement, stainless steel.', price: 9800.00, compare_price: 10500.00, stock: 5, category_id: cat['fashion'], images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'] },

    // Home & Kitchen
    { name: 'Dyson V15 Vacuum Cleaner', description: 'Dyson cordless vacuum with laser dust detection and HEPA filtration. 60min runtime.', price: 649.99, compare_price: 749.99, stock: 22, category_id: cat['home-kitchen'], images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'] },
    { name: 'Instant Pot Duo 7-in-1', description: 'Multi-use pressure cooker, slow cooker, rice cooker, steamer, saute and warmer.', price: 89.99, compare_price: 119.99, stock: 50, category_id: cat['home-kitchen'], images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800'] },
    { name: 'Nespresso Vertuo Coffee Machine', description: 'Nespresso Vertuo coffee and espresso machine. One-touch brewing, 5 cup sizes.', price: 179.99, compare_price: 219.99, stock: 30, category_id: cat['home-kitchen'], images: ['https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800'] },
    { name: 'KitchenAid Stand Mixer', description: 'KitchenAid 5-quart stand mixer with 10 speeds. Includes flat beater, dough hook.', price: 379.99, compare_price: 449.99, stock: 18, category_id: cat['home-kitchen'], images: ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800'] },
    { name: 'IKEA Kallax Shelf Unit', description: 'Versatile shelving unit. Can be used as room divider or shelf. Easy assembly.', price: 79.99, compare_price: null, stock: 40, category_id: cat['home-kitchen'], images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'] },

    // Sports
    { name: 'Peloton Exercise Bike', description: 'Peloton stationary bike with 21.5" HD touchscreen. Live & on-demand classes.', price: 1445.00, compare_price: 1695.00, stock: 12, category_id: cat['sports'], images: ['https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?w=800'] },
    { name: 'Wilson Pro Staff Tennis Racket', description: 'Professional tennis racket used by Roger Federer. Carbon frame, 97 sq inch head.', price: 249.99, compare_price: 299.99, stock: 25, category_id: cat['sports'], images: ['https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800'] },
    { name: 'Nike Pro Training Shorts', description: 'Nike Dri-FIT training shorts with sweat-wicking technology. Lightweight and flexible.', price: 34.99, compare_price: 44.99, stock: 75, category_id: cat['sports'], images: ['https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800'] },
    { name: 'Yonex Badminton Set', description: 'Complete badminton set including 2 rackets, 3 shuttlecocks, and a carry bag.', price: 44.99, compare_price: 59.99, stock: 30, category_id: cat['sports'], images: ['https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800'] },

    // Books
    { name: 'Atomic Habits - James Clear', description: 'Proven framework for improving every day. #1 New York Times bestseller on building good habits.', price: 16.99, compare_price: 24.99, stock: 100, category_id: cat['books'], images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800'] },
    { name: 'The Psychology of Money', description: 'Morgan Housel explores how people think about money. Timeless lessons on wealth & greed.', price: 14.99, compare_price: 19.99, stock: 90, category_id: cat['books'], images: ['https://images.unsplash.com/photo-1549122728-f519709caa9c?w=800'] },
    { name: 'Harry Potter Box Set', description: 'Complete Harry Potter 7-book collection by J.K. Rowling. Hardcover special edition.', price: 89.99, compare_price: 119.99, stock: 40, category_id: cat['books'], images: ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800'] },
    { name: 'Rich Dad Poor Dad', description: 'Robert Kiyosaki explains what the rich teach their kids about money. Financial classic.', price: 13.99, compare_price: 17.99, stock: 85, category_id: cat['books'], images: ['https://images.unsplash.com/photo-1589998059171-988d887df646?w=800'] },

    // Beauty
    { name: 'MAC Ruby Woo Lipstick', description: 'Iconic MAC red lipstick. Retro matte formula. Long-wearing, intensely pigmented.', price: 22.00, compare_price: 28.00, stock: 65, category_id: cat['beauty'], images: ['https://images.unsplash.com/photo-1586495777744-4e6232bf2f9c?w=800'] },
    { name: 'The Ordinary Vitamin C Serum', description: 'Powerful vitamin C serum for brightening and anti-aging. 23% vitamin C formula.', price: 18.99, compare_price: 25.00, stock: 70, category_id: cat['beauty'], images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800'] },
    { name: 'Dyson Airwrap Hair Styler', description: 'Dyson Airwrap multi-styler. Style and dry simultaneously with no extreme heat.', price: 499.99, compare_price: 549.99, stock: 20, category_id: cat['beauty'], images: ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800'] },
    { name: 'Charlotte Tilbury Flawless Filter', description: 'Illuminating primer, foundation & highlighter in one. Hollywood glow in a bottle.', price: 46.00, compare_price: null, stock: 50, category_id: cat['beauty'], images: ['https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800'] },
  ];

  let added = 0;
  for (const p of products) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now() + Math.random().toString(36).slice(2,5);
    const { error } = await supabase.from('products').insert({ ...p, slug, is_active: true });
    if (error) {
      console.log('Skip:', p.name, error.message);
    } else {
      added++;
      console.log('Added:', p.name);
    }
  }
  console.log(`\nDone! Added ${added} products.`);
  process.exit(0);
}

seed().catch(console.error);
