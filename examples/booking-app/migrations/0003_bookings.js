/**
 * Bảng đặt lịch phòng họp.
 *
 * Đây là CODE ĐANG CHẠY của dự án mẫu. Khi hai file luật nói ngược nhau, đây là chỗ phải tra
 * TRƯỚC - tài liệu mô tả ý định, còn migration mô tả thứ thật sự tồn tại trong cơ sở dữ liệu.
 */
export function up(db) {
  return db.schema.createTable('bookings', (t) => {
    t.increments('id').primary()
    t.string('room_code').notNullable()
    t.dateTime('starts_at').notNullable()
    t.dateTime('ends_at').notNullable()
    t.string('booked_by').notNullable()
    t.text('cancel_reason').nullable()

    t.timestamp('created_at').notNullable().defaultTo(db.fn.now())
    t.string('created_by').notNullable()

    // Cột đánh dấu còn dùng hay đã ngừng. Bản ghi bị huỷ KHÔNG bị xoá khỏi bảng:
    // báo cáo "số lần huỷ theo phòng" đọc đúng những dòng này.
    t.boolean('is_active').notNullable().defaultTo(true)
  })
}

export function down(db) {
  return db.schema.dropTable('bookings')
}
