from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models, schemas
from routers.users import get_current_user

router = APIRouter(
    prefix="/books",
    tags=["Books"]
)

# Categories
@router.get("/categories", response_model=List[schemas.CategoryResponse])
def get_categories(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Category).all()

@router.post("/categories", response_model=schemas.CategoryResponse)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_cat = models.Category(**category.dict())
    db.add(db_cat)
    db.commit()
    db.refresh(db_cat)
    return db_cat

@router.put("/categories/{cat_id}", response_model=schemas.CategoryResponse)
def update_category(cat_id: int, category: schemas.CategoryCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_cat = db.query(models.Category).filter(models.Category.id == cat_id).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Category not found")
    for k, v in category.dict().items():
        setattr(db_cat, k, v)
    db.commit()
    db.refresh(db_cat)
    return db_cat

@router.delete("/categories/{cat_id}")
def delete_category(cat_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_cat = db.query(models.Category).filter(models.Category.id == cat_id).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(db_cat)
    db.commit()
    return {"message": "Deleted category"}

# Books
@router.get("/", response_model=List[schemas.BookResponse])
def get_books(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Book).all()

@router.post("/", response_model=schemas.BookResponse)
def create_book(book: schemas.BookCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_book = models.Book(**book.dict())
    db.add(db_book)
    db.commit()
    db.refresh(db_book)
    return db_book

@router.put("/{book_id}", response_model=schemas.BookResponse)
def update_book(book_id: int, book: schemas.BookCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not db_book:
        raise HTTPException(status_code=404, detail="Book not found")
    for k, v in book.dict().items():
        setattr(db_book, k, v)
    db.commit()
    db.refresh(db_book)
    return db_book

@router.delete("/{book_id}")
def delete_book(book_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not db_book:
        raise HTTPException(status_code=404, detail="Book not found")
    db.delete(db_book)
    db.commit()
    return {"message": "Deleted book"}

# Book Copies
@router.get("/copies", response_model=List[schemas.BookCopyResponse])
def get_copies(book_id: int = None, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    query = db.query(models.BookCopy)
    if book_id is not None:
        query = query.filter(models.BookCopy.book_id == book_id)
    return query.all()

@router.post("/copies", response_model=schemas.BookCopyResponse)
def create_copy(copy: schemas.BookCopyCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_copy = models.BookCopy(**copy.dict())
    db.add(db_copy)
    db.commit()
    db.refresh(db_copy)
    return db_copy

@router.delete("/copies/{copy_id}")
def delete_copy(copy_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_copy = db.query(models.BookCopy).filter(models.BookCopy.id == copy_id).first()
    if not db_copy:
        raise HTTPException(status_code=404, detail="Copy not found")
    db.delete(db_copy)
    db.commit()
    return {"message": "Deleted copy"}
