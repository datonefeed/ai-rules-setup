import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { checkMemory } from '../scripts/check-memory-links.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CLI = join(ROOT, 'scripts', 'check-memory-links.mjs')

function memo(name, { description = 'mô tả ngắn', type = 'feedback', body = '', extraMeta = '' } = {}) {
  return `---
name: ${name}
description: ${description}
metadata:
  type: ${type}${extraMeta ? '\n' + extraMeta : ''}
---

${body || 'Nội dung.\n\n**Why:** lý do.\n\n**How to apply:** cách áp dụng.'}
`
}

function makeMemoryDir(files) {
  const dir = mkdtempSync(join(tmpdir(), 'memory-'))
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content, 'utf8')
  return dir
}

function runCli(dir, ...flags) {
  try {
    execFileSync(process.execPath, [CLI, dir, ...flags], { encoding: 'utf8' })
    return 0
  } catch (err) {
    return err.status ?? -1
  }
}

test('kho ghi nhớ sạch thì đạt', () => {
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md) - hook\n- [B](b.md) - hook\n',
    'a.md': memo('a', { body: 'Nội dung trỏ [[b]].\n\n**Why:** x\n\n**How to apply:** y' }),
    'b.md': memo('b'),
  })
  const r = checkMemory(dir)
  assert.deepEqual(r.errors, [])
  assert.equal(r.total, 2)
  assert.equal(runCli(dir), 0)
})

test('liên kết TIẾN là NHẮC, không phải lỗi - và --strict-links đổi được', () => {
  /*
   * Skill dạy "liên kết rộng tay: [[tên]] trỏ tới ghi nhớ chưa viết là bình thường, nó đánh dấu
   * chỗ đáng viết sau". Trước đây script coi mọi liên kết chưa giải được là LỖI và thoát 1, nên
   * làm theo đúng lời khuyên của gói thì không bao giờ xanh được - và cách nhanh nhất để xanh là
   * XOÁ liên kết, tức là xoá đúng cái dấu vết đáng giữ.
   */
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md) - hook\n',
    'a.md': memo('a', { body: 'Xem thêm [[khong-ton-tai]].\n\n**Why:** x\n\n**How to apply:** y' }),
  })
  const r = checkMemory(dir)
  assert.deepEqual(r.errors, [], 'liên kết tiến không được là lỗi')
  assert.equal(r.warnings.filter((w) => w.kind === 'dead-link').length, 1)
  assert.equal(runCli(dir), 0)

  const strict = checkMemory(dir, { strictLinks: true })
  assert.equal(strict.errors.filter((e) => e.kind === 'dead-link').length, 1)
  assert.equal(runCli(dir, '--strict-links'), 1)
})

test('name khác tên file là bẫy liên kết về sau', () => {
  const dir = makeMemoryDir({ 'MEMORY.md': '- [A](a.md) - hook\n', 'a.md': memo('ten-khac') })
  const r = checkMemory(dir)
  assert.equal(r.errors.filter((e) => e.kind === 'name-mismatch').length, 1)
})

test('thiếu description bị bắt - đó là thứ quyết định ghi nhớ có được nạp hay không', () => {
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md) - hook\n',
    'a.md': '---\nname: a\nmetadata:\n  type: feedback\n---\n\nNội dung.\n',
  })
  assert.equal(checkMemory(dir).errors.filter((e) => e.kind === 'no-description').length, 1)
})

test('loại ghi nhớ ngoài danh sách bị bắt', () => {
  const dir = makeMemoryDir({ 'MEMORY.md': '- [A](a.md) - hook\n', 'a.md': memo('a', { type: 'linh-tinh' }) })
  const r = checkMemory(dir)
  assert.equal(r.errors.filter((e) => e.kind === 'bad-type').length, 1)
})

test('ghi nhớ không có trong mục lục thì không bao giờ được nạp', () => {
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md) - hook\n',
    'a.md': memo('a'),
    'b.md': memo('b'),
  })
  const r = checkMemory(dir)
  assert.equal(r.errors.filter((e) => e.kind === 'not-indexed').length, 1)
})

test('mục lục còn dòng trỏ tới ghi nhớ đã xoá', () => {
  const dir = makeMemoryDir({ 'MEMORY.md': '- [A](a.md)\n- [Đã xoá](da-xoa.md)\n', 'a.md': memo('a') })
  const r = checkMemory(dir)
  assert.equal(r.errors.filter((e) => e.kind === 'index-dead').length, 1)
})

