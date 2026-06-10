const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");

const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Order = require("./models/Order");

dotenv.config();

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// ---------------------------------------------------------------------------
// USER DATA  (1 admin + 20 regular users)
// ---------------------------------------------------------------------------

const USER_DATA = [
  { name: "Admin User", email: "admin@shopavenue.com", role: "admin" },
  { name: "Aarav Sharma", email: "aarav.sharma@gmail.com", role: "user" },
  { name: "Priya Mehta", email: "priya.mehta@gmail.com", role: "user" },
  { name: "Rohan Verma", email: "rohan.verma@yahoo.com", role: "user" },
  { name: "Sneha Iyer", email: "sneha.iyer@outlook.com", role: "user" },
  { name: "Karan Patel", email: "karan.patel@gmail.com", role: "user" },
  { name: "Nisha Gupta", email: "nisha.gupta@gmail.com", role: "user" },
  { name: "Vikram Singh", email: "vikram.singh@hotmail.com", role: "user" },
  { name: "Ananya Nair", email: "ananya.nair@gmail.com", role: "user" },
  { name: "Arjun Kapoor", email: "arjun.kapoor@gmail.com", role: "user" },
  { name: "Divya Reddy", email: "divya.reddy@gmail.com", role: "user" },
  { name: "Manish Joshi", email: "manish.joshi@gmail.com", role: "user" },
  { name: "Pooja Desai", email: "pooja.desai@outlook.com", role: "user" },
  { name: "Rahul Chatterjee", email: "rahul.chat@gmail.com", role: "user" },
  { name: "Swati Bhatt", email: "swati.bhatt@gmail.com", role: "user" },
  { name: "Tarun Malhotra", email: "tarun.m@gmail.com", role: "user" },
  { name: "Meera Pillai", email: "meera.pillai@gmail.com", role: "user" },
  { name: "Siddharth Rao", email: "sidrao@gmail.com", role: "user" },
  { name: "Kavya Menon", email: "kavya.menon@gmail.com", role: "user" },
  { name: "Nikhil Dubey", email: "nikhil.dubey@gmail.com", role: "user" },
  { name: "Isha Tiwari", email: "isha.tiwari@yahoo.com", role: "user" },
];

// ---------------------------------------------------------------------------
// CATEGORY DATA  (15 categories)
// ---------------------------------------------------------------------------

const CATEGORY_NAMES = [
  "Electronics",
  "Smartphones & Accessories",
  "Clothing & Apparel",
  "Footwear",
  "Home & Kitchen",
  "Beauty & Personal Care",
  "Books",
  "Sports & Fitness",
  "Toys & Games",
  "Furniture",
  "Jewellery & Watches",
  "Bags & Luggage",
  "Automotive",
  "Health & Wellness",
  "Office Supplies",
];

// ---------------------------------------------------------------------------
// REVIEW POOL
// ---------------------------------------------------------------------------

const REVIEW_TEXTS = [
  {
    rating: 5,
    comment:
      "Absolutely love this product! Exceeded my expectations in every way. Build quality is top-notch and delivery was super fast.",
  },
  {
    rating: 5,
    comment:
      "Best purchase I've made this year. Works exactly as described, packaging was great and it arrived ahead of schedule.",
  },
  {
    rating: 4,
    comment:
      "Really good product for the price. Minor packaging issue on arrival but the item itself is perfect. Would recommend to friends.",
  },
  {
    rating: 4,
    comment:
      "Great quality and fast shipping. I was a bit skeptical at first but it's genuinely impressive. Will definitely buy again.",
  },
  {
    rating: 3,
    comment:
      "Decent product, does what it says. Nothing extraordinary but no complaints either. Delivery took a bit longer than expected.",
  },
  {
    rating: 3,
    comment:
      "It's okay for the price. Does the job but don't expect premium quality. Customer support was helpful when I had a question.",
  },
  {
    rating: 5,
    comment:
      "Phenomenal! My family is in love with it. The quality is outstanding and the price was very reasonable. 10/10 would buy again.",
  },
  {
    rating: 4,
    comment:
      "Solid product overall. Setup was easy and instructions were clear. Looks exactly like the photos. Happy with this purchase.",
  },
  {
    rating: 2,
    comment:
      "Not quite what I expected. The size was slightly off from what was listed. Customer care helped with the return process though.",
  },
  {
    rating: 5,
    comment:
      "Incredible value for money. I've bought many products like this before and this one is by far the best. Highly recommended!",
  },
  {
    rating: 4,
    comment:
      "Very satisfied with this purchase. The material feels premium and durable. Has been working perfectly for the past few weeks.",
  },
  {
    rating: 3,
    comment:
      "Average product. Gets the job done but nothing special. I expected a bit more given the price point, but it's usable.",
  },
];

