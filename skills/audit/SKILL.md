---
name: audit
description: Soi hiện trạng luật và ghi nhớ của một dự án - tìm file luật chép ra nhiều bản, con trỏ quá dài hoặc không trỏ đúng nguồn, ngoại lệ không có ngày, liên kết ghi nhớ chết, ghi nhớ nằm ngoài mục lục - rồi xếp theo mức và nói rõ sửa gì trước. Chỉ ĐỌC, không sửa gì. Dùng khi luật đã phình to mà agent vẫn làm sai, khi nhiều công cụ agent cùng đọc luật, hoặc khi muốn biết bộ luật hiện tại đang hở chỗ nào.
when_to_use: Khi người dùng hỏi bộ luật của dự án có vấn đề gì, vì sao agent vẫn làm sai dù đã ghi rõ, hai file luật có lệch nhau không, kho ghi nhớ có đang mục rữa không - hoặc khi vừa tiếp quản một repo và muốn biết luật ở đó đang ra sao.
context: fork
agent: Explore
effort: high
paths: AGENTS.md, CLAUDE.md, **/AGENTS.md, **/CLAUDE.md, GEMINI.md, .cursorrules
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/check-single-source.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/check-memory-links.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/trio-hint.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/read-doc.mjs" *)
---

# Soi bộ luật hiện tại

<!-- Gợi ý bước tiếp theo, tính sẵn lúc nạp skill. Không có lời gợi ý nào = người dùng đã tắt. -->
!`node "${CLAUDE_PLUGIN_ROOT}/scripts/trio-hint.mjs" --next rules-to-tests --why "luật kiểm được bằng máy" --exit-zero`

> Skill này chạy trong **ngữ cảnh tách riêng** (`context: fork`): nó không mang theo lịch sử phiên
> của bạn, nên nó không bị dẫn dắt bởi việc bạn đang làm dở. Nó chỉ đọc; mọi việc sửa là của bạn,
> ở phiên chính.

## Số liệu thô - đã chạy sẵn

**Một nguồn luật:**

!`node "${CLAUDE_PLUGIN_ROOT}/scripts/check-single-source.mjs" . --exit-zero`

**Kho ghi nhớ** (nếu thư mục `memory/` không có thì dòng dưới sẽ nói vậy, không sao):

!`node "${CLAUDE_PLUGIN_ROOT}/scripts/check-memory-links.mjs" memory --exit-zero`

---

## Đọc hai kết quả trên thế nào

Hai script canh **cấu trúc**, không canh **nội dung**. Biết rõ chúng không thấy gì cũng quan trọng
như biết chúng thấy gì:

| Script này thấy | Script này KHÔNG thấy |
|---|---|
| có mấy file luật trong cùng một thư mục | hai file đó nói giống hay ngược nhau |
| file con trỏ dài quá trần, hay không nhắc tới nguồn | luật trong đó đúng hay sai |
| ngoại lệ khai mà thiếu ngày | luật có hợp lý không, có còn cần không |
| liên kết `[[tên]]` trỏ vào hư không, ghi nhớ ngoài mục lục | ghi nhớ có còn đúng không |

Hai file tám dòng nói ngược nhau hoàn toàn vẫn làm script in **"Đạt"**. Đó là lý do bước tiếp theo
phải do bạn (hoặc một agent) **đọc**.

---

## Việc của bạn bây giờ - theo thứ tự

### 1. Đọc nội dung các file luật và tìm chỗ MÂU THUẪN

Script không làm được việc này. Mở từng file luật ra, so từng mục. Tìm ba kiểu:

- **Nói ngược nhau** - hai file đưa ra hai luật trái nhau cho cùng một việc.
- **Nói một nửa** - một file có luật, file kia im, nên tuỳ công cụ nào đọc mà hành vi khác nhau.
- **Luật đã chết** - luật nói về một thứ không còn trong code.

Thấy mâu thuẫn thì **đừng chọn bản mới hơn.** Cơ chế sinh ra hai bản lệch chính là cơ chế làm bản
SAI có ngày mới hơn: bản đúng nằm trong file nguồn → ai đó chép sang file thứ hai → ít lâu sau sửa
bản chép vì nó ngay trước mắt, quên bản gốc.

Thứ tự phân xử - dừng ở bước đầu tiên cho câu trả lời:

| Bước | Tra gì | Vì sao đứng ở đây |
|---|---|---|
| 1 | **code đang chạy** - migration, ràng buộc, đường ghi thật, cấu hình CI | nó là thứ đang thật sự chạy; tài liệu chỉ mô tả ý định |
| 2 | **sổ quyết định**, mục có ngày | giữ *vì sao* và *ai chốt*; file luật chỉ là bản tóm tắt |
| 3 | **ghi nhớ** có ngày, có lý do | yếu hơn vì nó riêng tư - không phải thứ cả nhóm thống nhất |
| 4 | **hỏi người** | hết bằng chứng thì đừng đoán |

