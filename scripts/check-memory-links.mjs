#!/usr/bin/env node
/**
 * check-memory-links.mjs - giữ kho ghi nhớ của agent khỏi mục rữa.
 *
 * VÌ SAO LÀ SCRIPT: kho ghi nhớ lớn dần theo tháng và không ai dọn, vì không có gì báo khi nó hỏng.
 * Bốn kiểu hỏng, cả bốn đều im lặng:
 *   1. liên kết [[tên]] trỏ tới ghi nhớ không tồn tại (đổi tên file, xoá file);
 *   2. frontmatter sai - `name` khác tên file, thiếu mô tả, loại không nằm trong danh sách;
 *   3. ghi nhớ không có trong bảng mục lục -> không bao giờ được nạp, coi như không tồn tại;
 *   4. mục lục còn dòng trỏ tới ghi nhớ đã xoá.
 *
 * Ghi nhớ hỏng còn tệ hơn không có ghi nhớ: agent nạp một câu đã sai và hành động theo nó.
 *
 * CHẠY:
 *   node scripts/check-memory-links.mjs <thư-mục-ghi-nhớ>
 *   node scripts/check-memory-links.mjs memory --index MEMORY.md
 *   node scripts/check-memory-links.mjs memory --json
 *
 * MÃ THOÁT: 0 đạt · 1 còn lỗi · 2 không đọc được thư mục.
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'

/*
 * `--exit-zero` phải được tôn trọng KỂ CẢ ở nhánh lỗi đối số.
 *
 * Trợ giúp và CHANGELOG đều viết "LUÔN thoát 0". Nhưng lỗi đối số xảy ra lúc đang phân tích đối
 * số, tức là TRƯỚC khi biết có cờ đó hay không - nên bản trước vẫn thoát 2 ở những nhánh ấy, và
 * lời khai thành sai. Một người duyệt độc lập đo được năm nhánh như vậy.
 *
 * Đọc thẳng `process.argv` để lời khai đúng ở mọi nhánh.
 */
const ARGV_EXIT_ZERO = process.argv.includes('--exit-zero')
const failExit = (code) => process.exit(ARGV_EXIT_ZERO ? 0 : code)


const VALID_TYPES = ['user', 'feedback', 'project', 'reference']

/** Hợp đồng file cho một ghi nhớ - xem docs/interop.md. Khai trong `metadata.contract`. */
export const LESSONS_CONTRACT = 'lessons v1'

const HELP = `check-memory-links.mjs - kiểm kho ghi nhớ của agent

  node scripts/check-memory-links.mjs <thư-mục> [tuỳ chọn]

  --index <tên>    file mục lục (mặc định MEMORY.md, nằm trong thư mục ghi nhớ)
  --no-index       bỏ qua phần kiểm mục lục
  --json           in kết quả dạng JSON
  --quiet          chỉ in khi có lỗi
  --strict-links   coi liên kết [[tên]] chưa có ghi nhớ tương ứng là LỖI, không phải NHẮC.
                   Mặc định là NHẮC: liên kết tiến tới một ghi nhớ chưa viết là cách dùng
                   ĐÚNG, nó đánh dấu chỗ đáng viết sau.
  --exit-zero      luôn thoát 0 (kết quả vẫn in đủ). Dùng khi kết quả được chèn vào
                   một skill. KHÔNG dùng trong CI - ở CI bạn CẦN nó đỏ.`

/**
 * Cờ cần giá trị mà bị bỏ trống, hoặc nuốt mất cờ kế tiếp, phải báo lỗi chứ không đi tiếp.
 *
 * `--index --json` từng lặng lẽ đặt tên mục lục = "--json" rồi báo "không thấy mục lục".
 * Công cụ anh em `check-single-source.mjs` đã có hàm này từ đầu - hai script cùng gói mà hai
 * chuẩn xử lý đối số thì chính là "hai bản lệch nhau" mà gói này bán giải pháp.
 */
function valueOf(argv, i, flag) {
  const v = argv[i]
  if (v === undefined || v.startsWith('--')) {
    console.log(`${flag} cần một giá trị (đang thấy: ${v ?? 'không có gì'}).`)
    failExit(2)
  }
  return v
}

