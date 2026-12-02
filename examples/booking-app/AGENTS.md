# AGENTS.md - booking-app

Ứng dụng đặt lịch phòng họp. API Node + Postgres, giao diện React.

## Luật code

- Không gọi SQL thô ngoài tầng truy vấn `src/db/`.
- Mọi bảng nghiệp vụ có `created_at` và `created_by`.
- Huỷ một bản ghi là đánh dấu, không xoá dòng - lịch sử phải đọc lại được.

## Trước khi đẩy

- `npm run lint` và `npm test` phải xanh.
