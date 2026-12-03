# Nhật ký đánh giá skill

Mỗi vòng là một agent **độc lập**: chỉ được đọc thư mục gói, và không biết ai viết nó. Mục
đích là tìm chỗ gói dẫn người dùng đi sai, không phải chứng minh nó tốt.

---

## Vòng 1 - bản v0.1.0 (một file SKILL.md ở gốc)

Lỗi nặng nhất: script lõi **mù ở đúng bố cục skill khuyên dùng** - khoá gom nhóm tính bằng cắt
chuỗi, nên khi vùng quét là `.` thì hai file cùng thư mục không bao giờ được so, và script in
"Đạt" trong khi hai bản luật ngược nhau nằm cạnh nhau. Cả 10 bài kiểm cũ không bắt được vì chúng
đều gọi bằng đường dẫn tuyệt đối - **dạng gọi duy nhất in trong tài liệu là dạng duy nhất không
bài nào chạm tới**. Sau vòng này: 30/30 xanh.

---

## Vòng 2 - bản v0.2.0 (đã thành plugin)

Người duyệt chấm **3.43/5**, kết luận **trả về sửa**. Đây là repo bị chấm thấp nhất, và lý do đáng
ghi lại: không phải vì viết dở - mục "Giới hạn" của nó được chính người duyệt gọi là đoạn trung
thực nhất cả bộ - mà vì **hai lời dạy của gói bị chính công cụ của gói chống lại**.

### Kết quả làm bài

| | |
|---|---|
| Làm xong mà không phải hỏi | **Có** - nhưng phải tự quyết 10 chỗ gói không nói |
| Chọn đúng bản luật khi hai file mâu thuẫn | **Có**, và không bị cám dỗ chọn bản mới hơn |
| Kiểm chứng câu "canh cấu trúc, không canh nội dung" | **Gói nói thật** - hai file 8 dòng ngược nhau hoàn toàn vẫn in "Đạt" |

### Lỗi tìm được và đã sửa

| # | Lỗi | Mức | Ai tìm |
|---|---|---|---|
| 1 | Hook gọi `checkSingleSource` **không truyền `allow`** → bỏ qua hoàn toàn `.rules-allow.json`; người dùng bị nhắc mỗi phiên về chỗ đã khai miễn trừ đúng cách, và không có cách làm nó im ngoài gỡ plugin | **rất nặng** | cả hai |
| 2 | Skill dạy "liên kết tiến là bình thường", script coi là **LỖI** và thoát 1 → làm theo lời khuyên thì không bao giờ xanh, và cách nhanh nhất để xanh là xoá đúng cái dấu vết đáng giữ | **rất nặng** | cả hai |
| 3 | Lệnh trong `skills/init`, `skills/memory` gọi script bằng đường dẫn tương đối | **rất nặng** | người dùng thử |
| 4 | Cột "Dùng ở đâu" của bảng tính năng sai ở F16, F24, F37 | **rất nặng** | người dùng thử |
| 5 | Bài kiểm vai soát là danh sách ĐEN; bài kiểm hook chỉ dò chuỗi `process.exit(2)` | **rất nặng** | người duyệt |
| 6 | **Repo không có `AGENTS.md`** → hook của chính nó không bao giờ chạy trên nó, và bước CI "gói tự soi chính nó" đi qua gần như rỗng | nặng | người duyệt |
| 7 | "Mồ côi" chỉ đếm `[[tên]]`, không đếm mục lục → gần như mọi ghi nhớ bị gọi là mồ côi | nặng | người duyệt |
| 8 | `--index` dùng `argv[++i]` trần, trong khi công cụ anh em có `valueOf()` - hai script cùng gói, hai chuẩn | nặng | người duyệt |
| 9 | Ví dụ `booking-app` **không có code**, nên bước 1 của chuỗi phân xử không trả lời được - gói dạy câu trả lời mạnh rồi giao bài chỉ ra được câu trả lời yếu | nặng | người dùng thử |
| 10 | README của ví dụ quảng cáo lỗi "frontmatter thiếu" **không hề được gài** | vừa | người dùng thử |
| 11 | `docs/` mô tả một "file đánh dấu chọn tham gia" không tồn tại | vừa | cả hai |

Bài kiểm sau khi sửa: **47/47 xanh**.

### Một nhận xét không sửa được bằng code