test('ghi nhớ feedback thiếu Why / How to apply thì nhắc, không chặn', () => {
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md)\n',
    'a.md': memo('a', { body: 'Chỉ có một câu, không nói vì sao.' }),
  })
  const r = checkMemory(dir)
  assert.deepEqual(r.errors, [], 'thiếu Why là nhắc, không phải lỗi')
  assert.equal(r.warnings.filter((w) => w.kind === 'no-why').length, 1)
  assert.equal(r.warnings.filter((w) => w.kind === 'no-how').length, 1)
  assert.equal(runCli(dir), 0)
})

test('"mồ côi" tính cả MỤC LỤC, không chỉ tính liên kết [[tên]]', () => {
  /*
   * Mục lục dùng liên kết markdown (chính skill bắt vậy). Trước đây "mồ côi" chỉ đếm `[[tên]]`,
   * nên làm đúng bố cục gói khuyên thì gần như mọi ghi nhớ đều bị gọi là mồ côi - một dòng nhiễu
   * ở mọi lần chạy, và người dùng học cách bỏ qua cả phần NHẮC.
   */
  const indexed = makeMemoryDir({
    'MEMORY.md': '- [A](a.md)\n- [B](b.md)\n',
    'a.md': memo('a'),
    'b.md': memo('b'),
  })
  assert.deepEqual(checkMemory(indexed).orphans, [], 'có trong mục lục thì không phải mồ côi')

  const loose = makeMemoryDir({
    'MEMORY.md': '- [A](a.md)\n',
    'a.md': memo('a'),
    'b.md': memo('b'),
  })
  assert.deepEqual(checkMemory(loose).orphans, ['b'], 'không ai trỏ tới, kể cả mục lục')
})

test('bỏ qua được phần mục lục khi dự án không dùng', () => {
  const dir = makeMemoryDir({ 'a.md': memo('a') })
  assert.deepEqual(checkMemory(dir, { checkIndex: false }).errors, [])
  assert.equal(runCli(dir, '--no-index'), 0)
})

test('ví dụ booking-app có đúng các vấn đề cài sẵn', () => {
  const dir = join(ROOT, 'examples', 'booking-app', 'memory')
  const r = checkMemory(dir)
  assert.deepEqual(r.errors.map((e) => e.kind).sort(), ['not-indexed'], 'lỗi cài sẵn phải còn nguyên')
  assert.ok(
    r.warnings.some((w) => w.kind === 'dead-link'),
    'liên kết tiến cài sẵn phải còn, ở mức NHẮC'
  )
  assert.ok(
    r.warnings.some((w) => w.kind === 'no-why'),
    'ghi nhớ thiếu lý do cài sẵn phải còn, ở mức NHẮC'
  )
  assert.equal(runCli(dir), 1, 'bài tập phải còn đỏ - nếu không thì không còn gì để làm')
})

/* ========================================================= hợp đồng lessons (v0.3.0) */

test('hợp đồng lessons: khai version LẠ thì ĐỎ và không kiểm tiếp file đó', () => {
  const dir = makeMemoryDir({
    'la.md': memo('la', { extraMeta: '  contract: lessons v9', body: 'thân, không có Why' }),
  })
  const r = checkMemory(dir, { checkIndex: false })
  assert.equal(r.errors.filter((e) => e.kind === 'bad-contract').length, 1, 'version lạ phải ĐỎ')
  /* interop.md đòi câu báo nói phải NÂNG cái gì - một người dùng thử thấy câu cũ không nói. */
  assert.match(r.errors.find((e) => e.kind === 'bad-contract').message, /Nâng plugin ai-rules-setup/)
  const whyNoise =
    r.errors.filter((e) => e.kind === 'no-why').length +
    r.warnings.filter((w) => w.kind === 'no-why').length
  assert.equal(
    whyNoise,
    0,
    'đã dừng ở hợp đồng thì KHÔNG báo thêm lỗi nội dung - báo thêm là chỉ người đọc đi sửa cái sai'
  )
})

test('hợp đồng lessons: khai ĐÚNG version thì kiểm bình thường', () => {
  const dir = makeMemoryDir({
    'ok.md': memo('ok', { extraMeta: '  contract: lessons v1' }),
  })
  const r = checkMemory(dir, { checkIndex: false })
  assert.equal(r.errors.filter((e) => e.kind === 'bad-contract').length, 0)
})

