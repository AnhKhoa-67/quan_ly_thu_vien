from pydantic import BaseModel
from typing import Optional, List
from datetime import date

class UserBase(BaseModel):
    username: str
    fullname: str
    role_id: int

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    class Config:
        orm_mode = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class CategoryBase(BaseModel):
    category_code: str
    name: str
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: int
    class Config:
        orm_mode = True

class BookBase(BaseModel):
    book_code: str
    title: str
    publisher: str
    pages: Optional[int] = None
    dimensions: Optional[str] = None
    author: str
    category_id: int

class BookCreate(BookBase):
    pass

class BookResponse(BookBase):
    id: int
    category: Optional[CategoryResponse] = None
    class Config:
        orm_mode = True

class BookCopyBase(BaseModel):
    copy_code: str
    book_id: int
    status: Optional[str] = "Available"
    import_date: date

class BookCopyCreate(BookCopyBase):
    pass

class BookCopyResponse(BookCopyBase):
    id: int
    book: Optional[BookResponse] = None
    class Config:
        orm_mode = True

class ReaderCardBase(BaseModel):
    reader_code: str
    fullname: str
    class_name: str
    dob: date
    gender: str
    status: Optional[str] = "Active"

class ReaderCardCreate(ReaderCardBase):
    pass

class ReaderCardResponse(ReaderCardBase):
    id: int
    class Config:
        orm_mode = True

class BorrowRecordBase(BaseModel):
    copy_id: int
    reader_id: int
    borrow_date: date
    return_date: Optional[date] = None
    status: Optional[str] = "Borrowing"

class BorrowRecordCreate(BorrowRecordBase):
    pass

class BorrowRecordResponse(BorrowRecordBase):
    id: int
    librarian_id: int
    copy: Optional[BookCopyResponse] = None
    reader: Optional[ReaderCardResponse] = None
    librarian: Optional[UserResponse] = None
    class Config:
        orm_mode = True
