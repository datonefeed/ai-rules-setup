---
name: memory
description: Viết một ghi nhớ mới vào kho ghi nhớ của agent, đúng khuôn - có frontmatter, có lý do, có cách áp dụng, có liên kết tới ghi nhớ liên quan - rồi thêm một dòng vào mục lục và chạy lại phép kiểm liên kết. Phân biệt thứ thuộc kho ghi nhớ riêng với thứ thuộc tài liệu dự án trong git.
when_to_use: Gõ tay khi vừa chốt một điều đáng nhớ giữa các phiên, hoặc khi vừa gặp một sự cố đáng ghi lại. Skill này GHI FILE nên không tự kích hoạt.
argument-hint: "<điều cần nhớ, viết bằng lời của bạn>"
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/check-memory-links.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/read-doc.mjs" *)
effort: medium
---

# Viết một ghi nhớ

Điều cần nhớ: **$ARGUMENTS**

---

## Bước 0 - thứ này có thuộc kho ghi nhớ không?

Hỏi đúng một câu: **người khác trong nhóm có cần đọc nó không?**

| Nếu | Thì nó thuộc về | Không phải |
|---|---|---|
| chỉ agent của bạn cần biết | kho ghi nhớ | - |
| cả nhóm cần biết, và nó là một **quyết định** | sổ quyết định trong git | kho ghi nhớ |
| cả nhóm cần biết, và nó là một **câu chưa ai trả lời** | sổ câu hỏi treo trong git | kho ghi nhớ |
| nó là **cách làm của dự án**, áp cho mọi người | file luật nguồn | kho ghi nhớ |

Kho ghi nhớ là **riêng**: agent của người khác không đọc được. Đặt một quyết định nghiệp vụ vào đó
là đặt nó ở chỗ nửa nhóm không nhìn thấy. Chi tiết:
[project-docs.md](../../references/project-docs.md).

Nếu nó thuộc sổ quyết định: ghi vào đó **trước**, rồi ghi nhớ chỉ trỏ tới mã quyết định.

---

## Bước 0.5 - kho ghi nhớ nằm ở đâu

Kho ghi nhớ là thư mục mà agent của bạn **tự nạp mỗi phiên**. Ghi vào chỗ khác thì ghi nhớ không bao
giờ được đọc - viết cũng như không. Xác định nó TRƯỚC khi viết, và nói ra đường dẫn đó trong báo cáo:

| Trường hợp | Kho là |
|---|---|
| Claude Code, kho ghi nhớ tự động | `~/.claude/projects/<project>/memory/`, hoặc thư mục đặt bằng `autoMemoryDirectory` trong settings. Đường dẫn của phiên này thường có sẵn trong ngữ cảnh - dùng đúng nó, đừng tự dựng một thư mục khác |
| Dự án tự dựng kho (theo `/ai-rules-setup:init`) | đúng thư mục mà file luật nguồn của dự án trỏ tới |
| Công cụ agent khác | thư mục ghi nhớ của công cụ đó |

Không xác định được thì **hỏi**, đừng đoán. Một người dùng thử độc lập thấy bước kiểm của skill này
chạy ở `memory/` trong thư mục làm việc - một thư mục không tồn tại - rồi báo "không phải thư mục",
trong khi ghi nhớ được ghi ở kho tự động. Kiểm một chỗ, ghi một chỗ.

## Bước 1 - viết

Chép [memory-note.template.md](../../templates/memory-note.template.md) và điền. Bốn phần, thiếu
phần hai là ghi nhớ sẽ bị bỏ qua:

| Phần | Nội dung |
|---|---|
| `description` trong frontmatter | **một câu** - đây là thứ quyết định ghi nhớ có được nạp đúng lúc hay không, chứ không phải tên file |
| Nội dung | chuyện gì, ngày nào, ai chốt |
| **Why** | vì sao - tốt nhất là **sự cố thật**, kèm ngày và hậu quả |
| **How to apply** | cụ thể tới mức làm theo được, không phải khẩu hiệu |

Tên file: kebab-case, trùng `name` trong frontmatter. `metadata.type` chọn một trong
`user` / `feedback` / `project` / `reference`.

**Giữ nguyên dòng `metadata.contract: lessons v1`** trong mẫu. Đó là dấu khai định dạng, để một
công cụ đọc kho ghi nhớ biết nó đang đọc khuôn nào thay vì đoán - hợp đồng đầy đủ ở
[interop.md](../../docs/interop.md). Thiếu dòng này thì bộ đọc **im lặng** coi là `lessons v1` và
chạy tiếp, nên file cũ không hỏng; nhưng khai sẵn là cách duy nhất để sau này đổi sang `v2` mà
không phải đoán file nào theo khuôn nào.

**Liên kết rộng tay.** `[[tên-ghi-nhớ-khác]]` trỏ tới một ghi nhớ chưa tồn tại là chuyện bình
thường - nó đánh dấu một chỗ đáng viết sau, không phải lỗi. Nhưng liên kết trỏ tới một file **đã
từng có rồi bị xoá** thì là liên kết chết, và script sẽ bắt.

Cách viết để agent thật sự tuân: [writing-a-rule.md](../../references/writing-a-rule.md).

---

## Bước 2 - thêm vào mục lục

**Một dòng, dạng liên kết markdown**, trong file mục lục của kho:

```markdown
- [Tên ngắn](ten-ghi-nho.md) - câu móc, đọc là biết khi nào cần mở
```

Script chỉ nhận dòng ở **dạng liên kết markdown**. Viết bằng gạch đầu dòng kèm dấu huyền
(`- \`ten-ghi-nho\` - …`) sẽ ăn lỗi "không có trong mục lục" mà không hiểu vì sao.

**Ghi nhớ không có trong mục lục là ghi nhớ không tồn tại** - nó không bao giờ được nạp.

---

## Bước 3 - kiểm, SAU khi đã ghi

Chạy trên **đúng thư mục kho ở Bước 0.5**, sau khi đã ghi ghi nhớ và thêm dòng mục lục:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/check-memory-links.mjs" <thư-mục-kho-ở-Bước-0.5>
```

Bản trước chèn sẵn phép kiểm này lúc NẠP skill - tức là chạy trước khi ghi nhớ được viết, và trỏ cứng
vào `memory/` của thư mục làm việc. Kết quả của nó vì thế luôn nói về một kho khác, ở một thời điểm
khác. Phép kiểm chỉ có nghĩa khi chạy trên đúng thứ vừa ghi.

---

## Khi nào SỬA, khi nào XOÁ

- Điều cũ vẫn đúng nhưng có thêm tình tiết → **sửa** ghi nhớ cũ, đừng tạo bản thứ hai.
- Điều cũ hoá ra **sai** → xoá hoặc sửa hẳn. Để hai bản mâu thuẫn trong kho còn tệ hơn không có
  ghi nhớ nào: lần sau agent nạp trúng bản nào thì làm theo bản đó.
- Trạng thái ghi trong ghi nhớ (*đã xong, đã lên, còn mở*) phản ánh **lúc viết**. Kiểm lại bằng code
  hoặc lịch sử git trước khi nói như sự thật.

Bốn kiểu mục rữa của một kho ghi nhớ và cách rà định kỳ:
[memory-system.md](../../references/memory-system.md).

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
