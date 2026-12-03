#!/usr/bin/env node
/**
 * Hook NHẮC đầu phiên, không chặn.
 *
 * Nhắc gì: bộ luật của dự án đang hở về CẤU TRÚC - có file luật chép nguyên nội dung thay vì trỏ
 * về nguồn, con trỏ quá dài, hoặc ngoại lệ khai mà không có ngày. Đây đúng là loại việc bị quên:
 * nó không làm hỏng lệnh nào, nên không bao giờ nổi lên.
 *
 * Ba luật tự áp cho chính mình:
 *
 *   1. KHÔNG BAO GIỜ CHẶN. Luôn thoát 0. (`SessionStart` vốn không chặn được, nhưng file này
 *      không trả 2 ở bất kỳ đâu, kể cả khi hỏng - để nó không bao giờ thành hook chặn nếu có ai
 *      chép sang một sự kiện khác.)
 *   2. KHÔNG GHI, KHÔNG GỌI MẠNG. Chỉ đọc file luật trong thư mục làm việc.
 *   3. IM KHI KHÔNG ĐƯỢC MỜI. Chọn tham gia = thư mục làm việc có file nguồn (mặc định
 *      `AGENTS.md`). Chưa có thì dự án chưa theo kiểu một-nguồn-luật, và hook không có quyền
 *      đưa ra ý kiến không ai hỏi.
 *
 * Nó canh CẤU TRÚC, không canh NỘI DUNG: hai file luật tám dòng nói ngược nhau hoàn toàn vẫn
 * không làm nó kêu. Phân xử nội dung là việc của người - xem references/arbitration.md.
 */
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const PLUGIN_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = process.env.AI_RULES_SOURCE || 'AGENTS.md'
const MAX_SHOWN = 5

function quiet() {
  process.exit(0)
}

try {
  const cwd = process.cwd()
  if (!existsSync(join(cwd, SOURCE))) quiet()

  const { checkSingleSource, loadAllowList } = await import(
    new URL('../scripts/check-single-source.mjs', import.meta.url).href
  )
  /*
   * PHẢI truyền `allow`. Không truyền thì `.rules-allow.json` của dự án không bao giờ được đọc:
   *  - một ngoại lệ đã khai hợp lệ vẫn bị cằn nhằn MỖI PHIÊN, và người dùng học cách phớt lờ -
   *    một lời nhắc bị học cách phớt lờ tệ hơn không nhắc;
   *  - đồng thời phép kiểm "ngoại lệ phải có ngày" tắt im lặng, trong khi chú thích đầu file
   *    này vẫn khoe là có nó.
   */
  // `strict: false`: `.rules-allow.json` hỏng là việc của CLI khi người ta chạy nó, không phải
  // của hook. Bản strict thoát tiến trình với mã 2, mà lệnh thoát thì try/catch dưới kia không
  // bắt được - hook sẽ thành hook CHẶN, đúng điều file này hứa là không bao giờ.
  const allow = loadAllowList(cwd, { strict: false })
  const result = checkSingleSource(cwd, { source: SOURCE, allow })
  if (!result || result.violations.length === 0) quiet()

  const shown = result.violations.slice(0, MAX_SHOWN)
  const more = result.violations.length - shown.length
  const lines = shown.map((v) => `  - ${v.file}: ${v.message}`)
  if (more > 0) lines.push(`  - …và ${more} chỗ nữa`)

  process.stdout.write(
    JSON.stringify({
      systemMessage:
        `[ai-rules-setup] Bộ luật của dự án đang hở ${result.violations.length} chỗ về cấu trúc:\n` +
        lines.join('\n') +
        `\n  Xem đầy đủ: /ai-rules-setup:audit` +
        `\n  (Hook này chỉ canh cấu trúc, không so nội dung hai file luật.)`,
    })
  )
  process.exit(0)
} catch {
  quiet()
}
