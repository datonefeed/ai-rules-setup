# Một nguồn luật

## Chuyện đã xảy ra

Một dự án có hai file luật cho giao diện: một file cho công cụ A, một file cho công cụ B, nội dung
chép tay sang nhau. Công cụ B được cập nhật liên tục, công cụ A thì không.

Bản cũ dần tụt lại: nó vẫn mô tả dự án như lúc mới dựng khung, và thiếu toàn bộ các luật đã chốt
từ đó tới giờ.

Agent đọc bản cũ. Nó không làm sai - nó làm **đúng theo luật nó đọc được**. Không file nào hỏng,
không lệnh nào đỏ, không ai phát hiện. Cho tới lúc có người mở cả hai file cạnh nhau.

Bài học không phải "phải chăm cập nhật hơn". Bài học là: **đừng để có hai bản.**

## Luật

Mỗi thư mục có luật thì chọn **một** file nguồn. Mọi file luật khác trong cùng thư mục chỉ được là
con trỏ ngắn: vài dòng, có nhắc tên file nguồn, và nếu công cụ hỗ trợ thì có chỉ thị nạp file đó.

```markdown
# CLAUDE.md - tên dự án

> Luật của repo nằm ở `AGENTS.md` (nạp ngay dưới). Sửa luật thì sửa `AGENTS.md`, không chép sang
> đây để khỏi có hai bản lệch nhau.

@AGENTS.md
```

Chọn file nào làm nguồn thì tuỳ, miễn nhất quán. Một cách chọn hợp lý: lấy tên file **trung lập với
công cụ** làm nguồn, vì nó không gắn với một sản phẩm cụ thể và người mới cũng đọc được.

## Khi công cụ không nạp được file khác

Một số công cụ chỉ đọc đúng file của nó, không có cơ chế nạp file khác. Ba cách, theo thứ tự ưu
tiên:

1. **Con trỏ bằng lời**: file ngắn, câu đầu nói "luật đầy đủ ở `AGENTS.md`, đọc file đó trước khi
   làm". Agent đọc được và đi lấy. Đây là cách đơn giản nhất và đủ dùng trong phần lớn trường hợp.
2. **Sinh tự động**: một bước trong CI hoặc một móc trước khi commit chép nguồn sang file đích. File
   đích phải có dòng đầu ghi "FILE SINH TỰ ĐỘNG - đừng sửa ở đây".
3. **Chấp nhận ngoại lệ**, khai vào `.rules-allow.json` kèm lý do **và ngày**.

Đừng chọn cách 2 nếu chưa cần: file sinh tự động mà không ai để ý thì vẫn thành bản thứ hai khi
bước sinh hỏng.

## Ngoại lệ phải có ngày

```json
{
  "docs/legacy/CLAUDE.md": "bản đóng băng cho nhánh cũ, gỡ khi nhánh đóng - v0.2.0"
}
```

Script bắt lỗi khi ngoại lệ không có ngày. Lý do: ngoại lệ không có ngày thì không ai rà lại bao
giờ, và sau sáu tháng không còn ai nhớ nó để đó làm gì. Có ngày thì mỗi lần đọc là một lần tự hỏi
"cái này còn cần không".

## Luật này áp cho cả thư mục con

Repo lớn hay có luật riêng cho từng phần (`apps/api/AGENTS.md`, `apps/web/AGENTS.md`). Vẫn một nguồn
**cho mỗi thư mục**. Script quét cả cây và chỉ so các file trong cùng thư mục với nhau.

## Giới hạn script không canh được

- **Cặp file nằm ngoài vùng quét** (ví dụ thư mục cha của repo, hoặc file ở máy cá nhân ngoài git).
  Script không thấy thì không canh được - chỗ đó phải tự kỷ luật, và nên ghi rõ trong luật chung.
- **Hai file ở hai thư mục khác nhau cùng nói một luật.** Đây là trùng lặp theo nghĩa nội dung, máy
  không phát hiện được. Chỉ có cách đọc lại định kỳ.
- **Con trỏ ngắn nhưng nói sai.** Năm dòng vẫn đủ chỗ để viết một câu luật mâu thuẫn. Ngưỡng dòng
  chỉ chặn được bản chép nguyên.
