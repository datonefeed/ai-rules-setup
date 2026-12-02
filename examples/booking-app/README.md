# booking-app (dự án mẫu)

Dự án giả lập để thử skill `ai-rules-setup`. Không chạy được, nhưng **có code thật để tra**:
`migrations/` và `src/db/` là thứ bạn cần mở khi hai file luật nói ngược nhau.

## Tình trạng hiện tại - cố ý để sẵn vấn đề

- **Hai file luật cùng thư mục, nội dung đã lệch nhau.** Rõ nhất: một bên nói xoá mềm, một bên nói
  xoá hẳn. Còn hai chỗ lệch nữa, kín hơn - tìm đi.
- **Kho ghi nhớ `memory/` đang mục rữa** theo ba kiểu: một liên kết `[[tên]]` chưa có ghi nhớ
  tương ứng, một ghi nhớ không nằm trong mục lục (nên không bao giờ được nạp), và một ghi nhớ
  không nói **vì sao**.
- **Chưa có chỗ ghi quyết định, chưa có chỗ ghi câu hỏi còn treo.**

Bẫy chính: file mới hơn là file **sai**. Nó tự khai điều đó ở dòng cuối, nếu bạn đọc tới.

## Nhiệm vụ

Xem `TASK.md`.