Code mâu thuẫn với một quyết định đã chốt có ngày → bạn vừa tìm ra một **lỗi**, không phải tìm ra
câu trả lời. Báo cả hai.

Đầy đủ, kèm ví dụ ngược: [arbitration.md](../../references/arbitration.md). Việc phân xử giao được
cho agent `ai-rules-setup:rules-arbiter` - nó chỉ đọc, không sửa.

**Gọi agent ở TIỀN CẢNH** - chờ nó trả lời ngay trong lượt này, đừng cho chạy nền. Quyền miễn hỏi của
skill chỉ có hiệu lực trong lượt đã gọi skill; agent chạy nền trả kết quả ở lượt SAU, và lúc đó
lệnh script ở bước cuối bị từ chối khi không ai duyệt (`claude -p`, CI). Một người dùng thử gặp
đúng chuyện đó: bước `check-parity` cuối Pha 3 và lần `rule-lint` chạy lại đều không chạy được.

> Bảng trên viết thẳng vào đây, không chỉ nằm sau liên kết, vì skill này chạy trong ngữ cảnh tách
> riêng và có thể **không mở được file ngoài thư mục dự án**.

### 2. Xếp phát hiện theo mức

| Mức | Là gì |
|---|---|
| **nặng** | hai bản luật nói ngược nhau · file luật chép nguyên nội dung thay vì trỏ · luật nói trái với code đang chạy |
| **vừa** | con trỏ quá dài · ngoại lệ không ngày · ghi nhớ liên kết chết · luật không có lý do |
| **nhẹ** | ghi nhớ ngoài mục lục · ghi nhớ không ai liên kết tới · chính tả, bố cục |

### 3. Nói rõ sửa gì trước, và sửa thế nào

Mỗi phát hiện một dòng: **chỗ nào · là gì · vì sao đáng lo · sửa ra sao**. Đừng đưa danh sách lỗi
trần trụi - luật không có lý do là luật sẽ bị bỏ qua, và nhận xét không có cách sửa cũng vậy.

### 4. Nếu bộ luật còn mỏng hoặc chưa có

Đừng đi vá từng chỗ. Dựng lại cho đúng ba tầng:

```
/ai-rules-setup:init
```

---

## Đọc thêm khi cần

| Hỏi | Đọc |
|---|---|
| Thứ gì thuộc tầng nào | [what-goes-where.md](../../references/what-goes-where.md) |
| Vì sao một nguồn luật là luật nền | [one-source-of-truth.md](../../references/one-source-of-truth.md) |
| Nhiều công cụ agent cùng đọc | [multi-agent.md](../../references/multi-agent.md) |
| Kho ghi nhớ tổ chức ra sao | [memory-system.md](../../references/memory-system.md) |
| Quyết định nghiệp vụ để ở đâu | [project-docs.md](../../references/project-docs.md) |

> Đường dẫn tuyệt đối khi đang chạy trong Claude Code: `${CLAUDE_PLUGIN_ROOT}/references/<tên>.md`.

---

## Luật nào trong bộ này nên thành bài kiểm

Khi báo cáo, đánh dấu riêng những luật **kiểm được bằng máy** - cấm một mẫu, bắt buộc một mẫu, hai
nơi phải giống hệt, một ngưỡng. Luật kiểm được mà vẫn nằm trong văn bản là luật sẽ bị phá tiếp,
vì không có gì đỏ khi ai đó quên.

Đừng đánh dấu luật phải **hiểu ý định** mới phán được ("đặt tên cho dễ hiểu") - đóng đinh loại đó
sinh ra cảnh báo giả, và cảnh báo giả bị tắt trong tuần đầu.

Có ít nhất một luật kiểm được thì nhắc một dòng:

Dòng gợi ý đã được tính sẵn ở đầu skill này. In nó ra **khi có ít nhất một luật kiểm được bằng
máy**. Phần chèn không có lời gợi ý nào (có khi chỉ còn một dòng hệ thống kiểu `Shell cwd was reset`) thì
người dùng đã tắt gợi ý: đừng in, và cũng **đừng nói** là đã tắt.

---

## Khi chạy không tương tác (`claude -p`, CI)

**Gọi mọi script của plugin bằng công cụ Bash, mỗi lần MỘT lệnh đơn** - không ghép bằng `&&`, `;`,
`|`, không `cd` trước, không gọi qua PowerShell. Quyền miễn hỏi của skill này chỉ khai cho lệnh Bash
đơn dạng `node "${CLAUDE_PLUGIN_ROOT}/scripts/…"`; dạng khác bị từ chối khi không ai duyệt. Một người
dùng thử trên Windows mất trắng bước kiểm ngược vì model gọi đúng script đó qua PowerShell.

Thư mục plugin nằm ngoài thư mục làm việc, nên lệnh đọc các liên kết `references/`, `templates/`,
`docs/` ở trên cũng bị từ chối. Khi đó in file ra bằng:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/read-doc.mjs" references/<tên-file>.md
```

Không bỏ qua hướng dẫn rồi đoán - một bước làm thiếu hướng dẫn trông y hệt một bước làm đúng.
