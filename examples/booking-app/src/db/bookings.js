/**
 * Tầng truy vấn cho bảng đặt lịch.
 *
 * Giống `migrations/0003_bookings.js`, đây là CODE ĐANG CHẠY - tra nó trước khi tra tài liệu.
 */
export function listActive(db, roomCode) {
  return db('bookings').where({ room_code: roomCode, is_active: true }).orderBy('starts_at')
}

/**
 * Huỷ một lượt đặt.
 *
 * Dòng KHÔNG bị xoá: nó được đánh dấu ngừng dùng và giữ lại lý do huỷ. Báo cáo "số lần huỷ theo
 * phòng" và câu hỏi "ai đã huỷ lượt này" đều đọc chính những dòng đó.
 */
export function cancel(db, id, { reason, by }) {
  return db('bookings')
    .where({ id })
    .update({ is_active: false, cancel_reason: reason, cancelled_by: by })
}

/** Danh sách dùng cho báo cáo: cả lượt còn hiệu lực lẫn lượt đã huỷ. */
export function listAllForReport(db, from, to) {
  return db('bookings').whereBetween('starts_at', [from, to])
}
