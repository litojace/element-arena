# Nhập tên pháp lý vào Render

Làm **trước khi** #2074 được merge. Tên chỉ nằm trong Render: đừng gửi tên
trong chat, và tên không bao giờ nằm trong repo. Khi trang được đăng, ai mở
trang cũng đọc được tên này.

Vào [dashboard.render.com](https://dashboard.render.com), rồi làm 3 bước dưới
đây cho **cả ba** dịch vụ:

- **2D-POKEMON** (game)
- **element-arena** (máy chủ)
- **element-arena-site** (website)

1. Bấm vào tên dịch vụ, rồi bấm **Environment** ở menu bên trái.
2. Ở phần **Environment Variables**, bấm **Edit** (nếu có), rồi
   **Add variable**. Ô Key: `LEGAL_NAME`. Ô Value: tên pháp lý, đúng như muốn
   hiện trên trang. Nên copy rồi dán để cả ba nơi giống hệt nhau.
3. Ở menu lưu, chọn **Save only**. Chưa có gì được đăng ở bước này.

Nếu thiếu tên ở một dịch vụ, bản build của dịch vụ đó dừng lại và báo lỗi; bản
đang chạy vẫn giữ nguyên.
