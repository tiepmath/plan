# Ma trận đề kiểm tra lớp 6 và lớp 10

Trang web lập ma trận và bản đặc tả đề kiểm tra. Mở bằng trình duyệt là dùng được, không cần tài khoản hay cài đặt. Xem trước bản chính thức, rồi tải về PDF hoặc Word.

## Cập nhật bản mới lên GitHub Pages

1. Mở kho chứa trên github.com, bấm **Add file → Upload files**.
2. Mở thư mục này trên máy, chọn **tất cả** tệp và thư mục bên trong (`index.html`, `css`, `js`, `fonts`, `thu-vien`, ...), kéo vào trang GitHub. Tệp trùng tên được ghi đè.
3. Bấm **Commit changes**, chờ một, hai phút, rồi mở trang và bấm **Ctrl + F5**.

Lần đầu đưa lên: sau bước 3, vào **Settings → Pages**, chọn **Deploy from a branch**, nhánh **main**, thư mục **/ (root)**, bấm **Save**.

## Cách dùng

1. Chọn **Lớp**, **Môn**, **Kì**, **Phút** ở thanh xanh trên cùng. Mẫu của môn mở ra ngay.
2. **Số câu và điểm**: bấm − và + ở từng dạng câu, từng mức độ. Gõ điểm mỗi câu nếu cần. Dòng cuối cho biết còn thiếu hay thừa bao nhiêu điểm.
3. **Bài học và yêu cầu cần đạt**: sửa tên bài, số tiết, yêu cầu cần đạt. **Thêm bài** lấy từ danh mục có sẵn hoặc tự nhập. **Chia câu theo số tiết** xếp lại câu cho các bài.
4. Bấm vào một câu (ví dụ I.1) để đổi mức độ, năng lực, dạng câu, bài, điểm.
5. Xem **Bản chính thức** ở bên phải, tải PDF hoặc Word.

**Lưu** tải tệp `.json` về máy, **Mở** đọc lại tệp đó. Bài đang làm cũng được lưu trong trình duyệt của từng người, không gửi đi đâu.

## Môn có sẵn

- Lớp 6: Toán, Ngữ văn, Tiếng Anh, Khoa học tự nhiên, Lịch sử và Địa lí, Giáo dục công dân, Tin học, Công nghệ.
- Lớp 10: Toán, Ngữ văn, Tiếng Anh, Vật lí, Hóa học, Sinh học, Lịch sử, Địa lí, Giáo dục kinh tế và pháp luật, Công nghệ. Tin học 10 chọn được nhưng chưa có sẵn bài, cần tự nhập.

Yêu cầu cần đạt lấy từ Chương trình GDPT 2018. **Số tiết và cách xếp mức độ là giả định.** Đối chiếu với chương trình và kế hoạch dạy học của trường trước khi dùng.

## Muốn đổi mặc định

- Tên trường, khoa, năm học: hàm `deTrang` trong `js/loi.js`.
- Danh sách môn, tên và mã năng lực: `MON_LOP`, `NANG_LUC` trong `js/loi.js`.
- Cấu trúc đề (số câu, mức độ, điểm): `CAU_TRUC` trong `js/loi.js`.
- Bài học, số tiết, yêu cầu cần đạt: `js/mau.js`.

## Thư viện và phông chữ

pdf-lib và fontkit (MIT); Tinos, STIX Two Math, Archivo (SIL Open Font License 1.1). Nội dung giấy phép ở thư mục `thu-vien/giay-phep`.
