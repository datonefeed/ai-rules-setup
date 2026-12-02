# Viết một luật để nó thật sự được tuân

## Bốn phần

```markdown
- **Đổi hợp đồng API là đổi ĐỦ**: máy chủ + giao diện + bài kiểm + tài liệu API.
  Quét tên cũ ở mọi kho mã liên quan trước khi báo xong.
  *Vì sao:* đổi đường dẫn ở máy chủ mà quên giao diện thì một nút trả về 404, và không ai thấy vì
  bản dựng vẫn xanh - lỗi loại này sống rất lâu.
  *Ngoại lệ:* điểm cuối mà nơi đọc duy nhất là giao diện của chính mình - đổi tại chỗ trong cùng
  một đợt.
```

1. **Làm gì** - mệnh lệnh, cụ thể, kiểm được.
2. **Vì sao** - tốt nhất là **chỗ nó đã hỏng thật**: hậu quả và thời gian.
3. **Áp dụng thế nào** - tới mức làm theo được mà không phải hỏi lại.
4. **Ngoại lệ** - nếu có, viết hẹp, kèm ngày.

Phần 2 là phần hay bị cắt nhất, và là phần quyết định luật có sống hay không. Luật trần trụi bị bỏ
qua ở lần bận đầu tiên; luật có một câu chuyện hỏng thật thì được nhớ.

## Luật nào đáng viết

Viết khi **cả ba** điều sau đúng:

- Đã sai ít nhất một lần, hoặc chắc chắn sẽ sai (ranh giới, dữ liệu thật, thứ không hoàn tác được).
- Không suy ra được từ code. Thứ đọc code là biết thì đừng chép vào luật - nó sẽ lạc hậu.
- Có người thật sẽ chịu hậu quả nếu làm sai.

## Luật nào nên bỏ

- **Luật nhắc lại thứ công cụ đã bắt.** Bộ lọc mã đã chặn thì đừng viết thành luật nữa.
- **Luật quá chung.** "Viết code sạch", "đặt tên có nghĩa" - không kiểm được, không ai vi phạm được,
  chỉ làm loãng những luật thật.
- **Luật chỉ đúng một lần.** Việc một lần thì nói trong phiên đó, đừng đóng đinh vào luật.
- **Luật mô tả kiến trúc.** Xem [what-goes-where.md](what-goes-where.md).

## Ngôn ngữ

- **Mệnh lệnh, không gợi ý.** "Không để file dữ liệu trong repo" chứ không phải "nên tránh".
- **Phân biệt rõ ba mức**: *phải* / *nên* / *được phép*. Trộn lẫn thì agent tự xếp hạng, và nó xếp
  khác bạn.
- **Dẫn chứng bằng đường dẫn thật**, không bằng mô tả. "Theo mẫu ở `src/modules/<module-mẫu>/`" dùng được
  ngay; "theo mẫu module chuẩn" thì phải đi tìm.
- **Ngày tháng** cho mọi luật sinh ra từ một sự cố. Sau này đọc lại còn biết nó thuộc thời nào.

## Thứ tự trong file luật

Đặt theo **thứ tự agent cần dùng**, không theo thứ tự bạn nghĩ ra:

1. Dự án là gì, ai làm phần nào.
2. Tài liệu ở đâu (bảng tra).
3. Đầu mỗi việc đọc gì.
4. Cách làm một việc, từng bước.
5. Quy ước code.
6. Trước khi đẩy chạy gì.
7. Việc agent không được tự làm.

Mục 7 nên ngắn, rõ, và nằm ở chỗ dễ thấy. Nó là mục đắt nhất khi bị bỏ qua.

## Dấu hiệu luật của bạn đang hỏng

- **Dài hơn 300 dòng** mà vẫn thấy agent làm sai - vấn đề không còn ở chỗ thiếu luật.
- **Có hai câu nói ngược nhau** ở hai mục khác nhau.
- **Agent vi phạm cùng một luật lần thứ ba.** Đừng viết lại luật lần thứ tư. Biến nó thành một bài
  kiểm - xem [keeping-rules-alive.md](keeping-rules-alive.md).
- **Không ai nhớ vì sao có luật đó.** Thiếu phần 2. Hoặc bổ sung lý do, hoặc bỏ luật.
