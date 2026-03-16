# BÀI TẬP VIBE CODING 2

## Xây dựng hệ thống quản lý thư viện

------------------------------------------------------------------------

## 1. Giới thiệu

Hệ thống quản lý thư viện cho trường Đại học hỗ trợ:

-   Quản lý thông tin sách
-   Quản lý thông tin độc giả
-   Quản lý hoạt động mượn / trả sách
-   Quản lý người dùng hệ thống
-   Thống kê báo cáo

------------------------------------------------------------------------

## 2. Mục tiêu

Bài tập giúp sinh viên:

-   Sử dụng AI tools để tạo phần mềm từ prompt
-   Chuyển yêu cầu nghiệp vụ thành prompt kỹ thuật
-   Kiểm tra và sửa lỗi code do AI tạo ra
-   Hiểu quy trình phát triển sản phẩm

Workflow:

MVP → Iteration → Product Improvement

------------------------------------------------------------------------

## 3. Chức năng hệ thống

### 3.1 Quản lý độc giả

Sinh viên muốn mượn sách phải đăng ký **thẻ thư viện**.

Thông tin thẻ:

  Thuộc tính   Mô tả
  ------------ ---------------
  Mã độc giả   ID sinh viên
  Họ tên       Tên sinh viên
  Lớp          Lớp học
  Ngày sinh    Ngày sinh
  Giới tính    Nam / Nữ

Chức năng:

-   Thêm thẻ thư viện
-   Sửa thông tin thẻ
-   Xóa thẻ thư viện

------------------------------------------------------------------------

### 3.2 Quản lý sách

Sách được quản lý theo **đầu sách** và **bản sao**.

#### Thông tin đầu sách

  Thuộc tính      Mô tả
  --------------- -----------------
  Mã đầu sách     ID
  Tên đầu sách    Tên sách
  Nhà xuất bản    Publisher
  Số trang        Number of pages
  Kích thước      Size
  Tác giả         Author
  Số lượng sách   Total copies

#### Thông tin bản sao

  Thuộc tính   Mô tả
  ------------ ----------------------
  Mã đầu       ID đầu sách
  Mã sách      ID bản sao
  Tình trạng   Available / Borrowed
  Ngày nhập    Ngày nhập kho

Chức năng:

-   Thêm sách
-   Cập nhật thông tin sách
-   Xóa sách

------------------------------------------------------------------------

### 3.3 Quản lý chuyên ngành

  Thuộc tính         Mô tả
  ------------------ -------------
  Mã chuyên ngành    ID
  Tên chuyên ngành   Tên ngành
  Mô tả              Description

------------------------------------------------------------------------

### 3.4 Quản lý mượn sách

Quy tắc:

-   Mỗi độc giả chỉ được mượn **1 cuốn mỗi lần**

Thông tin phiếu mượn:

  Thuộc tính   Mô tả
  ------------ ---------------
  Mã sách      ID sách
  Mã độc giả   ID độc giả
  Mã thủ thư   Thủ thư xử lý
  Ngày mượn    Borrow date
  Tình trạng   Borrow status

------------------------------------------------------------------------

### 3.5 Trả sách

Khi độc giả trả sách:

-   Thủ thư cập nhật tình trạng phiếu mượn
-   Hệ thống cập nhật tình trạng sách

------------------------------------------------------------------------

### 3.6 Báo cáo thống kê

Các báo cáo:

1.  Danh sách sách được mượn nhiều nhất
2.  Danh sách độc giả chưa trả sách

------------------------------------------------------------------------

### 3.7 Quản lý người dùng hệ thống

Vai trò: **Admin**

Quyền:

-   Thêm nhân viên thư viện
-   Cấp tài khoản
-   Phân quyền
-   Sửa thông tin
-   Xóa nhân viên

Thông tin nhân viên:

  Thuộc tính     Mô tả
  -------------- ----------
  Mã nhân viên   ID
  Tên            Name
  Vai trò        Role
  Username       Login
  Password       Password

------------------------------------------------------------------------

## 4. Xác thực hệ thống

Người dùng phải **đăng nhập trước khi sử dụng hệ thống**.

------------------------------------------------------------------------

## 5. Quy trình thực hiện

1.  Xác định Actor và Use Case
2.  Xác định số trang giao diện UI
3.  Dùng AI tools phân tích yêu cầu
4.  Kiểm tra lại requirement
5.  Phát triển và kiểm thử hệ thống

------------------------------------------------------------------------

## 6. Yêu cầu nộp bài

Sinh viên cần nộp:

-   Thông tin nhóm
-   Mức độ hoàn thành (thang điểm 1-10)
-   Tự đánh giá
-   Link GitHub repo
-   Công nghệ sử dụng
-   Quy trình làm việc nhóm
