from sqlalchemy import Column, Integer, String, Date, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    fullname = Column(String(100), nullable=False)
    role_id = Column(Integer, nullable=False) # 1: Admin, 2: Librarian

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    category_code = Column(String(20), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)

    books = relationship("Book", back_populates="category")

class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    book_code = Column(String(20), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    publisher = Column(String(100), nullable=False)
    pages = Column(Integer, nullable=True)
    dimensions = Column(String(50), nullable=True)
    author = Column(String(100), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"))

    category = relationship("Category", back_populates="books")
    copies = relationship("BookCopy", back_populates="book")

class BookCopy(Base):
    __tablename__ = "book_copies"

    id = Column(Integer, primary_key=True, index=True)
    copy_code = Column(String(20), unique=True, index=True, nullable=False)
    book_id = Column(Integer, ForeignKey("books.id"))
    status = Column(String(20), default="Available") # Available, Borrowed, Lost
    import_date = Column(Date, nullable=False)

    book = relationship("Book", back_populates="copies")
    borrow_records = relationship("BorrowRecord", back_populates="copy")

class ReaderCard(Base):
    __tablename__ = "reader_cards"

    id = Column(Integer, primary_key=True, index=True)
    reader_code = Column(String(20), unique=True, index=True, nullable=False)
    fullname = Column(String(100), nullable=False)
    class_name = Column(String(50), nullable=False)
    dob = Column(Date, nullable=False)
    gender = Column(String(10), nullable=False)
    status = Column(String(20), default="Active") # Active, Inactive

    borrow_records = relationship("BorrowRecord", back_populates="reader")

class BorrowRecord(Base):
    __tablename__ = "borrow_records"

    id = Column(Integer, primary_key=True, index=True)
    copy_id = Column(Integer, ForeignKey("book_copies.id"))
    reader_id = Column(Integer, ForeignKey("reader_cards.id"))
    librarian_id = Column(Integer, ForeignKey("users.id"))
    borrow_date = Column(Date, nullable=False)
    return_date = Column(Date, nullable=True)
    status = Column(String(20), default="Borrowing") # Borrowing, Returned

    copy = relationship("BookCopy", back_populates="borrow_records")
    reader = relationship("ReaderCard", back_populates="borrow_records")
    librarian = relationship("User")
