# Bàn dựng ma trận đề

Trang web dựng ma trận và bản đặc tả đề kiểm tra. Mở bằng trình duyệt là dùng được, không cần tài khoản hay cài đặt. Xem trước bản chính thức, rồi tải về PDF hoặc Word.

## Đưa lên GitHub Pages

1. Đăng nhập github.com, bấm **New repository**. Đặt tên, ví dụ `ma-tran-de`, chọn **Public**, bấm **Create repository**.
2. Ở trang vừa tạo, bấm **uploading an existing file**.
3. Mở thư mục này trên máy, chọn **tất cả** tệp và thư mục bên trong (`index.html`, `css`, `js`, `fonts`, `thu-vien`, ...), kéo vào trang GitHub. Kéo phần bên trong, không kéo cả thư mục bao ngoài.
4. Bấm **Commit changes**.
5. Vào **Settings → Pages**. Ở **Source** chọn **Deploy from a branch**, ở **Branch** chọn **main** và **/ (root)**, bấm **Save**.
6. Chờ khoảng một, hai phút rồi tải lại trang Pages. Địa chỉ có dạng `https://<tên-tài-khoản>.github.io/ma-tran-de/`. Gửi địa chỉ này cho mọi người.

Khi cần cập nhật, vào kho chứa, bấm **Add file → Upload files** và tải tệp mới lên đè tệp cũ.

## Cách dùng

- **Mẫu**: mở sẵn đề của 9 môn để sửa, hoặc bấm **Đề mới**.
- **Số câu**: bấm + và − ở từng dạng câu, từng mức độ. Câu mới tự vào đơn vị đang thiếu điểm nhất theo số tiết.
- **Ma trận**: chọn dạng câu rồi bấm vào ô để thêm. Bấm vào câu để đổi mức độ, năng lực, dạng, điểm. Kéo câu sang ô khác để chuyển. Khi đang chọn một câu, dùng phím mũi tên để chuyển ô, phím Delete để xóa.
- **Yêu cầu**: ghi yêu cầu cần đạt cho từng mức. Ô viền đỏ là mức đã có câu nhưng chưa ghi yêu cầu.
- **Tiêu đề và năng lực**: sửa tên trường, khoa, môn, kì, năm học và danh sách năng lực.
- **Lưu**: tải tệp `.json` để lần sau bấm **Mở** làm tiếp, hoặc gửi cho đồng nghiệp.

Bài đang làm được lưu trong trình duyệt của từng người, không gửi đi đâu.

## Muốn đổi mặc định

- Tên trường, khoa, năm học: hàm `deTrang` trong `js/loi.js`.
- Tên và mã năng lực từng môn: `NANG_LUC` trong `js/loi.js`.
- Cấu trúc đề (số câu, mức độ, điểm): `CAU_TRUC` trong `js/loi.js`.

## Lưu ý về nội dung

Trong các mẫu có sẵn, yêu cầu cần đạt lấy từ Chương trình GDPT 2018; số tiết và cách xếp mức độ là giả định. Thay bằng kế hoạch dạy học của trường trước khi dùng. Môn có đề chung của Sở thì theo ma trận của Sở.

## Thư viện và phông chữ

pdf-lib và fontkit (MIT); Tinos, STIX Two Math, Archivo (SIL Open Font License 1.1). Nội dung giấy phép ở thư mục `thu-vien/giay-phep`.