const getRandomReviews = (userIds, count) => {
  const shuffled = [...REVIEW_TEXTS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map((r) => ({
    user: getRandom(userIds),
    rating: r.rating,
    comment: r.comment,
  }));
};

// ---------------------------------------------------------------------------
// PRODUCT DATA  (100+ products)
// Each entry: { name, description, price, categoryKey, stock, imageUrl, publicId }
// categoryKey maps to CATEGORY_NAMES index
// ---------------------------------------------------------------------------

const PRODUCT_DATA = [
  // ── ELECTRONICS ─────────────────────────────────────────────────────────
  {
    name: "Sony WH-1000XM5 Wireless Headphones",
    description:
      "Experience unparalleled sound quality with the Sony WH-1000XM5, the industry-leading noise-canceling headphones. Equipped with two chips and eight microphones, these headphones deliver exceptional noise cancellation so you can focus on what matters most. The Integrated Processor V1 enables unprecedented noise cancellation and crystal-clear hands-free calling. Enjoy up to 30 hours of battery life with quick charging (3 minutes charge for 3 hours playback). Multipoint connection lets you simultaneously pair with two Bluetooth devices. The lightweight, foldable design and new ultra-soft fit cushions make them comfortable for all-day wear.",
    price: 29990,
    categoryKey: 0,
    stock: 45,
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    publicId: "prod_sony_wh1000xm5",
    hasReviews: true,
  },
  {
    name: "Apple MacBook Air M3 13-inch",
    description:
      "The MacBook Air 13-inch with the M3 chip is impossibly thin, featherlight, and faster than ever. With a fanless design, it's completely silent and runs remarkably cool even under heavy workloads. The Liquid Retina display delivers over a billion colors with incredible brightness and sharpness. Up to 18 hours of battery life means you can work through the entire day and beyond on a single charge. Powered by Apple M3, with up to 24GB unified memory and 2TB SSD storage. Supports up to two external displays when the laptop lid is closed. Available in Midnight, Starlight, Space Gray, and Silver.",
    price: 114900,
    categoryKey: 0,
    stock: 20,
    imageUrl:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80",
    publicId: "prod_macbook_air_m3",
    hasReviews: true,
  },
  {
    name: 'Dell 27" 4K UHD IPS Monitor',
    description:
      "Elevate your visual experience with the Dell 27-inch 4K UHD IPS Monitor. Featuring a stunning 3840 x 2160 resolution with 99% sRGB color coverage, this monitor is perfect for creative professionals, content creators, and gamers alike. The IPS panel delivers accurate, vibrant colors from virtually any angle. With a 60Hz refresh rate, AMD FreeSync support, and 5ms response time, visuals remain fluid and tear-free. Connectivity options include HDMI 2.0, DisplayPort 1.4, and 4 USB-A ports. An ergonomic stand allows tilt, swivel, height adjustment, and pivot for maximum comfort during long working hours.",
    price: 38999,
    categoryKey: 0,
    stock: 18,
    imageUrl:
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80",
    publicId: "prod_dell_4k_monitor",
    hasReviews: false,
  },
  {
    name: "Logitech MX Master 3S Wireless Mouse",
    description:
      "The MX Master 3S is the most advanced Master Series mouse ever. Featuring an 8,000 DPI high-precision sensor that works on any surface — including glass. The MagSpeed electromagnetic scroll wheel lets you scroll through 1,000 lines in a second. Customize your workflow with App-Specific Profiles and remap 7 buttons to fit any application. Connect to up to three devices and switch between them instantly with the Easy-Switch button. With Logi Bolt wireless technology and Bluetooth, you get a stable, secure connection. Up to 70 days of battery life on a full charge, and works even while charging.",
    price: 8995,
    categoryKey: 0,
    stock: 60,
    imageUrl:
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80",
    publicId: "prod_logitech_mx_master3s",
    hasReviews: true,
  },
  {
    name: "Keychron K2 Pro Mechanical Keyboard",
    description:
      "The Keychron K2 Pro is a 75% layout wireless mechanical keyboard with QMK/VIA support for ultimate customization. Built with an aluminum frame and a hot-swappable PCB, you can swap out switches without soldering. Available with Gateron G Pro Red, Brown, or Blue switches to match your typing preference. Connect wirelessly via Bluetooth 5.1 to up to three devices simultaneously or use the USB-C wired mode. White LED backlighting keeps your desk setup clean. Compatible with macOS and Windows with included switch keys. The compact layout saves desk space without sacrificing essential keys.",
    price: 11999,
    categoryKey: 0,
    stock: 35,
    imageUrl:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80",
    publicId: "prod_keychron_k2pro",
    hasReviews: true,
  },
  {
    name: "Portable USB-C 65W GaN Charger",
    description:
      "This ultra-compact 65W GaN (Gallium Nitride) USB-C charger is 60% smaller than standard laptop chargers while delivering the same power output. Supports Power Delivery 3.0, Quick Charge 4.0, and is compatible with MacBook Pro/Air, iPad Pro, iPhone, Samsung Galaxy, Google Pixel, and most USB-C laptops. The intelligent safety system protects against overcharging, overheating, overvoltage, and short circuits. Dual port design allows simultaneous charging of two devices — 45W on port 1 and 20W on port 2. Foldable prongs make it pocket-friendly for travel. Certified by CE, FCC, and RoHS.",
    price: 2499,
    categoryKey: 0,
    stock: 120,
    imageUrl:
      "https://images.unsplash.com/photo-1603539947678-cd3954ed515d?w=800&q=80",
    publicId: "prod_gan_charger_65w",
    hasReviews: true,
  },
  {
    name: "Anker 10000mAh Slim Power Bank",
    description:
      "Never run out of battery with Anker's ultra-slim 10000mAh portable charger. At just 7mm thin — slimmer than most smartphones — it slides effortlessly into your pocket or bag. Equipped with two USB-A ports and one USB-C port, charge up to three devices simultaneously at high speed. PowerIQ 3.0 technology detects your device and delivers the fastest possible charge, up to 22.5W. The built-in LED indicator shows remaining battery percentage at a glance. Durable aircraft-grade aluminum shell provides protection from drops and scratches. Ideal for travel, daily commute, or office use.",
    price: 1999,
    categoryKey: 0,
    stock: 0, // Out of stock
    imageUrl:
      "https://images.unsplash.com/photo-1609592639025-26d4b45c4a09?w=800&q=80",
    publicId: "prod_anker_powerbank",
    hasReviews: true,
  },
  {
    name: "4K Action Camera with Waterproof Case",
    description:
      "Capture every adventure in stunning 4K resolution at 60fps with this feature-packed action camera. The 20MP Sony sensor delivers sharp, vivid images even in low-light conditions. Advanced 6-axis electronic image stabilization ensures silky smooth video even on bumpy terrain. Waterproof up to 40 meters with the included dive case, making it perfect for surfing, snorkeling, and skiing. Supports time-lapse, slow motion (240fps at 1080p), and loop recording modes. Built-in Wi-Fi and Bluetooth allow easy transfer to your smartphone and remote control via the companion app. Includes 2 rechargeable batteries for extended shooting sessions.",
    price: 7499,
    categoryKey: 0,
    stock: 25,
    imageUrl:
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&q=80",
    publicId: "prod_4k_action_cam",
    hasReviews: false,
  },

  // ── SMARTPHONES & ACCESSORIES ───────────────────────────────────────────
  {
    name: "Samsung Galaxy S24 Ultra 256GB",
    description:
      "The Samsung Galaxy S24 Ultra redefines what a smartphone can do. Powered by the Snapdragon 8 Gen 3 for Galaxy, it offers unmatched performance for gaming, multitasking, and AI-powered features. The 6.8-inch Dynamic AMOLED 2X display with 120Hz adaptive refresh rate and 2600 nits peak brightness is stunningly vivid even in direct sunlight. The integrated S Pen lets you write, sketch, and annotate with zero lag. The 200MP main camera with 100x Space Zoom captures every detail with incredible clarity. With a 5000mAh battery and 45W wired super-fast charging, you stay powered longer. Available in Titanium Black, Gray, Violet, and Yellow.",
    price: 129999,
    categoryKey: 1,
    stock: 15,
    imageUrl:
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&q=80",
    publicId: "prod_samsung_s24_ultra",
    hasReviews: true,
  },
  {
    name: "iPhone 15 Pro Max 256GB Natural Titanium",
    description:
      "iPhone 15 Pro Max. Forged in titanium and featuring the groundbreaking A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever. The 6.7-inch Super Retina XDR display with ProMotion 120Hz technology ensures every scroll, swipe, and video looks incredibly fluid. The 48MP main camera with second-generation sensor-shift OIS, Tetraprism periscope zoom, and 5x optical zoom is the most advanced camera system in any iPhone. USB-C with USB 3 speeds allow 4K ProRes video capture directly to external storage. Titanium design makes it the lightest Pro Max model ever made.",
    price: 159900,
    categoryKey: 1,
    stock: 12,
    imageUrl:
      "https://images.unsplash.com/photo-1696446701796-da61225697cc?w=800&q=80",
    publicId: "prod_iphone_15_pro_max",
    hasReviews: true,
  },
  {
    name: "OnePlus 12 5G 256GB Silky Black",
    description:
      "The OnePlus 12 is the ultimate flagship killer, combining top-tier hardware with the clean, fast OxygenOS experience. Powered by Snapdragon 8 Gen 3 with 12GB LPDDR5X RAM for blazing-fast performance. The 6.82-inch LTPO AMOLED display with 1-120Hz adaptive refresh rate and 4500 nits peak brightness is among the best in the industry. The Hasselblad-tuned triple camera system with a 50MP main, 48MP ultrawide, and 64MP periscope telephoto captures professional-grade photos. A massive 5400mAh battery with 100W SUPERVOOC wired and 50W AIRVOOC wireless charging ensures you never run out of power.",
    price: 64999,
    categoryKey: 1,
    stock: 30,
    imageUrl:
      "https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=800&q=80",
    publicId: "prod_oneplus_12",
    hasReviews: true,
  },
  {
    name: "Magsafe Silicone Case for iPhone 15",
    description:
      "Crafted from soft, silky silicone with a microfiber lining inside, this MagSafe case perfectly molds to the curves of your iPhone 15. The built-in magnets align precisely with MagSafe, enabling seamless attachment of MagSafe chargers and accessories. The precision cutouts provide easy access to all ports and buttons. The soft exterior resists scratches and fingerprints. Raised edges protect the display and camera lens from hard surfaces. Tested to protect against drops from all directions. Available in a wide range of seasonal colors that complement your iPhone's finish. Compatible with wireless charging (MagSafe, Qi).",
    price: 3499,
    categoryKey: 1,
    stock: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1586495777744-4e6232bf2571?w=800&q=80",
    publicId: "prod_magsafe_case",
    hasReviews: false,
  },
  {
    name: "Tempered Glass Screen Protector Pack of 3",
    description:
      "This premium 9H hardness tempered glass screen protector offers military-grade protection for your smartphone screen. Ultra-thin at 0.26mm, it preserves the original touch sensitivity and clarity of your display — you won't even notice it's there. The oleophobic anti-fingerprint coating keeps your screen smudge-free and easy to clean. Bubble-free adhesive makes installation simple and foolproof — just align and press. Includes 3 protectors, an alignment frame, cleaning wipes, and dust removal stickers. Compatible with a wide range of popular smartphone models. Edge-to-edge coverage guards even the most vulnerable parts of your screen.",
    price: 299,
    categoryKey: 1,
    stock: 500,
    imageUrl:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80",
    publicId: "prod_tempered_glass_3pk",
    hasReviews: true,
  },
  {
    name: "Wireless Charging Pad 15W Fast Charge",
    description:
      "Charge your Qi-enabled devices effortlessly with this slim, 15W fast wireless charging pad. Supports 15W max output for Samsung Galaxy S series, 12W for Huawei, and 7.5W for iPhone. The intelligent case-friendly design allows charging through cases up to 5mm thick. Multiple protection modes — over-charge, over-heat, over-voltage, and short-circuit protection — keep your device safe. A subtle LED indicator confirms charging status without disturbing your sleep. The non-slip base with anti-scratch coating protects both the pad and your furniture. Comes with a 1.5m braided USB-C cable.",
    price: 1299,
    categoryKey: 1,
    stock: 80,
    imageUrl:
      "https://images.unsplash.com/photo-1586776977607-310e9c725c37?w=800&q=80",
    publicId: "prod_wireless_charger_15w",
    hasReviews: false,
  },

  // ── CLOTHING & APPAREL ───────────────────────────────────────────────────
  {
    name: "Premium Slim-Fit Oxford Shirt",
    description:
      "Elevate your everyday wardrobe with this premium slim-fit Oxford shirt. Crafted from 100% combed cotton with a 2-ply pinpoint weave, it offers exceptional softness that gets better with every wash. The slim fit is tailored for a modern, clean silhouette without restricting movement. Single-button chest pocket, adjustable barrel cuffs, and a curved hem for comfortable tucking or wearing untucked. Button-down collar keeps the look sharp all day. Machine washable and wrinkle-resistant, making it perfect for both office environments and weekend casual looks. Available in White, Blue, Pink, and Navy in sizes S to 3XL.",
    price: 1299,
    categoryKey: 2,
    stock: 150,
    imageUrl:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80",
    publicId: "prod_oxford_shirt",
    hasReviews: true,
  },
  {
    name: "Women's High-Waist Yoga Pants",
    description:
      "Designed for maximum performance and style, these high-waist yoga pants are made from a four-way stretch nylon-spandex blend that moves with you through every pose and workout. The wide waistband sits comfortably at the natural waist and provides full coverage and support without rolling down. Moisture-wicking and quick-dry fabric keeps you cool and comfortable during intense sessions. Hidden waistband pocket is perfect for cards and keys. Flatlock seams prevent chafing and create a smooth silhouette. Squat-proof fabric ensures full opacity. Available in 15+ colors from subtle neutrals to bold patterns in XS to XXL.",
    price: 1799,
    categoryKey: 2,
    stock: 90,
    imageUrl:
      "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800&q=80",
    publicId: "prod_yoga_pants",
    hasReviews: true,
  },
  {
    name: "Classic Denim Jacket Unisex",
    description:
      "A timeless wardrobe staple, this classic denim jacket is made from 12oz heavyweight 100% cotton denim that's built to last. The traditional trucker-style fit features a point collar, dual chest pockets with button flap, side seam pockets, and adjustable waist tabs for a customizable fit. The fabric is pre-washed for a beautifully broken-in look and feel straight out of the box. Pair it over everything from casual tees to floral dresses. Suitable for spring, autumn, and layering in winter. Available in three washes — Light Indigo, Medium Stonewash, and Dark Rinse — in sizes XS to 3XL. Machine washable.",
    price: 2499,
    categoryKey: 2,
    stock: 0, // Out of stock
    imageUrl:
      "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=800&q=80",
    publicId: "prod_denim_jacket",
    hasReviews: true,
  },
  {
    name: "Men's Regular-Fit Chino Trousers",
    description:
      "These versatile chino trousers are a must-have for any modern wardrobe. Made from a comfortable stretch cotton-twill blend (97% cotton, 3% elastane), they offer just the right amount of give for all-day comfort. The regular fit sits at the waist with a straight leg for a clean, classic look that works in both smart-casual and business-casual settings. Two side slash pockets, two back welt pockets, and a zip fly with button closure. Pre-washed for softness. Pair with a crisp shirt for the office or a casual tee for weekends. Available in Khaki, Navy, Olive, Stone, and Charcoal in waist sizes 28 to 40.",
    price: 1499,
    categoryKey: 2,
    stock: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80",
    publicId: "prod_chino_trousers",
    hasReviews: false,
  },
  {
    name: "Women's Floral Wrap Dress",
    description:
      "This effortlessly elegant floral wrap dress is your go-to for everything from beach holidays to garden parties to date nights. Made from a lightweight, breathable viscose fabric that drapes beautifully and feels luxurious against the skin. The adjustable self-tie waist creates a flattering silhouette for all body types. V-neckline adds a touch of sophistication. Short flutter sleeves keep you cool in warm weather. The midi-length hemline hits just below the knee for a timeless, versatile look. Available in three exclusive floral prints — Tropical Bloom, Vintage Rose, and Indigo Garden — in sizes XS to XL.",
    price: 1999,
    categoryKey: 2,
    stock: 70,
    imageUrl:
      "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&q=80",
    publicId: "prod_floral_wrap_dress",
    hasReviews: true,
  },
  {
    name: "Graphic Cotton Oversized T-Shirt",
    description:
      "Express your personality with this premium heavyweight graphic oversized tee. Made from 220GSM 100% ring-spun cotton for a thick, substantial feel that holds its shape wash after wash. The oversized drop-shoulder fit is relaxed and trendy — designed to be worn loose and layered. Screen-printed with fade-resistant, water-based inks for crisp, vibrant graphics that last. Crew neck with ribbed collar. Double-stitched seams on the sleeves and bottom hem for added durability. Pre-shrunk to retain size after washing. A wardrobe staple for streetwear enthusiasts. Available in 12 exclusive graphic designs in sizes S to 3XL.",
    price: 799,
    categoryKey: 2,
    stock: 300,
    imageUrl:
      "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=800&q=80",
    publicId: "prod_oversized_graphic_tee",
    hasReviews: true,
  },

  // ── FOOTWEAR ─────────────────────────────────────────────────────────────
  {
    name: "Nike Air Max 270 Running Shoes",
    description:
      "The Nike Air Max 270 draws design inspiration from the Air Max 93 and Air Max 180 and features Nike's biggest heel Air unit yet for a super-cushioned ride. The foam midsole pairs with the large Air unit to create a soft, lightweight platform that keeps you comfortable all day long. The engineered mesh upper wraps your foot in breathable support that adapts to your movement. A rubber outsole with horizontal lines provides durable traction on a variety of surfaces. Ideal for everyday running, gym sessions, or casual street style. Available in 8 colorways in UK sizes 6 to 12.",
    price: 11995,
    categoryKey: 3,
    stock: 50,
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
    publicId: "prod_nike_air_max_270",
    hasReviews: true,
  },
  {
    name: "Leather Chelsea Boots for Men",
    description:
      "Handcrafted from full-grain genuine leather, these Chelsea boots combine classic style with modern comfort. The traditional elastic side panels allow for easy on-and-off wear without compromising a sleek silhouette. A pull tab at the back ensures effortless wearing. The cushioned insole and padded collar provide all-day comfort, while the durable rubber sole offers reliable grip on wet and dry surfaces. The almond toe and stacked heel give these boots a smart, versatile look — perfect for both formal occasions and weekend casual wear. Each pair is individually quality-checked. Available in Black, Tan, and Cognac in UK sizes 6 to 12.",
    price: 4999,
    categoryKey: 3,
    stock: 40,
    imageUrl:
      "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=800&q=80",
    publicId: "prod_chelsea_boots",
    hasReviews: false,
  },
  {
    name: "Women's Block Heel Sandals",
    description:
      "Step out in style with these sophisticated block heel sandals, designed for comfort and elegance. The wide, 6cm block heel provides stability and ease of walking without sacrificing height. Made from vegan leather with a soft padded footbed and adjustable ankle strap with a gold buckle for a secure, customized fit. The anti-slip rubber outsole ensures you stay on your feet all evening. Versatile enough to pair with casual day outfits or formal evening wear. The minimalist design with clean lines makes these a wardrobe staple that works across seasons. Available in Nude, Black, and Blush Pink in UK sizes 3 to 8.",
    price: 2299,
    categoryKey: 3,
    stock: 55,
    imageUrl:
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80",
    publicId: "prod_block_heel_sandals",
    hasReviews: true,
  },
  {
    name: "Unisex Canvas Slip-On Sneakers",
    description:
      "These lightweight canvas slip-on sneakers are the definition of effortless cool. Made from a breathable cotton canvas upper with a cushioned memory foam insole that molds to the shape of your foot for personalized comfort. The elastic goring on the sides ensures a snug, secure fit without any laces. The vulcanized rubber sole provides excellent grip and flexibility. Perfect for everyday casual wear, travel, and light outdoor activities. Machine washable canvas makes maintenance a breeze. Available in 10 classic and seasonal colors including White, Black, Navy, Red, and Sage Green. UK sizes 4 to 11.",
    price: 1299,
    categoryKey: 3,
    stock: 0, // Out of stock
    imageUrl:
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80",
    publicId: "prod_canvas_slip_on",
    hasReviews: true,
  },
  {
    name: "Trail Running Shoes with Grip Sole",
    description:
      "Conquer any terrain with these high-performance trail running shoes engineered for demanding off-road conditions. The reinforced TPU rock plate protects your feet from sharp stones and uneven surfaces, while the aggressive 5mm lugged rubber outsole delivers maximum traction on mud, gravel, and wet rocks. The breathable mesh upper is treated with a DWR (Durable Water Repellent) coating to fend off light rain and puddles. A padded collar and heel counter provide a secure lockdown fit to prevent hotspots on long runs. The dual-density EVA midsole balances cushioning and responsiveness. Ideal for trail running, hiking, and outdoor adventures. UK sizes 5 to 13.",
    price: 5999,
    categoryKey: 3,
    stock: 35,
    imageUrl:
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80",
    publicId: "prod_trail_running_shoes",
    hasReviews: false,
  },

  // ── HOME & KITCHEN ───────────────────────────────────────────────────────
  {
    name: "Instant Pot Duo 7-in-1 Electric Pressure Cooker 6L",
    description:
      "The Instant Pot Duo is the world's best-selling multi-cooker, combining 7 appliances in 1: pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer. It cooks 70% faster than traditional cooking methods, helping you save time while retaining nutrients and flavor. The 6-liter capacity serves 4 to 6 people, making it perfect for families. 14 built-in smart programs include Soup/Broth, Meat/Stew, Bean/Chili, Poultry, and more. The stainless steel inner pot with a tri-ply bottom ensures even heat distribution. Safety features include overheat protection and a lid-locking system. Dishwasher-safe accessories included.",
    price: 8999,
    categoryKey: 4,
    stock: 40,
    imageUrl:
      "https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&q=80",
    publicId: "prod_instant_pot_6l",
    hasReviews: true,
  },
  {
    name: "Non-Stick Ceramic Cookware Set 10-Piece",
    description:
      "Upgrade your kitchen with this comprehensive 10-piece ceramic non-stick cookware set, designed for healthy and effortless cooking. The Thermolon ceramic non-stick coating is free from PFAS, PFOA, lead, and cadmium — safe for your family and the environment. The hard-anodized aluminum body provides superior heat distribution, eliminating hot spots. Oven safe up to 350°C, induction-compatible, and dishwasher safe. The ergonomic stay-cool handles with silicone grips provide a secure, comfortable hold. Set includes: 20cm frying pan, 26cm frying pan, 20cm saucepan with lid, 24cm sauté pan with lid, 24cm casserole with lid, and a steamer insert.",
    price: 5999,
    categoryKey: 4,
    stock: 25,
    imageUrl:
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80",
    publicId: "prod_ceramic_cookware_10pc",
    hasReviews: true,
  },
  {
    name: "Bosch TrueMixx Pro Mixer Grinder 1000W",
    description:
      "The Bosch TrueMixx Pro Mixer Grinder comes with a powerful 1000W motor with Auto-Adjust technology that automatically adjusts power to ensure consistent grinding performance, even with the toughest ingredients. The FlexiBoost feature provides extra power when needed. Equipped with 4 stainless steel jars — 1.5L liquidizing jar, 1.5L multipurpose jar, 0.8L dry grinding jar, and 0.4L mini jar — to handle every kitchen task. The EasyTouch Control Panel with 3 speed settings and a pulse function gives you complete control. Designed with a 360° Airvents cooling system for longer motor life. 5-year warranty on the motor.",
    price: 4999,
    categoryKey: 4,
    stock: 30,
    imageUrl:
      "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80",
    publicId: "prod_bosch_mixer_grinder",
    hasReviews: true,
  },
  {
    name: "Bamboo Cutting Board Set of 3",
    description:
      "This eco-friendly bamboo cutting board set is an essential for every kitchen. Made from organically grown Moso bamboo — one of the world's fastest-renewing natural resources — these boards are harder than maple and gentler on knife edges. The set includes small (20x30cm), medium (30x40cm), and large (35x50cm) boards for different cooking tasks. Deep juice grooves on one side prevent spills and keep your countertop clean. Each board has non-slip rubber feet for stability during use. Naturally antimicrobial and odor-resistant bamboo resists bacteria growth without chemical treatment. Hand wash recommended. Occasional oiling with food-grade mineral oil maintains the boards in top condition.",
    price: 1199,
    categoryKey: 4,
    stock: 150,
    imageUrl:
      "https://images.unsplash.com/photo-1605522469906-3fe226b356bc?w=800&q=80",
    publicId: "prod_bamboo_cutting_board_3pc",
    hasReviews: false,
  },
  {
    name: "Philips 5000 Series Air Fryer 4.1L",
    description:
      "The Philips 5000 Series Air Fryer uses patented Rapid Air Technology to fry, bake, grill, roast, and reheat your favorite foods with up to 90% less fat than traditional deep frying, giving you crispy results with little to no oil. The 4.1L non-stick basket accommodates a whole chicken or 1.2kg of fries — perfect for family meals. 8 pre-set cooking programs with a digital touchscreen make operation simple. The Keep Warm function maintains your food at the perfect temperature until serving. Dishwasher-safe removable parts make cleaning quick and easy. The QuickClean basket with a non-stick coating is easy to rinse by hand.",
    price: 9999,
    categoryKey: 4,
    stock: 20,
    imageUrl:
      "https://images.unsplash.com/photo-1648745793562-2555d96d56b4?w=800&q=80",
    publicId: "prod_philips_air_fryer_4l",
    hasReviews: true,
  },
  {
    name: "Scented Soy Wax Candle Gift Set",
    description:
      "Transform your living space with this luxury hand-poured soy wax candle gift set. Made from 100% natural soy wax sourced from sustainable US farms, these candles burn cleaner and longer than paraffin alternatives. The cotton-core wicks are free from lead, zinc, and other metals. Each set contains 4 unique fragrances — Sandalwood & Vanilla, Fresh Linen, Eucalyptus Mint, and Black Rose — in elegant amber glass vessels. Each candle provides an 50-hour burn time. The subtle, long-lasting fragrance throw fills a medium-sized room within 30 minutes of lighting. Perfect as a gift or a treat for yourself. Reusable glass jars can be repurposed after use.",
    price: 1599,
    categoryKey: 4,
    stock: 80,
    imageUrl:
      "https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=800&q=80",
    publicId: "prod_soy_candle_set",
    hasReviews: true,
  },

  // ── BEAUTY & PERSONAL CARE ───────────────────────────────────────────────
  {
    name: "Dyson Airwrap Multi-Styler Complete",
    description:
      "The Dyson Airwrap multi-styler is engineered to style different hair types, using air rather than extreme heat to curl, wave, smooth, and dry simultaneously. The Coanda effect — the phenomenon of airflow attracting and wrapping hair around the barrel — creates curls, waves, and volume without clamping. No extreme heat means less damage for all hair types. This Complete edition includes 6 attachments: 40mm and 30mm Airwrap barrels (for creating curls and waves), a Firm smoothing brush, a Soft smoothing brush, a Round volumizing brush, and a Flyaway attachment. Compatible with both 220V and 110V power supplies for global use. Comes with a premium presentation case.",
    price: 44900,
    categoryKey: 5,
    stock: 10,
    imageUrl:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80",
    publicId: "prod_dyson_airwrap",
    hasReviews: true,
  },
  {
    name: "Vitamin C Brightening Face Serum 30ml",
    description:
      "Formulated with a stable, bioavailable 20% L-Ascorbic Acid (Vitamin C) complex, this brightening face serum visibly reduces dark spots, hyperpigmentation, and uneven skin tone with consistent use. The proprietary Vitamin C formula is encapsulated to prevent oxidation, ensuring maximum potency from the first drop to the last. Niacinamide and Hyaluronic Acid work in synergy to hydrate, plump, and strengthen the skin barrier. Dermatologist tested, non-comedogenic, and suitable for all skin types, including sensitive skin. Fragrance-free and paraben-free. Apply 4-5 drops to cleansed skin every morning before moisturizer and SPF. See visible results in 4 weeks.",
    price: 1299,
    categoryKey: 5,
    stock: 100,
    imageUrl:
      "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80",
    publicId: "prod_vitamin_c_serum",
    hasReviews: true,
  },
  {
    name: "Electric Spin Facial Cleansing Brush",
    description:
      "Achieve salon-quality deep cleansing at home with this professional-grade electric facial cleansing brush. The rotating brush head oscillates at 300 RPM, removing 99.5% more dirt, oil, and makeup residue than manual cleansing alone, as proven in clinical tests. The ultra-soft silicone bristles are gentle enough for daily use on sensitive and acne-prone skin. Three speed settings and three interchangeable brush heads — daily cleansing, exfoliating, and sensitive — allow you to customize your skincare routine. The waterproof body is safe for use in the shower. USB magnetic charging provides 2 hours of use on a full charge. Includes a travel case.",
    price: 1999,
    categoryKey: 5,
    stock: 60,
    imageUrl:
      "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&q=80",
    publicId: "prod_facial_cleansing_brush",
    hasReviews: false,
  },
  {
    name: "Men's Grooming Kit 9-Piece",
    description:
      "Everything the modern man needs for a well-groomed appearance, beautifully packaged in a premium leather travel case. This comprehensive 9-piece grooming kit includes: a stainless steel safety razor with 10 blades, shaving brush with handle, beard scissors, mustache comb, nail clipper set, ear and nose hair trimmer, tweezers, and a cuticle pusher. All metal tools are crafted from surgical-grade stainless steel for rust-free durability. The compact leather roll-up case keeps everything organized and is TSA-approved for carry-on luggage. An ideal gift for birthdays, Father's Day, or any occasion. Each item is individually quality-checked.",
    price: 1799,
    categoryKey: 5,
    stock: 45,
    imageUrl:
      "https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&q=80",
    publicId: "prod_mens_grooming_kit",
    hasReviews: true,
  },
  {
    name: "Retinol Anti-Aging Night Cream 50ml",
    description:
      "Wake up to visibly younger-looking skin with this high-performance retinol night cream. Formulated with 0.5% encapsulated retinol — the gold standard in anti-aging skincare — it works while you sleep to speed up skin cell renewal, boost collagen production, and fade fine lines, wrinkles, and age spots. The encapsulation technology releases retinol gradually to minimize irritation, making it suitable even for those new to retinoids. A rich blend of Shea Butter, Ceramides, and Peptides deeply moisturizes and repairs the skin barrier for a plump, smooth texture by morning. Fragrance-free, non-comedogenic, and dermatologist-tested. Suitable for ages 30+.",
    price: 2499,
    categoryKey: 5,
    stock: 0, // Out of stock
    imageUrl:
      "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=800&q=80",
    publicId: "prod_retinol_night_cream",
    hasReviews: true,
  },

  // ── BOOKS ────────────────────────────────────────────────────────────────
  {
    name: "Atomic Habits by James Clear (Paperback)",
    description:
      "The #1 New York Times bestseller and a global phenomenon with over 15 million copies sold. 'Atomic Habits' by James Clear offers a proven framework for improving every day. Clear is one of the world's leading experts on habit formation, and in this riveting book, he reveals practical strategies that will teach you exactly how to form good habits, break bad ones, and master the tiny behaviors that lead to remarkable results. If you're having trouble changing your habits, the problem isn't you — the problem is your system. Drawing on the most proven ideas from biology, psychology, and neuroscience, Clear explains how tiny changes in behavior can yield astonishing results.",
    price: 499,
    categoryKey: 6,
    stock: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
    publicId: "prod_atomic_habits",
    hasReviews: true,
  },
  {
    name: "The Psychology of Money by Morgan Housel",
    description:
      "Doing well with money isn't necessarily about what you know. It's about how you behave. And behavior is hard to teach, even to really smart people. In 'The Psychology of Money,' award-winning author Morgan Housel shares 19 short stories exploring the strange ways people think about money and teaches you how to make better sense of one of life's most important topics. The book offers a fascinating framework for understanding your own relationship with money, making smarter financial decisions, and achieving financial independence by focusing on behavior rather than knowledge. Required reading for everyone from first-time investors to seasoned finance professionals.",
    price: 449,
    categoryKey: 6,
    stock: 150,
    imageUrl:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80",
    publicId: "prod_psychology_of_money",
    hasReviews: true,
  },
  {
    name: "Deep Work by Cal Newport (Hardcover)",
    description:
      "One of the most valuable skills in our increasingly distracted economy is the ability to perform 'deep work' — the ability to focus without distraction on cognitively demanding tasks. Cal Newport, a Georgetown University computer science professor and bestselling author, argues that this skill is becoming increasingly rare at exactly the same time it is becoming increasingly valuable in the knowledge economy. Those who can cultivate this skill and make it the core of their working lives will thrive. A welcome counterpoint to the increasing noise of digital life, 'Deep Work' is a must-read for anyone seeking focused success in a distracted world.",
    price: 599,
    categoryKey: 6,
    stock: 80,
    imageUrl:
      "https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=800&q=80",
    publicId: "prod_deep_work",
    hasReviews: false,
  },
  {
    name: "Zero to One by Peter Thiel (Paperback)",
    description:
      "The next Bill Gates will not build an operating system. The next Larry Page or Sergey Brin won't make a search engine. If you are copying these guys, you aren't learning from them. In 'Zero to One,' legendary entrepreneur and investor Peter Thiel shows how we can find singular ways to create those new things. Based on his notes from a famous Stanford class on startups, this book delivers consistently thought-provoking insights on how to build companies that create new things. Thiel begins with the counterintuitive premise that we live in an age of technological stagnation, even if we're too distracted by shiny mobile devices to notice.",
    price: 399,
    categoryKey: 6,
    stock: 120,
    imageUrl:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&q=80",
    publicId: "prod_zero_to_one",
    hasReviews: true,
  },
  {
    name: "The Alchemist by Paulo Coelho (Collector's Edition)",
    description:
      "A beautiful collector's edition of Paulo Coelho's masterpiece, featuring a full-cloth hardcover binding, ribbon marker, and exclusive foreword by the author. 'The Alchemist' is a timeless story of following your dreams, listening to your heart, and reading the omens strewn along life's path. At its heart is Santiago, an Andalusian shepherd boy who yearns to travel in search of a worldly treasure as extravagant as any ever found. The story of the treasures Santiago finds along the way teaches us, as only a few stories have done, about the essential wisdom of listening to our hearts, and above all, following our dreams.",
    price: 799,
    categoryKey: 6,
    stock: 60,
    imageUrl:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80",
    publicId: "prod_alchemist_collectors",
    hasReviews: true,
  },

  // ── SPORTS & FITNESS ─────────────────────────────────────────────────────
  {
    name: "Adjustable Dumbbell Set 2.5kg–25kg",
    description:
      "Replace an entire rack of dumbbells with this innovative adjustable dumbbell set. Using a simple dial mechanism, you can switch between 15 weight increments from 2.5kg to 25kg per dumbbell in seconds. The durable ABS plastic weight plates house cast iron cores for a compact, balanced feel. The ergonomic contoured handle with a non-slip grip is comfortable for all exercises — from bicep curls and shoulder presses to lunges and rows. Includes a storage tray for safe, organized placement when not in use. Compatible with standard weight benches and squat racks. A full home gym solution that saves space and money. Backed by a 2-year manufacturer's warranty.",
    price: 14999,
    categoryKey: 7,
    stock: 20,
    imageUrl:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80",
    publicId: "prod_adjustable_dumbbell_25kg",
    hasReviews: true,
  },
  {
    name: "Professional Yoga Mat 6mm Non-Slip",
    description:
      "This professional-grade yoga mat is designed to support your practice on every level. Made from eco-friendly natural tree rubber with a closed-cell surface, it is moisture-resistant, odor-resistant, and provides an exceptional non-slip grip — even when wet. The 6mm thickness offers the ideal balance of cushioning for your joints and stability for balance poses. Alignment lines and body position markers are subtly printed in non-toxic inks to help you achieve proper form. Lightweight at just 1.5kg with included carry strap for easy transport to the studio or park. Measures 183 x 61cm. Available in 8 colors. Free from harmful plasticizers and rubber accelerators.",
    price: 1999,
    categoryKey: 7,
    stock: 100,
    imageUrl:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80",
    publicId: "prod_yoga_mat_6mm",
    hasReviews: true,
  },
  {
    name: "Resistance Bands Set of 5 with Handles",
    description:
      "Build strength, improve flexibility, and rehabilitate injuries with this complete 5-piece resistance band set. The bands range in resistance from 5kg to 40kg, color-coded for easy identification — Yellow (5-15kg), Red (10-25kg), Black (15-30kg), Purple (20-35kg), Green (25-40kg). Made from 100% natural latex that is snap-resistant and skin-friendly. The set includes comfortable foam-padded handles, ankle straps, a door anchor, and a carry bag for convenience. Suitable for home workouts, physical therapy, stretching, pull-up assistance, and travel. Can be stacked for even greater resistance. Instructions booklet with 30 exercise guides included.",
    price: 999,
    categoryKey: 7,
    stock: 180,
    imageUrl:
      "https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800&q=80",
    publicId: "prod_resistance_bands_5pc",
    hasReviews: false,
  },
  {
    name: "Smart Fitness Tracker Band with SpO2",
    description:
      "Take control of your health with this feature-packed smart fitness tracker. The 1.47-inch full-color AMOLED display with always-on mode and 500 nits brightness is easy to read in any lighting condition. Track heart rate 24/7, blood oxygen (SpO2) levels, sleep quality, stress levels, and menstrual cycles with clinical-grade accuracy. 100+ workout modes automatically detect popular exercises like running, cycling, swimming, and more. IP68 waterproof rating makes it safe for swimming and showering. Built-in GPS provides precise route tracking without your phone. 14-day battery life with typical use. Syncs with both iOS and Android via the companion health app.",
    price: 3999,
    categoryKey: 7,
    stock: 65,
    imageUrl:
      "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&q=80",
    publicId: "prod_fitness_tracker_spo2",
    hasReviews: true,
  },
  {
    name: "Whey Protein Isolate 2kg Chocolate",
    description:
      "Fuel your fitness goals with this premium whey protein isolate, the gold standard in protein supplementation. Each serving delivers 27g of ultra-pure protein with over 6g of BCAAs and less than 1g of fat and carbohydrates. Cold-processed micro-filtration preserves all the natural protein fractions including immunoglobulins and lactoferrin for superior bioavailability. No artificial colors, fillers, or proprietary blends — only clean nutrition you can trust. Third-party lab-tested for banned substances and heavy metals. The rich Belgian chocolate flavor is delicious on its own with water or milk, or add it to smoothies and recipes. Available in 10 flavors. 80 servings per 2kg pack.",
    price: 3499,
    categoryKey: 7,
    stock: 0, // Out of stock
    imageUrl:
      "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800&q=80",
    publicId: "prod_whey_protein_2kg",
    hasReviews: true,
  },
  {
    name: "Jump Rope Speed Cable Skipping Rope",
    description:
      "Train like a professional boxer with this high-speed cable jump rope designed for intense cardio and double-unders. The 3mm steel cable coated in PVC provides minimal air resistance for lightning-fast rotations, while the sealed ball bearing handles ensure frictionless spinning without tangles. The ergonomic foam-padded aluminum handles absorb vibration and provide a secure, comfortable grip even with sweaty hands. Fully adjustable length from 2.4m to 3.1m to suit any height. Lightweight at just 120g — ideal for travel workouts. Improves cardiovascular fitness, coordination, agility, and burns up to 1000 calories per hour. Includes a carry pouch and length adjustment tool.",
    price: 599,
    categoryKey: 7,
    stock: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1434596922112-19c563067271?w=800&q=80",
    publicId: "prod_speed_jump_rope",
    hasReviews: false,
  },

  // ── TOYS & GAMES ─────────────────────────────────────────────────────────
  {
    name: "LEGO Technic Land Rover Defender 2573 Pieces",
    description:
      "Experience the engineering excellence of the iconic Land Rover Defender with this ultimate LEGO Technic build. This 1:8 scale replica features a working V8 engine with moving pistons, an independent suspension system, a 4-speed sequential gearbox with high-low range transfer box, portal axles, and winch — all authentic details that mirror the real vehicle. The detailed exterior captures every curve and feature of the Defender's distinctive silhouette. With 2,573 pieces, this challenging build is recommended for ages 18 and up and takes approximately 18 hours to complete. The finished model measures 42cm long, 22cm wide, and 23cm high. An impressive display piece and a rewarding building experience.",
    price: 24999,
    categoryKey: 8,
    stock: 15,
    imageUrl:
      "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80",
    publicId: "prod_lego_land_rover",
    hasReviews: true,
  },
  {
    name: "Remote Control Off-Road Monster Truck 1:10",
    description:
      "Take on any terrain with this high-performance 1:10 scale remote control monster truck. The brushless electric motor delivers blistering speeds of up to 60 km/h, while the 4-wheel drive system with independent suspension ensures maximum traction and control on sand, gravel, mud, and grass. The waterproof electronics allow for wet-weather operation and puddle splashing without worry. Full-metal gear differentials and oil-filled shock absorbers handle serious jumps and drops. The included 7.4V 2200mAh LiPo battery provides 30 minutes of run time and charges fully in 3 hours. Controllable up to 80 meters with the 2.4GHz radio transmitter. Suitable for ages 14+.",
    price: 7999,
    categoryKey: 8,
    stock: 25,
    imageUrl:
      "https://images.unsplash.com/photo-1532009877282-3340270e0529?w=800&q=80",
    publicId: "prod_rc_monster_truck",
    hasReviews: true,
  },
  {
    name: "Catan Board Game — Base Edition",
    description:
      "The legendary Catan is the world's best-selling modern board game that has introduced millions of people to the joys of strategic social gaming. In Catan, you and your fellow players are settlers, each trying to build and develop holdings while trading and acquiring resources on an island of unique hexagonal tiles. Points are accumulated by building settlements, cities, and roads, the longest road, or the largest army. Every game is different thanks to the modular board that creates a unique island landscape each time. Suitable for 3 to 4 players, ages 10 and up. Average play time is 75 to 120 minutes. Includes 6 expansions for up to 6 players (sold separately).",
    price: 2999,
    categoryKey: 8,
    stock: 50,
    imageUrl:
      "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=800&q=80",
    publicId: "prod_catan_base",
    hasReviews: true,
  },
  {
    name: "Wooden Montessori Educational Toy Set for Toddlers",
    description:
      "This beautifully crafted wooden Montessori toy set is designed to stimulate cognitive development, fine motor skills, and hand-eye coordination in children aged 1 to 3 years. The set includes 6 different learning activities: shape sorter, color-matching stacker, xylophone, bead maze, peg puzzle, and stacking rings — all in a single compact wooden frame. Made from sustainably sourced rubberwood with non-toxic, child-safe water-based paints and smooth, rounded edges for complete safety. Free from BPA, phthalates, and other harmful chemicals. Each activity encourages independent problem-solving, cause-and-effect learning, and sensory exploration. A meaningful gift that grows with your child.",
    price: 1799,
    categoryKey: 8,
    stock: 70,
    imageUrl:
      "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&q=80",
    publicId: "prod_montessori_set",
    hasReviews: false,
  },

  // ── FURNITURE ─────────────────────────────────────────────────────────────
  {
    name: "Ergonomic Mesh Office Chair with Lumbar Support",
    description:
      "Designed for professionals who spend long hours at their desks, this ergonomic office chair provides exceptional support and comfort. The breathable 3D mesh backrest with adjustable lumbar support promotes proper spinal alignment and prevents back fatigue. The 4D adjustable armrests move up, down, forward, backward, and inward/outward to reduce shoulder and neck strain. A synchronized tilt mechanism with 5 lockable positions lets you recline to your preferred angle. Seat height is adjustable from 43cm to 53cm with a pneumatic gas lift cylinder. The wide, contoured seat with high-density foam cushion distributes weight evenly. Supports up to 150kg. BIFMA certified. 3-year warranty.",
    price: 18999,
    categoryKey: 9,
    stock: 15,
    imageUrl:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
    publicId: "prod_ergonomic_chair",
    hasReviews: true,
  },
  {
    name: "Solid Wood Sheesham Coffee Table",
    description:
      "Handcrafted by skilled artisans, this solid Sheesham (Indian Rosewood) coffee table brings natural warmth and character to any living room. Every table is unique, with its own distinct grain pattern and natural color variation ranging from golden brown to deep chocolate. The thick 5cm slab top provides a robust, spacious surface, while the sturdy, hand-carved crossed-leg base ensures stability. A subtle teak oil finish protects the wood and enhances its natural luster. Dimensions: 120cm L × 60cm W × 45cm H. Arrives partially assembled with all hardware included. Weight capacity: 80kg. Easy to clean with a damp cloth. A piece that will outlast generations.",
    price: 12999,
    categoryKey: 9,
    stock: 8,
    imageUrl:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
    publicId: "prod_sheesham_coffee_table",
    hasReviews: false,
  },
  {
    name: "3-Seater Fabric Sectional Sofa L-Shape",
    description:
      "Transform your living room with this contemporary L-shaped sectional sofa that combines style, comfort, and practicality. The deep-seated design with high-density foam cushions and a solid hardwood frame provides lasting comfort and structural integrity. The durable, stain-resistant woven fabric upholstery is both practical for everyday family life and elegant enough for guests. Modular design allows you to configure it as a corner sofa or two separate sofas. Removable and washable cushion covers make maintenance easy. Includes a pull-out storage ottoman for extra seating or bedding storage. Available in Charcoal Grey, Beige, and Navy Blue. Overall dimensions: 280cm × 180cm. Weight capacity: 400kg.",
    price: 39999,
    categoryKey: 9,
    stock: 5,
    imageUrl:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
    publicId: "prod_sectional_sofa",
    hasReviews: true,
  },
  {
    name: "Foldable Study Table with Bookshelf",
    description:
      "A perfect space-saving solution for small apartments and student rooms, this foldable study table with an integrated bookshelf is both functional and stylish. The MDF tabletop with melamine laminate is scratch-resistant and easy to wipe clean. The open bookshelf unit fits 20+ standard paperback books. When not in use, the table folds flat against the bookshelf for a space saving of 70%. The 2cm thick tabletop provides a stable, wobble-free writing surface. Measures 100cm W × 50cm D × 135cm H when fully open. Sturdy steel legs with rubber feet protect your floor. Maximum tabletop load: 50kg. Assembly time: approximately 30 minutes with included tools.",
    price: 5999,
    categoryKey: 9,
    stock: 30,
    imageUrl:
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=80",
    publicId: "prod_foldable_study_table",
    hasReviews: true,
  },
  {
    name: "Wall-Mounted Floating Shelves Set of 3",
    description:
      "Maximize your vertical space with these minimalist floating wall shelves. Crafted from solid pine wood with a smooth, lacquered finish in White and Natural Oak, they complement a wide variety of interior styles — from Scandinavian to industrial. The invisible bracket mounting system creates a seamless floating look. Includes a spirit-level guide, wall anchors, and screws for easy installation on both drywall and masonry walls. The three shelves measure 60cm, 80cm, and 100cm in length — perfect for books, plants, photo frames, and decorative objects. Weight capacity: 25kg per shelf. Wall-fixings are tested to hold 3x the stated capacity.",
    price: 2499,
    categoryKey: 9,
    stock: 60,
    imageUrl:
      "https://images.unsplash.com/photo-1622372738946-62e02505feb3?w=800&q=80",
    publicId: "prod_floating_shelves_3pc",
    hasReviews: false,
  },

  // ── JEWELLERY & WATCHES ──────────────────────────────────────────────────
  {
    name: "Fossil Gen 6 Smartwatch 44mm",
    description:
      "The Fossil Gen 6 smartwatch is powered by Snapdragon Wear 4100+ platform — a quantum leap in smartwatch performance that makes apps launch faster, workouts track better, and your overall experience smoother. Wear OS 3 by Google brings Google apps and services right to your wrist. Track daily health stats including heart rate, SpO2, sleep, and activity. Respond to messages, play Spotify, use Google Pay, and access Google Assistant hands-free. The 44mm stainless steel case with sapphire crystal glass and 3ATM water resistance is built for everyday life. Enjoy 24+ hours of battery life with smart battery modes. Interchangeable 22mm silicone and leather strap options available.",
    price: 19995,
    categoryKey: 10,
    stock: 20,
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    publicId: "prod_fossil_gen6",
    hasReviews: true,
  },
  {
    name: "925 Sterling Silver Minimalist Chain Necklace",
    description:
      "This delicate and versatile sterling silver chain necklace is a timeless addition to any jewellery collection. Made from solid 925 sterling silver with a high-polish finish that catches the light beautifully. The 2mm cable chain is lightweight and sits elegantly at the collarbone. A lobster claw clasp with a 5cm extension chain allows for adjustable length from 40cm to 45cm, making it suitable for all necklines. Tarnish-resistant with proper care — store in the provided anti-tarnish pouch when not wearing. Nickel-free and hypoallergenic, making it suitable for sensitive skin. A minimalist design that layers beautifully with other necklaces. Comes in a premium gift box.",
    price: 1299,
    categoryKey: 10,
    stock: 120,
    imageUrl:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
    publicId: "prod_silver_chain_necklace",
    hasReviews: true,
  },
  {
    name: "Titanium Automatic Mechanical Watch",
    description:
      "This premium titanium automatic mechanical watch is a showcase of horological craftsmanship. The self-winding movement with a 42-hour power reserve eliminates the need for batteries — it powers itself through the natural motion of your wrist. The 42mm brushed titanium case is hypoallergenic, extraordinarily lightweight, and 3x harder than stainless steel. The exhibition caseback lets you admire the intricate movement through sapphire crystal glass. Features include date display, luminous hands and indices for low-light visibility, and 100m water resistance. The titanium bracelet with deployant clasp is precision-engineered for comfort and security. A refined dress watch for the discerning collector.",
    price: 24999,
    categoryKey: 10,
    stock: 10,
    imageUrl:
      "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&q=80",
    publicId: "prod_titanium_auto_watch",
    hasReviews: false,
  },
  {
    name: "Gold-Plated Hoop Earrings Set of 3",
    description:
      "This versatile set of three hoop earrings in graduated sizes lets you express your style in multiple ways — wear them individually, stacked, or mix and match across both ears. Crafted from surgical-grade stainless steel with an 18K gold vermeil plating (3 microns thick) for long-lasting color that won't chip, tarnish, or cause allergic reactions. The three sizes — 20mm, 30mm, and 40mm — cover every occasion from subtle everyday wear to statement evening looks. Lightweight at just 2g per pair, they're comfortable for all-day wearing. Click-lock closure ensures secure, hassle-free wear. Waterproof: safe to wear while swimming and showering. Presented in a premium recycled cardboard gift box.",
    price: 899,
    categoryKey: 10,
    stock: 150,
    imageUrl:
      "https://images.unsplash.com/photo-1629224316810-9d8805b95e76?w=800&q=80",
    publicId: "prod_gold_hoop_earrings_3pc",
    hasReviews: true,
  },

  // ── BAGS & LUGGAGE ───────────────────────────────────────────────────────
  {
    name: "Samsonite Spinner Hardshell Carry-On 55cm",
    description:
      "Travel smarter with the Samsonite Spinner carry-on, engineered for frequent flyers who demand both durability and style. The Curv shell material is lighter and stronger than standard polycarbonate, resisting the inevitable bumps and knocks of travel. Four multi-directional spinner wheels glide effortlessly in any direction, reducing arm strain through long airport corridors. The TSA-approved combination lock protects your belongings, while the fully lined interior with cross straps and a wet pocket keeps everything organized. Meets IATA carry-on regulations for most major airlines. Dimensions: 55 × 40 × 20cm. Weight: 2.3kg. 10-year warranty. Available in 8 colors.",
    price: 14999,
    categoryKey: 11,
    stock: 25,
    imageUrl:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
    publicId: "prod_samsonite_carry_on",
    hasReviews: true,
  },
  {
    name: "Leather Backpack for Work and Travel",
    description:
      "This handcrafted genuine leather backpack seamlessly blends premium craftsmanship with modern functionality. The full-grain vegetable-tanned leather develops a beautiful patina over time, making each bag uniquely yours. The padded 15.6-inch laptop compartment fits most laptops with room to spare. A dedicated tablet sleeve, organizer section with multiple card slots, pen holders, and key ring keep your essentials in order. Hidden anti-theft pocket on the back panel secures valuables. YKK zipper hardware and reinforced stress points ensure longevity. Ergonomic padded shoulder straps with a sternum strap distribute weight comfortably. Capacity: 25L. Available in Brown, Black, and Cognac.",
    price: 7999,
    categoryKey: 11,
    stock: 30,
    imageUrl:
      "https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=800&q=80",
    publicId: "prod_leather_backpack",
    hasReviews: true,
  },
  {
    name: "Canvas Tote Bag with Zipper Closure",
    description:
      "This roomy, eco-friendly canvas tote is the only everyday bag you need. Made from 12oz heavy-duty natural cotton canvas that is machine washable and gets softer with every use. The secure zippered top closure keeps your belongings safe on busy commutes and in crowds. Internal zippered pocket and two slip pockets keep small items organized. Reinforced handles with metal rings are comfortable for hand-carry or shoulder use and rated for 20kg loads. The bottom has a rigid cardboard insert for structure, easily removable for washing. Measures 40cm W × 35cm H × 15cm D. Available in 8 colors and patterns including Natural, Black, Navy, and Stripe.",
    price: 799,
    categoryKey: 11,
    stock: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80",
    publicId: "prod_canvas_tote",
    hasReviews: false,
  },
  {
    name: "Anti-Theft Crossbody Bag for Travel",
    description:
      "Purpose-built for safe travel in crowded destinations, this anti-theft crossbody bag incorporates hidden security features that keep your valuables protected without looking like a travel bag. Cut-resistant body fabric and locking zippers prevent slash-and-grab theft. RFID-blocking pockets protect credit cards and passports from electronic pickpocketing. A lockable main compartment, water bottle pocket, and easy-access front pockets provide practical organization. The adjustable strap is fitted with a steel cable core and locking clasp for extra security when hooked to a chair or railing. Waterproof ripstop nylon is lightweight and rugged. Available in Black and Slate Grey.",
    price: 2999,
    categoryKey: 11,
    stock: 0, // Out of stock
    imageUrl:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
    publicId: "prod_anti_theft_crossbody",
    hasReviews: true,
  },

  // ── AUTOMOTIVE ──────────────────────────────────────────────────────────
  {
    name: "Michelin Pilot Sport 4 Tyre 205/55 R16",
    description:
      "The Michelin Pilot Sport 4 is a high-performance summer tyre engineered for sports saloons and hatchbacks that demand exceptional grip, precise steering response, and long tread life. The innovative Bi-Compound tread features a softer compound on the outer shoulder for cornering grip and a harder compound on the inner shoulder for straight-line stability — delivering the best of both worlds. The new Variable Contact Patch 2.0 technology provides a constant footprint shape under braking, acceleration, and cornering. Dynamic Response Technology reinforces the tyre structure for immediate, precise steering feedback. Wet braking performance is 2 metres shorter than the leading competitor. Available in a full range of sizes.",
    price: 9999,
    categoryKey: 12,
    stock: 30,
    imageUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    publicId: "prod_michelin_pilot_sport4",
    hasReviews: false,
  },
  {
    name: "Dash Cam Front and Rear 4K + 1080p",
    description:
      "Protect yourself on the road with this dual-channel 4K front and 1080p rear dash camera system. The front camera captures in stunning 4K UHD resolution at 30fps for crystal-clear license plate recognition even at speed, while the wide 140° field of view ensures full lane coverage. The rear camera provides comprehensive rear and interior coverage. Sony STARVIS night vision sensors deliver exceptional low-light performance. The built-in GPS records your speed and exact location for every incident. 24-hour parking mode uses motion-triggered recording when the car is parked. Wi-Fi connectivity allows instant clip review on the companion smartphone app. Loop recording over the 256GB MicroSD card (included) ensures continuous coverage.",
    price: 7499,
    categoryKey: 12,
    stock: 20,
    imageUrl:
      "https://images.unsplash.com/photo-1617347454431-f49d7ff5c3b1?w=800&q=80",
    publicId: "prod_dual_dash_cam",
    hasReviews: true,
  },
  {
    name: "Car Vacuum Cleaner Cordless 12V 150W",
    description:
      "Keep your car's interior spotless with this powerful cordless car vacuum cleaner. The 150W motor generates 18kPa of strong suction that effortlessly tackles crumbs, dirt, pet hair, and fine dust from all surfaces. The 2500mAh lithium-ion battery provides 30 minutes of cordless run time on a single 4-hour charge, or operate it continuously via the included 12V car socket adapter. The flexible extension hose and 6 specialized attachments — crevice tool, brush head, fabric tool, dust brush, wide nozzle, and mini motorized brush — clean every nook and cranny. The washable HEPA filter captures 99.97% of fine particles. Compact, lightweight design for easy storage in the boot.",
    price: 2999,
    categoryKey: 12,
    stock: 50,
    imageUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    publicId: "prod_car_vacuum",
    hasReviews: true,
  },

  // ── HEALTH & WELLNESS ────────────────────────────────────────────────────
  {
    name: "Omron HEM-7140L1 Blood Pressure Monitor",
    description:
      "Take charge of your cardiovascular health with the Omron HEM-7140L1, a clinically validated upper arm blood pressure monitor. Clinically validated for accuracy meeting ESH (European Society of Hypertension) standards. The IntelliSense technology automatically inflates to the ideal pressure for a comfortable, accurate reading every time. Advanced Averaging mode calculates the average of up to 3 measurements for a more reliable result. Stores 60 readings in memory with date and time stamps to track trends over time. The large, backlit LCD display is easy to read. The wide-range cuff fits arm circumferences from 22cm to 42cm. Powered by 4 AA batteries with up to 1,400 measurements per set. 5-year warranty.",
    price: 2999,
    categoryKey: 13,
    stock: 40,
    imageUrl:
      "https://images.unsplash.com/photo-1631651364684-4e5d3e9c1e9c?w=800&q=80",
    publicId: "prod_omron_bp_monitor",
    hasReviews: true,
  },
  {
    name: "Digital Bluetooth Smart Scale with BMI",
    description:
      "This precision digital smart scale measures 13 body composition metrics including weight, BMI, body fat percentage, muscle mass, visceral fat, bone density, hydration level, and metabolic age. The high-accuracy ITO coating on all four electrodes ensures consistent, precise measurements. The large 5.5-inch tempered glass platform with LED display is easy to read in any lighting. Syncs automatically via Bluetooth 5.0 to the companion app (iOS and Android) that tracks your trends over time with beautiful graphs. Supports unlimited user profiles — the scale identifies each person automatically. Can also sync with Apple Health, Google Fit, and Fitbit. Capacity: 180kg. Resolution: 50g.",
    price: 1999,
    categoryKey: 13,
    stock: 80,
    imageUrl:
      "https://images.unsplash.com/photo-1519415943484-9fa1873496d4?w=800&q=80",
    publicId: "prod_smart_scale_bmi",
    hasReviews: false,
  },
  {
    name: "Jade Roller & Gua Sha Facial Tool Set",
    description:
      "This authentic jade roller and gua sha set is a centuries-old beauty ritual reimagined for modern skincare. Made from 100% genuine natural jade stone — each set is unique due to the stone's natural veining. The dual-ended jade roller features a large 45mm roller for cheeks, forehead, and neck, and a small 25mm roller for under-eyes and nose. Regular use reduces facial puffiness and promotes lymphatic drainage, resulting in a lifted, more sculpted appearance. The heart-shaped gua sha tool is sculpted to follow the natural contours of the face for effective facial massage. Use with your favorite serum or facial oil for enhanced absorption. Comes in a premium bamboo storage box.",
    price: 899,
    categoryKey: 13,
    stock: 90,
    imageUrl:
      "https://images.unsplash.com/photo-1556228578-8032b1a42df9?w=800&q=80",
    publicId: "prod_jade_roller_set",
    hasReviews: true,
  },
  {
    name: "Aromatherapy Himalayan Salt Diffuser",
    description:
      "Create a sanctuary of calm with this elegant Himalayan salt diffuser that combines the benefits of aromatherapy, chromotherapy, and halotherapy. Crafted from a solid chunk of authentic Pakistani Himalayan pink salt with a carved interior chamber for the LED light source and water reservoir. Add up to 200ml of water and a few drops of essential oil for up to 8 hours of continuous, whisper-quiet ultrasonic diffusion. 7 cycling LED colors create a soothing ambiance, with brightness and timer settings adjustable via touch control. The warm glow of the salt crystal creates a relaxing atmosphere in any room. Auto shut-off when water runs out. Includes a 10ml bottle of lavender essential oil.",
    price: 1499,
    categoryKey: 13,
    stock: 55,
    imageUrl:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&q=80",
    publicId: "prod_himalayan_diffuser",
    hasReviews: true,
  },

  // ── OFFICE SUPPLIES ──────────────────────────────────────────────────────
  {
    name: "Mechanical Pencil Set for Drafting 0.3/0.5/0.7mm",
    description:
      "This professional-grade mechanical pencil set contains three drafting pencils in the three most popular lead sizes — 0.3mm for fine detail work, 0.5mm for general writing and drawing, and 0.7mm for bold lines and sketching. Each pencil features a metal knurled grip for precision control that doesn't slip even during long drawing sessions. The retractable tip and clip make them safe and portable. Fixed ratchet mechanism advances lead in clean 0.7mm increments. Each pencil comes pre-loaded with 10 HB leads, plus a spare tube of 30 leads per size is included. The set arrives in a premium metal tin case. Suitable for technical drawing, architecture, engineering, and everyday writing.",
    price: 699,
    categoryKey: 14,
    stock: 100,
    imageUrl:
      "https://images.unsplash.com/photo-1618329340733-8e4024a3b3e8?w=800&q=80",
    publicId: "prod_mech_pencil_set",
    hasReviews: false,
  },
  {
    name: "Leuchtturm1917 A5 Dotted Hardcover Notebook",
    description:
      "The Leuchtturm1917 is the trusted notebook of journalists, writers, artists, and bullet journal enthusiasts worldwide. This A5 (14.5 × 21cm) hardcover notebook contains 249 numbered pages in a subtle dot grid pattern that guides your writing and sketching without overpowering it. The 80gsm FSC-certified paper is fountain pen-friendly with minimal bleed-through. Every notebook includes 2 ribbon bookmarks, a fold-out pocket at the back for loose papers, and an elastic closure band. The table of contents and numbered pages make organizing notes effortless. The pages are also Ghosted (no lines show through from the other side). Available in 20+ colors and 4 page styles. All inks, dyes, and materials are acid-free.",
    price: 899,
    categoryKey: 14,
    stock: 120,
    imageUrl:
      "https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=80",
    publicId: "prod_leuchtturm1917_a5",
    hasReviews: true,
  },
  {
    name: "Desk Organizer with Wireless Charger",
    description:
      "Declutter your workspace and charge your devices simultaneously with this all-in-one desk organizer. The central 10W Qi wireless charging pad charges all Qi-compatible phones including iPhone (7.5W) and Samsung (10W). Surrounding the charger are dedicated slots for pens, scissors, and markers; a document tray for papers and notebooks; a cable management box to hide charging cables; and two deep compartments for miscellaneous items. USB-A and USB-C ports on the side allow simultaneous wired charging of tablets and accessories. Crafted from premium ABS plastic with a matte finish that resists fingerprints. Non-slip base pads protect your desk surface. Measures 30cm W × 20cm D × 12cm H.",
    price: 2999,
    categoryKey: 14,
    stock: 45,
    imageUrl:
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80",
    publicId: "prod_desk_organizer_wireless",
    hasReviews: true,
  },
  {
    name: "Pilot G2 Retractable Gel Pen Box of 12",
    description:
      "The Pilot G2 is the best-selling gel ink pen in America and a global favorite among students, teachers, and professionals. The smooth-rolling 0.7mm tip delivers a clean, consistent line with fast-drying, fade-resistant, waterproof ink that won't smear or skip. The comfortable rubber grip reduces writing fatigue during long sessions. The transparent barrel lets you monitor the ink level at all times. The retractable mechanism protects the tip when not in use, preventing ink from drying out. This value box of 12 pens includes 6 Black and 3 Blue and 3 Red. Compatible with standard G2 gel ink refills available separately. Suitable for school, home, and office use.",
    price: 499,
    categoryKey: 14,
    stock: 300,
    imageUrl:
      "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80",
    publicId: "prod_pilot_g2_12pk",
    hasReviews: true,
  },

  // ── ADDITIONAL ELECTRONICS ───────────────────────────────────────────────
  {
    name: "Amazon Echo Show 8 (3rd Gen) 2023",
    description:
      "The all-new Echo Show 8 features a vivid 8-inch HD display with adaptive color that automatically adjusts to match ambient lighting in your room. A 13MP auto-framing camera uses AI to keep you centered during video calls on Zoom, Amazon Alexa, or Ring. The dual-driver speaker system with spatial audio processes sound in three dimensions for rich, room-filling audio. Ask Alexa to show you recipes step-by-step, control your smart home devices, display security cameras, shop on Amazon, and much more — all completely hands-free. When not in use, it displays photos, weather, news, and widgets as a beautiful ambient display. Connects to all major smart home ecosystems including Matter, Zigbee, and Thread.",
    price: 12999,
    categoryKey: 0,
    stock: 35,
    imageUrl:
      "https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?w=800&q=80",
    publicId: "prod_echo_show8_gen3",
    hasReviews: true,
  },
  {
    name: "TP-Link AX3000 Wi-Fi 6 Router",
    description:
      "Future-proof your home network with the TP-Link Archer AX55, a Wi-Fi 6 (802.11ax) router delivering combined speeds of up to 3000 Mbps — 2402 Mbps on the 5GHz band and 574 Mbps on the 2.4GHz band. Wi-Fi 6's OFDMA technology serves more devices simultaneously, ideal for homes with 30+ connected devices. Target Wake Time (TWT) extends the battery life of compatible smartphones and laptops by up to 7x. Beamforming intelligently focuses signal toward your devices for stronger, more reliable connections. Parental controls and QoS allow you to manage who gets bandwidth priority. The TP-Link Tether app makes setup and management simple from your phone. Works as a standalone router or as a node in a TP-Link Deco mesh system.",
    price: 5999,
    categoryKey: 0,
    stock: 28,
    imageUrl:
      "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=80",
    publicId: "prod_tplink_wifi6_router",
    hasReviews: false,
  },
  {
    name: "Samsung T7 Shield 2TB Portable SSD",
    description:
      "The Samsung T7 Shield is the most rugged T7 yet, built for adventurers and professionals who need reliable, high-speed storage in extreme conditions. Its IP65 rating makes it resistant to dust and water jets, while the rubber exterior absorbs shocks from drops of up to 3 meters. Blazing-fast USB 3.2 Gen 2 speeds of up to 1050 MB/s read and 1000 MB/s write make transferring 100GB of data take just 100 seconds. AES 256-bit hardware encryption with password protection secures your sensitive data. Compatible with USB 3.0, USB 2.0, USB-C, and Thunderbolt 3 (with adapter). Includes both USB-C to C and USB-C to A cables. Backed by a 3-year limited warranty.",
    price: 12999,
    categoryKey: 0,
    stock: 22,
    imageUrl:
      "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=800&q=80",
    publicId: "prod_samsung_t7_2tb",
    hasReviews: true,
  },

  // ── ADDITIONAL CLOTHING ──────────────────────────────────────────────────
  {
    name: "Merino Wool Crew-Neck Sweater",
    description:
      "Experience the ultimate in natural comfort with this classic crew-neck sweater crafted from 100% extra-fine merino wool sourced from certified responsible merino wool (RWS) farms in New Zealand. Merino wool is naturally temperature-regulating, moisture-wicking, and odor-resistant — keeping you comfortable from the boardroom to the weekend. The 18.5 micron fiber diameter makes it wonderfully soft against the skin, even for those who find regular wool itchy. A relaxed, versatile fit that layers easily under a jacket or over a shirt. Available in Camel, Charcoal, Navy, Ivory, and Forest Green in sizes XS to XXL. Machine washable on a gentle wool cycle. Gets softer with every wash.",
    price: 3499,
    categoryKey: 2,
    stock: 85,
    imageUrl:
      "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800&q=80",
    publicId: "prod_merino_crewneck",
    hasReviews: true,
  },
  {
    name: "Packable Down Puffer Jacket 650-Fill",
    description:
      "Stay warm without the bulk with this ultra-lightweight 650-fill power duck down puffer jacket. The proprietary DWR (Durable Water Repellent) treated outer shell repels light rain and snow. Box-stitch quilting keeps the down evenly distributed for consistent warmth without cold spots. When not in use, it stuffs into its own inner chest pocket to form a palm-sized bundle that weighs just 280g — perfect for travel and hiking. A full-length YKK zip with chin guard and two hand pockets with snap closures complete the practical design. Thermal rating of -10°C to +5°C makes it the perfect midlayer or standalone light-weather jacket. Available in 8 colors in sizes XS to 3XL.",
    price: 4999,
    categoryKey: 2,
    stock: 0, // Out of stock
    imageUrl:
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&q=80",
    publicId: "prod_down_puffer_jacket",
    hasReviews: true,
  },
  {
    name: "Bamboo Boxer Briefs 3-Pack for Men",
    description:
      "The underwear revolution is here. Made from 95% bamboo viscose and 5% elastane, these boxer briefs are dramatically softer, more breathable, and more moisture-wicking than cotton alternatives. Bamboo fabric is naturally hypoallergenic and antibacterial, making it ideal for sensitive skin. The wide, flat waistband doesn't roll or dig in, and the 4-way stretch fabric moves with your body through every activity. The contour pouch provides targeted support and comfort throughout the day. Flatlock seams eliminate chafing under clothing. Each 3-pack includes one Black, one Grey, and one Navy brief. Sizes S to 3XL. Machine washable. The fabric softens further with each wash.",
    price: 1299,
    categoryKey: 2,
    stock: 250,
    imageUrl:
      "https://images.unsplash.com/photo-1603344797033-f0f4f587ab60?w=800&q=80",
    publicId: "prod_bamboo_boxer_3pk",
    hasReviews: false,
  },

  // ── ADDITIONAL HOME ──────────────────────────────────────────────────────
  {
    name: "Himalayan Pink Salt Lamp Large 3–5kg",
    description:
      "Sourced directly from the Khewra Salt Mine in Pakistan — the world's second-largest salt mine and the source of the purest Himalayan pink salt — this large salt lamp weighs 3 to 5kg and casts a warm, amber glow that transforms any room into a sanctuary. Each lamp is unique, hand-carved into a natural shape that maximizes the crystal's texture and beauty. The hygroscopic properties of Himalayan salt attract and absorb airborne moisture along with particles, pollen, and pollutants. The included UL-certified dimmer cable allows you to adjust the intensity of the glow. Equipped with a 15W E14 bulb. Sits on a solid neem wood base with a rubber non-slip pad.",
    price: 1299,
    categoryKey: 4,
    stock: 75,
    imageUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    publicId: "prod_himalayan_salt_lamp",
    hasReviews: true,
  },
  {
    name: "Stainless Steel Water Bottle 1L Insulated",
    description:
      "The ultimate hydration companion for every adventure. This double-walled vacuum-insulated stainless steel water bottle keeps cold drinks cold for 24 hours and hot drinks hot for 12 hours. Made from premium 18/8 food-grade stainless steel that is BPA-free, toxin-free, and won't retain or impart flavors. The wide 5.5cm mouth makes it easy to fill, drink from, add ice, and clean. The leakproof lid with a carry loop doubles as a drinking cup. Fits most standard cup holders. Powder-coated exterior provides a secure grip and prevents condensation on the outside. 1L capacity for all-day hydration. Dishwasher safe (lid hand wash only). Available in 12 colors with a lifetime guarantee.",
    price: 1899,
    categoryKey: 4,
    stock: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80",
    publicId: "prod_insulated_water_bottle_1l",
    hasReviews: true,
  },
  {
    name: "Cast Iron Enamelled Dutch Oven 5L",
    description:
      "This premium enamelled cast iron Dutch oven is the workhorse of every serious kitchen. The thick-walled cast iron body distributes heat evenly, eliminating hot spots, and retains heat better than any other material — perfect for slow braises, stews, bread baking, and deep-frying. The vitreous enamel interior is naturally non-stick, doesn't require seasoning, and won't absorb flavors or odors. Compatible with all heat sources including induction, gas, electric, ceramic, and oven up to 260°C. The tight-fitting lid circulates moisture and flavors for mouthwatering results every time. The ergonomic loop handles and large lid knob provide a secure grip even with oven mitts. Available in 6 beautiful colors. Lifetime warranty.",
    price: 6999,
    categoryKey: 4,
    stock: 18,
    imageUrl:
      "https://images.unsplash.com/photo-1584990347449-a93b5b7f5e70?w=800&q=80",
    publicId: "prod_dutch_oven_5l",
    hasReviews: true,
  },

  // ── ADDITIONAL SPORTS ────────────────────────────────────────────────────
  {
    name: "Foam Roller for Muscle Recovery 60cm",
    description:
      "Speed up your recovery and prevent injury with this professional-grade high-density foam roller. The EVA foam surface is molded with multi-density ridges that replicate the technique of a deep-tissue sports massage therapist, targeting trigger points, breaking down fascia, and improving blood circulation. The hollow core with a rigid PP plastic inner tube can support over 200kg without deforming, ensuring years of reliable use. 60cm length and 15cm diameter provide ideal surface area for back, legs, IT band, and shoulders. Pre- and post-workout use improves flexibility, reduces delayed onset muscle soreness (DOMS), and speeds recovery between training sessions. Lightweight and travel-friendly.",
    price: 999,
    categoryKey: 7,
    stock: 150,
    imageUrl:
      "https://images.unsplash.com/photo-1517343985841-f8b2d66e010b?w=800&q=80",
    publicId: "prod_foam_roller_60cm",
    hasReviews: false,
  },
  {
    name: "Badminton Racket Set for 4 Players",
    description:
      "The perfect set for family fun and beginner-level competitive play, this badminton set includes 4 lightweight aluminum-frame rackets, 3 nylon shuttlecocks, and a portable carry bag. The 675mm rackets weigh just 90g each and feature a comfortable EVA grip that reduces vibration and hand fatigue. The isometric head shape offers a larger sweet spot for more forgiving mis-hits. Each racket has a pre-strung string tension of 20lbs — ideal for recreational and beginner play. The durable nylon shuttlecocks have a cork base for better flight stability. Suitable for ages 8 and up. The zippered carry bag neatly stores all equipment and has a shoulder strap for easy transport.",
    price: 1499,
    categoryKey: 7,
    stock: 40,
    imageUrl:
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&q=80",
    publicId: "prod_badminton_set_4p",
    hasReviews: true,
  },

  // ── ADDITIONAL HEALTH ────────────────────────────────────────────────────
  {
    name: "Turmeric & Ashwagandha Capsules 60-Count",
    description:
      "This potent Ayurvedic formula combines two of India's most revered adaptogenic herbs for comprehensive health support. Each capsule delivers 500mg of organic turmeric root extract standardized to 95% curcuminoids with black pepper extract (BioPerine) for 20x enhanced bioavailability, plus 300mg of KSM-66 Ashwagandha — the most clinically studied and certified ashwagandha extract available. Together, they reduce inflammation, lower cortisol levels, support joint health, improve cognitive function, and build resilience to physical and mental stress. 100% vegetarian capsules with no fillers, artificial additives, or preservatives. Third-party lab tested for purity and potency. Take 2 capsules daily with meals. 30-day supply.",
    price: 999,
    categoryKey: 13,
    stock: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80",
    publicId: "prod_turmeric_ashwagandha_caps",
    hasReviews: true,
  },
  {
    name: "Eye Massager with Heat & Vibration",
    description:
      "Relieve eye strain, reduce puffiness, and improve sleep quality with this clinically designed eye massager. Combining gentle airbag compression, soothing heat therapy (40°C–42°C), vibration massage, and optional Bluetooth music, it delivers a complete spa-like experience for your eyes and temples. The ergonomic, foldable design with a 180° adjustable nose bridge fits all face shapes comfortably. Five preset massage modes — relax, smart, refresh, sleep, and vision — let you customize your treatment. The built-in 1200mAh battery provides 30 minutes of use per charge via USB-C. The heating function promotes blood circulation around the eyes, reducing dark circles and fatigue. Recommended by ophthalmologists for digital eye strain.",
    price: 1499,
    categoryKey: 13,
    stock: 55,
    imageUrl:
      "https://images.unsplash.com/photo-1626501606741-8d87cbb89aad?w=800&q=80",
    publicId: "prod_eye_massager",
    hasReviews: true,
  },

  // ── ADDITIONAL OFFICE ────────────────────────────────────────────────────
  {
    name: "Ergonomic Laptop Stand Adjustable Aluminum",
    description:
      "Designed to reduce neck and shoulder strain caused by looking down at a laptop screen for hours, this adjustable aluminum laptop stand raises your screen to eye level for a healthier, more comfortable working posture. The 6 height settings (10cm to 27cm) and 360° rotating base let you find the perfect viewing angle. The wide, ventilated aluminum platform with silicone padding prevents slipping and promotes airflow to keep your laptop cool. Collapses to a flat, ultra-slim profile for storage and travel. Supports all laptops from 10 to 17.3 inches and up to 10kg. Compatible with MacBook, Dell XPS, Lenovo ThinkPad, HP, Asus, and all major brands. Includes a cleaning cloth.",
    price: 2999,
    categoryKey: 14,
    stock: 70,
    imageUrl:
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80",
    publicId: "prod_laptop_stand_aluminum",
    hasReviews: false,
  },
  {
    name: "Cable Management Box with 6 Outlets",
    description:
      "Say goodbye to cable clutter with this elegant cable management box. The large ABS enclosure neatly conceals a 6-outlet power strip with 4 USB charging ports (3A total), keeping your desk organized and hazard-free. The heat-dissipating ventilation slots prevent overheating, and the surge protection rating of 2000J protects your valuable electronics from voltage spikes. The hinged lid opens for easy access while closed securely for a clean look. Rubber cable management rings at each end route cables neatly in and out. Measures 33cm L × 16cm W × 12cm H — large enough for most power strips. Available in White and Black. Ideal for home offices, living rooms, and bedrooms.",
    price: 1599,
    categoryKey: 14,
    stock: 90,
    imageUrl:
      "https://images.unsplash.com/photo-1588346888714-6b97fb8d45eb?w=800&q=80",
    publicId: "prod_cable_mgmt_box",
    hasReviews: true,
  },
];

// ---------------------------------------------------------------------------
// SEED FUNCTION
// ---------------------------------------------------------------------------

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log("✅ Connected to MongoDB. Clearing existing data...");

    // clear existing data
    await Order.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    console.log("🗑️  Old data cleared. Seeding fresh data...\n");

    // ── 1. CREATE USERS ──────────────────────────────────────────────────
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);

    const createdUsers = await User.insertMany(
      USER_DATA.map((u) => ({
        ...u,
        password: hashedPassword,
        verified: true,
      })),
    );

    const adminUser = createdUsers.find((u) => u.role === "admin");
    const regularUsers = createdUsers.filter((u) => u.role === "user");
    const regularUserIds = regularUsers.map((u) => u._id);

    console.log(
      `👥 ${createdUsers.length} users seeded (1 admin + ${regularUsers.length} regular users).`,
    );

    // ── 2. CREATE CATEGORIES ─────────────────────────────────────────────
    const createdCategories = await Category.insertMany(
      CATEGORY_NAMES.map((name) => ({ name })),
    );

    console.log(`📁 ${createdCategories.length} categories seeded.`);

    // ── 3. CREATE PRODUCTS ───────────────────────────────────────────────
    const productsToInsert = PRODUCT_DATA.map((p) => {
      const category = createdCategories[p.categoryKey];
      const product = {
        name: p.name,
        description: p.description,
        price: p.price,
        category: category._id,
        stock: p.stock,
        imageUrl: p.imageUrl,
        publicId: p.publicId,
      };

      if (p.hasReviews) {
        const reviewCount = getRandomInt(3, 8);
        product.reviews = getRandomReviews(regularUserIds, reviewCount);
      }

      return product;
    });

    const createdProducts = await Product.insertMany(productsToInsert);

    const inStockCount = createdProducts.filter((p) => p.stock > 0).length;
    const outOfStockCount = createdProducts.filter((p) => p.stock === 0).length;
    const withReviewsCount = createdProducts.filter(
      (p) => p.reviews && p.reviews.length > 0,
    ).length;

    console.log(`📦 ${createdProducts.length} products seeded.`);
    console.log(`   ✅ In stock: ${inStockCount}`);
    console.log(`   ❌ Out of stock: ${outOfStockCount}`);
    console.log(`   ⭐ With reviews: ${withReviewsCount}`);

    // ── 4. CREATE ORDERS ─────────────────────────────────────────────────
    const orderStatuses = [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    const sampleAddresses = [
      {
        recipentName: "Aarav Sharma",
        recipentPhone: "9876543210",
        street: "12 MG Road",
        city: "Bengaluru",
        state: "Karnataka",
        country: "India",
        pinCode: "560001",
      },
      {
        recipentName: "Priya Mehta",
        recipentPhone: "9123456789",
        street: "45 Linking Road",
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        pinCode: "400050",
      },
      {
        recipentName: "Rohan Verma",
        recipentPhone: "9988776655",
        street: "7 Connaught Place",
        city: "New Delhi",
        state: "Delhi",
        country: "India",
        pinCode: "110001",
      },
      {
        recipentName: "Sneha Iyer",
        recipentPhone: "9876501234",
        street: "23 Anna Salai",
        city: "Chennai",
        state: "Tamil Nadu",
        country: "India",
        pinCode: "600002",
      },
      {
        recipentName: "Karan Patel",
        recipentPhone: "9765432109",
        street: "89 CG Road",
        city: "Ahmedabad",
        state: "Gujarat",
        country: "India",
        pinCode: "380009",
      },
    ];

    const orders = [];
    for (let i = 0; i < 30; i++) {
      const user = regularUsers[i % regularUsers.length];
      const numItems = getRandomInt(1, 3);
      const shuffledProducts = [...createdProducts]
        .filter((p) => p.stock > 0)
        .sort(() => 0.5 - Math.random())
        .slice(0, numItems);

      const items = shuffledProducts.map((p) => ({
        productId: p._id,
        quantity: getRandomInt(1, 3),
        price: p.price,
      }));

      const totalAmount = items.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0,
      );

      orders.push({
        user: user._id,
        items,
        totalAmount,
        address: sampleAddresses[i % sampleAddresses.length],
        paymentId: `pay_seed_${Math.random().toString(36).substr(2, 10).toUpperCase()}`,
        status: getRandom(orderStatuses),
      });
    }

    await Order.insertMany(orders);
    console.log(`🛒 ${orders.length} orders seeded.`);

    console.log("\n🎉 Database seeded successfully!\n");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("  Admin credentials:");
    console.log("  Email   : admin@shopavenue.com");
    console.log("  Password: password123");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
