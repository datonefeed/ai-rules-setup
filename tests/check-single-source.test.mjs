import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { checkSingleSource } from '../scripts/check-single-source.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CLI = join(ROOT, 'scripts', 'check-single-source.mjs')

const POINTER = `# CLAUDE.md - dự án X

> Luật ở AGENTS.md, file này chỉ trỏ sang.

@AGENTS.md
`

function makeProject(files) {
  const dir = mkdtempSync(join(tmpdir(), 'rules-'))
  for (const [name, content] of Object.entries(files)) {
    const full = join(dir, name)
    mkdirSync(join(full, '..'), { recursive: true })
    writeFileSync(full, content, 'utf8')
  }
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

test('file con trỏ ngắn và có nhắc nguồn thì đạt', () => {
  const dir = makeProject({ 'AGENTS.md': '# Luật\n\nNội dung dài.\n', 'CLAUDE.md': POINTER })
  const r = checkSingleSource(dir)
  assert.deepEqual(r.violations, [])
  assert.equal(r.pairsChecked, 1)
  assert.equal(runCli(dir), 0)
})

test('file con trỏ dài quá ngưỡng = hai bản luật', () => {
  const dir = makeProject({
    'AGENTS.md': '# Luật\n',
    'CLAUDE.md': '# CLAUDE\n' + 'dòng luật chép tay\n'.repeat(20),
  })
  const r = checkSingleSource(dir)
  assert.equal(r.violations.length, 1)
  assert.equal(r.violations[0].kind, 'too-long')
  assert.equal(runCli(dir), 1)
})

test('đủ ngắn nhưng không nhắc nguồn thì người đọc không biết luật ở đâu', () => {
  const dir = makeProject({ 'AGENTS.md': '# Luật\n', 'CLAUDE.md': '# CLAUDE\n\nXem file kia.\n' })
  const r = checkSingleSource(dir)
  assert.equal(r.violations.length, 1)
  assert.equal(r.violations[0].kind, 'no-pointer')
})

test('bắt được mọi tên file luật của các công cụ khác nhau', () => {
  const dir = makeProject({
    'AGENTS.md': '# Luật\n',
    'CLAUDE.md': POINTER,
    'GEMINI.md': '# GEMINI\n' + 'luật chép tay\n'.repeat(20),
    '.cursorrules': 'luật chép tay\n'.repeat(20),
  })
  const r = checkSingleSource(dir)
  const files = r.violations.map((v) => v.file).sort()
  assert.deepEqual(files, ['.cursorrules', 'GEMINI.md'])
})

test('ngoại lệ có lý do VÀ ngày thì được bỏ qua', () => {
  const dir = makeProject({
    'AGENTS.md': '# Luật\n',
    'docs/legacy/AGENTS.md': '# Luật nhánh cũ\n',
    'docs/legacy/CLAUDE.md': 'luật đóng băng\n'.repeat(20),
  })
  const allow = { 'docs/legacy/CLAUDE.md': 'bản đóng băng cho nhánh cũ - 2026-03-18' }
  const r = checkSingleSource(dir, { allow })
  assert.deepEqual(r.violations, [])
  assert.equal(r.allowed.length, 1)
})

test('ngoại lệ KHÔNG có ngày bị bắt - ngoại lệ không ngày là vĩnh viễn', () => {
  const dir = makeProject({
    'AGENTS.md': '# Luật\n',
    'CLAUDE.md': 'luật chép tay\n'.repeat(20),
  })
  const r = checkSingleSource(dir, { allow: { 'CLAUDE.md': 'tạm thời để đó' } })
  assert.equal(r.violations.length, 1)
  assert.equal(r.violations[0].kind, 'allow-no-date')
})

test('thư mục chỉ có một file của một công cụ thì nhắc, không báo lỗi', () => {
  const dir = makeProject({ 'CLAUDE.md': '# Luật dài\n' + 'x\n'.repeat(30) })
  const r = checkSingleSource(dir)
  assert.deepEqual(r.violations, [])
  assert.equal(r.warnings.length, 1)
  assert.match(r.warnings[0].message, /công cụ agent khác/)
})

test('đổi được file nguồn và ngưỡng dòng', () => {
  const dir = makeProject({
    'AGENTS.md': '# AGENTS\n\nXem CLAUDE.md\n',
    'CLAUDE.md': '# Luật thật\n' + 'x\n'.repeat(30),
  })
  const r = checkSingleSource(dir, { source: 'CLAUDE.md' })
  assert.deepEqual(r.violations, [])
})

test('thư mục bị loại không bị quét', () => {
  const dir = makeProject({
    'AGENTS.md': '# Luật\n',
    'node_modules/pkg/CLAUDE.md': 'luật của gói khác\n'.repeat(20),
  })
  assert.deepEqual(checkSingleSource(dir).violations, [])
})

test('HỒI QUY: hai file luật NGAY TẠI gốc vùng quét vẫn được so với nhau', () => {
  /* Bản đầu tiên tính khoá gom nhóm bằng cắt chuỗi. Khi vùng quét là '.', `join('.', 'AGENTS.md')`
     trả về 'AGENTS.md' - không còn phần thư mục - nên khoá bị cắt thành 'AGENTS.m' / 'CLAUDE.m',
     hai file cùng thư mục rơi vào hai nhóm và KHÔNG BAO GIỜ được so. Script in "Đạt" ở đúng bố cục
     mà skill khuyên dùng, suốt cả bộ kiểm cũ không ai bắt được vì mọi ca đều dùng đường dẫn tuyệt
     đối. Ca này phải chạy qua CLI với cwd đặt vào dự án và tham số '.'. */
  const dir = makeProject({
    'AGENTS.md': '# Luật\n',
    'CLAUDE.md': '# CLAUDE\n' + 'dòng luật chép tay\n'.repeat(20),
  })

  let status = 0
  let out = ''
  try {
    out = execFileSync(process.execPath, [CLI, '.'], { encoding: 'utf8', cwd: dir })
  } catch (err) {
    status = err.status ?? -1
    out = err.stdout ?? ''
  }

  assert.equal(status, 1, 'phải đỏ - đây là hai bản luật cạnh nhau')
  assert.match(out, /1 file con trỏ đã kiểm/, 'phải thật sự so được một cặp, không phải 0 cặp')
  assert.match(out, /CLAUDE\.md/)
})

test('nhiều file luật mà KHÔNG có file nguồn thì báo thẳng, không im lặng', () => {
  const dir = makeProject({
    'CLAUDE.md': '# luật\n'.repeat(20),
    'GEMINI.md': '# luật\n'.repeat(20),
  })
  const r = checkSingleSource(dir)
  assert.equal(r.violations.length, 1)
  assert.equal(r.violations[0].kind, 'no-source')
  assert.match(r.violations[0].message, /2 bản ngang hàng/)
})

test('ví dụ booking-app có đúng vấn đề cài sẵn', () => {
  const example = join(ROOT, 'examples', 'booking-app')
  const r = checkSingleSource(example)
  assert.equal(r.violations.length, 1, 'ví dụ phải còn đúng một vi phạm để người học tìm ra')
  assert.equal(r.violations[0].file, 'CLAUDE.md')
  assert.equal(runCli(example), 1)
})

/* ================================================= hai đường xanh giả (v0.3.0)
 *
 * Cả hai do một người duyệt độc lập tìm ra bằng cách CHẠY, không bằng cách đọc bài kiểm. Cả hai
 * đều là thứ hai gói anh em cấm bằng chữ in đậm, và đúng script này là ngoại lệ.
 */

test('cờ gõ sai phải thoát 2, không được nuốt im lặng', () => {
  const dir = makeProject({ 'AGENTS.md': 'luật thật\n', 'CLAUDE.md': '@AGENTS.md\n' })
  let code = 0
  try {
    execFileSync(process.execPath, [CLI, dir, '--khong-co-co-nay'], { encoding: 'utf8', stdio: 'pipe' })
  } catch (err) {
    code = err.status
  }
  assert.equal(code, 2, 'một cờ gõ sai mà im lặng cho qua là công cụ tự tắt mà không ai biết')
})

test('0 file luật thì KHÔNG in "Đạt" - chưa kiểm được gì thì đừng xác nhận', () => {
  const dir = makeProject({ 'ghi-chu.txt': 'không phải file luật\n' })
  const out = execFileSync(process.execPath, [CLI, dir], { encoding: 'utf8' })
  assert.match(out, /không tìm thấy file luật nào/)
  assert.ok(!/Đạt\./.test(out), 'quét 0 file mà báo Đạt là xanh giả: ' + out)

  /* `--quiet` là đường CI của repo này. Bản sửa ở vòng duyệt 3 in lời khai này kể cả khi --quiet,
     nhưng chỉ đường gõ tay có bài kiểm - một người duyệt trả nhánh đó về `&& !args.quiet` và cả bộ
     vẫn xanh. Script anh em `check-memory-links`, sửa cùng lớp lỗi, thì có ca này; giờ cả hai có. */
  const quiet = execFileSync(process.execPath, [CLI, dir, '--quiet'], { encoding: 'utf8' })
  assert.match(
    quiet,
    /không tìm thấy file luật nào/,
    '--quiet là đường CI - nuốt lời khai "chưa kiểm được gì" thì bản sửa chỉ đẹp ở lệnh gõ tay'
  )
})

test('có file luật thật thì vẫn in Đạt như cũ', () => {
  const dir = makeProject({ 'AGENTS.md': 'luật thật của dự án\n' })
  const out = execFileSync(process.execPath, [CLI, dir], { encoding: 'utf8' })
  assert.match(out, /Đạt\./)
})

test('HỒI QUY (bài thi bug 2026-12-24): --source với tên NGOÀI danh sách công cụ vẫn được quét - bản chép cạnh nó bị bắt', () => {
  /* HELP cho `--source <tên>`, references/one-source-of-truth.md nói chọn file nào làm nguồn thì tuỳ. Bản cũ chỉ quét
     tên trong danh sách cố định, nên RULES.md không bao giờ được thấy: CLAUDE.md chép tay 31 dòng chỉ ra một NHẮC sai
     ("không có RULES.md") rồi "Đạt". */
  const rules = Array.from({ length: 30 }, (_, i) => `- luật số ${i + 1}`).join('\n')
  const dir = makeProject({ 'RULES.md': `# Luật\n\n${rules}\n`, 'CLAUDE.md': `# CLAUDE.md\n${rules}\n` })
  const r = checkSingleSource(dir, { source: 'RULES.md' })
  assert.ok(r.violations.some((v) => v.kind === 'too-long' || /dài \d+ dòng/.test(v.message)), JSON.stringify(r))
  assert.equal(runCli(dir, '--source', 'RULES.md'), 1, 'CLI phải thoát 1')
  /* Chiều ngược: con trỏ ngắn nhắc tới RULES.md thì đạt. */
  const ok = makeProject({ 'RULES.md': `# Luật\n\n${rules}\n`, 'CLAUDE.md': '# CLAUDE.md\n\nLuật ở RULES.md.\n' })
  assert.deepEqual(checkSingleSource(ok, { source: 'RULES.md' }).violations, [])
})
