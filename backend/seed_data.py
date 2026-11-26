from sqlalchemy.orm import Session
from models import User, Category, Product
from auth import get_password_hash

# 5 strictly required categories
SAMPLE_CATEGORIES = [
    {
        "name": "Electronics",
        "slug": "electronics",
        "description": "Cutting-edge gadgets, smart devices, and high-performance audio/visual tech.",
        "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
    },
    {
        "name": "Beauty & Personal Care",
        "slug": "beauty-personal-care",
        "description": "Premium skincare, clean serums, organic botanical oils, and self-care essentials.",
        "image_url": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80"
    },
    {
        "name": "Home Decor",
        "slug": "home-decor",
        "description": "Elegant accent pieces, artisanal ceramics, ambient lighting, and cozy throws.",
        "image_url": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80"
    },
    {
        "name": "Books & Stationery",
        "slug": "books-stationery",
        "description": "Fine archival journals, handcrafted writing instruments, and desk organizers.",
        "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80"
    },
    {
        "name": "Accessories",
        "slug": "accessories",
        "description": "Timeless leather accessories, minimalist timepieces, polarized eyewear, and bags.",
        "image_url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80"
    }
]

# 5 items per category = 25 products
SAMPLE_PRODUCTS = [
    # --- 1. Electronics ---
    {
        "name": "Sony WH-1000XM4 Wireless Headphones",
        "description": "Industry-leading active noise canceling with dual noise sensor technology. Up to 30-hour battery life with quick charging and premium high-resolution sound.",
        "price": 19990.00,
        "category_slug": "electronics",
        "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 25,
        "is_featured": True
    },
    {
        "name": "Minimalist Smart Watch Pro",
        "description": "Sleek AMOLED always-on display, 24/7 heart-rate and SpO2 monitoring, GPS tracking, and a water-resistant ceramic bezel with 7-day battery life.",
        "price": 12999.00,
        "category_slug": "electronics",
        "image_url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 40,
        "is_featured": True
    },
    {
        "name": "Ultra-Slim 4K UHD Desktop Monitor 27-inch",
        "description": "Stunning 4K IPS display with 99% sRGB color gamut, ultra-thin bezels, USB-C connectivity with 65W power delivery, and an ergonomic height-adjustable stand.",
        "price": 24999.00,
        "category_slug": "electronics",
        "image_url": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 18,
        "is_featured": False
    },
    {
        "name": "Acoustic Aura Bluetooth Portable Speaker",
        "description": "360-degree room-filling acoustic sound with deep punchy bass, IP67 dust and waterproof rating, and 20 hours of continuous wireless playback.",
        "price": 5499.00,
        "category_slug": "electronics",
        "image_url": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 35,
        "is_featured": False
    },
    {
        "name": "Ergonomic Backlit Wireless Keyboard",
        "description": "Low-profile mechanical keys, smart proximity backlighting, multi-device Bluetooth pairing across Windows, macOS, and iPadOS.",
        "price": 6499.00,
        "category_slug": "electronics",
        "image_url": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 22,
        "is_featured": False
    },

    # --- 2. Beauty & Personal Care ---
    {
        "name": "Hydrating Botanical Glow Serum 30ml",
        "description": "Pure Hyaluronic Acid infused with marine peptides and botanical extract to plump, nourish, and revitalize tired skin with deep hydration.",
        "price": 1850.00,
        "category_slug": "beauty-personal-care",
        "image_url": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 50,
        "is_featured": True
    },
    {
        "name": "Radiance Boost Vitamin C Face Moisturizer",
        "description": "Lightweight gel-cream formulated with 10% stabilized Vitamin C and Niacinamide. Evens skin tone and restores natural radiance.",
        "price": 1499.00,
        "category_slug": "beauty-personal-care",
        "image_url": "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 30,
        "is_featured": False
    },
    {
        "name": "Organic Rosemary & Mint Fortifying Hair Oil",
        "description": "100% cold-pressed organic hair oil with biotin and pure essential oils. Stimulates scalp health, reduces breakage, and enhances hair softness.",
        "price": 899.00,
        "category_slug": "beauty-personal-care",
        "image_url": "https://images.unsplash.com/photo-1608248597359-009772a6bc80?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 45,
        "is_featured": False
    },
    {
        "name": "Ceramic Ultrasonic Aroma Diffuser",
        "description": "Minimalist matte ceramic diffuser with warm ambient LED light. Whisper-quiet ultrasonic misting for essential oil aromatherapy.",
        "price": 2499.00,
        "category_slug": "beauty-personal-care",
        "image_url": "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 28,
        "is_featured": True
    },
    {
        "name": "Gentle Oatmeal & Honey Foaming Cleanser",
        "description": "pH-balanced sulfate-free soothing facial cleanser. Gently removes impurities while calming sensitive or irritated skin.",
        "price": 750.00,
        "category_slug": "beauty-personal-care",
        "image_url": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 60,
        "is_featured": False
    },

    # --- 3. Home Decor ---
    {
        "name": "Nordic Minimalist Ceramic Table Lamp",
        "description": "Handmade textured ceramic base with a pure linen drum shade. Warm 2700K dimmable LED lighting creates a tranquil, cozy sanctuary.",
        "price": 4499.00,
        "category_slug": "home-decor",
        "image_url": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 20,
        "is_featured": True
    },
    {
        "name": "Modern Matte Black Silent Wall Clock",
        "description": "12-inch modern wall clock with quartz sweep movement. Non-ticking silent operation, clean raised numerals, and contemporary aesthetic.",
        "price": 1999.00,
        "category_slug": "home-decor",
        "image_url": "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 32,
        "is_featured": False
    },
    {
        "name": "Chunky Cable Knit Throw Blanket",
        "description": "Luxuriously soft organic cotton knit throw blanket (50x60 inches). Breathable warmth for your sofa, armchair, or bed.",
        "price": 3299.00,
        "category_slug": "home-decor",
        "image_url": "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 25,
        "is_featured": False
    },
    {
        "name": "Artisanal Ribbed Ceramic Vase Set of 2",
        "description": "Set of two sculptural ceramic vases in warm beige and terracotta. Perfect for dry floral arrangements or standalone tabletop decor.",
        "price": 2750.00,
        "category_slug": "home-decor",
        "image_url": "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 30,
        "is_featured": True
    },
    {
        "name": "Geometric Brass & Terracotta Planter",
        "description": "Elevated indoor plant pot resting in a sturdy geometric brass metal stand. Ideal for succulents, monsteras, or snake plants.",
        "price": 1699.00,
        "category_slug": "home-decor",
        "image_url": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 40,
        "is_featured": False
    },

    # --- 4. Books & Stationery ---
    {
        "name": "Hardcover Linen Dotted Bullet Journal",
        "description": "160 GSM ultra-thick bleed-proof ivory paper with foil stamped hardcover, expandable back pocket, dual ribbon bookmarks, and lay-flat binding.",
        "price": 1299.00,
        "category_slug": "books-stationery",
        "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 65,
        "is_featured": True
    },
    {
        "name": "Classic Brass Fountain Pen with Ink Cartridges",
        "description": "Precision-engineered solid brass fountain pen with stainless steel medium nib. Balanced weight distribution for smooth, fatigue-free calligraphy.",
        "price": 2499.00,
        "category_slug": "books-stationery",
        "image_url": "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 30,
        "is_featured": False
    },
    {
        "name": "Natural Walnut Wood Desktop Organizer",
        "description": "Crafted from solid American walnut with soft velvet lining. Features compartments for pens, sticky notes, smartphone, and stationery accessories.",
        "price": 2899.00,
        "category_slug": "books-stationery",
        "image_url": "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 25,
        "is_featured": False
    },
    {
        "name": "Aesthetic Pastel Chisel-Tip Highlighters (Pack of 8)",
        "description": "Soft muted pastel tones that do not bleed through notebook paper. Quick-drying, non-smear water-based ink perfect for study notes and planners.",
        "price": 499.00,
        "category_slug": "books-stationery",
        "image_url": "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 80,
        "is_featured": False
    },
    {
        "name": "Spiral-Bound Mixed Media Art Sketchbook",
        "description": "Heavyweight 200 GSM cold-press textured paper suitable for watercolor, gouache, sketching, and ink illustration. Perforated micro-cut sheets.",
        "price": 799.00,
        "category_slug": "books-stationery",
        "image_url": "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 50,
        "is_featured": False
    },

    # --- 5. Accessories ---
    {
        "name": "Full-Grain Leather Slim Bifold Wallet",
        "description": "Handcrafted vegetable-tanned genuine leather with RFID-blocking lining, 8 card slots, cash divider, and a discrete quick-access thumb slot.",
        "price": 2499.00,
        "category_slug": "accessories",
        "image_url": "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 40,
        "is_featured": True
    },
    {
        "name": "Classic Chronograph Minimalist Watch",
        "description": "Sapphire crystal glass with stainless steel 40mm case and genuine Italian leather strap. Water resistant to 50 meters with precision Japanese movement.",
        "price": 8999.00,
        "category_slug": "accessories",
        "image_url": "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 25,
        "is_featured": True
    },
    {
        "name": "Retro Polarized UV400 Sunglasses",
        "description": "Handcrafted cellulose acetate frame with polarized TAC lenses providing 100% UVA/UVB protection and glare reduction for driving and outdoors.",
        "price": 2999.00,
        "category_slug": "accessories",
        "image_url": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 38,
        "is_featured": False
    },
    {
        "name": "Water-Resistant Canvas Crossbody Messenger Bag",
        "description": "Heavy-duty waxed canvas with leather trim, padded 13-inch tablet compartment, magnetic clasp closures, and adjustable shoulder strap.",
        "price": 3899.00,
        "category_slug": "accessories",
        "image_url": "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 22,
        "is_featured": False
    },
    {
        "name": "Insulated Stainless Steel Thermal Bottle 750ml",
        "description": "Double-wall vacuum insulation keeps drinks cold for 24 hours or steaming hot for 12 hours. Sweat-proof powder coating with leak-proof carry lid.",
        "price": 1499.00,
        "category_slug": "accessories",
        "image_url": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80",
        "stock_quantity": 70,
        "is_featured": False
    }
]


