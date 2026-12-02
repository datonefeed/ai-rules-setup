# Quyết định và câu hỏi treo - để trong git, không để trong ghi nhớ

Ghi nhớ là riêng của agent bạn. Agent của người khác không đọc được, người mới vào dự án cũng không.
Một quyết định nghiệp vụ nằm trong ghi nhớ nghĩa là **nửa đội không biết nó tồn tại**.

Hai sổ sau nên nằm trong git, cạnh code:

## Sổ quyết định

Mỗi quyết định một mục, có mã, **chỉ thêm, không sửa**:

```markdown
## DEC-042 - Huỷ lịch giữ lại dòng, đánh dấu ngừng dùng

- Ngày: 2026-01-30 · Người chốt: <tên vai trò>
- Chức năng: đặt lịch
- Vì sao: phòng bị huỷ nhiều lần liên tiếp là dấu hiệu cần nhìn thấy; xoá dòng thì không đếm được.
- Hệ quả: mọi lệnh huỷ ghi cờ ngừng dùng + người huỷ + lý do; danh sách mặc định ẩn dòng đã huỷ.
```

Đổi ý thì viết quyết định **mới**, ghi "thay DEC-042", và đánh dấu mục cũ là đã bị thay. Không xoá,
không sửa tại chỗ - lịch sử vì sao đổi ý là thứ đắt nhất trong sổ này.

Mã số để trích dẫn được: trong commit, trong tài liệu thiết kế, trong bài kiểm.

## Sổ câu hỏi treo

Câu chưa ai trả lời mà đang chặn việc. Mỗi câu kèm **bản chất** - viết cho người không đọc code:

```markdown
### Q-07 - Huỷ lịch sát giờ có tính là một lần huỷ của người đặt không?

- Hỏi ai: người quản lý phòng họp · Chặn: thống kê huỷ, luật khoá đặt lịch
- **Bản chất:** câu này quyết định huỷ trước 5 phút có bị tính vào hạn mức huỷ hay không.
- **Lựa chọn:** (a) tính hết, công bằng và đơn giản · (b) không tính nếu huỷ sớm hơn N phút, nhẹ
  tay hơn nhưng phải chọn N.
- **Đề xuất:** (b) với N = 30, vì người dùng thường huỷ sớm khi họp bị dời.
```

Có trả lời thì ghi câu trả lời, tạo một quyết định mới, chuyển câu hỏi sang mục đã trả lời.

Viết "bản chất" cho từng câu là việc tốn công nhất và đáng nhất: nó buộc người hỏi phải hiểu mình
đang hỏi gì, và nó làm người trả lời không phải đoán.

## Nối với ghi nhớ

Ghi nhớ **trỏ tới** quyết định, không chép nội dung quyết định:

```markdown
---
name: huy-lich-giu-lich-su
description: Huỷ lịch thì đánh dấu ngừng dùng, không xoá dòng - chi tiết ở DEC-042
metadata:
  type: project
---

Chốt ở DEC-042 (sổ quyết định trong repo). Ghi nhớ này chỉ để agent tìm ra nó nhanh.

**Why:** ghi nhớ là riêng; quyết định phải ở chỗ cả đội đọc được.
**How to apply:** gặp việc liên quan tới huỷ lịch thì mở DEC-042 đọc bản đầy đủ.
```

## Một quy tắc phân xử

Khi tài liệu và code nói khác nhau:

- **Sổ quyết định thắng** về câu hỏi "đã chốt cái gì".
- **Code và migration thắng** về câu hỏi "hiện đang chạy thế nào".

Thấy lệch thì sửa tài liệu cho khớp - hoặc báo, nếu code đang làm trái một quyết định đã chốt. Cả
hai đều là việc phải làm ngay, không phải việc để đó.
