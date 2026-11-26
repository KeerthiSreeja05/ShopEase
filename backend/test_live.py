import os
import sys
import time
import threading
import urllib.request
import json

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, CURRENT_DIR)

import uvicorn
from main import app

def start_server():
    config = uvicorn.Config(app=app, host="127.0.0.1", port=8001, log_level="warning")
    server = uvicorn.Server(config)
    server.run()

def run_tests():
    t = threading.Thread(target=start_server, daemon=True)
    t.start()
    time.sleep(1.5)  # wait for uvicorn to bind

    base_url = "http://127.0.0.1:8001"

    # Helper function for JSON requests
    def req(path, method="GET", data=None, token=None):
        url = f"{base_url}{path}"
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        body = json.dumps(data).encode("utf-8") if data else None
        request = urllib.request.Request(url, data=body, headers=headers, method=method)
        try:
            with urllib.request.urlopen(request) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read().decode("utf-8"))

    print("1. Testing Root endpoint...")
    status, res = req("/")
    assert status == 200
    print("   ✓ Root response:", res["message"])

    print("2. Testing Categories endpoint...")
    status, cats = req("/api/products/categories")
    assert status == 200
    assert len(cats) == 5
    print(f"   ✓ {len(cats)} categories retrieved:", [c["name"] for c in cats])

    print("3. Testing Products endpoint...")
    status, prods = req("/api/products")
    assert status == 200
    assert len(prods) >= 20
    print(f"   ✓ {len(prods)} products retrieved")

    print("4. Testing Category filter & Search...")
    status, filtered = req("/api/products?category=electronics")
    assert status == 200
    assert len(filtered) >= 4
    print(f"   ✓ Filter 'electronics' returned {len(filtered)} products")

    status, search_res = req("/api/products?search=headphones")
    assert status == 200
    assert len(search_res) >= 1
    print(f"   ✓ Search 'headphones' returned {len(search_res)} items")

    print("5. Testing Customer Registration & Duplicate Email Prevention...")
    reg_data = {
        "full_name": "Test Capstone User",
        "email": "tester@example.com",
        "password": "mypassword123",
        "confirm_password": "mypassword123"
    }
    status, reg_res = req("/api/auth/register", method="POST", data=reg_data)
    assert status == 201
    cust_token = reg_res["access_token"]
    print("   ✓ User registered successfully and received token")

    status, dup_res = req("/api/auth/register", method="POST", data=reg_data)
    assert status == 400
    print("   ✓ Duplicate registration prevented with 400 Bad Request:", dup_res["detail"])

    print("6. Testing Customer Login...")
    login_data = {"email": "customer@shopease.com", "password": "customer123"}
    status, login_res = req("/api/auth/login", method="POST", data=login_data)
    assert status == 200
    token = login_res["access_token"]
    print("   ✓ Demo customer login succeeded")

    print("7. Testing Cart Management...")
    first_prod_id = prods[0]["id"]
    status, cart_add = req("/api/cart/items", method="POST", data={"product_id": first_prod_id, "quantity": 2}, token=token)
    assert status == 201
    item_id = cart_add["id"]
    print(f"   ✓ Added 2 of Product #{first_prod_id} to cart (CartItem #{item_id})")

    status, cart = req("/api/cart", token=token)
    assert status == 200
    assert cart["total_items"] == 2
    print(f"   ✓ Cart summary verified: {cart['total_items']} items, total ${cart['total_amount']}")

    status, cart_up = req(f"/api/cart/items/{item_id}", method="PUT", data={"quantity": 3}, token=token)
    assert status == 200
    assert cart_up["quantity"] == 3
    print("   ✓ Cart quantity updated to 3")

    print("8. Testing Checkout & Order Placement...")
    order_data = {
        "customer_name": "Alex Johnson",
        "phone_number": "+1 (555) 234-5678",
        "delivery_address": "456 University Boulevard, Apt 4B"
    }
    status, order = req("/api/orders", method="POST", data=order_data, token=token)
    assert status == 201
    order_id = order["id"]
    print(f"   ✓ Order #{order_id} placed! Status: {order['status']}, Total: ${order['total_amount']}")

    status, cart_after = req("/api/cart", token=token)
    assert cart_after["total_items"] == 0
    print("   ✓ Cart automatically cleared after order placement")

    print("9. Testing Customer Order History...")
    status, orders = req("/api/orders", token=token)
    assert status == 200
    assert any(o["id"] == order_id for o in orders)
    print(f"   ✓ Order #{order_id} confirmed in customer order history")

    print("10. Testing Admin Login & RBAC Security...")
    status, admin_login = req("/api/auth/login", method="POST", data={"email": "admin@shopease.com", "password": "admin123"})
    assert status == 200
    admin_token = admin_login["access_token"]
    print("   ✓ Admin logged in successfully")

    status, forbidden = req("/api/admin/dashboard", token=token)  # customer token
    assert status == 403
    print("   ✓ RBAC enforced: Customer receives 403 Forbidden for admin dashboard")

    status, admin_stats = req("/api/admin/dashboard", token=admin_token)
    assert status == 200
    print(f"   ✓ Admin Dashboard Stats: {admin_stats['total_products']} products, {admin_stats['total_orders']} orders, ${admin_stats['total_revenue']} revenue")

    print("11. Testing Admin Order Status Management...")
    status, updated_order = req(f"/api/admin/orders/{order_id}/status", method="PATCH", data={"status": "Confirmed"}, token=admin_token)
    assert status == 200
    assert updated_order["status"] == "Confirmed"
    print("   ✓ Admin updated order status to 'Confirmed'")

    status, cust_view = req(f"/api/orders/{order_id}", token=token)
    assert cust_view["status"] == "Confirmed"
    print("   ✓ Customer verified new status 'Confirmed' on their order")

    print("12. Testing Admin Product CRUD...")
    new_prod = {
        "name": "Admin Handcrafted Oak Bookshelf",
        "description": "Premium solid oak bookshelf with 5 adjustable tiers.",
        "price": 189.99,
        "category_id": cats[2]["id"],
        "image_url": "https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800",
        "stock_quantity": 12,
        "is_featured": True
    }
    status, created_p = req("/api/admin/products", method="POST", data=new_prod, token=admin_token)
    assert status == 201
    p_id = created_p["id"]
    print(f"   ✓ Admin created new product #{p_id}: {created_p['name']}")

    status, stock_p = req(f"/api/admin/products/{p_id}/stock", method="PATCH", data={"stock_quantity": 25}, token=admin_token)
    assert status == 200
    assert stock_p["stock_quantity"] == 25
    print("   ✓ Admin updated stock to 25")

    status, del_p = req(f"/api/admin/products/{p_id}", method="DELETE", token=admin_token)
    assert status == 200
    print("   ✓ Admin deleted product successfully")

    print("\n" + "="*50)
    print("🎉 ALL 12 END-TO-END SYSTEM TESTS PASSED PERFECTLY!")
    print("="*50)

if __name__ == "__main__":
    run_tests()