def seed_database(db: Session):
    """
    Seeds initial admin, test customer, product categories, and sample products
    if the database is newly initialized.
    """
    # 1. Seed Admin User
    admin = db.query(User).filter(User.email == "admin@shopease.com").first()
    if not admin:
        admin_user = User(
            full_name="ShopEase Administrator",
            email="admin@shopease.com",
            hashed_password=get_password_hash("admin123"),
            role="admin"
        )
        db.add(admin_user)
        db.commit()
        print("[ShopEase Seed] Created default admin: admin@shopease.com / admin123")

    # 2. Seed Test Customer
    customer = db.query(User).filter(User.email == "customer@shopease.com").first()
    if not customer:
        customer_user = User(
            full_name="Alex Johnson",
            email="customer@shopease.com",
            hashed_password=get_password_hash("customer123"),
            role="customer"
        )
        db.add(customer_user)
        db.commit()
        print("[ShopEase Seed] Created default customer: customer@shopease.com / customer123")

    # 3. Seed Categories
    category_map = {}
    for cat_data in SAMPLE_CATEGORIES:
        category = db.query(Category).filter(Category.slug == cat_data["slug"]).first()
        if not category:
            category = Category(**cat_data)
            db.add(category)
            db.commit()
            db.refresh(category)
        category_map[cat_data["slug"]] = category.id

    # 4. Seed Products if empty
    product_count = db.query(Product).count()
    if product_count == 0:
        for p in SAMPLE_PRODUCTS:
            cat_id = category_map.get(p["category_slug"])
            if cat_id:
                new_product = Product(
                    name=p["name"],
                    description=p["description"],
                    price=p["price"],
                    category_id=cat_id,
                    image_url=p["image_url"],
                    stock_quantity=p["stock_quantity"],
                    is_featured=p["is_featured"]
                )
                db.add(new_product)
        db.commit()
        print(f"[ShopEase Seed] Seeded {len(SAMPLE_PRODUCTS)} sample products across 5 categories.")