function parseArgs(argv) {
  const args = {
    dir: null,
    index: 'MEMORY.md',
    checkIndex: true,
    json: false,
    quiet: false,
    exitZero: false,
    strictLinks: false,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (a === '--exit-zero') args.exitZero = true
    else if (a === '--strict-links') args.strictLinks = true
    else if (a === '--index') args.index = valueOf(argv, ++i, '--index')
    else if (a === '--no-index') args.checkIndex = false
    else if (a === '--json') args.json = true
    else if (a === '--quiet') args.quiet = true
    else if (a === '--help' || a === '-h') args.help = true
    else if (!a.startsWith('--') && !args.dir) args.dir = a
    else if (a.startsWith('--')) {
      // Cờ gõ sai không được bỏ qua im lặng.
      console.log(`Không biết cờ ${a}. Xem: node check-memory-links.mjs --help`)
      failExit(2)
    }
  }
  return args
}

/* Bỏ BOM: PowerShell 5.1 và nhiều trình soạn thảo trên Windows ghi BOM ở đầu file, và có BOM thì `^---`
   không khớp - file bị báo "thiếu frontmatter" dù đúng khuôn (bài thi bug nội bộ 2026-12-24). */
const read = (p) => readFileSync(p, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')

/**
 * Giá trị một dòng YAML đơn: trong ngoặc thì lấy phần trong ngoặc (`#` ở đó là chữ); ngoài ngoặc thì bỏ chú
 * thích ` # …`. Mẫu chính thức trong references/memory-system.md có chú thích sau `name` và `contract` -
 * bản cũ giữ cả chú thích làm giá trị, nên chép đúng mẫu là bị báo name-mismatch / bad-contract.
 */
function scalar(raw) {
  const v = raw.trim()
  if (v[0] === '"' || v[0] === "'") {
    const end = v.indexOf(v[0], 1)
    if (end > 0) return v.slice(1, end)
  }
  return v.replace(/(^|\s)#.*$/, '').trim()
}

function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!m) return null
  const fields = {}
  let key = null
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-zA-Z_][\w-]*):\s*(.*)$/)
    if (kv && !line.startsWith('  ')) {
      key = kv[1]
      fields[key] = scalar(kv[2])
    } else if (line.startsWith('  ')) {
      const nested = line.trim().match(/^([a-zA-Z_][\w-]*):\s*(.*)$/)
      if (nested) fields[`${key}.${nested[1]}`] = scalar(nested[2])
      else if (key && fields[key] !== undefined) fields[key] += ' ' + line.trim()
    }
  }
  return fields
}

