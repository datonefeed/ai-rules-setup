# Lỗi đã biết - ai-rules-setup

Những chỗ đã biết là chưa đúng ở v0.3.0. Lỗi **nặng** - báo xanh trên thứ hỏng, mất hoặc ghi đè dữ
liệu người dùng, hay lệnh chính không chạy được - thì được sửa trước khi phát hành, không ghi vào đây.

## Dự kiến sửa ở 0.3.1

Không có lỗi vừa hay nhẹ nào còn mở cho gói này sau các lượt dùng thử của v0.3.0 - mọi chỗ tìm thấy
đã được sửa trong 0.3.0 (xem `CHANGELOG.md`).

Lỗi chung của cả bộ - nằm ở file dùng chung `docs/interop.md` - được ghi ở `known-issues.md` của
`html-to-code-handoff` (gợi ý bước tiếp: chỉ ba skill có, trong khi tài liệu nói "mỗi cái"). Giới hạn của
bài kiểm dùng chung "không link artifact có id" (dạng link nó không bắt) ghi ở K20 của `html-to-code-handoff`.

## Giới hạn có chủ ý

- **Script canh cấu trúc, không canh nội dung.** Số file luật, độ dài con trỏ, con trỏ có nhắc nguồn
  không, ngoại lệ có ngày không. Hai file tám dòng nói ngược nhau hoàn toàn vẫn được "Đạt". Phân xử
  nội dung là việc của `audit` và agent `rules-arbiter`, và chúng là model - đọc kết luận kèm bằng chứng.
- **Kho ghi nhớ nằm ngoài dự án.** `memory` ghi vào kho ghi nhớ tự động của Claude Code, không vào
  repo; muốn chia sẻ với người khác thì phải chép ra.
