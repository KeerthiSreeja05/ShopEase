from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from database import get_db
from models import Product, Category
from schemas import ProductResponse, CategoryResponse

router = APIRouter(prefix="/api/products", tags=["Products & Categories"])

@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """
    Retrieves all available product categories.
    """
    return db.query(Category).all()

@router.get("", response_model=List[ProductResponse])
def get_products(
    category: Optional[str] = Query(None, description="Filter by category slug"),
    search: Optional[str] = Query(None, description="Search query in product name or description"),
    featured: Optional[bool] = Query(None, description="Filter featured products only"),
    db: Session = Depends(get_db)
):
    """
    Retrieves all products with optional filtering by category slug, search keyword, and featured status.
    """
    query = db.query(Product)

    if category:
        cat = db.query(Category).filter(Category.slug == category).first()
        if cat:
            query = query.filter(Product.category_id == cat.id)
        else:
            return []

    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (Product.name.ilike(search_term)) | (Product.description.ilike(search_term))
        )

    if featured is not None:
        query = query.filter(Product.is_featured == featured)

    return query.order_by(Product.id.desc()).all()

@router.get("/{product_id}", response_model=ProductResponse)
def get_product_details(product_id: int, db: Session = Depends(get_db)):
    """
    Retrieves detailed information for a single product by ID.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found."
        )
    return product