test('hợp đồng lessons: KHÔNG khai thì im lặng coi là v1', () => {
  /* Nhắc từng file một thì cả kho ghi nhớ thành một trang cảnh báo, và người ta tắt công cụ. */
  const dir = makeMemoryDir({ 'cu.md': memo('cu') })
  const r = checkMemory(dir, { checkIndex: false })
  assert.equal(r.errors.filter((e) => e.kind === 'bad-contract').length, 0)
})

/* ============================================================ mã thoát và lời khai ở mức CLI

   Các bài kiểm trên gọi `checkMemory()` - hàm. Nhưng thứ người dùng và CI chạy là CLI, và CLI có
   phần riêng không hàm nào chạm tới: phân tích đối số, chọn mã thoát, và quyết định dòng nào bị
   `--quiet` nuốt. Gói anh em `html-to-code-handoff` có lớp bài kiểm này cho `check-parity`; repo
   này thì chưa, và một người duyệt độc lập chỉ ra khoảng trống đó. */

function runCliFull(...args) {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' })
  return { code: r.status ?? -1, out: String(r.stdout ?? '') + String(r.stderr ?? '') }
}

test('CLI: kho ghi nhớ hỏng thì thoát 1 và in LỖI', () => {
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md) - hook\n',
    'a.md': memo('ten-khac-han'),
  })
  const r = runCliFull(dir)
  assert.equal(r.code, 1)
  assert.match(r.out, /LỖI/)
})

test('CLI: thư mục không tồn tại thì thoát 2, KHÔNG phải 0', () => {
  /* "Không đọc được" khác hẳn "đạt". Nhầm hai thứ này là cách một bước CI thành luôn xanh. */
  const r = runCliFull(join(tmpdir(), 'khong-he-ton-tai-' + Date.now()))
  assert.equal(r.code, 2)
  assert.match(r.out, /Không phải thư mục/)
})

test('CLI: thiếu thư mục thì in hướng dẫn và thoát 2', () => {
  const r = runCliFull()
  assert.equal(r.code, 2)
})

test('CLI: --exit-zero thoát 0 trên CHÍNH kho ghi nhớ vừa làm nó thoát 1', () => {
  /* Cờ này tồn tại để chèn vào một skill mà không làm hỏng lượt chạy. Không kiểm trên một đầu
     vào ĐANG hỏng thì nó chỉ chứng minh "0 vẫn là 0". */
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md) - hook\n',
    'a.md': memo('ten-khac-han'),
  })
  assert.equal(runCliFull(dir).code, 1, 'tiền đề: kho này phải làm CLI thoát 1')
  assert.equal(runCliFull(dir, '--exit-zero').code, 0)
})

test('CLI: quét 0 ghi nhớ thì KHÔNG nói "Đạt" - kể cả khi --quiet', () => {
  /*
   * Thiếu hẳn MEMORY.md thì script đã đỏ từ trước. Nhưng thư mục CÓ mục lục mà không có ghi nhớ
   * nào thì nó in "Đạt." và thoát 0 - và với `--quiet`, tức ĐƯỜNG CI CỦA REPO NÀY, nó không in
   * một chữ nào.
   *
   * Lỗi sinh ra từ một lượt sửa thiếu quét: script anh em `check-single-source.mjs` trong chính
   * repo này đã được vá đúng chuyện đó ở vòng trước. Sửa một lớp lỗi thì phải quét lại mọi chỗ
   * cùng lớp, không chỉ chỗ có người chỉ ra.
   */
  const dir = makeMemoryDir({ 'MEMORY.md': '' })

  const normal = runCliFull(dir)
  assert.ok(!/Đạt\./.test(normal.out), `quét 0 ghi nhớ mà vẫn nói Đạt:\n${normal.out}`)
  assert.match(normal.out, /chưa kiểm được gì/)

  const quiet = runCliFull(dir, '--quiet')
  assert.match(
    quiet.out,
    /chưa kiểm được gì/,
    '--quiet là đường CI - nuốt mất lời khai "chưa kiểm được gì" thì bản sửa chỉ đẹp ở lệnh gõ tay'
  )
})

