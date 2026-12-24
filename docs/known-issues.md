# Lỗi đã biết - ai-rules-setup

Những chỗ đã biết là chưa đúng ở v0.3.0. Lỗi **nặng** - báo xanh trên thứ hỏng, mất hoặc ghi đè dữ
liệu người dùng, hay lệnh chính không chạy được - thì được sửa trước khi phát hành, không ghi vào đây.

## Còn mở

- **K1 (nhẹ).** `check-single-source` với thư mục quét có dấu `/` ở cuối, hoặc là `./`, in tên file ở gốc thành
  `/CLAUDE.md` trong lỗi "không có nguồn" (khoá nhóm so chuỗi thô với thư mục gốc). Kết quả đúng / sai vẫn đúng, chỉ
  tên in ra lệch. *Cách tránh:* bỏ dấu `/` cuối, hoặc truyền `.`. Tìm ra trong bài thi bug nội bộ (2026-12-24).

Các lỗi khác tìm thấy trong các lượt dùng thử và bài thi bug đã được sửa (xem `CHANGELOG.md`).

Lỗi chung của cả bộ - nằm ở file dùng chung `docs/interop.md` - được ghi ở `known-issues.md` của
`html-to-code-handoff` (gợi ý bước tiếp: chỉ ba skill có, trong khi tài liệu nói "mỗi cái"). Giới hạn của
bài kiểm dùng chung "không link artifact có id" (dạng link nó không bắt) ghi ở K20 của `html-to-code-handoff`.

## Giới hạn có chủ ý

- **Script canh cấu trúc, không canh nội dung.** Số file luật, độ dài con trỏ, con trỏ có nhắc nguồn
  không, ngoại lệ có ngày không. Hai file tám dòng nói ngược nhau hoàn toàn vẫn được "Đạt". Phân xử
  nội dung là việc của `audit` và agent `rules-arbiter`, và chúng là model - đọc kết luận kèm bằng chứng.
- **Kho ghi nhớ nằm ngoài dự án.** `memory` ghi vào kho ghi nhớ tự động của Claude Code, không vào
  repo; muốn chia sẻ với người khác thì phải chép ra.
