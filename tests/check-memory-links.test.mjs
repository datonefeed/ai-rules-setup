import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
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