export function checkMemory(dir, { index = 'MEMORY.md', checkIndex = true, strictLinks = false } = {}) {
  const errors = []
  const warnings = []

  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== index)
    .sort()
  const slugs = new Set(files.map((f) => f.slice(0, -3)))

  const linkCounts = new Map()
  for (const file of files) {
    const path = join(dir, file)
    const text = read(path)
    const slug = file.slice(0, -3)

    const fm = parseFrontmatter(text)
    if (!fm) {
      errors.push({ file, kind: 'no-frontmatter', message: 'thiếu khối frontmatter ở đầu file' })
    } else {
      if (!fm.name) errors.push({ file, kind: 'no-name', message: 'frontmatter thiếu name' })
      else if (fm.name !== slug) {
        errors.push({
          file,
          kind: 'name-mismatch',
          message: `name "${fm.name}" khác tên file "${slug}" - liên kết [[${slug}]] và [[${fm.name}]] sẽ không khớp nhau`,
        })
      }
      if (!fm.description) {
        errors.push({
          file,
          kind: 'no-description',
          message: 'thiếu description - đây là thứ quyết định ghi nhớ có được nạp đúng lúc hay không',
        })
      } else if (fm.description.length > 200) {
        warnings.push({ file, kind: 'long-description', message: `description dài ${fm.description.length} ký tự` })
      }

      /* Hợp đồng file (docs/interop.md). Thiếu khai: im lặng coi là v1 - ghi nhớ viết trước
         v0.3.0 không có khoá này, và nhắc từng file một thì cả kho thành một trang cảnh báo.
         Khai LẠ: ĐỎ, vì một định dạng khác có thể đặt "Why" ở chỗ khác, và kiểm nó bằng luật cũ
         cho ra "đạt" trên thứ chưa ai đọc. */
      /* Dấu version đặt SAI CHỖ - `contract:` ở cấp cao nhất thay vì trong `metadata`. Trước đây nó
         bị bỏ qua và file được đọc như v1 mà không ai nói gì: một người dùng thử đặt
         `contract: lessons v9` ở cấp cao nhất và nhận "Đạt.". Đó đúng là lớp sai nguy hiểm nhất của
         docs/interop.md - đọc một định dạng lạ bằng luật cũ. Người viết đã CỐ khai version, nên
         im ở đây là đọc trái ý họ. */
      if (fm.contract !== undefined) {
        errors.push({
          file,
          kind: 'bad-contract',
          message:
            `dấu version "${fm.contract}" đặt ở cấp cao nhất của frontmatter - phải nằm trong ` +
            '`metadata.contract`. Đặt sai chỗ thì công cụ không thấy nó và sẽ đọc file như ' +
            `"${LESSONS_CONTRACT}"; không kiểm file này cho tới khi sửa`,
        })
        continue
      }

      const contract = fm['metadata.contract']
      if (contract !== undefined && contract !== LESSONS_CONTRACT) {
        errors.push({
          file,
          kind: 'bad-contract',
          message:
            `khai contract "${contract}", công cụ này chỉ đọc được "${LESSONS_CONTRACT}" - ` +
            'không kiểm file này, vì kiểm bằng luật cũ cho ra kết quả trông đúng mà sai. ' +
            'Nâng plugin ai-rules-setup lên bản đọc được định dạng đó, hoặc sửa metadata.contract nếu ghi ' +
            `nhớ thật sự là "${LESSONS_CONTRACT}"`,
        })
        continue
      }

      const type = fm['metadata.type'] ?? fm.type
      if (!type) errors.push({ file, kind: 'no-type', message: 'thiếu metadata.type' })
      else if (!VALID_TYPES.includes(type)) {
        errors.push({
          file,
          kind: 'bad-type',
          message: `type "${type}" không hợp lệ - phải là ${VALID_TYPES.join(' / ')}`,
        })
      } else if (type === 'feedback' || type === 'project') {
        const body = text.slice(text.indexOf('\n---', 4) + 4)
        if (!/\*\*Why:\*\*|\*\*Vì sao:\*\*/i.test(body)) {
          warnings.push({
            file,
            kind: 'no-why',
            message: `ghi nhớ loại ${type} nên có dòng "Why:" - luật không có lý do thì bị bỏ qua ở lần bận đầu tiên`,
          })
        }
        if (!/\*\*How to apply:\*\*|\*\*Áp dụng:\*\*/i.test(body)) {
          warnings.push({ file, kind: 'no-how', message: `ghi nhớ loại ${type} nên có dòng "How to apply:"` })
        }
      }
    }

    const re = /\[\[([^\]]+)\]\]/g
    let m
    while ((m = re.exec(text)) !== null) {
      const target = m[1].trim()
      /* Tự trỏ tới chính mình không phải "có người trỏ tới" - mồ côi là không AI KHÁC trỏ tới. */
      if (target !== file.slice(0, -3)) linkCounts.set(target, (linkCounts.get(target) ?? 0) + 1)
      if (slugs.has(target)) continue
      /*
       * Liên kết TIẾN (trỏ tới ghi nhớ chưa viết) KHÁC liên kết CHẾT.
       *
       * Skill dạy "liên kết rộng tay - [[tên]] trỏ tới ghi nhớ chưa tồn tại là bình thường, nó
       * đánh dấu một chỗ đáng viết sau". Trước đây script coi mọi liên kết chưa giải được là LỖI
       * và thoát 1, nên làm theo đúng lời khuyên của gói thì không bao giờ xanh được - và cách
       * nhanh nhất để xanh là XOÁ liên kết, tức là xoá đúng cái dấu vết đáng giữ.
       *
       * Nay: mặc định là NHẮC. Ai muốn siết thì bật --strict-links.
       * Liên kết từ MỤC LỤC trỏ vào file không có vẫn là LỖI (nhánh index-dead) - mục lục là lời
       * hứa rằng file đó tồn tại, còn [[tên]] chỉ là một ghi chú.
       */
      const item = {
        file,
        kind: 'dead-link',
        message: strictLinks
          ? `liên kết [[${target}]] trỏ tới ghi nhớ không tồn tại`
          : `liên kết [[${target}]] chưa có ghi nhớ tương ứng - viết nó, hoặc bỏ liên kết nếu đã đổi ý`,
      }
      if (strictLinks) errors.push(item)
      else warnings.push(item)
    }
  }

  let indexed = new Set()
  if (checkIndex) {
    const indexPath = join(dir, index)
    if (!existsSync(indexPath)) {
      errors.push({ file: index, kind: 'no-index', message: `không thấy mục lục ${index}` })
    } else {
      const text = read(indexPath)
      const re = /\(([^)\s]+\.md)\)/g
      let m
      while ((m = re.exec(text)) !== null) indexed.add(m[1].replace(/^\.\//, ''))

      for (const target of indexed) {
        if (!existsSync(join(dir, target))) {
          errors.push({ file: index, kind: 'index-dead', message: `mục lục trỏ tới ${target} - file không còn` })
        }
      }
      for (const file of files) {
        if (!indexed.has(file)) {
          errors.push({
            file,
            kind: 'not-indexed',
            message: 'không có dòng nào trong mục lục - ghi nhớ này sẽ không bao giờ được nạp',
          })
        }
      }
    }
  }

  /*
   * "Mồ côi" = KHÔNG AI trỏ tới, kể cả mục lục.
   *
   * Trước đây chỉ đếm liên kết `[[tên]]`, trong khi chính skill bắt mục lục dùng LIÊN KẾT
   * MARKDOWN. Làm đúng bố cục gói khuyên thì gần như mọi ghi nhớ đều bị gọi là mồ côi - một dòng
   * nhiễu ở mọi lần chạy, và người dùng học cách bỏ qua cả phần NHẮC, rồi bỏ qua luôn dòng thật.
   */
  const orphans = files
    .map((f) => f.slice(0, -3))
    .filter((slug) => !linkCounts.has(slug) && !indexed.has(`${slug}.md`))

  return {
    total: files.length,
    errors,
    warnings,
    orphans,
    indexed: indexed.size,
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2))
  const bye = (code) => process.exit(args.exitZero ? 0 : code)
  if (args.help || !args.dir) {
    console.log(HELP)
    if (args.help) process.exit(0)
    return bye(2)
  }
  if (!existsSync(args.dir) || !statSync(args.dir).isDirectory()) {
    console.log(`Không phải thư mục: ${args.dir}`)
    return bye(2)
  }

  const result = checkMemory(args.dir, {
    index: args.index,
    checkIndex: args.checkIndex,
    strictLinks: args.strictLinks,
  })

  if (args.json) {
    console.log(JSON.stringify(result, null, 2))
    return bye(result.errors.length === 0 ? 0 : 1)
  }

  /*
   * QUÉT 0 GHI NHỚ KHÔNG PHẢI LÀ "ĐẠT".
   *
   * Thiếu hẳn `MEMORY.md` thì script đã ĐỎ từ trước. Nhưng một thư mục CÓ `MEMORY.md` mà không
   * có ghi nhớ nào thì nó in `Đạt.` và thoát 0 - và với `--quiet`, tức đúng đường CI của repo
   * này, nó không in một chữ nào. Một công cụ quét không ra gì mà im lặng báo đạt là một công cụ
   * đã chết mà không ai biết.
   *
   * Lỗi này sinh ra từ một lượt sửa thiếu quét: script anh em `check-single-source.mjs` trong
   * CHÍNH repo này đã được vá đúng chuyện đó ở vòng trước, mà chú thích của nó còn khai nhầm
   * rằng "check-memory-links thì ĐỎ". Không hề - nó chỉ đỏ khi thiếu mục lục. Sửa một lớp lỗi
   * thì phải quét lại mọi chỗ cùng lớp, không chỉ chỗ có người chỉ ra.
   *
   * Mức NHẮC chứ không phải LỖI, cùng lý do với script anh em: một kho ghi nhớ vừa dựng thì
   * trống là bình thường. Nhưng nó không được đội lốt một lời xác nhận.
   */
  const scannedNothing = result.total === 0

  const ok = result.errors.length === 0
  if (!ok || !args.quiet) {
    console.log(`Kho ghi nhớ ${args.dir}: ${result.total} ghi nhớ, ${result.indexed} dòng mục lục.`)
  }
  /* IN KỂ CẢ KHI --quiet - xem chú thích trên: `--quiet` là đường CI. */
  if (scannedNothing) {
    console.log(
      `  NHẮC  không có ghi nhớ nào trong "${args.dir}" - công cụ này chưa kiểm được gì.` +
        ' Sai thư mục, hay kho ghi nhớ thật sự còn trống?'
    )
  }
  for (const e of result.errors) console.log(`  LỖI  ${e.file}: ${e.message}`)
  for (const w of result.warnings) if (!args.quiet) console.log(`  NHẮC ${w.file}: ${w.message}`)
  if (result.orphans.length > 0 && !args.quiet) {
    console.log(
      `  NHẮC ${result.orphans.length} ghi nhớ không ai liên kết tới: ${result.orphans.slice(0, 8).join(', ')}` +
        (result.orphans.length > 8 ? ` …` : '')
    )
  }
  if (ok && !args.quiet && !scannedNothing) console.log('  Đạt.')

  return bye(ok ? 0 : 1)
}

if (process.argv[1]?.endsWith('check-memory-links.mjs')) main()