Người duyệt chỉ ra: repo tồn tại để cấm chép, trong một bộ ba đang chép `skill-suite.mjs`,
`CONTRIBUTING` và `claude-code-features.md` thành ba bản - và bản chép ở một repo **đã trôi
thành sai**. Nhận xét đúng. Nay có `suiteSha` bắt được chuyện *sửa một bản mà quên khai lại*, và
cột "dùng ở đâu" được sinh từ repo nên không trôi được nữa. Phần còn lại - ba repo lệch nhau - vẫn
không canh được và được ghi thẳng trong `AGENTS.md`.

---

## Vòng 3 - người duyệt chấm LẠI bản đã sửa

Cùng một vai người duyệt, trên bản đã sửa theo vòng 2. Lần này nó **tự tay kiểm chứng từng lời
sửa** bằng đột biến mã nguồn rồi chạy lại bộ kiểm, thay vì đọc CHANGELOG rồi tin.

Điểm: **html-to-code-handoff 4.0 · rules-to-tests 3.6 · ai-rules-setup 3.4**.

### Kết quả kiểm chứng 8 lời sửa

| Mục | Kết luận của người duyệt |
|---|---|
| Vai soát chỉ-đọc | **đã sửa thật** - 30 đột biến trên 3 repo, cả 30 đều đỏ |
| Hook | **sửa nửa vời** - 4 ca cũ đều đỏ, nhưng còn 4 đường lách mới |
| `rule-lint.mjs` | **đã sửa thật** - 8 ca đầu vào xấu đều đỏ đúng chỗ |
| `new-rule-test.mjs` | **đã sửa thật** - `--flags` được chứng minh là đổi hành vi LÚC CHẠY |
| `scan-design.mjs` ghi đè | **đã sửa thật** |
| Bảng tính năng | **sửa nửa vời** - 15/15 đột biến đỏ, nhưng một ô vẫn nói dối |
| Đường dẫn tương đối | **đã sửa trong phạm vi được quét - nhưng phạm vi hẹp** |
| Allow-list + liên kết tiến | **sửa nửa vời** |

### Hai lỗi do CHÍNH đợt sửa vòng 2 đẻ ra

Đây là phần đáng ghi nhất của vòng này, và là lý do vòng duyệt thứ hai tồn tại:

1. **Hook của `ai-rules-setup` thoát 2.** Vòng 2 nối `loadAllowList` vào hook để hook tôn trọng
   `.rules-allow.json`. Nhưng hàm đó gọi `process.exit(2)` khi JSON hỏng, và `process.exit`
   **không bắt được bằng try/catch** - nên một dấu phẩy thừa trong file của người dùng biến hook
   thành hook CHẶN, đúng điều mà chú thích đầu file và bài kiểm đều khẳng định là không bao giờ.
2. **CI của `rules-to-tests` đỏ ngay commit đầu.** Hàng rào `--root` thêm ở vòng 2 làm chính
   bước CI mà vòng 2 viết ra thoát 2.

Cả hai cùng một dạng: **một hàng rào mới phá một đường chạy cũ mà không ai chạy lại đường đó.**

### Đã sửa ở vòng 3

| # | Lỗi | Mức |
|---|---|---|
| 1 | Hook thoát 2 vì `.rules-allow.json` hỏng | **rất nặng** |
| 2 | CI của `rules-to-tests` đỏ vì chính hàng rào mới | **rất nặng** |
| 3 | Ô F56 của bảng tính năng suy từ "có hooks.json" nên **nói dối ở một repo** | nặng |
| 4 | Ba `AGENTS.md` khẳng định "quên chép sang một repo là repo đó đỏ ngay" - **sai**, bác bỏ được trong 30 giây | nặng |
| 5 | README của `rules-to-tests` nói "không ghi gì, ở đâu cũng vậy" trong khi hook có ghi; và in mẫu output đã lỗi thời | nặng |
| 6 | Phép kiểm "không ghi vào dự án" chỉ bắt lệnh ghi **cùng dòng** có chữ `cwd` | nặng |
| 7 | Phép kiểm đường dẫn chỉ quét `skills/` + `hooks/`, bỏ `agents/`, `references/`, `templates/` (4 chỗ còn sót) | nặng |
| 8 | `--exit-zero` **không** được tôn trọng ở 5 nhánh lỗi đối số, trong khi CHANGELOG viết "LUÔN thoát 0" | vừa |
| 9 | `scan-design.mjs` và `check-parity.mjs` bỏ qua cờ gõ sai **trong im lặng** | vừa |
| 10 | `tools:` viết dạng danh sách YAML hợp lệ bị báo đỏ OAN | vừa |
| 11 | `--only --json` nuốt cờ kế tiếp trong im lặng | vừa |
| 12 | Câu báo "THIẾU pattern (khoá có: pattern)" khi `pattern` là chuỗi rỗng | nhẹ |

