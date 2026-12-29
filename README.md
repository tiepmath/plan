# Ma trận đề kiểm tra lớp 6 và lớp 10

Trang web lập ma trận và bản đặc tả đề kiểm tra. Mở bằng trình duyệt là dùng được, không cần tài khoản hay cài đặt. Xem trước bản chính thức, rồi tải về PDF hoặc Word.

## Cập nhật bản mới lên GitHub Pages

1. Mở kho chứa trên github.com, bấm **Add file → Upload files**.
2. Mở thư mục này trên máy, chọn **tất cả** tệp và thư mục bên trong (`index.html`, `css`, `js`, `fonts`, `thu-vien`, ...), kéo vào trang GitHub. Tệp trùng tên được ghi đè.
3. Bấm **Commit changes**, chờ một, hai phút, rồi mở trang và bấm **Ctrl + F5**.

Lần đầu đưa lên: sau bước 3, vào **Settings → Pages**, chọn **Deploy from a branch**, nhánh **main**, thư mục **/ (root)**, bấm **Save**.

## Cách dùng

1. Chọn kì, môn, lớp, số phút trong câu ở trên cùng. Các bài của môn mở ra ngay.
2. Sửa **số tiết**, thêm hoặc bỏ bài. Hoặc bấm **Dán từ kế hoạch dạy học** để dán cả cột tên bài và số tiết từ Excel, Word. Công cụ tự chuyển câu giữa các bài, giữ đủ 10 điểm và giữ tỉ lệ mức độ.
3. Nhìn dòng đầu trang. Màu xanh là đề đã cân. Màu cam là có chỗ nhập sai, mỗi chỗ ghi rõ lí do và phần lớn có nút sửa.
4. Muốn chỉnh tay: bấm mũi tên ở cuối dòng bài, chọn một câu rồi đổi mức độ, năng lực hoặc bài. Câu bạn đổi mức hoặc chuyển bài được **ghim**, công cụ không tự chuyển câu đó nữa.
5. Tải PDF hoặc Word ở bên phải.

**Đổi số câu** chọn khung đề hoặc tăng giảm từng loại câu. **Chép lệnh cho AI soạn đề** chép bản đặc tả kèm yêu cầu và phần tự kiểm để dán vào Gemini, Claude.

Trong mục **Thêm**: đổi tên trường và năng lực, lưu thành tệp `.json`, mở tệp đã lưu, chép liên kết gửi đồng nghiệp. Bài đang làm lưu trong trình duyệt của từng người. Liên kết chứa toàn bộ nội dung ma trận, ai có liên kết đều xem được.

Ngữ văn và Tiếng Anh chia điểm theo phần của đề, không theo số tiết.

## Môn có sẵn

- Lớp 6: Toán, Ngữ văn, Tiếng Anh, Khoa học tự nhiên, Lịch sử và Địa lí, Giáo dục công dân, Tin học, Công nghệ.
- Lớp 10: Toán, Ngữ văn, Tiếng Anh, Vật lí, Hóa học, Sinh học, Lịch sử, Địa lí, Giáo dục kinh tế và pháp luật, Công nghệ. Tin học 10 chọn được nhưng chưa có sẵn bài, cần tự nhập.

Yêu cầu cần đạt lấy từ Chương trình GDPT 2018. **Số tiết và cách xếp mức độ là giả định.** Đối chiếu với chương trình và kế hoạch dạy học của trường trước khi dùng.

## Muốn đổi mặc định

- Tên trường, khoa, năm học: hàm `deTrang` trong `js/loi.js`.
- Danh sách môn, tên và mã năng lực: `MON_LOP`, `NANG_LUC` trong `js/loi.js`.
- Cấu trúc đề (số câu, mức độ, điểm): `CAU_TRUC` trong `js/loi.js`.
- Bài học, số tiết, yêu cầu cần đạt: `js/mau.js`.
- Cách tự cân và các phép bắt lỗi: `js/can.js`.

## Thư viện và phông chữ

pdf-lib và fontkit (MIT); Tinos, STIX Two Math, Archivo (SIL Open Font License 1.1). Nội dung giấy phép ở thư mục `thu-vien/giay-phep`.
