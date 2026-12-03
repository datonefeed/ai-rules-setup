---
name: init
description: Dựng bộ luật ba tầng cho một dự án - một file nguồn trong git giữ luật thật, các file khác rút thành con trỏ ngắn, luật riêng của từng người để ngoài git, và một kho ghi nhớ có mục lục. Gộp mọi luật đang rải rác về một chỗ, và khi hai bản nói ngược nhau thì phân xử theo code đang chạy chứ không theo bản mới hơn.
when_to_use: Gõ tay khi muốn dựng hoặc dọn lại bộ luật. Skill này GHI FILE vào dự án nên không tự kích hoạt.
argument-hint: "[tên-file-nguồn, mặc định AGENTS.md]"
arguments: source
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/check-single-source.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/check-memory-links.mjs" *) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/read-doc.mjs" *)
effort: high
---

# Dựng bộ luật cho dự án

File nguồn: **`$0`** (bỏ trống thì dùng `AGENTS.md`).

Làm theo đúng thứ tự dưới đây. Bước 1 và bước 6 là hai bước hay bị bỏ, và là hai bước quyết định bộ
luật có sống được hay không.

---

## 1. Soi trước, ghi lại hiện trạng

```
/ai-rules-setup:audit
```

Chép kết quả ra một chỗ. Nó là **bằng chứng cho bước 6** - và bước 6 là bước làm bộ luật này khác
với một bộ luật chép từ mẫu.

## 2. Chọn file nguồn, gộp mọi luật về đó

Mọi luật đang nằm rải rác ở các file khác nhau gom hết về `$0`.

**Gặp hai bản nói ngược nhau: đừng chọn bản mới hơn.** Cơ chế sinh ra hai bản lệch chính là cơ chế
làm bản sai có ngày mới hơn - ai đó chép ra, rồi sửa bản chép. Thứ tự phân xử đúng là: **code đang
chạy** → sổ quyết định có ngày → ghi nhớ có ngày → hỏi người. Đầy đủ, kèm ví dụ ngược:
[arbitration.md](../../references/arbitration.md).

Việc phân xử giao được cho agent `ai-rules-setup:rules-arbiter` - nó chỉ đọc, đưa ra kết luận kèm
bằng chứng, không sửa gì.

**Gọi agent ở TIỀN CẢNH** - chờ nó trả lời ngay trong lượt này, đừng cho chạy nền. Quyền miễn hỏi của
skill chỉ có hiệu lực trong lượt đã gọi skill; agent chạy nền trả kết quả ở lượt SAU, và lúc đó
lệnh script ở bước cuối bị từ chối khi không ai duyệt (`claude -p`, CI). Một người dùng thử gặp
đúng chuyện đó: bước `check-parity` cuối Pha 3 và lần `rule-lint` chạy lại đều không chạy được.

Khung file nguồn: [AGENTS.template.md](../../templates/AGENTS.template.md).
Thứ gì thuộc tầng nào: [what-goes-where.md](../../references/what-goes-where.md).

## 3. Rút các file còn lại thành con trỏ

Mỗi công cụ agent đọc một tên file khác nhau. **Chỉ một file giữ nội dung**, các file còn lại trỏ về
nó bằng vài dòng.

Mẫu: [CLAUDE.template.md](../../templates/CLAUDE.template.md).
Bảng tên file của từng công cụ, và cách xử lý công cụ không nạp được file khác:
[multi-agent.md](../../references/multi-agent.md).

## 4. Tách luật riêng ra ngoài git

Đường dẫn trên máy bạn, cách bạn muốn được nói chuyện, thói quen bạn chốt - những thứ này không
thuộc về cả nhóm. Mẫu: [PRIVATE-RULES.template.md](../../templates/PRIVATE-RULES.template.md).

## 5. Dựng kho ghi nhớ

Thư mục + mục lục + ghi nhớ đầu tiên.
[MEMORY.template.md](../../templates/MEMORY.template.md) ·
[memory-note.template.md](../../templates/memory-note.template.md) ·
[memory-system.md](../../references/memory-system.md).

Quyết định nghiệp vụ và câu hỏi còn treo **không** thuộc kho ghi nhớ - chúng thuộc tài liệu trong
git để người khác cũng đọc được: [decisions.template.md](../../templates/decisions.template.md) ·
[open-questions.template.md](../../templates/open-questions.template.md) ·
[project-docs.md](../../references/project-docs.md).

## 6. Viết một ghi nhớ về chính chỗ vừa hỏng ở bước 1

Đây là ghi nhớ giá trị nhất trong cả kho, vì nó có **sự cố thật** kèm theo. Một luật trần trụi bị bỏ
qua ở lần bận đầu tiên; một luật kèm ngày nó đã hỏng và hỏng ra sao thì được tuân.

```
/ai-rules-setup:memory
```

Cách viết một luật cho đúng: [writing-a-rule.md](../../references/writing-a-rule.md).

## 7. Chạy lại hai script, cả hai xanh, rồi đưa vào CI

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/check-single-source.mjs" .
node "${CLAUDE_PLUGIN_ROOT}/scripts/check-memory-links.mjs" memory
```

Luật nào **bị quên đi quên lại** dù đã viết thì đừng viết lần nữa - biến nó thành một bài kiểm:
[keeping-rules-alive.md](../../references/keeping-rules-alive.md).

---

## Đừng dựng ba tầng khi không cần

Dự án một file, làm một lần rồi bỏ: để luật thẳng vào một file, xong. Luật của bạn thật sự chỉ có
năm dòng: cũng vậy. Ba tầng là chi phí, nó chỉ hoàn vốn khi dự án sống lâu và có nhiều hơn một
người (hoặc nhiều hơn một công cụ agent) đọc luật.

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
