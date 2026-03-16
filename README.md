# 📚 Hệ Thống Quản Lý Thư Viện (Library Management System)

Một hệ thống thẻ thư viện thông minh, hiện đại quản lý sách, độc giả và lịch sử mượn trả một cách chuyên nghiệp. Ứng dụng được thiết kế với giao diện chuẩn UI/UX quốc tế (Glassmorphism, Light/Dark theme) và backend FastAPI mạnh mẽ.

## ✨ Tính Năng Nổi Bật (Features)

- **Quản lý Đầu sách & Bản sao**: Thêm, sửa, xoá thông tin chi tiết các đầu sách. Quản lý kho vật lý với các **Bản sao sách** (`Book Copies`).
- **Mượn & Trả sách thông minh**: Quản lý lịch sử mượn trả rõ ràng, hỗ trợ trạng thái *"Đang mượn"* và *"Đã trả"*.
- **Quản lý Độc giả**: Quản lý hồ sơ người dùng, thông tin chi tiết, trạng thái hoạt động của thẻ thư viện.
- **Thống Kê (Dashboard)**: Biểu đồ trực quan, theo dõi nhanh chóng số lượng Đầu sách, Bản sao sách, Sách đang định cư mượn và danh sách Độc giả chậm trả.
- **Giao diện Cao cấp (Premium UI)**: Tích hợp Tailwind CSS, cung cấp trải nghiệm hiện đại (hiệu ứng bóng đổ, chuyển động mượt mà, sidebar thông minh).
- **Hỗ trợ Đa Ngôn Ngữ**: Giao diện hoàn toàn bằng tiếng Việt thân thiện với người dùng.
- **Dữ liệu Mẫu (Mock Data)**: Có sẵn script thiết lập dữ liệu mô phỏng để test ngay sau khi cài đặt.

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Tailwind CSS
- **Iconography**: Lucide React
- **Routing**: React Router DOM
- **Network Request**: Axios

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite (dễ dàng migrate sang PostgreSQL/MySQL)
- **ORM**: SQLAlchemy
- **Data Validation**: Pydantic
- **Authentication**: JWT (JSON Web Tokens) + Passlib (Bcrypt)

## 🚀 Hướng Dẫn Cài Đặt (Installation)

Yêu cầu môi trường:
- Node.js (>= 18)
- Python (>= 3.9)
- Git

### 1. Clone repository
```bash
git clone https://github.com/AnhKhoa-67/quan_ly_thu_vien.git
cd quan_ly_thu_vien
```

### 2. Cài đặt Backend
```bash
cd backend
# Tạo môi trường ảo
python3 -m venv venv
source venv/bin/activate  # (Dành cho MacOS/Linux)
# .\venv\Scripts\activate   (Dành cho Windows)

# Cài thư viện
pip install -r requirements.txt

# Tạo dữ liệu mẫu mock data (bắt buộc để chạy lần đầu)
python seed.py

# Chạy server
uvicorn main:app --reload
# Backend sẽ chạy tại: http://localhost:8000
```

### 3. Cài đặt Frontend
Mở một Terminal mới (giữ Terminal backend vẫn đang chạy).
```bash
cd frontend
npm install

# Khởi chạy frontend
npm run dev
# Frontend sẽ chạy tại: http://localhost:5173
```

*(Hoặc sử dụng nhanh script `run.sh` bằng cách cấp quyền thực thi `chmod +x run.sh` và chạy `./run.sh` ở thư mục gốc nếu bạn dùng MacOS/Linux).*

## 🔑 Tài Khoản Đăng Nhập Mặc Định

Sau khi chạy `seed.py`, hệ thống tự sinh ra tài khoản để test:
- **Admin**: Tài khoản: `admin` | Mật khẩu: `admin123`
- **Thủ thư**: Tài khoản: `librarian` | Mật khẩu: `lib123`

---
*Dự án được phát triển trong khuôn khổ Đồ án Quản lý Thư viện - AD - Vibe Coding.*
