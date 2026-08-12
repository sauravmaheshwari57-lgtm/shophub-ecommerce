require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function seed() {
  // Add new categories
  const newCats = [
    { name: "Men's Clothing", slug: 'mens-clothing', description: "Men's fashion and apparel" },
    { name: "Women's Clothing", slug: 'womens-clothing', description: "Women's fashion and apparel" },
    { name: "Men's Shoes", slug: 'mens-shoes', description: "Footwear for men" },
    { name: "Women's Shoes", slug: 'womens-shoes', description: "Footwear for women" },
    { name: 'Bags & Luggage', slug: 'bags', description: 'Handbags, backpacks, luggage' },
    { name: 'Accessories', slug: 'accessories', description: 'Watches, sunglasses, belts, wallets' },
    { name: "Kids' Clothing", slug: 'kids-clothing', description: 'Clothing for boys and girls' },
    { name: 'Mobiles & Tablets', slug: 'mobiles', description: 'Smartphones and tablets' },
    { name: 'Laptops & Computers', slug: 'laptops', description: 'Laptops, desktops, accessories' },
    { name: 'Appliances', slug: 'appliances', description: 'Home and kitchen appliances' },
    { name: 'Grocery & Food', slug: 'grocery', description: 'Food, snacks, and beverages' },
    { name: 'Toys & Games', slug: 'toys', description: 'Toys, games, and entertainment' },
  ];

  // Insert only if not exists
  for (const c of newCats) {
    const { data: existing } = await supabase.from('categories').select('id').eq('slug', c.slug).single();
    if (!existing) await supabase.from('categories').insert(c);
  }

  // Get all categories
  const { data: allCats } = await supabase.from('categories').select('id, slug');
  const cat = {};
  allCats.forEach(c => { cat[c.slug] = c.id; });
  console.log('Categories ready:', Object.keys(cat).length);

  const products = [
    // Men's Clothing
    {
      name: "Men's Classic Oxford Shirt", brand: 'Ralph Lauren',
      description: 'Classic fit Oxford cotton shirt by Ralph Lauren. Available in multiple colors. Perfect for office or casual wear. 100% cotton fabric.',
      price: 89.99, compare_price: 119.99, stock: 75, category_id: cat['mens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800',
        'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800',
        'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=800',
      ]
    },
    {
      name: "Men's Slim Fit Chinos", brand: 'Zara',
      description: 'Modern slim fit chino pants by Zara. Stretch fabric for all-day comfort. Multiple color options available.',
      price: 49.99, compare_price: 69.99, stock: 60, category_id: cat['mens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800',
        'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800',
        'https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=800',
      ]
    },
    {
      name: "Men's Casual T-Shirt 3-Pack", brand: 'H&M',
      description: 'Pack of 3 essential cotton crew-neck T-shirts by H&M. Includes white, black, and grey. Everyday essentials.',
      price: 29.99, compare_price: 39.99, stock: 120, category_id: cat['mens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
        'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800',
        'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800',
      ]
    },
    {
      name: "Men's Denim Jacket", brand: "Levi's",
      description: "Levi's iconic denim trucker jacket. Classic western styling with chest pockets. Authentic vintage look.",
      price: 79.99, compare_price: 99.99, stock: 45, category_id: cat['mens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=800',
        'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800',
        'https://images.unsplash.com/photo-1594938298603-c8148c4b4c7f?w=800',
      ]
    },
    {
      name: "Men's Business Suit", brand: 'Hugo Boss',
      description: 'Hugo Boss slim fit two-piece suit. Wool blend fabric. Ideal for formal occasions, weddings and business meetings.',
      price: 399.99, compare_price: 549.99, stock: 20, category_id: cat['mens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800',
        'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?w=800',
        'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800',
      ]
    },
    {
      name: "Men's Hoodie Sweatshirt", brand: 'Champion',
      description: 'Champion reverse weave hoodie. Heavyweight cotton fleece. Kangaroo pocket. Ribbed cuffs and hem.',
      price: 59.99, compare_price: 79.99, stock: 85, category_id: cat['mens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=800',
        'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?w=800',
        'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800',
      ]
    },

    // Women's Clothing
    {
      name: "Women's Floral Maxi Dress", brand: 'Zara',
      description: 'Elegant floral print maxi dress by Zara. Lightweight chiffon fabric. V-neckline with ruffle detail. Perfect for summer.',
      price: 59.99, compare_price: 89.99, stock: 65, category_id: cat['womens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800',
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800',
        'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800',
      ]
    },
    {
      name: "Women's Blazer Jacket", brand: 'Mango',
      description: 'Structured blazer with button closure by Mango. Professional yet stylish. Office ready. Pairs well with trousers or jeans.',
      price: 79.99, compare_price: 109.99, stock: 40, category_id: cat['womens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1594938298603-c8148c4b4c7f?w=800',
        'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800',
        'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=800',
      ]
    },
    {
      name: "Women's High-Waist Jeans", brand: "Levi's",
      description: "Levi's 501 high-rise straight jeans. Vintage-inspired fit. Button fly. Versatile everyday essential for every wardrobe.",
      price: 74.99, compare_price: 99.99, stock: 70, category_id: cat['womens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800',
        'https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?w=800',
        'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=800',
      ]
    },
    {
      name: "Women's Knit Sweater", brand: 'H&M',
      description: 'Fine knit sweater with ribbed collar by H&M. Soft and warm. Great for layering in autumn and winter.',
      price: 39.99, compare_price: 59.99, stock: 55, category_id: cat['womens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800',
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800',
        'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=800',
      ]
    },
    {
      name: "Women's Winter Coat", brand: 'Zara',
      description: 'Oversized wool-blend coat with belt by Zara. Warm and elegant for winter season. Double breasted button closure.',
      price: 149.99, compare_price: 199.99, stock: 30, category_id: cat['womens-clothing'],
      images: [
        'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800',
        'https://images.unsplash.com/photo-1548126032-079a0fb0099d?w=800',
        'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=800',
      ]
    },

    // Men's Shoes
    {
      name: 'Nike Air Max 270', brand: 'Nike',
      description: "Nike's tallest Air heel unit yet. Breathable mesh upper. Lightweight foam midsole. Lifestyle sneaker for everyday comfort.",
      price: 150.00, compare_price: 175.00, stock: 50, category_id: cat['mens-shoes'],
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800',
      ]
    },
    {
      name: "Men's Leather Oxford Shoes", brand: 'Clarks',
      description: 'Clarks classic leather oxford brogues. Cushion Plus technology for all-day comfort. Perfect for formal wear and office.',
      price: 119.99, compare_price: 149.99, stock: 35, category_id: cat['mens-shoes'],
      images: [
        'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=800',
        'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800',
        'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800',
      ]
    },
    {
      name: "Men's Chelsea Boots", brand: 'Dr. Martens',
      description: 'Dr. Martens leather Chelsea boots. Elastic side panels. Air-cushioned sole. Iconic yellow stitching.',
      price: 169.99, compare_price: 199.99, stock: 28, category_id: cat['mens-shoes'],
      images: [
        'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=800',
        'https://images.unsplash.com/photo-1605812860427-4024433a70fd?w=800',
        'https://images.unsplash.com/photo-1608231387042-66d1773d3028?w=800',
      ]
    },

    // Women's Shoes
    {
      name: "Women's White Sneakers", brand: 'Vans',
      description: 'Vans Old Skool classic white canvas sneakers. Iconic side stripe. Vulcanized sole for flexibility and durability.',
      price: 65.00, compare_price: 79.99, stock: 65, category_id: cat['womens-shoes'],
      images: [
        'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800',
        'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800',
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
      ]
    },
    {
      name: "Women's Ankle Boots", brand: 'Steve Madden',
      description: 'Steve Madden faux leather ankle boots with block heel. Zip closure on the inside. Versatile boots for any outfit.',
      price: 89.99, compare_price: 119.99, stock: 45, category_id: cat['womens-shoes'],
      images: [
        'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800',
        'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=800',
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800',
      ]
    },
    {
      name: "Women's Sandals", brand: 'Birkenstock',
      description: 'Birkenstock Arizona sandals. Contoured cork footbed with suede lining. Classic comfort sandal for all seasons.',
      price: 99.99, compare_price: 124.99, stock: 55, category_id: cat['womens-shoes'],
      images: [
        'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=800',
        'https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?w=800',
        'https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?w=800',
      ]
    },

    // Bags
    {
      name: "Women's Tote Bag", brand: 'Coach',
      description: 'Coach signature canvas tote bag. Spacious interior with zip pocket. Bronze hardware. Leather handles and trim.',
      price: 295.00, compare_price: 350.00, stock: 25, category_id: cat['bags'],
      images: [
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800',
        'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800',
        'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800',
      ]
    },
    {
      name: 'Herschel Backpack', brand: 'Herschel',
      description: 'Herschel Little America backpack. Signature striped liner. 25L capacity. Padded laptop sleeve. Water-resistant coating.',
      price: 99.99, compare_price: 129.99, stock: 40, category_id: cat['bags'],
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
        'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800',
        'https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?w=800',
      ]
    },
    {
      name: 'Samsonite Luggage Set', brand: 'Samsonite',
      description: 'Samsonite hardside 3-piece luggage set (20", 24", 28"). Spinner wheels, TSA lock. Lightweight and durable.',
      price: 349.99, compare_price: 449.99, stock: 18, category_id: cat['bags'],
      images: [
        'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=800',
        'https://images.unsplash.com/photo-1553531889-56cc480ac5cb?w=800',
        'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800',
      ]
    },

    // Accessories
    {
      name: 'Apple Watch Series 9', brand: 'Apple',
      description: 'Apple Watch Series 9. Always-On Retina display. ECG, blood oxygen sensor. GPS + Cellular. 18hr battery life.',
      price: 399.99, compare_price: 449.99, stock: 30, category_id: cat['accessories'],
      images: [
        'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800',
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800',
        'https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=800',
      ]
    },
    {
      name: 'Fossil Chronograph Watch', brand: 'Fossil',
      description: 'Fossil mens chronograph stainless steel watch. Date function. Water resistant 50m. Genuine leather strap.',
      price: 169.99, compare_price: 219.99, stock: 25, category_id: cat['accessories'],
      images: [
        'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
        'https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?w=800',
      ]
    },
    {
      name: 'Gold Chain Necklace', brand: 'Pandora',
      description: 'Pandora 14K gold plated chain necklace. Elegant and versatile jewelry piece. Perfect gift for any occasion.',
      price: 79.99, compare_price: 99.99, stock: 45, category_id: cat['accessories'],
      images: [
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
        'https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?w=800',
        'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800',
      ]
    },
    {
      name: 'Diamond Stud Earrings', brand: 'Tiffany & Co.',
      description: 'Tiffany & Co. 0.20ct diamond stud earrings set in platinum. The ultimate classic jewelry investment.',
      price: 1250.00, compare_price: 1450.00, stock: 8, category_id: cat['accessories'],
      images: [
        'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800',
        'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=800',
        'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800',
      ]
    },

    // Kids
    {
      name: "Kids' Dinosaur T-Shirt", brand: "Carter's",
      description: "Carter's boys dinosaur graphic tee. 100% soft cotton. Machine washable. Available sizes 2T-14.",
      price: 14.99, compare_price: 19.99, stock: 100, category_id: cat['kids-clothing'],
      images: [
        'https://images.unsplash.com/photo-1519278409-1f56ab241a26?w=800',
        'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=800',
        'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=800',
      ]
    },
    {
      name: "Kids' Winter Puffer Jacket", brand: 'North Face',
      description: 'The North Face kids puffer jacket. Water-resistant shell. 550-fill down insulation. Warm and lightweight.',
      price: 89.99, compare_price: 119.99, stock: 35, category_id: cat['kids-clothing'],
      images: [
        'https://images.unsplash.com/photo-1604671801908-6f0c6a092c05?w=800',
        'https://images.unsplash.com/photo-1522771930-78848d9293e8?w=800',
        'https://images.unsplash.com/photo-1560243563-062bfc001d68?w=800',
      ]
    },

    // Mobiles
    {
      name: 'iPhone 15 Pro Max', brand: 'Apple',
      description: 'Apple iPhone 15 Pro Max. 6.7" Super Retina XDR. A17 Pro chip. 48MP triple camera system. Titanium design.',
      price: 1199.99, compare_price: 1299.99, stock: 25, category_id: cat['mobiles'],
      images: [
        'https://images.unsplash.com/photo-1695048132628-bf37d4982f26?w=800',
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
        'https://images.unsplash.com/photo-1592950630581-03cb41342cc5?w=800',
      ]
    },
    {
      name: 'Samsung Galaxy S24 Ultra', brand: 'Samsung',
      description: 'Samsung Galaxy S24 Ultra. 6.8" QHD+ display. 200MP quad camera. Built-in S Pen. 5000mAh battery.',
      price: 1299.99, compare_price: 1399.99, stock: 20, category_id: cat['mobiles'],
      images: [
        'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800',
        'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=800',
        'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800',
      ]
    },
    {
      name: 'OnePlus 12 5G', brand: 'OnePlus',
      description: 'OnePlus 12 5G. Snapdragon 8 Gen 3 processor. 50MP Hasselblad triple camera. 100W SuperVOOC charging.',
      price: 799.99, compare_price: 899.99, stock: 30, category_id: cat['mobiles'],
      images: [
        'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=800',
        'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=800',
        'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800',
      ]
    },
    {
      name: 'Redmi Note 13 Pro', brand: 'Xiaomi',
      description: 'Redmi Note 13 Pro. 6.67" AMOLED 120Hz display. 200MP camera. 5100mAh battery. 67W fast charging.',
      price: 349.99, compare_price: 399.99, stock: 55, category_id: cat['mobiles'],
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
        'https://images.unsplash.com/photo-1592950630581-03cb41342cc5?w=800',
        'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800',
      ]
    },

    // Laptops
    {
      name: 'Apple MacBook Pro 14"', brand: 'Apple',
      description: 'Apple MacBook Pro 14" with M3 Pro chip. Liquid Retina XDR display. 18hr battery. 18GB unified memory.',
      price: 1999.99, compare_price: 2199.99, stock: 15, category_id: cat['laptops'],
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
        'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800',
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
      ]
    },
    {
      name: 'Dell XPS 15 Laptop', brand: 'Dell',
      description: 'Dell XPS 15 with Intel Core i9-13900H, 32GB RAM, 1TB SSD. 15.6" OLED 3.5K touch display.',
      price: 1799.99, compare_price: 2099.99, stock: 12, category_id: cat['laptops'],
      images: [
        'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800',
        'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800',
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
      ]
    },
    {
      name: 'HP Spectre x360', brand: 'HP',
      description: 'HP Spectre x360 2-in-1 convertible laptop. Intel Evo platform. 13.5" OLED touch display. 17hr battery.',
      price: 1399.99, compare_price: 1599.99, stock: 18, category_id: cat['laptops'],
      images: [
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
        'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800',
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
      ]
    },

    // Appliances
    {
      name: 'Philips Air Fryer XXL', brand: 'Philips',
      description: 'Philips XXL air fryer 7.3L capacity. Rapid Air technology. Fat removal up to 90%. Digital touchscreen.',
      price: 249.99, compare_price: 299.99, stock: 35, category_id: cat['appliances'],
      images: [
        'https://images.unsplash.com/photo-1585515320310-259814833e62?w=800',
        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800',
        'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=800',
      ]
    },
    {
      name: 'LG Front Load Washer', brand: 'LG',
      description: 'LG 8kg front load washing machine. AI Direct Drive motor. 6 motion technology. Steam function. Energy efficient.',
      price: 699.99, compare_price: 849.99, stock: 10, category_id: cat['appliances'],
      images: [
        'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=800',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
        'https://images.unsplash.com/photo-1631281956016-3cdc1b2fe5fb?w=800',
      ]
    },

    // Grocery
    {
      name: 'Cadbury Gift Box 500g', brand: 'Cadbury',
      description: 'Cadbury premium gift box with 500g assorted chocolates. Dairy Milk, Crunchie, Roses. Perfect gift.',
      price: 24.99, compare_price: 32.99, stock: 150, category_id: cat['grocery'],
      images: [
        'https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=800',
        'https://images.unsplash.com/photo-1549007953-2f2dc0b24019?w=800',
        'https://images.unsplash.com/photo-1606312619070-d48b5c1a1e64?w=800',
      ]
    },
    {
      name: 'Nescafe Gold Coffee 200g', brand: 'Nescafe',
      description: 'Nescafe Gold instant coffee. Rich aroma, smooth taste. 200g jar. Made from mountain-grown Arabica and Robusta beans.',
      price: 12.99, compare_price: 16.99, stock: 200, category_id: cat['grocery'],
      images: [
        'https://images.unsplash.com/photo-1610889556528-9a770e32642f?w=800',
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800',
        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800',
      ]
    },

    // Toys
    {
      name: 'LEGO City Police Station', brand: 'LEGO',
      description: 'LEGO City Police Station 668 pieces. For ages 7+. Includes 5 minifigures, police car, motorbike.',
      price: 89.99, compare_price: 109.99, stock: 40, category_id: cat['toys'],
      images: [
        'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800',
        'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800',
        'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=800',
      ]
    },
    {
      name: 'Hot Wheels 20-Car Pack', brand: 'Hot Wheels',
      description: 'Hot Wheels 20 die-cast car set. Various styles and colors. 1:64 scale. For collectors aged 3+.',
      price: 24.99, compare_price: 34.99, stock: 60, category_id: cat['toys'],
      images: [
        'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=800',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
        'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800',
      ]
    },
  ];

  let added = 0;
  for (const p of products) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now() + Math.random().toString(36).slice(2,5);
    const { error } = await supabase.from('products').insert({ ...p, slug, is_active: true });
    if (error) {
      console.log('Skip:', p.name, '-', error.message.substring(0, 80));
    } else {
      added++;
      process.stdout.write(`Added: ${p.name}\n`);
    }
  }
  console.log(`\nDone! Added ${added}/${products.length} products.`);
  process.exit(0);
}

seed().catch(console.error);
