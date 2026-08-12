require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Each product gets unique lock numbers so NO two products share the same image
// lock = base + 0/1/2 for 3 images per product
let lockBase = 100;
const img = (kw1, kw2, kw3) => {
  const b = lockBase;
  lockBase += 10;
  return [
    `https://loremflickr.com/800/600/${kw1}?lock=${b}`,
    `https://loremflickr.com/800/600/${kw2}?lock=${b+1}`,
    `https://loremflickr.com/800/600/${kw3}?lock=${b+2}`,
  ];
};

const fixes = [
  // ── Electronics ──────────────────────────────────────────────────────
  { name: 'USB Type-C Cable 3m',            images: img('cable,usb','charger,cable','charging,wire') },
  { name: 'Mobile Phone Stand Holder',       images: img('phone,stand','mobile,desk','phone,holder') },
  { name: 'Screen Cleaning Kit',             images: img('microfiber,cloth','cleaning,kit','screen,wipe') },
  { name: 'Wired Earphones with Mic',        images: img('earphones,music','headphones,wired','earbuds,audio') },
  { name: 'Tempered Glass Screen Protector', images: img('smartphone,screen','phone,glass','mobile,protect') },

  // ── Fashion ───────────────────────────────────────────────────────────
  { name: 'Men Cotton Socks 6 Pack',         images: img('socks,white','cotton,socks','men,socks') },
  { name: 'Cotton Handkerchief 5 Pack',      images: img('handkerchief,white','cloth,cotton','fabric,white') },
  { name: "Women's Scrunchie Set 10pc",      images: img('hair,accessories','scrunchie,hair','hair,band') },
  { name: 'Canvas Belt Unisex',              images: img('belt,men','leather,belt','waist,belt') },
  { name: 'Printed Face Mask 3 Pack',        images: img('mask,cloth','face,mask','protection,mask') },

  // ── Home & Kitchen ────────────────────────────────────────────────────
  { name: 'Stainless Steel Spoon Set 6pc',   images: img('spoon,steel','cutlery,silver','kitchen,utensil') },
  { name: 'Kitchen Scrubber 5 Pack',         images: img('sponge,kitchen','scrubber,clean','dish,sponge') },
  { name: 'Plastic Airtight Food Container', images: img('food,container','storage,box','plastic,container') },
  { name: 'Vegetable Peeler & Grater',       images: img('kitchen,peeler','grater,tool','vegetable,tool') },
  { name: 'Dish Washing Liquid 500ml',       images: img('dish,soap','soap,bottle','detergent,bottle') },

  // ── Sports ────────────────────────────────────────────────────────────
  { name: 'Sports Water Bottle 1L',          images: img('water,bottle','sports,bottle','gym,bottle') },
  { name: 'Resistance Band Set 5pc',         images: img('resistance,band','exercise,band','workout,elastic') },
  { name: 'Skipping Rope Adjustable',        images: img('jump,rope','skipping,fitness','rope,exercise') },
  { name: 'Yoga Mat 6mm',                    images: img('yoga,mat','exercise,mat','fitness,mat') },
  { name: 'Sports Grip Gloves',              images: img('gym,gloves','workout,gloves','sports,gloves') },

  // ── Books ─────────────────────────────────────────────────────────────
  { name: 'The Alchemist - Paulo Coelho',    images: img('book,open','novel,reading','reading,library') },
  { name: 'Wings of Fire - APJ Abdul Kalam', images: img('book,cover','biography,book','book,inspiration') },
  { name: 'Think and Grow Rich',             images: img('business,book','book,success','self,help') },
  { name: 'English Grammar in Use',          images: img('grammar,book','english,study','textbook,study') },
  { name: 'Comic Book Collection Vol.1',     images: img('comic,book','superhero,comics','cartoon,book') },

  // ── Beauty ────────────────────────────────────────────────────────────
  { name: 'Vaseline Petroleum Jelly 50ml',   images: img('vaseline,skincare','moisturizer,jar','skin,cream') },
  { name: 'Nivea Lip Balm SPF15',            images: img('lip,balm','chapstick,care','lip,care') },
  { name: 'Lakme Nail Polish',               images: img('nail,polish','nail,color','manicure,nail') },
  { name: 'Face Wash 100ml',                 images: img('face,wash','facial,cleanser','skincare,cleanser') },
  { name: 'Hair Oil 200ml',                  images: img('hair,oil','coconut,oil','hair,care') },

  // ── Bags ──────────────────────────────────────────────────────────────
  { name: 'Canvas Tote Shopping Bag',        images: img('tote,bag','shopping,bag','canvas,bag') },
  { name: 'Gym Drawstring Bag',              images: img('gym,bag','sport,bag','drawstring,bag') },
  { name: 'Jute Eco Bag Large',              images: img('eco,bag','jute,bag','shopping,jute') },
  { name: 'Kids School Pencil Pouch',        images: img('pencil,case','pouch,school','pencil,bag') },
  { name: 'Foldable Travel Bag',             images: img('travel,bag','luggage,light','bag,travel') },

  // ── Accessories ───────────────────────────────────────────────────────
  { name: 'Digital Wrist Watch',             images: img('wristwatch,digital','watch,black','digital,watch') },
  { name: 'Sunglasses UV400',                images: img('sunglasses,fashion','glasses,sun','shades,style') },
  { name: 'Hair Clip Set 12pc',              images: img('hair,clip','hairpin,clip','hair,accessories') },
  { name: 'Metal Key Chain',                 images: img('keychain,metal','keyring,steel','key,chain') },
  { name: 'Leather Wallet Slim',             images: img('wallet,leather','leather,wallet','wallet,slim') },

  // ── Kids ──────────────────────────────────────────────────────────────
  { name: 'Crayons 24 Colors Set',           images: img('crayons,colorful','crayon,art','drawing,colors') },
  { name: "Kids' Cotton Shorts",             images: img('kids,shorts','children,clothing','shorts,colorful') },
  { name: "Kids' Woolen Cap & Gloves Set",   images: img('kids,winter','children,hat','woolen,kids') },
  { name: 'Cartoon Printed Socks 5 Pack',    images: img('kids,socks','cartoon,socks','children,socks') },
  { name: "Kids' Raincoat with Hood",        images: img('kids,raincoat','rain,coat','children,jacket') },

  // ── Mobile Accessories ────────────────────────────────────────────────
  { name: 'Phone Back Cover Case',           images: img('phone,case','mobile,cover','smartphone,case') },
  { name: 'OTG USB Adapter',                 images: img('usb,adapter','usb,connector','adapter,plug') },
  { name: 'Pop Socket Phone Grip',           images: img('phone,grip','popsocket,phone','mobile,grip') },
  { name: 'Car Phone Mount Holder',          images: img('car,mount','phone,car','car,holder') },
  { name: 'Selfie Ring Light Clip',          images: img('ring,light','selfie,light','led,light') },

  // ── Grocery ───────────────────────────────────────────────────────────
  { name: 'Maggi Noodles 12 Pack',           images: img('noodles,food','instant,noodles','bowl,noodles') },
  { name: 'Amul Butter 500g',                images: img('butter,dairy','butter,bread','dairy,yellow') },
  { name: "Lay's Chips Variety Pack",        images: img('chips,snack','potato,chips','snack,packet') },
  { name: 'Tata Tea Premium 250g',           images: img('tea,cup','chai,indian','hot,tea') },
  { name: 'Dairy Milk Chocolate 5 Pack',     images: img('chocolate,bar','dairy,chocolate','sweet,chocolate') },

  // ── Toys ──────────────────────────────────────────────────────────────
  { name: 'Playing Cards Premium Set',       images: img('playing,cards','card,game','deck,cards') },
  { name: "Rubik's Cube 3x3",                images: img('rubik,cube','puzzle,cube','colorful,cube') },
  { name: 'Carrom Board Coins Set',          images: img('board,game','game,coins','carrom,play') },
  { name: 'Magnetic Drawing Board',          images: img('drawing,board','magnetic,draw','kids,draw') },
  { name: 'Bubble Blower Soap Kit',          images: img('bubbles,play','soap,bubbles','kids,outdoor') },

  // ── Men's Clothing ────────────────────────────────────────────────────
  { name: "Men's Basic Cotton Vest 3 Pack",  images: img('men,vest','innerwear,men','cotton,white') },
  { name: "Men's Printed Shorts",            images: img('men,shorts','shorts,casual','mens,clothing') },
  { name: "Men's Pocket Square 3 Pack",      images: img('pocket,square','men,formal','handkerchief,suit') },
  { name: "Men's Ankle Length Socks 6 Pack", images: img('ankle,socks','sports,socks','men,socks') },
  { name: "Men's Boxer Shorts 3 Pack",       images: img('boxer,men','underwear,cotton','men,innerwear') },

  // ── Women's Clothing ──────────────────────────────────────────────────
  { name: "Women's Cotton Kurti",            images: img('kurti,women','ethnic,wear','indian,clothing') },
  { name: "Women's Sports Bra",              images: img('sports,bra','gym,wear','fitness,women') },
  { name: "Women's Ankle Socks 6 Pack",      images: img('women,socks','ankle,socks','ladies,socks') },
  { name: "Women's Printed Leggings",        images: img('leggings,women','tights,gym','women,fitness') },
  { name: "Women's Dupatta Stole",           images: img('dupatta,ethnic','stole,colorful','indian,fabric') },

  // ── Men's Shoes ───────────────────────────────────────────────────────
  { name: "Men's Flip Flops",                images: img('flip,flops','sandals,men','slippers,men') },
  { name: "Men's Canvas Sneakers",           images: img('canvas,sneakers','casual,shoes','men,shoes') },
  { name: "Men's Slip-On Loafers",           images: img('loafer,shoes','slip,on','men,loafer') },
  { name: "Men's Rubber Sandals",            images: img('sandals,rubber','men,slipper','casual,sandals') },
  { name: "Men's Sports Shoes",              images: img('running,shoes','sports,shoe','athletic,shoe') },

  // ── Women's Shoes ─────────────────────────────────────────────────────
  { name: "Women's Ballet Flats",            images: img('ballet,flat','women,shoes','flat,shoes') },
  { name: "Women's Flip Flops",              images: img('women,sandals','ladies,slipper','flip,flop') },
  { name: "Women's Casual Slip-On Shoes",    images: img('women,casual','ladies,shoes','slip,on') },
  { name: "Women's Kolhapuri Sandals",       images: img('sandals,ethnic','indian,sandal','ethnic,footwear') },
  { name: "Women's Running Shoes",           images: img('women,running','ladies,athletic','women,sport') },

  // ── Appliances (this is where the cat images were!) ───────────────────
  { name: 'Night Lamp LED Plug-in',          images: img('led,lamp','night,light','lamp,glow') },
  { name: 'Extension Board 4 Socket',        images: img('power,strip','extension,plug','electric,socket') },
  { name: 'Mosquito Repellent Liquid',       images: img('insect,spray','repellent,spray','spray,bottle') },
  { name: 'Hand Blender 250W',               images: img('kitchen,blender','electric,mixer','blender,appliance') },
  { name: 'Digital Room Thermometer',        images: img('thermometer,digital','temperature,display','room,thermometer') },

  // ── Laptop Accessories ────────────────────────────────────────────────
  { name: 'Laptop Sleeve 15.6 inch',         images: img('laptop,sleeve','laptop,case','laptop,bag') },
  { name: 'Wireless Mouse',                  images: img('wireless,mouse','computer,mouse','mouse,desk') },
  { name: 'USB Hub 4-Port',                  images: img('usb,hub','usb,port','computer,hub') },
  { name: 'Laptop Cooling Pad',              images: img('laptop,cooler','cooling,pad','laptop,fan') },
  { name: 'Keyboard & Mouse Combo',          images: img('keyboard,mouse','computer,keyboard','typing,desk') },
];

async function run() {
  console.log(`Fixing images for ${fixes.length} products...`);
  let ok = 0, fail = 0;
  for (const fix of fixes) {
    const { error } = await s
      .from('products')
      .update({ images: fix.images })
      .eq('name', fix.name);
    if (error) { console.log('FAIL:', fix.name, error.message); fail++; }
    else { process.stdout.write('.'); ok++; }
  }
  console.log(`\nDone! Fixed ${ok} products, ${fail} failed.`);
  process.exit(0);
}
run().catch(console.error);