test('CLI: kho ghi nhớ CÓ ghi nhớ thật thì KHÔNG kêu "chưa kiểm được gì"', () => {
  /* Chiều ngược lại. Thiếu ca này thì một script in cảnh báo đó ở MỌI lượt chạy vẫn xanh. */
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md) - hook\n',
    'a.md': memo('a'),
  })
  const r = runCliFull(dir)
  assert.equal(r.code, 0)
  assert.ok(!/chưa kiểm được gì/.test(r.out), r.out)
  assert.match(r.out, /Đạt\./)
})

test('dấu version đặt SAI CHỖ (cấp cao nhất thay vì metadata.contract) là LỖI, không đọc như v1', () => {
  /* Một người dùng thử đặt `contract: lessons v9` ở cấp cao nhất và nhận "Đạt." - file bị đọc như
     v1 trong im lặng. Người viết đã cố khai version, nên im ở đây là đọc trái ý họ. */
  const dir = makeMemoryDir({
    'MEMORY.md': '- [A](a.md) - hook\n',
    'a.md': `---
name: a
description: mô tả
contract: lessons v9
metadata:
  type: feedback
---

Nội dung.

**Why:** lý do.

**How to apply:** cách.
`,
  })
  const r = checkMemory(dir)
  const bad = r.errors.find((e) => e.file === 'a.md' && /cấp cao nhất/.test(e.message))
  assert.ok(bad, JSON.stringify(r.errors))
  assert.match(bad.message, /metadata\.contract/)
  assert.equal(runCliFull(dir).code, 1)
})

/* ------------------------------------------- bài thi bug nội bộ 2026-12-24: bốn chỗ báo sai */

test('chú thích YAML sau name - đúng như mẫu trong references/memory-system.md - không làm name lệch tên file', () => {
  /* Mẫu chính thức ghi `name: ten-ghi-nho   # trùng tên file, kebab-case`. Bộ đọc cũ giữ cả phần chú thích
     làm giá trị, nên người chép đúng mẫu bị báo name-mismatch. */
  const dir = makeMemoryDir({
    'ten-ghi-nho.md':
      '---\nname: ten-ghi-nho              # trùng tên file, kebab-case\n' +
      'description: một câu           # dùng để quyết định có nạp hay không\nmetadata:\n  type: reference\n---\n\nNội dung.\n',
    /* Trong ngoặc kép thì `#` là chữ, không phải chú thích - và chú thích SAU ngoặc vẫn phải bỏ. */
    'trong-ngoac.md': '---\nname: "trong-ngoac"   # chú thích\ndescription: "giá #1"\nmetadata:\n  type: reference\n---\n\nNội dung.\n',
  })
  const r = checkMemory(dir, { checkIndex: false })
  assert.deepEqual(r.errors, [], JSON.stringify(r.errors))
})

test('metadata.contract kèm chú thích YAML - đúng như mẫu tài liệu - không bị coi là hợp đồng lạ', () => {
  const dir = makeMemoryDir({
    'a.md': memo('a', { extraMeta: '  contract: lessons v1           # dấu khai định dạng - xem docs/interop.md' }),
  })
  const r = checkMemory(dir, { checkIndex: false })
  assert.deepEqual(r.errors.filter((e) => e.kind === 'bad-contract'), [])
})

test('file ghi nhớ lưu UTF-8 có BOM vẫn được nhận là có frontmatter', () => {
  /* PowerShell 5.1 (Out-File, Set-Content -Encoding utf8) ghi BOM ở đầu file. */
  const dir = makeMemoryDir({ 'a.md': '\uFEFF' + memo('a') })
  const r = checkMemory(dir, { checkIndex: false })
  assert.deepEqual(r.errors, [], JSON.stringify(r.errors))
})

test('ghi nhớ chỉ tự trỏ tới chính nó vẫn là mồ côi - "mồ côi" là không AI KHÁC trỏ tới', () => {
  const dir = makeMemoryDir({ 'a.md': memo('a', { body: 'Xem lại [[a]].\n\n**Why:** x\n\n**How to apply:** y' }) })
  assert.deepEqual(checkMemory(dir, { checkIndex: false }).orphans, ['a'])
  /* Chiều ngược: một ghi nhớ khác trỏ tới thì không còn mồ côi. */
  const linked = makeMemoryDir({
    'a.md': memo('a', { body: 'Xem lại [[a]].\n\n**Why:** x\n\n**How to apply:** y' }),
    'b.md': memo('b', { body: 'Liên quan [[a]].\n\n**Why:** x\n\n**How to apply:** y' }),
  })
  assert.deepEqual(checkMemory(linked, { checkIndex: false }).orphans, ['b'])
})