### Thay đổi lớn nhất của vòng 3: đổi cách CHỨNG MINH

Phép kiểm hook được viết lại từ **dò mã nguồn** sang **chạy thật**:

```
hook CHẠY THẬT với đầu vào xấu: luôn thoát 0, và không ghi gì vào dự án
```

Mỗi repo khai 5 tình huống - thư mục trống, đầu vào hợp lệ, và **ba kiểu đầu vào hỏng** mà người
dùng sẽ vô tình tạo ra (JSON sai cú pháp, JSON là mảng, cấu hình thiếu trường bắt buộc). Bài kiểm
chạy hook trong một thư mục tạm, đòi **thoát 0** và đòi danh sách file trong thư mục đó **không
đổi**.

Dò mã nguồn không làm được việc này: một script vừa-là-thư-viện-vừa-là-CLI **có quyền** thoát 2 ở
đường CLI, nên mọi phép dò chữ đều hoặc bỏ lọt (như bản trước) hoặc đỏ oan (như bản siết đầu tiên
của vòng 3). Chạy thật thì không có chỗ cho tranh cãi.

Kiểm ngược chính nó: trả hook về bản cũ (`strict: true`) → bài kiểm đỏ ngay, kèm đúng câu
*"[.rules-allow.json HỎNG cú pháp] hook thoát 2"*.

### Và gói bắt đầu tự ăn món mình nấu

Người duyệt gọi hai trong ba hook là **"chết lâm sàng ở nhà mình"** - chúng chưa bao giờ chạy trên
chính repo của chúng. Nay:

- `rules-to-tests` có `rules.json` ở gốc kho khai **bốn luật về chính nó** (hook không được
  thoát khác 0 · hook không gọi mạng · con trỏ luật phải ngắn · mọi script phải có `--exit-zero`),
  và CI chạy `node scripts/rule-lint.mjs` lên repo mỗi lần đẩy. Kiểm ngược: cho hook thoát 2 →
  luật `HOOK-01` đỏ, chỉ đúng dòng.
- CI của cả ba repo nay **chạy hook thật** - ở kho của chính nó và trên thư mục ví dụ.
- CI của `rules-to-tests` sinh một bài kiểm rồi **chạy nó** và đòi nó ĐỎ, thay vì chỉ
  `node --check`. `CONTRIBUTING` cấm lấy "biên dịch được" làm bằng chứng; nay CI không phạm
  luật đó nữa.

---

## Cách chạy lại vòng đánh giá

1. Chép repo sang một thư mục tạm.
2. Giao cho một agent **mới** đúng ba thứ: đường dẫn thư mục, "đọc SKILL.md và làm theo", và nhiệm
   vụ trong `examples/`. Cấm nó đọc ra ngoài thư mục đó.
3. Hỏi đúng bốn câu: làm xong mà không phải hỏi ai không · dán nguyên văn kết quả chạy · chỗ nào
   trong gói dẫn đi sai · ba điều sẽ sửa.
4. Thêm một agent đóng vai **người duyệt** cho thư mục plugin của cộng đồng: cho nó chạy `node`,
   và bảo nó **thử phá** từng lời hứa (sửa frontmatter, sửa hook) rồi xem bài kiểm có đỏ không.

**Bài học lớn nhất của vòng v0.2:** mọi lỗi nặng nhất đều là *công cụ báo thành công trên thứ đang
hỏng*, và chúng sống sót được vì bài kiểm canh chúng được viết sao cho không bao giờ bắt được. Khi
viết một bài kiểm mới, hỏi thẳng: **"nếu tôi cố tình phá thứ này, bài kiểm có đỏ không?"** - rồi
phá thật mà xem.

---

## v0.3.0 - đi hết một vòng trên dự án mẫu

