# VR Bệnh viện Tiền lâm sàng

Hai ca: Nhi khoa (suy hô hấp, bé trai 4 tuổi) và Sản khoa (sản giật, thai 35 tuần). Thêm `#nhi` hoặc `#san` vào cuối địa chỉ để vào thẳng một ca.

Mô phỏng WebXR của Bệnh viện Tiền lâm sàng, Trường Đại học Nam Cần Thơ. Mở bằng trình duyệt trong kính VR hoặc trên máy tính.

Bản thử, nội dung chuyên môn và thang điểm đang chờ duyệt, chưa dùng để thi.

- `scenario.js`: nội dung ca Nhi, dụng cụ, thuốc, liều, lời thoại, thang điểm, biển tên
- `san.js`: nội dung ca Sản, theo Quyết định 1154/QĐ-BYT ngày 04/5/2024. Lưu đồ trong ca được vẽ lại từ nội dung văn bản, không phải hình gốc của Bộ Y tế
- `app.js`: dựng hình, tương tác, tiếng phổi và tiếng tim
- `audio/`: giọng đọc tạo sẵn. Sửa lời trong `scenario.js` hoặc `san.js` thì phải tạo lại giọng, câu chưa có giọng sẽ chỉ hiện chữ
- `img/`: ảnh phòng, xe thuốc và nhân vật hư cấu do AI tạo

Giấy phép: three.js (MIT), phông Be Vietnam Pro (OFL). Giọng đọc tổng hợp từ mô hình Piper vi_VN vais1000, dữ liệu VAIS-1000 (CC BY 4.0).
