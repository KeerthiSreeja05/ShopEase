import os
import sys
import asyncio

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, CURRENT_DIR)

import httpx
from main import app
from database import Base, engine, SessionLocal
from seed_data import seed_database

async def main():
    print("Initializing database and seeding...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_database(db)
    db.close()

    print("Running HTTP integration tests via AsyncClient...")
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Root
        res = await client.get("/")
        assert res.status_code == 200
        print("✓ Root endpoint:", res.json())

        # 2. Categories
        res = await client.get("/api/products/categories")
        assert res.status_code == 200
        cats = res.json()
        print(f"✓ Categories retrieved: {len(cats)} categories")
        assert len(cats) == 5

        # 3. Products
        res = await client.get("/api/products")
        assert res.status_code == 200
        prods = res.json()
        print(f"✓ Products retrieved: {len(prods)} products")
        assert len(prods) >= 20

        # 4. Search and filter
        res = await client.get("/api/products?category=electronics")
        assert res.status_code == 200
        print(f"✓ Filter by category 'electronics': {len(res.json())} products")

        res = await client.get("/api/products?search=headphones")
        assert res.status_code == 200
        assert len(res.json()) >= 1
        print("✓ Search 'headphones': found product")

        # 5. Customer Login
        login_res = await client.post("/api/auth/login", json={
            "email": "customer@shopease.com",
            "password": "customer123"
        })
        assert login_res.status_code == 200
        cust_token = login_res.json()["access_token"]
        cust_headers = {"Authorization": f"Bearer {cust_token}"}
        print("✓ Customer logged in successfully")

        # 6. Cart item add
        first_product_id = prods[0]["id"]
        add_cart_res = await client.post(
            "/api/cart/items",
            json={"product_id": first_product_id, "quantity": 1},
            headers=cust_headers
        )
        assert add_cart_res.status_code == 201
        print("✓ Added product to cart")

        # 7. Cart summary
        cart_sum = await client.get("/api/cart", headers=cust_headers)
        assert cart_sum.status_code == 200
        assert cart_sum.json()["total_items"] >= 1
        print("✓ Cart total amount:", cart_sum.json()["total_amount"])

        # 8. Checkout / Place Order
        order_res = await client.post(
            "/api/orders",
            json={
                "customer_name": "Alex Johnson",
                "phone_number": "555-0199",
                "delivery_address": "742 Evergreen Terrace, Springfield"
            },
            headers=cust_headers
        )
        assert order_res.status_code == 201
        order = order_res.json()
        order_id = order["id"]
        print(f"✓ Order placed successfully! Order #{order_id}, Status: {order['status']}, Total: ${order['total_amount']}")

        # 9. Verify cart is empty after order
        cart_empty_check = await client.get("/api/cart", headers=cust_headers)
        assert cart_empty_check.json()["total_items"] == 0
        print("✓ Cart empty verified after order placement")

        # 10. Customer Order History
        orders_list = await client.get("/api/orders", headers=cust_headers)
        assert orders_list.status_code == 200
        assert any(o["id"] == order_id for o in orders_list.json())
        print(f"✓ Customer order list verified ({len(orders_list.json())} orders)")

        # 11. Admin Login & RBAC Verification
        admin_login = await client.post("/api/auth/login", json={
            "email": "admin@shopease.com",
            "password": "admin123"
        })
        assert admin_login.status_code == 200
        admin_token = admin_login.json()["access_token"]
        admin_headers = {"Authorization": f"Bearer {admin_token}"}
        print("✓ Admin login successful")

        # Non-admin getting forbidden
        forbidden_check = await client.get("/api/admin/dashboard", headers=cust_headers)
        assert forbidden_check.status_code == 403
        print("✓ Non-admin gets 403 Forbidden on admin dashboard (RBAC enforced)")

        # Admin dashboard stats
        stats_res = await client.get("/api/admin/dashboard", headers=admin_headers)
        assert stats_res.status_code == 200
        stats = stats_res.json()
        print(f"✓ Admin Dashboard stats: {stats['total_products']} products, {stats['total_orders']} orders, ${stats['total_revenue']} revenue")

        # 12. Admin updates order status
        update_res = await client.patch(
            f"/api/admin/orders/{order_id}/status",
            json={"status": "Shipped"},
            headers=admin_headers
        )
        assert update_res.status_code == 200
        assert update_res.json()["status"] == "Shipped"
        print("✓ Admin changed order status to 'Shipped'")

        # 13. Customer sees updated status
        cust_order_check = await client.get(f"/api/orders/{order_id}", headers=cust_headers)
        assert cust_order_check.json()["status"] == "Shipped"
        print("✓ Customer verified order status updated to 'Shipped'")

        # 14. Admin creates new product
        new_prod_res = await client.post(
            "/api/admin/products",
            json={
                "name": "Admin Test Smart Gadget",
                "description": "A high-tech accessory added by admin.",
                "price": 129.99,
                "category_id": cats[0]["id"],
                "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
                "stock_quantity": 15,
                "is_featured": True
            },
            headers=admin_headers
        )
        assert new_prod_res.status_code == 201
        created_prod = new_prod_res.json()
        created_prod_id = created_prod["id"]
        print(f"✓ Admin created new product ID #{created_prod_id}")

        # 15. Admin updates stock
        stock_update_res = await client.patch(
            f"/api/admin/products/{created_prod_id}/stock",
            json={"stock_quantity": 50},
            headers=admin_headers
        )
        assert stock_update_res.status_code == 200
        assert stock_update_res.json()["stock_quantity"] == 50
        print("✓ Admin updated product stock to 50")

        # 16. Admin deletes product
        del_res = await client.delete(
            f"/api/admin/products/{created_prod_id}",
            headers=admin_headers
        )
        assert del_res.status_code == 200
        print("✓ Admin deleted product successfully")

    print("\n==========================================")
    print("🎉 ALL 16 BACKEND INTEGRATION TESTS PASSED!")
    print("==========================================")

if __name__ == "__main__":
    asyncio.run(main())
