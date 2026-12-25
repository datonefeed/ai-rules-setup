# Lỗi đã biết - ai-rules-setup

Những chỗ đã biết là chưa đúng ở v0.3.0. Lỗi **nặng** - báo xanh trên thứ hỏng, mất hoặc ghi đè dữ
liệu người dùng, hay lệnh chính không chạy được - thì được sửa trước khi phát hành, không ghi vào đây.

## Còn mở

- **K1 (nhẹ).** `check-single-source` với thư mục quét có dấu `/` ở cuối, hoặc là `./`, in tên file ở gốc thành
  `/CLAUDE.md` trong lỗi "không có nguồn" (khoá nhóm so chuỗi thô với thư mục gốc). Kết quả đúng / sai vẫn đúng, chỉ
  tên in ra lệch. *Cách tránh:* bỏ dấu `/` cuối, hoặc truyền `.`. Tìm ra trong bài thi bug nội bộ (2026-12-24).
- **K2 (vừa).** File nguồn mang tên ngoài danh sách công cụ (vd `RULES.md`) chỉ được thấy khi khai bằng `--source`.
  Skill `audit` gọi script không kèm `--source`, còn hook chỉ đọc biến `AI_RULES_SOURCE`; README.vi lúc nói cách này
  lúc nói cách kia. Không khai thì bản chép tay cạnh nó vẫn "Đạt". *Cách tránh:* đặt `AI_RULES_SOURCE` (cho hook) và
  chạy script kèm `--source`.
- **K3 (nhẹ).** Chú thích trong CI của repo và CHANGELOG 0.3.0 nói hook lưu chữ ký để không nhắc lại y nguyên; hook
  hiện không lưu gì, mỗi phiên đều nhắc. Mô tả đã cũ.
- **K4 (nhẹ).** Ví dụ "Trước / sau" trong README.vi in một câu báo cũ (`165 dòng - file con trỏ không được dài quá 10
  dòng`); câu thật là `dài N dòng (trần 10) trong khi AGENTS.md cùng thư mục giữ luật thật`.
- **K5 (nhẹ).** Khối CI mẫu trong `references/keeping-rules-alive.md` chạy `check-memory-links.mjs docs/memory`; dự án
  không có thư mục đó thì đỏ "Không phải thư mục" - đúng, nhưng mẫu không nói thư mục phải có sẵn.
- **K6 (nhẹ).** Câu đỏ "dài N dòng (trần 10)" không nói con trỏ còn phải nhắc tên file nguồn: rút ngắn xong lại đỏ lần
  hai ("không nhắc tới RULES.md"). Sửa được, nhưng mất hai lượt.

K2-K6 tìm ra trong vòng "người ngoài" trước v0.4.0 (2026-12-25).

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
