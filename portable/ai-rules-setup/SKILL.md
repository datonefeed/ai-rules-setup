---
name: ai-rules-setup
description: Tổ chức luật và ghi nhớ cho AI agent trong một dự án - để agent làm đúng cách của dự án ngay từ phiên đầu, và không có hai bản luật nói khác nhau. Dùng khi dựng file luật cho repo, khi nhiều công cụ agent cùng đọc luật, khi luật đã phình to mà agent vẫn làm sai, khi muốn agent nhớ được quyết định giữa các phiên, hoặc khi dọn lại mớ rule đang lộn xộn. Gồm ba tầng luật chung / luật riêng / ghi nhớ, cách viết một luật có lý do và sự cố kèm theo, kho ghi nhớ có mục lục và liên kết, và thứ tự phân xử khi hai file luật nói ngược nhau. Từ khoá - CLAUDE.md, AGENTS.md, rule cho agent, system prompt dự án, ghi nhớ agent, memory, luật lệch nhau, nhiều agent.
license: SEE LICENSE IN LICENSE
compatibility: Bản rút gọn, một file, không cần công cụ gì. Bản đầy đủ (hai script Node canh một nguồn luật và canh liên kết ghi nhớ, 8 trang tham khảo, 7 mẫu, một dự án mẫu đã cài sẵn lỗi) cần Node 18 trở lên và nằm trong repo gốc.
metadata:
  package-version: "0.3.1"
  full-package: ai-rules-setup (repo gốc có scripts/, references/, templates/, examples/)
  layers: "3"
---

# Tổ chức luật cho AI agent trong một dự án

Mục tiêu: agent mở dự án lên là biết **cách làm của dự án này** - và luật đó không bao giờ có hai
bản nói khác nhau.

Hai thứ làm hỏng việc này, cả hai đều im lặng:

1. **Chép luật sang nhiều file.** Mỗi công cụ agent đọc một tên file khác nhau, nên luật được chép
   ra. Vài tuần sau hai bản lệch nhau, không ai biết, vì không có gì hỏng và không lệnh nào đỏ.
2. **Luật không có lý do.** Một dòng luật trần trụi bị bỏ qua ở lần bận đầu tiên - người cũng thế,
   agent cũng thế. Luật kèm "vì sao" và kèm chỗ nó đã hỏng thật thì được tuân.

---

## Ba tầng - mỗi thứ một chỗ

| Tầng | Ở đâu | Chứa gì | Ai đọc |
|---|---|---|---|
| **Luật chung** | file nguồn trong git (mặc định `AGENTS.md`) | cách làm của dự án: tài liệu ở đâu, quy ước code, trước khi đẩy phải chạy gì, ranh giới không được đụng | mọi người, mọi agent, cả người mới |
| **Luật riêng** | file ngoài git ở máy mỗi người | cách giao tiếp với chính bạn, đường dẫn máy bạn, thói quen bạn chốt | agent của bạn |
| **Ghi nhớ** | thư mục ghi nhớ của agent | sự kiện và quyết định lẻ, có lý do, liên kết nhau | agent của bạn, nạp theo nhu cầu |

Ba câu hỏi phân loại nhanh: *người khác có cần đọc không?* → luật chung. *Nó chỉ đúng với máy / thói
quen của tôi?* → luật riêng. *Nó là một sự kiện lẻ có ngày?* → ghi nhớ.

**Quyết định nghiệp vụ và câu hỏi còn treo không thuộc ba tầng trên.** Chúng thuộc tài liệu dự án
trong git - một sổ quyết định (chỉ thêm, không sửa, mỗi mục có ngày + ai chốt + vì sao) và một sổ
câu hỏi treo (hỏi ai, đang chặn việc gì). Kho ghi nhớ là riêng; đặt quyết định nghiệp vụ vào đó là
đặt nó ở chỗ nửa nhóm không nhìn thấy.

---

## Luật nền: MỘT nguồn luật

Chọn một file nguồn. Mọi file luật khác trong cùng thư mục chỉ được là **con trỏ ngắn** tới nó.

```
AGENTS.md     <- luật thật, 100-200 dòng, trong git
CLAUDE.md     <- 5 dòng: "luật ở AGENTS.md" + chỉ thị nạp file đó
```

Công cụ không nạp được file khác thì con trỏ ghi nguyên văn: *"Luật của dự án nằm ở AGENTS.md. Đọc
file đó trước khi làm bất cứ việc gì."* - vẫn ngắn, vẫn một nguồn.

Canh bằng máy, đừng canh bằng kỷ luật: một phép kiểm đếm số file luật trong cùng thư mục và từ chối
file con trỏ dài quá trần. Nhưng biết rõ giới hạn của nó: nó canh **cấu trúc**, **không** so nội
dung. Hai file tám dòng nói ngược nhau hoàn toàn vẫn qua được.

---

## Hai file luật nói ngược nhau - chọn bản nào

**KHÔNG chọn theo "file nào mới hơn".** Cơ chế sinh ra hai bản lệch chính là cơ chế làm bản SAI có
ngày mới hơn: bản đúng nằm trong file nguồn → ai đó chép sang file thứ hai → ít lâu sau sửa bản
chép vì nó ngay trước mắt, quên bản gốc.

Thứ tự phân xử, dừng ở bước đầu tiên cho câu trả lời:

| Bước | Tra gì | Vì sao đứng ở đây |
|---|---|---|
| 1 | **code đang chạy** - migration, ràng buộc, đường ghi thật, cấu hình CI | nó là thứ đang thật sự chạy; tài liệu chỉ mô tả ý định |
| 2 | **sổ quyết định**, mục có ngày | giữ *vì sao* và *ai chốt*; file luật chỉ là bản tóm tắt của nó |
| 3 | **ghi nhớ** có ngày, có lý do | yếu hơn vì nó riêng tư - không phải thứ cả nhóm thống nhất |
| 4 | **hỏi người** | hết bằng chứng thì đừng đoán |