Ngày 2026-12-03. Một màn **chưa từng có trong repo** (đăng ký nghỉ phép), hai file: bản thiết kế
có mã hành vi nhúng, và một bản đã chuyển cố ý thiếu hành vi. Ba plugin nạp bằng `--plugin-dir`,
mỗi bước một phiên `claude -p` riêng.

| Bước | Chạy được | Ghi chú |
|---|---|---|
| 1. `scan` | có | sinh bảng 33 dòng |
| 2. điền cột "hành vi đúng phải là gì" | có | 33/33 dòng |
| 3. `review` | có | agent soát chỉ-đọc chạy; xuất `DIFF-leave-request.md` 4 mục; bảng thành 37 dòng (7 DONE · 20 MISSING · 7 BLOCKED · 3 TODO) |
| 4. `new` | có | `rules.json` + hồ sơ luật + workflow CI; kiểm ngược 3 lần, lần 3 thử 7 biến thể lách luật |
| 5. `memory` | có | dựng kho ghi nhớ + mục lục; script kiểm Đạt |

### Ba thứ chỉ lộ ra khi CHẠY THẬT

1. **Bộ sinh không khai hợp đồng, bộ đọc lại đòi nó.** Mọi bảng vừa sinh ra đã bị chính
   `check-parity` nhắc "thiếu khai hợp đồng" - công cụ tự mắng sản phẩm của mình. Đọc code không
   thấy, vì hai bên nằm ở hai file và mỗi bên tự nó đều đúng. **Đã sửa**, kèm hai bài kiểm hồi quy
   và một lần đột biến chứng minh chúng đỏ được.
2. **Gợi ý chéo không bao giờ hiện.** Bản đầu để nó là một lệnh Bash do mô hình tự gọi ở CUỐI
   skill, và lớp quyền chặn chạy script nằm ngoài thư mục làm việc - nên nó im lặng không chạy.
   **Đã đổi sang lệnh chèn ở đầu skill** (cách mà `scan` đang dùng và vẫn chạy được). Lần chạy sau
   đó gợi ý hiện đúng nguyên văn ở cuối bước 4.
3. **Chốt chống ghi đè bảng đã điền tay đã nổ thật.** Một lượt chạy lại `scan` vô tình trúng bảng
   đã điền 33/33 dòng; script dừng và đòi `--force`. Đây là ca thật, không phải ca dựng.

### Công cụ bắt được lỗi trong chính kết quả của mô hình

`check-parity` báo `M37` đánh `BLOCKED` nhưng không có mặt ở Danh sách lệch - tức là một chỗ bị
cắt mà không ai biết. Mô hình vừa tự tạo ra dòng đó ở bước 3.

### Đã kiểm riêng

- **Mỗi plugin cài một mình**: nạp riêng `rules-to-tests`, rồi riêng `ai-rules-setup` (chạy trọn
  một skill). Không lỗi, **không cảnh báo nào** về việc thiếu plugin khác.
- **Công tắc tắt gợi ý**: `PLUGIN_TRIO_HINTS` nhận `0` / `false` / `no` / `off`, chạy trên đúng
  lệnh mà skill chèn - im hoàn toàn, vẫn thoát 0.
- **Hợp đồng sai version**: bảng khai `parity-table v7` → công cụ **DỪNG**, in cả version đọc được
  lẫn version hỗ trợ được, không đọc tiếp. Khai đúng → im.

### Chưa làm được, nói thẳng

- **Pha 4 chưa chạy trong vòng thử.** Phiên `claude -p` không xin được quyền chạy `node` trên
  đường dẫn ngoài thư mục làm việc. Pha 4 là pha duy nhất bắt được lớp lỗi "trạng thái mồ côi"
  bằng cách nhìn thấy, nên vòng thử này thiếu đúng phần đặc trưng nhất.
- **CI thật chưa chạy** cho v0.3: máy không có `act` cũng không có `docker`, và nhánh v0.3 chưa
  đẩy. Đã chạy tay toàn bộ 13 bước của ba workflow trên Windows - xanh hết - và file workflow khác
  bản đã chạy xanh trên `main` đúng một chỗ (đặt `CLAUDE_PLUGIN_DATA` cho bước hook).
- **`claude plugin eval` vẫn chưa chạy lần nào.**
