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
