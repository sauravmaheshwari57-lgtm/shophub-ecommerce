require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// loremflickr.com gives keyword-matched images — lock= makes them consistent
const img = (kw1, kw2, kw3) => [
  `https://loremflickr.com/800/600/${kw1}?lock=1`,
  `https://loremflickr.com/800/600/${kw2}?lock=2`,
  `https://loremflickr.com/800/600/${kw3}?lock=3`,
];

const fixes = [
  // Electronics
  { name: 'USB Type-C Cable 3m',            images: img('usb,cable,charging','cable,wire,tech','charging,cable,phone') },
  { name: 'Mobile Phone Stand Holder',       images: img('phone,stand,desk','mobile,holder,stand','phone,mount,desk') },
  { name: 'Screen Cleaning Kit',             images: img('screen,cleaning,cloth','microfiber,cloth,clean','screen,wipe,clean') },
  { name: 'Wired Earphones with Mic',        images: img('earphones,wired,music','headphones,earbuds,audio','earphones,mic,music') },
  { name: 'Tempered Glass Screen Protector', images: img('smartphone,screen,glass','phone,screen,protection','mobile,phone,glass') },

  // Fashion
  { name: 'Men Cotton Socks 6 Pack',         images: img('socks,cotton,men','ankle,socks,white','men,socks,pair') },
  { name: 'Cotton Handkerchief 5 Pack',      images: img('handkerchief,cotton,white','fabric,cloth,handkerchief','handkerchief,men') },
  { name: "Women's Scrunchie Set 10pc",      images: img('scrunchie,hair,colorful','hair,band,accessories','scrunchie,women,hair') },
  { name: 'Canvas Belt Unisex',              images: img('belt,canvas,men','waist,belt,fabric','casual,belt,unisex') },
  { name: 'Printed Face Mask 3 Pack',        images: img('face,mask,cloth','mask,colorful,fashion','mask,printed,fabric') },

  // Home & Kitchen
  { name: 'Stainless Steel Spoon Set 6pc',   images: img('spoon,steel,kitchen','cutlery,steel,spoon','kitchen,utensil,steel') },
  { name: 'Kitchen Scrubber 5 Pack',         images: img('scrubber,kitchen,sponge','sponge,cleaning,kitchen','dish,scrub,clean') },
  { name: 'Plastic Airtight Food Container', images: img('food,container,plastic','storage,box,kitchen','airtight,container,food') },
  { name: 'Vegetable Peeler & Grater',       images: img('vegetable,peeler,kitchen','grater,kitchen,tool','kitchen,peeler,cook') },
  { name: 'Dish Washing Liquid 500ml',       images: img('dish,soap,bottle','detergent,cleaning,bottle','dishwash,soap,kitchen') },

  // Sports
  { name: 'Sports Water Bottle 1L',          images: img('water,bottle,sports','gym,bottle,fitness','sport,bottle,drink') },
  { name: 'Resistance Band Set 5pc',         images: img('resistance,band,fitness','exercise,band,gym','workout,band,elastic') },
  { name: 'Skipping Rope Adjustable',        images: img('skipping,rope,jump','jump,rope,fitness','skip,rope,exercise') },
  { name: 'Yoga Mat 6mm',                    images: img('yoga,mat,exercise','yoga,mat,fitness','mat,yoga,purple') },
  { name: 'Sports Grip Gloves',              images: img('gym,gloves,fitness','workout,gloves,hand','sports,gloves,grip') },

  // Books
  { name: 'The Alchemist - Paulo Coelho',    images: img('book,alchemist,reading','novel,book,open','reading,book,story') },
  { name: 'Wings of Fire - APJ Abdul Kalam', images: img('book,biography,reading','novel,inspiration,book','reading,book,study') },
  { name: 'Think and Grow Rich',             images: img('book,success,motivation','business,book,reading','self,help,book') },
  { name: 'English Grammar in Use',          images: img('book,grammar,english','study,book,english','english,education,book') },
  { name: 'Comic Book Collection Vol.1',     images: img('comic,book,marvel','superhero,comic,book','comics,colorful,hero') },

  // Beauty
  { name: 'Vaseline Petroleum Jelly 50ml',   images: img('vaseline,jelly,skin','moisturizer,skin,care','skincare,cream,jar') },
  { name: 'Nivea Lip Balm SPF15',            images: img('lip,balm,tube','lipbalm,chapstick,pink','lip,care,moisturizer') },
  { name: 'Lakme Nail Polish',               images: img('nail,polish,color','nail,art,bottle','nails,polish,beauty') },
  { name: 'Face Wash 100ml',                 images: img('face,wash,cleanser','facial,cleanser,bottle','skincare,face,wash') },
  { name: 'Hair Oil 200ml',                  images: img('hair,oil,bottle','coconut,oil,hair','hair,care,bottle') },

  // Bags
  { name: 'Canvas Tote Shopping Bag',        images: img('tote,bag,canvas','shopping,bag,cloth','canvas,bag,eco') },
  { name: 'Gym Drawstring Bag',              images: img('drawstring,bag,gym','sport,bag,backpack','gym,bag,fitness') },
  { name: 'Jute Eco Bag Large',              images: img('jute,bag,eco','eco,bag,natural','shopping,jute,bag') },
  { name: 'Kids School Pencil Pouch',        images: img('pencil,case,school','pouch,stationery,colorful','pencil,bag,kids') },
  { name: 'Foldable Travel Bag',             images: img('travel,bag,fold','luggage,bag,travel','bag,travel,lightweight') },

  // Accessories
  { name: 'Digital Wrist Watch',             images: img('digital,watch,casio','wristwatch,digital,black','watch,wrist,sport') },
  { name: 'Sunglasses UV400',                images: img('sunglasses,fashion,style','glasses,sun,uv','shades,sunglasses,cool') },
  { name: 'Hair Clip Set 12pc',              images: img('hair,clip,accessories','hairpin,clip,colorful','hair,accessories,clip') },
  { name: 'Metal Key Chain',                 images: img('keychain,metal,steel','keyring,metal,accessory','keys,chain,metal') },
  { name: 'Leather Wallet Slim',             images: img('wallet,leather,slim','leather,wallet,men','wallet,card,slim') },

  // Kids
  { name: 'Crayons 24 Colors Set',           images: img('crayons,colorful,kids','crayon,art,colors','drawing,crayons,child') },
  { name: "Kids' Cotton Shorts",             images: img('kids,shorts,cotton','children,clothing,shorts','kids,pants,summer') },
  { name: "Kids' Woolen Cap & Gloves Set",   images: img('kids,cap,winter','woolen,hat,children','kids,gloves,winter') },
  { name: 'Cartoon Printed Socks 5 Pack',    images: img('kids,socks,cartoon','children,socks,colorful','funny,socks,kids') },
  { name: "Kids' Raincoat with Hood",        images: img('kids,raincoat,rain','children,jacket,waterproof','rain,coat,kids') },

  // Mobiles (accessories)
  { name: 'Phone Back Cover Case',           images: img('phone,case,cover','mobile,cover,protection','smartphone,case,back') },
  { name: 'OTG USB Adapter',                 images: img('usb,adapter,otg','connector,usb,adapter','usb,plug,adapter') },
  { name: 'Pop Socket Phone Grip',           images: img('popsocket,phone,grip','phone,grip,holder','mobile,popsocket,stand') },
  { name: 'Car Phone Mount Holder',          images: img('car,phone,mount','phone,holder,car','car,mount,mobile') },
  { name: 'Selfie Ring Light Clip',          images: img('ring,light,selfie','led,light,photo','selfie,light,ring') },

  // Grocery
  { name: 'Maggi Noodles 12 Pack',           images: img('noodles,instant,bowl','maggi,noodles,food','ramen,noodles,packet') },
  { name: 'Amul Butter 500g',                images: img('butter,dairy,yellow','butter,bread,toast','dairy,butter,spread') },
  { name: "Lay's Chips Variety Pack",        images: img('chips,snack,bag','potato,chips,crisps','snack,chips,packet') },
  { name: 'Tata Tea Premium 250g',           images: img('tea,cup,hot','chai,tea,indian','tea,packet,drink') },
  { name: 'Dairy Milk Chocolate 5 Pack',     images: img('chocolate,dairy,milk','chocolate,bar,sweet','cadbury,chocolate,sweet') },

  // Toys
  { name: 'Playing Cards Premium Set',       images: img('playing,cards,deck','cards,game,poker','card,deck,game') },
  { name: "Rubik's Cube 3x3",                images: img('rubik,cube,colorful','puzzle,cube,brain','rubiks,cube,game') },
  { name: 'Carrom Board Coins Set',          images: img('carrom,board,game','carrom,coins,game','board,game,play') },
  { name: 'Magnetic Drawing Board',          images: img('drawing,board,kids','magnetic,board,draw','kids,drawing,toy') },
  { name: 'Bubble Blower Soap Kit',          images: img('bubble,soap,kids','bubbles,colorful,play','soap,bubble,outdoor') },

  // Mens Clothing
  { name: "Men's Basic Cotton Vest 3 Pack",  images: img('vest,men,cotton','innerwear,men,white','cotton,vest,undershirt') },
  { name: "Men's Printed Shorts",            images: img('men,shorts,casual','shorts,printed,men','gym,shorts,men') },
  { name: "Men's Pocket Square 3 Pack",      images: img('pocket,square,men','handkerchief,suit,formal','men,fashion,formal') },
  { name: "Men's Ankle Length Socks 6 Pack", images: img('men,socks,ankle','sports,socks,men','ankle,socks,pack') },
  { name: "Men's Boxer Shorts 3 Pack",       images: img('men,boxer,shorts','underwear,men,cotton','boxer,innerwear,men') },

  // Womens Clothing
  { name: "Women's Cotton Kurti",            images: img('kurti,indian,women','ethnic,wear,kurti','women,kurta,indian') },
  { name: "Women's Sports Bra",              images: img('sports,bra,women','gym,bra,fitness','women,fitness,sportswear') },
  { name: "Women's Ankle Socks 6 Pack",      images: img('women,socks,ankle','ankle,socks,female','socks,women,cotton') },
  { name: "Women's Printed Leggings",        images: img('leggings,women,printed','tights,women,gym','women,legging,fitness') },
  { name: "Women's Dupatta Stole",           images: img('dupatta,stole,ethnic','women,scarf,indian','stole,colorful,fabric') },

  // Mens Shoes
  { name: "Men's Flip Flops",                images: img('flip,flops,men','sandals,summer,men','slippers,casual,men') },
  { name: "Men's Canvas Sneakers",           images: img('canvas,sneakers,men','casual,shoes,men','men,shoes,canvas') },
  { name: "Men's Slip-On Loafers",           images: img('loafer,shoes,men','slip,on,shoes','men,casual,loafer') },
  { name: "Men's Rubber Sandals",            images: img('sandals,men,rubber','men,slipper,casual','rubber,sandals,men') },
  { name: "Men's Sports Shoes",              images: img('running,shoes,men','sports,shoe,men','men,athletic,shoe') },

  // Womens Shoes
  { name: "Women's Ballet Flats",            images: img('ballet,flat,shoes','women,flat,shoe','ladies,shoes,flat') },
  { name: "Women's Flip Flops",              images: img('women,flip,flop','ladies,sandals,summer','women,slipper,casual') },
  { name: "Women's Casual Slip-On Shoes",    images: img('women,slip,on','ladies,casual,shoes','women,sneaker,casual') },
  { name: "Women's Kolhapuri Sandals",       images: img('kolhapuri,sandals,ethnic','ethnic,sandal,women','indian,footwear,women') },
  { name: "Women's Running Shoes",           images: img('women,running,shoe','ladies,athletic,shoes','women,sport,shoe') },

  // Appliances
  { name: 'Night Lamp LED Plug-in',          images: img('night,lamp,led','plug,lamp,light','led,nightlight,glow') },
  { name: 'Extension Board 4 Socket',        images: img('extension,board,socket','power,strip,socket','electric,extension,plug') },
  { name: 'Mosquito Repellent Liquid',       images: img('mosquito,repellent,liquid','insect,repellent,bottle','mosquito,coil,repellent') },
  { name: 'Hand Blender 250W',               images: img('hand,blender,kitchen','electric,blender,mixer','blender,cook,kitchen') },
  { name: 'Digital Room Thermometer',        images: img('thermometer,digital,room','temperature,meter,digital','thermometer,indoor,display') },

  // Laptop accessories
  { name: 'Laptop Sleeve 15.6 inch',         images: img('laptop,sleeve,bag','laptop,case,carry','laptop,pouch,neoprene') },
  { name: 'Wireless Mouse',                  images: img('wireless,mouse,computer','mouse,laptop,desk','computer,mouse,click') },
  { name: 'USB Hub 4-Port',                  images: img('usb,hub,port','usb,hub,computer','hub,usb,desk') },
  { name: 'Laptop Cooling Pad',              images: img('laptop,cooling,pad','laptop,cooler,fan','cooling,pad,desk') },
  { name: 'Keyboard & Mouse Combo',          images: img('keyboard,mouse,combo','computer,keyboard,mouse','typing,keyboard,desk') },
];

async function run() {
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
