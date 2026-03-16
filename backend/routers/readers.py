from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models, schemas
from routers.users import get_current_user

router = APIRouter(
    prefix="/readers",
    tags=["Readers"]
)

@router.get("/", response_model=List[schemas.ReaderCardResponse])
def read_readers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.ReaderCard).offset(skip).limit(limit).all()

@router.post("/", response_model=schemas.ReaderCardResponse)
def create_reader(reader: schemas.ReaderCardCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_reader = db.query(models.ReaderCard).filter(models.ReaderCard.reader_code == reader.reader_code).first()
    if db_reader:
        raise HTTPException(status_code=400, detail="Reader code already exists")
    new_reader = models.ReaderCard(**reader.dict())
    db.add(new_reader)
    db.commit()
    db.refresh(new_reader)
    return new_reader

@router.put("/{reader_id}", response_model=schemas.ReaderCardResponse)
def update_reader(reader_id: int, reader: schemas.ReaderCardCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_reader = db.query(models.ReaderCard).filter(models.ReaderCard.id == reader_id).first()
    if not db_reader:
        raise HTTPException(status_code=404, detail="Reader not found")
    
    for key, value in reader.dict().items():
        setattr(db_reader, key, value)
        
    db.commit()
    db.refresh(db_reader)
    return db_reader

@router.delete("/{reader_id}")
def delete_reader(reader_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_reader = db.query(models.ReaderCard).filter(models.ReaderCard.id == reader_id).first()
    if not db_reader:
        raise HTTPException(status_code=404, detail="Reader not found")
    # Mark as inactive or delete
    # Proceeding with deletion
    db.delete(db_reader)
    db.commit()
    return {"message": "Reader deleted successfully"}
