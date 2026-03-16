from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date
from database import get_db
import models, schemas
from routers.users import get_current_user

router = APIRouter(
    prefix="/borrow",
    tags=["Borrow Records"]
)

@router.get("/", response_model=List[schemas.BorrowRecordResponse])
def get_borrow_records(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.BorrowRecord).all()

@router.post("/", response_model=schemas.BorrowRecordResponse)
def create_borrow_record(record: schemas.BorrowRecordCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Check duplicate or active borrows for this reader
    active_borrow = db.query(models.BorrowRecord).filter(
        models.BorrowRecord.reader_id == record.reader_id,
        models.BorrowRecord.status == "Borrowing"
    ).first()
    if active_borrow:
        raise HTTPException(status_code=400, detail="Reader already has an active borrowed book")

    # Check copy availability
    db_copy = db.query(models.BookCopy).filter(models.BookCopy.id == record.copy_id).first()
    if not db_copy or db_copy.status != "Available":
        raise HTTPException(status_code=400, detail="Book copy is not available")
    
    # Update copy status
    db_copy.status = "Borrowed"

    # Create record
    db_record = models.BorrowRecord(
        copy_id=record.copy_id,
        reader_id=record.reader_id,
        librarian_id=current_user.id,
        borrow_date=record.borrow_date,
        status="Borrowing"
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record

@router.put("/{record_id}/return", response_model=schemas.BorrowRecordResponse)
def return_book(record_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_record = db.query(models.BorrowRecord).filter(models.BorrowRecord.id == record_id).first()
    if not db_record:
        raise HTTPException(status_code=404, detail="Borrow record not found")
    if db_record.status == "Returned":
        raise HTTPException(status_code=400, detail="Book already returned")
    
    # Update record
    db_record.status = "Returned"
    db_record.return_date = date.today()

    # Update copy status
    db_copy = db.query(models.BookCopy).filter(models.BookCopy.id == db_record.copy_id).first()
    if db_copy:
        db_copy.status = "Available"

    db.commit()
    db.refresh(db_record)
    return db_record
