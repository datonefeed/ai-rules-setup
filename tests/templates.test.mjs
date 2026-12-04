import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (p) => readFileSync(join(ROOT, p), 'utf8').replaceAll('\r\n', '\n')

/*
 * Mẫu luật đội "mọi link bàn giao thiết kế đi qua quy trình đối chiếu hành vi" (khung AGENTS).
 * Luật này chỉ đáng giá khi giữ đủ ba ý - thiếu ý nào là luật thành câu khẩu hiệu:
 *  1. đi qua đối chiếu hành vi TRƯỚC khi viết code (có người duyệt bảng);
 *  2. đường bảo đảm là file gốc (đọc link phụ thuộc quyền xem);
 *  3. không chép link thiết kế vào repo công khai.
 * Và nó phải là luật TUỲ CHỌN (khung chỉ ghi luật đã bị phá), không ép mọi dự án.
 */
test('khung AGENTS có mẫu luật "link bàn giao thiết kế đi qua đối chiếu hành vi", đủ ba ý, là tuỳ chọn', () => {
  const t = read('templates/AGENTS.template.md')
  const at = t.indexOf('**Mọi link bàn giao thiết kế đi qua quy')
  assert.ok(at > 0, 'thiếu mẫu luật link bàn giao thiết kế')
  const rule = t.slice(t.lastIndexOf('\n- ', at), t.indexOf('\n\n', at))
  assert.match(rule, /Chỉ giữ dòng này nếu/, 'luật phải là tuỳ chọn - khung chỉ ghi luật đã bị phá')
  assert.match(rule, /trước khi viết code/)
  assert.match(rule, /có người duyệt bảng/)
  assert.match(rule, /Đường bảo đảm là \*\*file gốc của thiết kế\*\*/)
  assert.match(rule, /Không chép link thiết kế vào repo công khai/)
  // Nối lỏng: gợi ý plugin anh em, không bắt buộc - gói này chạy được một mình.
  assert.match(rule, /không bắt buộc/)
})

test('mẫu luật đặt trong mục "Luật code của dự án", không lạc sang mục khác', () => {
  const t = read('templates/AGENTS.template.md')
  const sec4 = t.indexOf('## 4. Luật code của dự án')
  const sec5 = t.indexOf('## 5. Trước khi đẩy')
  const at = t.indexOf('**Mọi link bàn giao thiết kế đi qua quy')
  assert.ok(sec4 > 0 && sec5 > sec4 && at > sec4 && at < sec5)
})
