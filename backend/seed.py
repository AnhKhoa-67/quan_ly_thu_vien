import sys
from datetime import date, timedelta
from sqlalchemy.orm import Session
from database import engine, Base, SessionLocal
import models
import auth

def seed_data():
    print("Dropping all existing tables...")
    Base.metadata.drop_all(bind=engine)
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        print("Seeding Users...")
        admin = models.User(username="admin", password=auth.get_password_hash("admin123"), fullname="Quản trị viên Hệ thống", role_id=1)
        lib = models.User(username="librarian", password=auth.get_password_hash("lib123"), fullname="Thủ thư Nguyễn Văn A", role_id=2)
        db.add_all([admin, lib])
        db.commit()

        print("Seeding Categories...")
        cats = [
            models.Category(category_code="IT", name="Công nghệ thông tin", description="Sách lập trình, mạng, phần mềm"),
            models.Category(category_code="VH", name="Văn học", description="Tiểu thuyết, truyện ngắn, thơ"),
            models.Category(category_code="KT", name="Kinh tế", description="Kinh doanh, tài chính, marketing"),
            models.Category(category_code="KN", name="Kỹ năng sống", description="Phát triển bản thân, kỹ năng mềm"),
        ]
        db.add_all(cats)
        db.commit()

        print("Seeding Books...")
        books = [
            models.Book(book_code="IT001", title="Clean Code", publisher="Prentice Hall", pages=464, dimensions="17x23", author="Robert C. Martin", category_id=cats[0].id),
            models.Book(book_code="IT002", title="Design Patterns", publisher="Addison-Wesley", pages=395, dimensions="19x23", author="Erich Gamma", category_id=cats[0].id),
            models.Book(book_code="VH001", title="Nhà Giả Kim", publisher="NXB Hội Nhà Văn", pages=228, dimensions="13x20", author="Paulo Coelho", category_id=cats[1].id),
            models.Book(book_code="VH002", title="Đắc Nhân Tâm", publisher="NXB Tổng Hợp TPHCM", pages=320, dimensions="14x20", author="Dale Carnegie", category_id=cats[1].id),
            models.Book(book_code="KT001", title="Cha Giàu Cha Nghèo", publisher="NXB Trẻ", pages=384, dimensions="14x20", author="Robert T. Kiyosaki", category_id=cats[2].id),
            models.Book(book_code="KN001", title="Tư Duy Nhanh Và Chậm", publisher="NXB Thế Giới", pages=500, dimensions="15x23", author="Daniel Kahneman", category_id=cats[3].id),
        ]
        db.add_all(books)
        db.commit()

        print("Seeding Book Copies...")
        today = date.today()
        copies = [
            models.BookCopy(copy_code="IT001-1", book_id=books[0].id, status="Available", import_date=today - timedelta(days=30)),
            models.BookCopy(copy_code="IT001-2", book_id=books[0].id, status="Available", import_date=today - timedelta(days=30)),
            models.BookCopy(copy_code="IT002-1", book_id=books[1].id, status="Available", import_date=today - timedelta(days=20)),
            models.BookCopy(copy_code="VH001-1", book_id=books[2].id, status="Available", import_date=today - timedelta(days=15)),
            models.BookCopy(copy_code="VH001-2", book_id=books[2].id, status="Available", import_date=today - timedelta(days=15)),
            models.BookCopy(copy_code="KT001-1", book_id=books[4].id, status="Available", import_date=today - timedelta(days=10)),
        ]
        db.add_all(copies)
        db.commit()

        print("Seeding Readers...")
        readers = [
            models.ReaderCard(reader_code="DG001", fullname="Trần Thị B", class_name="KTPM2021", dob=date(2003, 5, 12), gender="Nữ", status="Active"),
            models.ReaderCard(reader_code="DG002", fullname="Lê Hoàng C", class_name="HTTT2022", dob=date(2004, 8, 20), gender="Nam", status="Active"),
            models.ReaderCard(reader_code="DG003", fullname="Phạm Văn D", class_name="KHMT2020", dob=date(2002, 1, 15), gender="Nam", status="Inactive"),
            models.ReaderCard(reader_code="DG004", fullname="Nguyễn Văn E", class_name="CNTT2023", dob=date(2005, 3, 10), gender="Nam", status="Active"),
        ]
        db.add_all(readers)
        db.commit()

        print("Seeding Borrow Records...")
        # DG001 is borrowing VH001-1
        br1 = models.BorrowRecord(copy_id=copies[3].id, reader_id=readers[0].id, librarian_id=lib.id, borrow_date=today - timedelta(days=5), status="Borrowing")
        copies[3].status = "Borrowed"

        # DG002 borrowed IT001-1 and returned it
        br2 = models.BorrowRecord(copy_id=copies[0].id, reader_id=readers[1].id, librarian_id=lib.id, borrow_date=today - timedelta(days=10), return_date=today - timedelta(days=2), status="Returned")
        
        # DG004 is borrowing KT001-1
        br3 = models.BorrowRecord(copy_id=copies[5].id, reader_id=readers[3].id, librarian_id=lib.id, borrow_date=today - timedelta(days=2), status="Borrowing")
        copies[5].status = "Borrowed"

        db.add_all([br1, br2, br3])
        db.commit()

        print("Mock data seeded successfully!")
    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
