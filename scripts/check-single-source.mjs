#!/usr/bin/env node
/**
 * check-single-source.mjs - canh luật "MỘT NGUỒN LUẬT" cho các file hướng dẫn agent.
 *
 * VÌ SAO LÀ SCRIPT: mỗi công cụ agent đọc một tên file khác nhau (CLAUDE.md, AGENTS.md,
 * GEMINI.md, .cursorrules…). Cách dễ nhất là chép luật sang từng file - và đó cũng là cách chắc
 * chắn nhất để vài tuần sau có hai bản luật nói khác nhau, mà KHÔNG AI BIẾT, vì không file nào
 * hỏng và không lệnh nào đỏ. Chuyện này đã xảy ra thật: một file luật đứng yên hơn một tháng trong
 * khi file kia được cập nhật liên tục; agent đọc bản cũ và làm trái những luật đã chốt từ lâu.
 *
 * Luật: mỗi thư mục chọn MỘT file nguồn (mặc định AGENTS.md). Mọi file luật khác trong cùng thư
 * mục chỉ được là con trỏ ngắn tới nguồn - dưới ngưỡng dòng, và có nhắc tên file nguồn.
 *
 * CHẠY:
 *   node scripts/check-single-source.mjs                      # quét từ thư mục hiện tại
 *   node scripts/check-single-source.mjs <thư-mục>
 *   node scripts/check-single-source.mjs --source CLAUDE.md   # đổi file nguồn
 *   node scripts/check-single-source.mjs --max-lines 12
 *   node scripts/check-single-source.mjs --json
 *
 * NGOẠI LỆ: tạo `.rules-allow.json` ở gốc vùng quét:
 *   { "docs/legacy/CLAUDE.md": "bản đóng băng cho nhánh cũ - 2026-03-18" }
 * Lý do + NGÀY là bắt buộc: ngoại lệ không có ngày là ngoại lệ vĩnh viễn.
 *
 * MÃ THOÁT: 0 đạt · 1 còn vi phạm · 2 lỗi đối số / không đọc được.
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, relative, sep, dirname, basename } from 'node:path'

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


/** Tên file mà các công cụ agent phổ biến đọc. Thêm tên mới thì thêm vào đây. */
const AGENT_RULE_FILES = [
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  'CODEX.md',
  '.cursorrules',
  '.windsurfrules',
  'copilot-instructions.md',
]

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', 'tmp', '.next', 'vendor'])

const HELP = `check-single-source.mjs - canh luật MỘT NGUỒN LUẬT

  node scripts/check-single-source.mjs [thư-mục] [tuỳ chọn]

  --source <tên>      file giữ luật thật (mặc định AGENTS.md)
  --max-lines <n>     trần số dòng cho file con trỏ (mặc định 10)
  --json              in kết quả dạng JSON
  --quiet             chỉ in khi có vi phạm
  --exit-zero         luôn thoát 0 (kết quả vẫn in đủ). Dùng khi kết quả được chèn vào
                      một skill: mã thoát khác 0 có thể làm hỏng lượt gọi.
                      KHÔNG dùng trong CI - ở CI bạn CẦN nó đỏ.

  Ngoại lệ khai ở .rules-allow.json tại gốc vùng quét, kèm lý do VÀ ngày.`

/** Cờ cần giá trị mà bị bỏ trống, hoặc nuốt mất cờ kế tiếp, phải báo lỗi chứ không đi tiếp. */
function valueOf(argv, i, flag) {
  const v = argv[i]
  if (v === undefined || v.startsWith('--')) {
    console.error(`Cờ ${flag} cần một giá trị (đang thấy: ${v ?? 'không có gì'}).`)
    failExit(2)
  }
  return v
}

function parseArgs(argv) {
  const args = {
    root: '.',
    source: 'AGENTS.md',
    maxLines: 10,
    json: false,
    quiet: false,
    exitZero: false,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (a === '--exit-zero') args.exitZero = true
    else if (a === '--source') args.source = valueOf(argv, ++i, '--source')
    else if (a === '--max-lines') {
      /* `Number('abc')` là NaN, mà `lines > NaN` LUÔN false - phép kiểm tắt hẳn và script vẫn in
         "Đạt". Một đối số gõ sai không được phép biến công cụ thành vô hiệu trong im lặng. */
      const n = Number(valueOf(argv, ++i, '--max-lines'))
      if (!Number.isInteger(n) || n < 1) {
        console.error(`--max-lines cần một số nguyên dương, nhận được: ${argv[i]}`)
        failExit(2)
      }
      args.maxLines = n
    }
    else if (a === '--json') args.json = true
    else if (a === '--quiet') args.quiet = true
    else if (a === '--help' || a === '-h') args.help = true
    else if (a.startsWith('--')) {
      /* Cờ gõ sai KHÔNG được bỏ qua im lặng. Bốn script anh em của gói đều thoát 2 ở đây, và
         `check-parity.mjs` còn ghi hẳn lý do: "hai script cùng gói mà hai chuẩn xử lý đối số
         chính là hai bản lệch nhau". Đúng một script là ngoại lệ, và một người duyệt độc lập
         tìm ra nó bằng cách gõ `--kkk` rồi thấy công cụ im lặng báo Đạt. */
      console.error(`Không biết cờ ${a}. Xem: node scripts/check-single-source.mjs --help`)
      failExit(2)
    } else args.root = a
  }
  return args
}

