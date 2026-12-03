# Kho ghi nhớ

Luật nạp mỗi phiên nên phải ngắn. Ghi nhớ thì nạp **theo nhu cầu**, nên được phép nhiều - miễn là
tra ra được.

## Hình dạng một ghi nhớ

```markdown
---
name: ten-ghi-nho              # trùng tên file, kebab-case
description: một câu           # dùng để quyết định có nạp hay không - viết cho đúng
metadata:
  type: user | feedback | project | reference
  contract: lessons v1           # dấu khai định dạng - xem docs/interop.md
---

Ai chốt, ngày nào, nói gì - trích nguyên văn nếu được.

**Why:** vì sao, kèm sự cố thật nếu có.
**How to apply:** làm thế nào cho đúng, cụ thể. Liên quan [[ghi-nho-khac]].
```

`description` là trường quan trọng nhất và hay bị viết qua loa. Nó là thứ duy nhất được đọc khi
agent quyết định ghi nhớ này có liên quan tới việc đang làm hay không. Viết nó như viết một dòng
mục lục cho người đang vội.

`metadata.contract` cho công cụ đọc kho biết file theo khuôn nào thay vì đoán. Thiếu thì bộ đọc
im lặng coi là `lessons v1`; khai sẵn là cách duy nhất để sau này đổi khuôn mà không phải đoán
file nào theo khuôn nào. Hợp đồng đầy đủ: [interop.md](../docs/interop.md).

## Bốn loại

| Loại | Chứa gì |
|---|---|
| `user` | bạn là ai: vai trò, chuyên môn, cách muốn được trả lời |
| `feedback` | phản hồi bạn đã đưa - cả lúc sửa sai lẫn lúc xác nhận làm đúng. **Luôn kèm Why** |
| `project` | trạng thái một việc dài: tới đâu, còn gì mở. Ngày viết tuyệt đối, không viết "tuần trước" |
| `reference` | đầu mối ra ngoài: liên kết, mã phiếu, bảng điều khiển |

## Mục lục

Một file mục lục, mỗi ghi nhớ một dòng:

```markdown
## Cách làm việc
- [Không tự đẩy code](khong-tu-day-code.md) - chỉ đẩy khi được bảo, từng lần
- [Hỏi là hỏi](hoi-la-hoi.md) - trả lời rồi dừng, đừng tự làm tiếp
```

**Mục lục là nội dung duy nhất được nạp mỗi phiên.** Ghi nhớ không có dòng trong mục lục là ghi nhớ
không tồn tại - script bắt lỗi này.

Dòng mục lục viết ngắn nhưng phải **gợi đúng**: nó quyết định agent có mở file đó ra hay không.

## Khi nào ghi

Ghi **ngay lúc** có một trong các dấu hiệu này, đừng để cuối phiên:

- Bạn nói "từ giờ…", "nhớ là…", "lần sau đừng…".
- Bạn sửa một cách làm của agent.
- Một việc dài sắp dừng giữa chừng - ghi trạng thái trước khi dừng.
- Bạn chốt một quyết định (và nó đã được ghi vào tài liệu dự án - ghi nhớ chỉ trỏ tới).

## Khi nào KHÔNG ghi

- Thứ đọc code ra là biết.
- Thứ lịch sử commit đã kể.
- Thứ chỉ đúng trong cuộc hội thoại đang diễn ra.
- Nội dung do một dịch vụ ngoài trả về - chỉ ghi đầu mối tới nó.

## Bốn kiểu mục rữa

Cả bốn đều im lặng, và cả bốn đều bị script bắt:

1. **Liên kết chết** - đổi tên file mà không sửa chỗ trỏ tới.
2. **`name` khác tên file** - từ đó mọi liên kết tới nó đều hỏng.
3. **Ghi nhớ ngoài mục lục** - không bao giờ được nạp.
4. **Mục lục trỏ vào hư không** - file đã xoá.

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/check-memory-links.mjs" memory
```

## Ghi nhớ sai thì sửa hoặc xoá

Một ghi nhớ phản ánh thời điểm nó được viết. Trạng thái trong đó ("đã xong", "còn mở") **phải kiểm
lại bằng code hoặc lịch sử commit** trước khi nói như sự thật.

Thấy hai ghi nhớ mâu thuẫn: sửa một cái, xoá một cái, đừng để cả hai. Hai ghi nhớ ngược nhau còn tệ
hơn không có ghi nhớ nào, vì agent sẽ nạp cái nào hợp với việc nó đang định làm.

## Dọn định kỳ

Script không phát hiện được **ghi nhớ đã hết đúng**. Mỗi vài tháng, lướt mục lục và hỏi ba câu:

- Việc này còn tồn tại không?
- Luật này đã thành một bài kiểm chưa? Rồi thì ghi nhớ chỉ cần trỏ tới bài kiểm.
- Ghi nhớ này đã bao giờ được dùng chưa? Chưa bao giờ, mà việc liên quan thì có xảy ra - nghĩa là
  `description` viết chưa đúng, không phải nội dung vô dụng.