Nếu code mâu thuẫn với một quyết định đã chốt có ngày, bạn vừa tìm ra một **lỗi**, không phải tìm ra
câu trả lời - báo cả hai.

Xong rồi thì làm ba việc, đừng làm một: sửa bản sai **và** rút nó thành con trỏ · ghi một quyết định
có ngày · viết một ghi nhớ về chính sự cố này.

---

## Viết một luật

Bốn phần. Thiếu phần hai là luật sẽ bị bỏ qua:

1. **Làm gì** - một câu mệnh lệnh.
2. **Vì sao** - tốt nhất là chỗ nó đã hỏng thật, kèm ngày và hậu quả.
3. **Áp dụng thế nào** - cụ thể tới mức làm theo được.
4. **Ngoại lệ** - nếu có, kèm lý do **và ngày**. Ngoại lệ không ngày thì không ai rà lại bao giờ.

Luật nào **bị quên đi quên lại** dù đã viết thì đừng viết lần thứ ba - biến nó thành một phép kiểm
tự động chạy được, để vi phạm đỏ ngay trên máy thay vì chờ người soát.

---

## Kho ghi nhớ

Mỗi ghi nhớ là một file, một ý:

```markdown
---
name: ten-ghi-nho
description: một câu - đây là thứ quyết định ghi nhớ có được nạp đúng lúc hay không
metadata:
  type: user | feedback | project | reference
---

Nội dung. Dẫn ngày và người chốt.

**Why:** vì sao - kèm sự cố thật nếu có.
**How to apply:** làm thế nào cho đúng. Liên quan [[ghi-nho-khac]].
```

Một **mục lục** trỏ tới mọi ghi nhớ, mỗi ghi nhớ một dòng kèm câu móc. Ghi nhớ không có trong mục
lục là ghi nhớ không tồn tại - nó không bao giờ được nạp.

Liên kết rộng tay: `[[tên]]` trỏ tới ghi nhớ chưa tồn tại là bình thường, nó đánh dấu chỗ đáng viết
sau. Liên kết trỏ tới file **đã từng có rồi bị xoá** mới là liên kết chết.

Bốn kiểu mục rữa cần rà định kỳ: liên kết chết · ghi nhớ nằm ngoài mục lục · mục lục trỏ vào hư
không · ghi nhớ ghi trạng thái cũ (*"đã lên rồi"*) mà thực tế đã đổi. Trạng thái trong ghi nhớ phản
ánh **lúc viết** - kiểm lại bằng code hoặc lịch sử git trước khi nói như sự thật.

Điều cũ hoá ra sai thì **xoá hoặc sửa hẳn**. Để hai bản mâu thuẫn trong kho còn tệ hơn không có ghi
nhớ nào.

---

## Nhiều công cụ agent cùng đọc

Một nguồn luật chung trong git · mỗi công cụ một con trỏ · luật riêng của từng người để ngoài git.

Hai người làm hai phần khác nhau thì **đừng** chia luật thành hai bản - viết một bản, và ghi rõ
phần nào của ai trong một bảng phân công. Hai bản luật song song là hai bản sẽ lệch.

---

## Dựng cho một dự án - trình tự

1. **Soi hiện trạng và ghi lại.** Nó là bằng chứng cho bước 6.
2. **Chọn file nguồn**, gộp mọi luật rải rác về đó. Lệch nhau thì phân xử theo thứ tự ở trên.
3. **Rút các file còn lại thành con trỏ.**
4. **Tách luật riêng** ra file ngoài git.
5. **Dựng kho ghi nhớ**: thư mục + mục lục + ghi nhớ đầu tiên.
6. **Viết một ghi nhớ về chính chỗ vừa hỏng ở bước 1.** Đây là ghi nhớ giá trị nhất, vì nó có sự cố
   thật kèm theo.
7. **Chạy lại phép kiểm, cả hai xanh, rồi đưa vào CI.**

---

---

## Hai script của bản đầy đủ - và chúng sống ở đâu

Bản một file này không kèm công cụ. Trong **repo gốc của gói** có hai script Node thuần, không phụ
thuộc gì:

| Script | Canh gì |
|---|---|
| `check-single-source.mjs` | file luật chép thành nhiều bản, con trỏ quá dài, con trỏ không nhắc nguồn, ngoại lệ không có ngày |
| `check-memory-links.mjs` | liên kết chết, frontmatter sai, ghi nhớ nằm ngoài mục lục, mục lục trỏ vào hư không |

Muốn dùng chúng thì **chép thư mục `scripts/` của repo gốc vào kho mã của bạn** rồi gọi
`node scripts/<tên>.mjs`. Đó cũng là cách chúng chạy được trong CI - máy chạy CI không có plugin
nào cả, nên nó chỉ thấy thứ nằm trong kho mã của bạn.

Nhắc lại giới hạn đã nói ở trên: script thứ nhất canh **cấu trúc**, không so **nội dung**.

## Không dùng khi

- Dự án một file, làm một lần rồi bỏ. Luật cho agent là chi phí, nó chỉ hoàn vốn khi dự án sống lâu.
- Bạn đang tìm cách viết prompt cho một tác vụ cụ thể. Đây là luật **nền** của dự án.
- Luật của bạn thật sự chỉ có năm dòng. Năm dòng thì để thẳng một file, đừng dựng ba tầng.
