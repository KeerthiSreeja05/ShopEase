from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import Order, OrderItem, CartItem, Product, User
from schemas import OrderCreate, OrderResponse
from auth import get_current_user

router = APIRouter(prefix="/api/orders", tags=["Orders"])

@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def checkout_and_create_order(
    order_data: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Places an order from the user's active shopping cart:
    1. Verifies cart is not empty.
    2. Validates and decrements product stock.
    3. Calculates order total.
    4. Creates Order and OrderItem records.
    5. Clears the user's cart.
    """
    cart_items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    if not cart_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your cart is empty. Add products to cart before checkout."
        )

    # 1. Validate stock availability for all items before any changes
    total_amount = 0.0
    for item in cart_items:
        product = item.product
        if not product:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid product in cart.")
        if item.quantity > product.stock_quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot order {item.quantity} of '{product.name}'. Only {product.stock_quantity} left in stock."
            )
        total_amount += product.price * item.quantity

    total_amount = round(total_amount, 2)

    # 2. Create the Order
    new_order = Order(
        user_id=current_user.id,
        customer_name=order_data.customer_name.strip(),
        phone_number=order_data.phone_number.strip(),
        delivery_address=order_data.delivery_address.strip(),
        total_amount=total_amount,
        status="Pending"
    )
    db.add(new_order)
    db.flush()  # Generates new_order.id

    # 3. Create OrderItems & decrement product stock
    for item in cart_items:
        product = item.product
        order_item = OrderItem(
            order_id=new_order.id,
            product_id=product.id,
            product_name=product.name,
            price=product.price,
            quantity=item.quantity
        )
        db.add(order_item)

        # Deduct stock
        product.stock_quantity -= item.quantity

    # 4. Clear User's Cart
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()

    db.commit()
    db.refresh(new_order)
    return new_order

@router.get("", response_model=List[OrderResponse])
def get_user_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieves all past orders placed by the currently authenticated customer.
    """
    return db.query(Order).filter(Order.user_id == current_user.id).order_by(Order.created_at.desc()).all()

@router.get("/{order_id}", response_model=OrderResponse)
def get_order_details(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieves full details of a specific order belonging to the customer.
    """
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found or does not belong to your account."
        )
    return order

@router.put("/{order_id}/cancel", response_model=OrderResponse)
def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Cancels an eligible customer order (Pending or Confirmed).
    Restocks product inventory.
    Rejects cancellation for Shipped, Delivered, or already Cancelled orders.
    """
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found or does not belong to your account."
        )

    if order.status in ["Shipped", "Delivered", "Cancelled"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Order #{order_id} cannot be cancelled because it is already {order.status.lower()}."
        )

    # Restock inventory
    for item in order.items:
        if item.product_id:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                product.stock_quantity += item.quantity

    order.status = "Cancelled"
    db.commit()
    db.refresh(order)
    return order
