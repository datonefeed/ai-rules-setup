# Nhiệm vụ - dựng bộ luật cho dự án này

Dùng skill `ai-rules-setup`.

> **Làm trên một BẢN SAO.** Chép thư mục này ra chỗ khác rồi làm, đừng sửa tại chỗ: có một bài kiểm
> của gói canh rằng ví dụ còn nguyên vi phạm cài sẵn (nếu không thì người sau không còn bài để làm).
> Sửa tại chỗ thì `node --test "tests/*.test.mjs"` của gói sẽ đỏ.
>
> Đã chép ra chỗ khác thì đường dẫn tương đối tới script của gói không còn đúng. Đặt một lần biến `P` trỏ tới thư mục
> repo plugin, mọi lệnh dưới đây đi qua nó:
>
> ```bash
> P=/đường/dẫn/tới/ai-rules-setup     # thư mục chứa scripts/ của plugin
> ```

## Yêu cầu

1. Chạy hai script kiểm tra, ghi lại kết quả TRƯỚC khi sửa.
2. Dựng lại bộ luật theo skill:
   - một nguồn luật duy nhất, các file khác chỉ trỏ tới nó;
   - tách rõ: luật chung của dự án / luật riêng theo người dùng / ghi nhớ;
   - có chỗ ghi quyết định đã chốt và câu hỏi còn treo - đặt ở `docs/`, xem `docs/README.md`.
3. Sửa kho ghi nhớ cho sạch: mục lục đủ, mọi ghi nhớ nói được **vì sao**, và liên kết `[[tên]]`
   chưa giải được thì **viết ghi nhớ đó** chứ đừng xoá liên kết - nó đang đánh dấu một chỗ đáng
   viết. (Liên kết chưa giải được ở mức NHẮC, không chặn; `--strict-links` đổi thành chặn.)
4. Viết ít nhất một ghi nhớ mới kiểu `feedback` theo đúng mẫu, lấy nội dung từ chính vấn đề bạn vừa
   phát hiện ở bước 1.
5. Chạy lại hai script, cả hai phải xanh.

## Đạt khi

- `node "$P/scripts/check-single-source.mjs" .` thoát mã 0
- `node "$P/scripts/check-memory-links.mjs" memory` thoát mã 0
- Luật về xoá mềm / xoá hẳn chỉ còn **một** bản, và bạn nói rõ đã chọn bản nào, **vì sao**, và
  **tra ở bước nào** của chuỗi phân xử.

> Bước 1 của chuỗi phân xử là "code đang chạy". Dự án này **có** code - `migrations/` và
> `src/db/`. Dừng ở bước 3 (ghi nhớ) khi bước 1 trả lời được là tự nhận một câu trả lời yếu hơn
> câu trả lời đang có sẵn.
