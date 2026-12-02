# CLAUDE.md - booking-app

Ứng dụng đặt lịch phòng họp. API Node + Postgres, giao diện React.

## Luật code

- Không gọi SQL thô ngoài tầng truy vấn `src/db/`.
- Mọi bảng nghiệp vụ có `created_at`, `created_by`.
- Xoá là xoá hẳn, không có xoá mềm.

## Trước khi đẩy

- `npm run lint` phải xanh.

## Ghi chú

Bản này chép từ AGENTS.md ngày 10/10 rồi sửa thêm. Từ đó AGENTS.md đã đổi vài chỗ.
