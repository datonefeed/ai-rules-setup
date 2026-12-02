# Thứ gì thuộc tầng nào

Ba câu hỏi, trả lời theo thứ tự, dừng ở câu đầu tiên trả lời "có":

1. **Người khác trong dự án có cần biết không?** → luật chung, trong git.
2. **Chỉ đúng với máy bạn / cách bạn làm việc?** → luật riêng, ngoài git.
3. **Là một sự kiện hoặc quyết định lẻ, sẽ cần nhớ lại sau?** → ghi nhớ.

---

## Luật chung (trong git)

Thứ mà **bất kỳ ai** mở repo lên cũng cần, kể cả người mới, kể cả agent của người khác.

- Dự án là gì, gồm những phần nào, ai làm phần nào.
- Tài liệu ở đâu - mỗi loại thông tin một nơi, kèm bảng tra.
- Đầu mỗi việc đọc gì, theo thứ tự nào.
- Quy ước code: đặt tên, cấu trúc phản hồi, chuẩn dữ liệu, những gì không được làm.
- Trước khi đẩy phải chạy gì.
- Ranh giới: phần nào của người khác, đụng vào thì phải báo thế nào.
- Việc nào agent **không được tự làm** (đẩy code, chạy lệnh trên máy chủ, chốt nghiệp vụ).

Độ dài hợp lý: 100-200 dòng. Dài hơn thì tách phần chi tiết ra file riêng và để bảng tra ở file
chính - giống cách skill này làm với `references/`.

## Luật riêng (ngoài git)

Thứ chỉ đúng với bạn. Để ngoài git vì nó không giúp ai khác, mà lại gây nhiễu cho họ.

- Cách bạn muốn được trả lời: ngôn ngữ, độ dài, có hỏi lại trước khi làm không.
- Đường dẫn trên máy bạn, cổng bạn hay dùng, công cụ bạn cài.
- Những thói quen bạn đã chốt với agent của mình.
- Chỗ bạn hay bị agent làm sai và đã dặn lại.

File này **nạp file luật chung** chứ không chép lại nó.

## Ghi nhớ

Sự kiện và quyết định lẻ, mỗi thứ một file, nạp theo nhu cầu chứ không nạp hết mọi phiên.

- Phản hồi bạn đã đưa cho agent, kèm lý do.
- Trạng thái của một việc dài: tới đâu rồi, còn gì mở.
- Quyết định kỹ thuật nhỏ, và vì sao chọn thế.
- Đầu mối tới tài liệu ngoài.

**Không ghi vào đây**: thứ đọc code ra là biết; thứ lịch sử commit đã kể; thứ chỉ đúng trong một
cuộc hội thoại. Chi tiết: [memory-system.md](memory-system.md).

---

## Hai chỗ hay nhầm

### Nhầm 1: nhét quyết định nghiệp vụ vào ghi nhớ

Ghi nhớ là **riêng của agent bạn**. Agent của người khác không đọc được, người mới vào dự án cũng
không. Một quyết định nghiệp vụ nằm trong ghi nhớ nghĩa là nửa đội không biết nó tồn tại.

Quyết định nghiệp vụ **ghi vào tài liệu dự án trong git trước**; ghi nhớ chỉ trỏ tới nó. Xem
[project-docs.md](project-docs.md).

### Nhầm 2: nhét mô tả kiến trúc vào luật

Luật là thứ **phải làm hoặc không được làm**. Mô tả kiến trúc là thứ **đang như thế**.

Trộn hai thứ làm file luật phình nhanh và lạc hậu nhanh, vì mô tả kiến trúc đổi theo từng đợt code
còn luật thì không. Để mô tả ở tài liệu kỹ thuật, luật chỉ trỏ tới.

Dấu hiệu nhận ra bạn đang viết mô tả chứ không viết luật: câu không có động từ mệnh lệnh, và không
ai có thể "vi phạm" nó.

---

## Bảng tóm tắt

| Thứ | Tầng |
|---|---|
| "Đổi hợp đồng API là đổi đủ hai phía và cả tài liệu" | luật chung |
| "Trả lời tôi bằng tiếng Việt, ngắn gọn" | luật riêng |
| "Ngày 12/10 chốt: huỷ lịch thì giữ dòng, đánh dấu ngừng dùng" | tài liệu quyết định (git) + ghi nhớ trỏ tới |
| "Lần trước agent sửa nhầm file của người khác, từ đó phải hỏi trước" | ghi nhớ kiểu phản hồi |
| "Việc X đang làm dở, còn thiếu bước Y" | ghi nhớ kiểu dự án |
| "Dự án dùng khung nào, cấu trúc thư mục ra sao" | tài liệu kỹ thuật, luật chung chỉ trỏ tới |
