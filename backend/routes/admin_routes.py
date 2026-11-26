from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from database import get_db
from models import Order, Product, User, Category
from schemas import (
    AdminDashboardStats,
    OrderResponse,
    OrderStatusUpdate,
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductStockUpdate,
)
from auth import get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Admin Management"])

@router.get("/dashboard", response_model=AdminDashboardStats)
def get_admin_dashboard_stats(
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Returns real, dynamically calculated statistics from the database for the admin dashboard:
    - total_products: actual count of products stored in the database
    - total_customers: actual count of registered customer accounts (excluding admins)
    - total_orders: actual count of customer orders across all statuses (including cancelled)
    - total_revenue: sum of total_amount from actual orders excluding cancelled orders
    - recent_orders: latest customer orders sorted by creation date descending
    """
    total_products = db.query(Product).count()
    total_customers = db.query(User).filter(User.role == "customer").count()
    total_orders = db.query(Order).count()

    # Dynamic SQL calculation of revenue excluding cancelled orders
    revenue_val = (
        db.query(func.coalesce(func.sum(Order.total_amount), 0.0))
        .filter(Order.status != "Cancelled")
        .scalar()
    )
    total_revenue = round(float(revenue_val or 0.0), 2)

    # Latest 10 orders placed by customers, newest first
    recent_orders = (
        db.query(Order)
        .order_by(Order.created_at.desc())
        .limit(10)
        .all()
    )

    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "recent_orders": recent_orders
    }

# ----------------- Admin Product Management -----------------
@router.post("/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    product_in: ProductCreate,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Allows admin to create a new product in the store.
    """
    category = db.query(Category).filter(Category.id == product_in.category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Specified category does not exist."
        )

    product = Product(
        name=product_in.name.strip(),
        description=product_in.description.strip(),
        price=product_in.price,
        category_id=product_in.category_id,
        image_url=product_in.image_url.strip(),
        stock_quantity=product_in.stock_quantity,
        is_featured=product_in.is_featured or False
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product

@router.put("/products/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product_update: ProductUpdate,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Allows admin to update any attributes of an existing product.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    update_data = product_update.model_dump(exclude_unset=True)
    if "category_id" in update_data:
        cat = db.query(Category).filter(Category.id == update_data["category_id"]).first()
        if not cat:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category does not exist.")

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product

@router.patch("/products/{product_id}/stock", response_model=ProductResponse)
def update_product_stock(
    product_id: int,
    stock_in: ProductStockUpdate,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Quick endpoint for admin to update a product's stock quantity.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    product.stock_quantity = stock_in.stock_quantity
    db.commit()
    db.refresh(product)
    return product

@router.delete("/products/{product_id}", status_code=status.HTTP_200_OK)
def delete_product(
    product_id: int,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Allows admin to delete a product from the database.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    db.delete(product)
    db.commit()
    return {"message": f"Product '{product.name}' deleted successfully."}

# ----------------- Admin Order Management -----------------
@router.get("/orders", response_model=List[OrderResponse])
def get_all_orders(
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Allows admin to view all customer orders across the platform.
    """
    return db.query(Order).order_by(Order.created_at.desc()).all()

@router.patch("/orders/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    status_in: OrderStatusUpdate,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Allows admin to update order status.
    Valid statuses: 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'
    """
    valid_statuses = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"]
    new_status = status_in.status.strip()
    if new_status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status '{new_status}'. Allowed statuses: {', '.join(valid_statuses)}"
        )

    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    # If status is being changed to Cancelled from another status, restore stock
    if new_status == "Cancelled" and order.status != "Cancelled":
        for item in order.items:
            if item.product:
                item.product.stock_quantity += item.quantity

    order.status = new_status
    db.commit()
    db.refresh(order)
    return order
