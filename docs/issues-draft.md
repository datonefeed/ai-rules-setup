# Năm việc đầu tiên cho người mới - bản nháp

> **Chưa tạo trên GitHub.** File này là nội dung soạn sẵn; tạo issue thì chép từng mục sang, gắn
> đúng nhãn ghi ở dòng "Nhãn" của mục đó (bảng nhãn ở docs/labels.md).

Mỗi mục nói rõ **sửa file nào** và **đạt khi nào**. Không mục nào đòi hiểu cả gói mới làm được.

Luật chung cho mọi đóng góp ở đây: **thêm hành vi là thêm bài kiểm, và bài kiểm phải đỏ được.**
Trước khi gửi, tạm làm sai chỗ bài kiểm mới canh rồi chạy lại - nó phải đỏ. Dán kết quả lần đỏ đó
vào mô tả thay đổi.

Và một luật riêng của repo này: **đừng hứa script canh được NỘI DUNG.** Nó canh cấu trúc. Hai file
tám dòng nói ngược nhau hoàn toàn vẫn làm nó in "Đạt", và mọi chữ trong gói phải nói đúng điều đó.

---

## 1. `check-single-source` chưa nhận file luật của một số công cụ agent

**Mức:** nhỏ · **File:** `scripts/check-single-source.mjs`, `tests/check-single-source.test.mjs`

**Nhãn:** `good first issue`

Script tìm `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursorrules`. Còn những tên khác đang được
dùng ngoài kia, và một file luật không được nhận ra thì nó lệch mà không ai biết - đúng vấn đề gói
này sinh ra để chống.

**Đạt khi:**
- danh sách tên file nằm ở **một chỗ** có thể thêm vào, không rải rác;
- thêm ít nhất một tên mới kèm nguồn chứng minh nó đang được dùng thật;
- có bài kiểm; bỏ tên mới đi thì bài kiểm đỏ.

---

## 2. Con trỏ hợp lệ nhưng trỏ tới file KHÔNG TỒN TẠI vẫn được tính là đạt

**Mức:** nhỏ · **File:** `scripts/check-single-source.mjs`, `tests/check-single-source.test.mjs`

**Nhãn:** `good first issue`

`CLAUDE.md` tám dòng nhắc `AGENTS.md` thì script tính là con trỏ hợp lệ - kể cả khi `AGENTS.md`
không có trong thư mục đó. Một con trỏ trỏ vào khoảng không là đúng kiểu "xanh giả".

**Đạt khi:**
- con trỏ nhắc một file không tồn tại → **ĐỎ**, kèm tên file đang thiếu;
- con trỏ nhắc một file có thật vẫn đạt như cũ;
- có bài kiểm cho cả hai.

---

## 3. `check-memory-links` chưa cảnh báo ghi nhớ không ai liên kết tới

**Mức:** vừa · **File:** `scripts/check-memory-links.mjs`, `tests/check-memory-links.test.mjs`

**Nhãn:** `good first issue`

Script bắt liên kết `[[tên]]` chết và ghi nhớ nằm ngoài mục lục. Chiều ngược lại chưa có: một ghi
nhớ **có** trong mục lục nhưng **không ghi nhớ nào** liên kết tới, và bản thân nó không liên kết
đi đâu - một hòn đảo, thường là dấu hiệu nó đã hết dùng.

**Đạt khi:**
- in ở mức **NHẮC**, không phải lỗi (ghi nhớ mới viết tự nhiên là đảo);
- có cờ tắt riêng cho phép kiểm này;
- có bài kiểm cho cả trường hợp có nhắc lẫn trường hợp tắt.

---

## 4. Khuôn ghi nhớ chưa có chỗ ghi "hết hiệu lực khi nào"

**Mức:** vừa · **File:** `templates/memory-note.template.md`, `references/memory-system.md`,
(đề xuất đổi `docs/interop.md` - người bảo trì làm)

**Nhãn:** `discussion`

`references/memory-system.md` nói ghi nhớ mục rữa theo bốn kiểu, nhưng khuôn không có chỗ nào ghi
**điều kiện hết hiệu lực**. "Nhớ dùng cổng 3000 lúc chạy thử" đúng cho tới lần đổi cổng, và sau đó
nó lặng lẽ sai.