/* `extra`: tên file nguồn người dùng khai bằng `--source`. HELP cho chọn tên tuỳ ý; bản cũ chỉ quét danh sách cố
   định, nên nguồn `RULES.md` không bao giờ được thấy và bản chép tay cạnh nó in "Đạt" (bài thi bug nội bộ 2026-12-24). */
function listRuleFiles(root, extra = []) {
  const names = new Set([...AGENT_RULE_FILES, ...extra])
  const found = []
  const walk = (dir) => {
    let entries
    try {
      entries = readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(join(dir, entry.name))
      } else if (names.has(entry.name)) {
        found.push(join(dir, entry.name))
      }
    }
  }
  walk(root)
  return found
}

const lineCount = (text) => text.replaceAll('\r\n', '\n').trimEnd().split('\n').length

/**
 * Đọc danh sách ngoại lệ.
 *
 * `strict: false` dành cho HOOK. Hàm này từng gọi thẳng `failExit(2)` khi JSON hỏng, và khi
 * hook bắt đầu dùng nó thì một dấu phẩy thừa trong `.rules-allow.json` biến hook thành hook
 * THOÁT 2 - tức là hook chặn được, đúng điều mà chú thích đầu file hook và bài kiểm của gói đều
 * khẳng định là không bao giờ xảy ra. `process.exit` không bắt được bằng try/catch, nên lời hứa
 * đó phải được giữ ở ĐÂY, không phải ở chỗ gọi.
 */
export function loadAllowList(root, { strict = true } = {}) {
  const file = join(root, '.rules-allow.json')
  if (!existsSync(file)) return {}
  let parsed
  try {
    parsed = JSON.parse(readFileSync(file, 'utf8'))
  } catch (err) {
    if (!strict) return {}
    console.log(`.rules-allow.json không đọc được: ${err.message}`)
    failExit(2)
  }
  // Mảng hoặc chuỗi thì mọi tra cứu đều trượt và ngoại lệ bị bỏ qua IM LẶNG.
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    if (!strict) return {}
    console.log('.rules-allow.json phải là một đối tượng { "đường/dẫn": "lý do - ngày" }.')
    failExit(2)
  }
  return parsed
}

