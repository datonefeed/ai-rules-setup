# Giữ luật sống

Luật phình ra thì mỗi dòng mới loãng đi. Ba cơ chế giữ nó gọn và đúng.

## 1. Luật bị quên lần thứ ba thì biến thành bài kiểm

Thang đo đơn giản:

| Lần vi phạm | Làm gì |
|---|---|
| 1 | nhắc trong phiên |
| 2 | viết thành luật, kèm vì sao |
| **3** | **thành một bài kiểm đọc mã nguồn** - nếu kiểm được bằng máy |

Luật không ai nhớ thì viết lần thứ tư cũng không ai nhớ. Một bài kiểm đỏ ngay trên máy thì không cần
ai nhớ.

Không phải luật nào cũng kiểm được bằng máy. Những luật kiểm được thường có dạng: **cấm một mẫu
trong mã nguồn** · **bắt buộc một mẫu phải có** · **hai nơi phải giống nhau** · **một file phải
ngắn hơn / dài hơn ngưỡng**.

Chính hai script trong skill này là ví dụ: luật "một nguồn luật" đã từng là một dòng trong tài liệu,
bị vi phạm im lặng rất lâu, và chỉ dừng lại khi thành một bài kiểm.

Cách dựng những bài kiểm đó: skill `rules-to-tests`.

## 2. Luật nào không ai đọc thì bỏ

Dấu hiệu:

- Không ai trích dẫn nó bao giờ.
- Không ai nhớ vì sao có nó (thiếu phần "vì sao" - hoặc bổ sung, hoặc bỏ).
- Công cụ đã bắt được rồi (bộ lọc mã, trình kiểm kiểu, định dạng tự động).
- Nó mô tả hiện trạng chứ không ra lệnh.

Mỗi vài tháng đọc lại file luật và hỏi từng mục: **bỏ dòng này thì có gì hỏng không?** Không trả lời
được thì bỏ.

## 3. Luật đi cùng commit

Đổi cách làm việc thì sửa file luật **trong cùng commit** với thay đổi gây ra nó. Để sau thì không
bao giờ sửa, và luật bắt đầu mô tả một dự án không còn tồn tại.

Áp dụng cho cả ba tầng: luật chung, luật riêng, ghi nhớ.

## Đưa vào CI

Hai script của skill này chạy không cần gì ngoài Node:

> **Script phải nằm trong kho mã của bạn.** Máy chạy CI không có plugin nào - chép thư mục
> `scripts/` của repo gói vào kho của bạn thì khối dưới mới chạy.

```yaml
- name: Mot nguon luat
  run: node scripts/check-single-source.mjs .

- name: Lien ket ghi nho
  run: node scripts/check-memory-links.mjs docs/memory
```

Vài giây. Đổi lại, bạn không bao giờ phải phát hiện luật lệch bằng cách tình cờ mở hai file cạnh
nhau.

Nếu kho ghi nhớ nằm ngoài git (thường thế, vì nó riêng tư), chạy script đó trên máy thay vì trong
CI - đặt vào móc trước khi commit, hoặc chạy tay mỗi khi dọn ghi nhớ.

## Dấu hiệu bộ luật đang khoẻ

- File luật chung dưới 200 dòng và mỗi mục đều có người trích dẫn.
- Mỗi luật sinh ra từ sự cố đều có ngày và hậu quả kèm theo.
- Số luật **giảm** sau mỗi đợt dọn, vì một phần đã thành bài kiểm.
- Người mới đọc file luật xong là làm được việc đầu tiên mà không phải hỏi.
