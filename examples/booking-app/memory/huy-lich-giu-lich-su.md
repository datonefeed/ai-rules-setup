---
name: huy-lich-giu-lich-su
description: Huỷ một lượt đặt lịch thì đánh dấu ngừng dùng, không xoá dòng khỏi bảng
metadata:
  type: feedback
---

Người dùng chốt 12/10: huỷ lịch thì giữ lại dòng, đánh dấu ngừng dùng.

**Why:** phòng họp bị huỷ nhiều lần liên tiếp là một dấu hiệu cần nhìn thấy. Xoá dòng thì không ai
đếm được, và người bị mất chỗ cũng không tra lại được là ai huỷ.

**How to apply:** mọi lệnh huỷ ghi `is_active = false` kèm người huỷ và lý do; màn danh sách mặc
định ẩn dòng đã huỷ, có bộ lọc để xem lại. Liên quan [[quy-uoc-ghi-nhat-ky]].