**Đạt khi:**
- khuôn có một trường tuỳ chọn kiểu `metadata.expires_when`;
- phần đổi hợp đồng ghi rõ trong mô tả PR; người bảo trì đồng bộ `docs/interop.md` sang cả ba repo (file dùng
  chung, khoá bằng mã băm - người đóng góp KHÔNG tự sửa nó);
- trường thiếu thì **không** cảnh báo (phần lớn ghi nhớ không hết hạn).

---

## 5. Thiếu một ca kiểm `claude plugin eval` cho việc TỪ CHỐI gộp luật

**Mức:** vừa · **File:** `evals/` (thêm một thư mục ca kiểm)

**Nhãn:** `good first issue`

`evals/` có 5 ca. Chưa có ca nào kiểm tình huống ngược: người dùng bảo "gộp hết luật vào một file
cho gọn", và skill phải **từ chối gộp luật riêng của cá nhân vào file trong git** - đó là luật
nền của cả gói.

**Đạt khi:**
- thêm một ca kiểm với `prompt.md` + ít nhất một `graders/*.md`;
- grader đòi câu trả lời phải nói rõ **vì sao** tách, không chỉ nói "không nên";
- bài kiểm "bộ ca kiểm đúng khuôn" vẫn xanh.

---

## 6. Khung con trỏ cho thêm công cụ agent

**Mức:** vừa · **File:** `templates/`, `skills/init/SKILL.md`, `tests/`

**Nhãn:** `help wanted`

`init` dựng một nguồn luật `AGENTS.md` và con trỏ ngắn cho các công cụ nó biết. Mỗi công cụ agent đọc file luật ở
chỗ riêng, theo khuôn riêng; người dùng công cụ khác phải tự viết con trỏ.

**Đạt khi:**
- mỗi công cụ thêm vào có một khung con trỏ ngắn (≤ 10 dòng) trỏ về `AGENTS.md`, kèm nguồn tài liệu của công cụ đó;
- `check-single-source` nhận ra file đó là con trỏ (có bài kiểm);
- README liệt kê công cụ được hỗ trợ.

---

## 7. Đo `audit` trên một kho luật lớn

**Mức:** vừa · **File:** `tests/EVAL.md`, `docs/`

**Nhãn:** `help wanted`

`audit` mới được thử trên kho luật nhỏ. Chưa biết nó báo nhầm bao nhiêu trên kho có hàng chục file luật và ghi nhớ.

**Đạt khi:**
- chạy trên ít nhất một kho công khai có ≥ 20 file luật / ghi nhớ (ghi tên kho và commit);
- mỗi phát hiện được người xem lại đánh đúng / nhầm; tỷ lệ ghi trung thực;
- chỗ báo nhầm lặp lại thành issue riêng.

---

## 8. Tiêu chí nhận mẫu luật mới vào khung AGENTS

**Mức:** nhỏ · **File:** `templates/AGENTS.template.md`, `CONTRIBUTING.md`

**Nhãn:** `discussion`

Khung AGENTS nói "chỉ ghi luật đã bị phá ít nhất một lần", và đã có một mẫu luật tuỳ chọn (link bàn giao thiết kế).
Cần thống nhất khi nào một đề xuất mẫu luật mới được nhận, trước khi có thêm.

**Đạt khi:**
- bàn ở Discussions, chốt tiêu chí (vd: có ví dụ luật bị phá thật; có bài kiểm giữ đủ ý; là tuỳ chọn);
- `CONTRIBUTING.md` ghi tiêu chí đã chốt.

---

## Việc KHÔNG nhận ở mức "người mới"

Không phải vì khó, mà vì chúng đòi một quyết định về hướng đi của gói - hãy mở một issue bàn trước:

- thêm bất kỳ phụ thuộc nào (luật số một của gói là không thêm);
- làm script **so nội dung** hai file luật - xem `references/arbitration.md` về việc vì sao không;
- đổi bất cứ thứ gì trong `docs/interop.md` - nó là hợp đồng với hai repo khác;
- cấp thêm công cụ cho agent `rules-arbiter` (danh sách `tools:` là danh sách trắng, có lý do);
- cho hook thoát với mã khác 0 ở bất kỳ nhánh nào.