/** Ngoại lệ phải có lý do VÀ một ngày - không có ngày thì không rà lại được bao giờ. */
const HAS_DATE = /\b(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/

export function checkSingleSource(root, { source = 'AGENTS.md', maxLines = 10, allow = {} } = {}) {
  const files = listRuleFiles(root, [source])
  const byDir = new Map()
  for (const f of files) {
    /* `dirname` chứ KHÔNG cắt chuỗi bằng tay. Bản đầu tiên tính khoá nhóm bằng cách cắt độ dài tên
       file, và khi vùng quét là '.', `join('.', 'AGENTS.md')` trả về 'AGENTS.md' - không còn phần
       thư mục - nên khoá bị cắt thành 'AGENTS.m' / 'CLAUDE.m'. Hai file CÙNG thư mục rơi vào hai
       nhóm khác nhau, không bao giờ được so, và script in "Đạt" ở đúng bố cục mà skill khuyên dùng.
       Một công cụ canh luật mà không canh gì thì tệ hơn là không có công cụ. */
    const dir = dirname(f)
    if (!byDir.has(dir)) byDir.set(dir, [])
    byDir.get(dir).push(f)
  }

  const violations = []
  const allowed = []
  const warnings = []
  let pairsChecked = 0

  for (const [dir, group] of byDir) {
    const names = group.map((f) => basename(f))
    if (!names.includes(source)) {
      // Thư mục chỉ có file của một công cụ: không có gì để lệch, nhưng nhắc một câu.
      if (group.length === 1) {
        warnings.push({
          file: relative(root, group[0]).split(sep).join('/'),
          message: `chỉ có ${names[0]}, không có ${source}; công cụ agent khác sẽ không đọc được luật này`,
        })
      } else {
        /* Nhiều file luật mà KHÔNG có file nguồn: chúng đang là nhiều bản ngang hàng, đúng thứ luật
           này tồn tại để chặn. Nói thẳng, đừng im lặng bỏ qua. */
        violations.push({
          file: names.map((n) => (dir === root ? n : `${relative(root, dir).split(sep).join('/')}/${n}`)).join(' , '),
          kind: 'no-source',
          message: `${group.length} file luật cùng thư mục nhưng không có ${source} - chưa ai là nguồn, đang là ${group.length} bản ngang hàng`,
        })
      }
      continue
    }

    for (const file of group) {
      const name = basename(file)
      if (name === source) continue
      pairsChecked += 1

      const rel = relative(root, file).split(sep).join('/')
      const reason = allow[rel]
      if (reason) {
        if (!HAS_DATE.test(reason)) {
          violations.push({
            file: rel,
            kind: 'allow-no-date',
            message: `ngoại lệ không có ngày: "${reason}" - ngoại lệ không ngày là ngoại lệ vĩnh viễn`,
          })
        } else {
          allowed.push({ file: rel, reason })
        }
        continue
      }

      const text = readFileSync(file, 'utf8')
      const lines = lineCount(text)
      if (lines > maxLines) {
        violations.push({
          file: rel,
          kind: 'too-long',
          lines,
          message: `dài ${lines} dòng (trần ${maxLines}) trong khi ${source} cùng thư mục giữ luật thật - đang có hai bản luật`,
        })
        continue
      }
      if (!text.includes(source)) {
        violations.push({
          file: rel,
          kind: 'no-pointer',
          message: `đủ ngắn nhưng không nhắc tới ${source} - người đọc không biết luật thật ở đâu`,
        })
      }
    }
  }

  /* CHỐT AN TOÀN: nhiều file luật trong cùng một thư mục mà không cặp nào được đem ra so thì script
     đang mù - đó là lỗi của script, không phải "đạt". Giữ chốt này kể cả khi phần gom nhóm đã đúng:
     nó rẻ, và nó chặn đúng kiểu hỏng mà lần trước lọt qua cả bộ kiểm. */
  const crowdedDirs = [...byDir.values()].filter((g) => g.length > 1).length
  if (crowdedDirs > 0 && pairsChecked === 0 && violations.length === 0) {
    violations.push({
      file: '(nội bộ)',
      kind: 'self-check',
      message:
        `có ${crowdedDirs} thư mục chứa nhiều file luật nhưng không cặp nào được kiểm - ` +
        'script đang mù, đừng tin kết quả này. Báo lỗi cho người bảo trì skill.',
    })
  }

  return { violations, allowed, warnings, pairsChecked, filesFound: files.length }
}

function main() {
  const args = parseArgs(process.argv.slice(2))
  const bye = (code) => process.exit(args.exitZero ? 0 : code)
  if (args.help) {
    console.log(HELP)
    process.exit(0)
  }
  if (!existsSync(args.root) || !statSync(args.root).isDirectory()) {
    console.log(`Không phải thư mục: ${args.root}`)
    return bye(2)
  }

  const allow = loadAllowList(args.root)
  const result = checkSingleSource(args.root, {
    source: args.source,
    maxLines: args.maxLines,
    allow,
  })

  if (args.json) {
    console.log(JSON.stringify(result, null, 2))
    return bye(result.violations.length === 0 ? 0 : 1)
  }

  /*
   * KHÔNG tìm thấy file luật nào thì KHÔNG phải "Đạt".
   *
   * Bản trước in `0 file luật, 0 file con trỏ đã kiểm.` rồi `Đạt.` và thoát 0 - trên một thư mục
   * trống. Đó là đúng lớp "xanh vì không còn quét được gì" mà hai gói anh em cấm bằng chữ in đậm:
   * `rule-lint` bắt buộc khai `allowEmpty`. (`check-memory-links` CHỈ đỏ khi thiếu mục lục - câu
   * trước ở đây khai nhầm là nó luôn đỏ; nó được vá cùng lớp lỗi này ở vòng sau.)
   *
   * Chọn mức NHẮC chứ không phải LỖI: một thư mục con không có file luật là chuyện bình thường
   * (chỉ thư mục gốc mới chắc chắn phải có). Nhưng nó không được đội lốt một lời xác nhận.
   */
  const scannedNothing = result.filesFound === 0

  const ok = result.violations.length === 0
  if (!ok || !args.quiet) {
    console.log(
      `Một nguồn luật (${args.source}): ${result.filesFound} file luật, ${result.pairsChecked} file con trỏ đã kiểm.`
    )
  }
  /* IN KỂ CẢ KHI --quiet. "Đã quét 0 file" không phải một dòng thường - nó là lời khai rằng
     công cụ chưa kiểm gì, và đường `--quiet` chính là đường CI của repo này. Nuốt nó đi thì bản
     sửa chỉ đẹp ở lệnh gõ tay. Tiền lệ cùng bộ: check-parity in lỗi "không thấy dòng bảng nào"
     bất kể --quiet. */
  if (scannedNothing) {
    console.log(
      `  NHẮC  không tìm thấy file luật nào trong "${args.root}" - công cụ này chưa kiểm được gì.` +
        ' Sai thư mục, hay dự án thật sự chưa có file luật nào?'
    )
  }
  for (const v of result.violations) console.log(`  LỖI   ${v.file}: ${v.message}`)
  for (const w of result.warnings) if (!args.quiet) console.log(`  NHẮC  ${w.file}: ${w.message}`)
  for (const a of result.allowed) if (!args.quiet) console.log(`  BỎ QUA ${a.file}: ${a.reason}`)
  if (ok && !args.quiet && !scannedNothing) console.log('  Đạt.')

  return bye(ok ? 0 : 1)
}

if (process.argv[1]?.endsWith('check-single-source.mjs')) main()
