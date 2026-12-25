# Nhật ký thay đổi

Theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), đánh số theo [SemVer](https://semver.org/lang/vi/).

## [0.4.0] - 2026-12-25

### Đổi

- README: thêm mục "Benchmark" nói thẳng gói này chưa có benchmark (README không đưa con số nào về mức giúp được); dòng
  html-to-code-handoff trong bảng "bộ ba" mô tả theo định vị mới.

### Cho người đóng góp

- `CONTRIBUTING.md` mở đầu bằng "Bắt đầu trong 5 phút": `npm test` (dưới 1 phút, đã đo), `claude --plugin-dir .`, hình
  cấu trúc, cách thêm ví dụ / luật / mẫu, quy ước commit, quy trình review.
- Issue form dạng YAML (`.github/ISSUE_TEMPLATE/*.yml`) thay mẫu `.md`; `.github/CODEOWNERS`; `docs/labels.md`;
  `docs/issues-draft.md` 8-10 việc có nhãn; `docs/discussions-draft.md` ba bài mở đầu. Bộ kiểm dùng chung (từ v18; bản phát hành dùng v20) canh
  nhãn trong form / việc nháp phải có trong `docs/labels.md`.

### Thêm

- Khung `templates/AGENTS.template.md`, mục "Luật code": mẫu luật TUỲ CHỌN **"mọi link bàn giao thiết kế
  đi qua quy trình đối chiếu hành vi trước khi viết code"** - tải file thiết kế về `design/`, lập bảng đối
  chiếu, có người duyệt, rồi mới dựng; đường bảo đảm là file gốc; không chép link vào repo công khai. Chỉ giữ
  khi đội đã từng dựng thẳng từ link rồi sót hành vi. Gợi ý `html-to-code-handoff`, không bắt buộc. Bài kiểm
  `tests/templates.test.mjs` giữ đủ ba ý.

### Sửa

`check-memory-links` - một phiên Claude đi tìm bug trong bài thi nội bộ chỉ ra (2026-12-24):

- **Chép đúng mẫu ghi nhớ trong `references/memory-system.md` là bị báo lỗi.** Mẫu có chú thích YAML ` # …` sau
  `name` và `metadata.contract`; bộ đọc giữ cả chú thích làm giá trị, nên báo `name-mismatch` / `bad-contract` oan.
  Nay bỏ chú thích ngoài ngoặc; trong ngoặc thì `#` vẫn là chữ.
- **File ghi nhớ có BOM** (PowerShell 5.1 ghi mặc định) bị báo "thiếu khối frontmatter". Nay bỏ BOM trước khi đọc.
- **Ghi nhớ chỉ tự trỏ tới chính nó** không bị gọi là mồ côi, dù "mồ côi" nghĩa là không ai khác trỏ tới.

`check-single-source`, cùng bài thi:

- **`--source` với tên file ngoài danh sách công cụ** (vd `RULES.md`) thì file nguồn không bao giờ được quét: bản chép
  tay 31 dòng cạnh nó chỉ ra một câu NHẮC sai rồi "Đạt". Nay luôn quét cả tên đã khai bằng `--source`. Lỗi nhẹ cùng
  đợt: `docs/known-issues.md` K1.

Vòng "người ngoài" trước phát hành:

- `examples/booking-app/TASK.md` dặn chép ví dụ ra chỗ khác rồi lại dùng `../../scripts` ở mục "Đạt khi" - lệnh lỗi trên
  bản chép. Nay đi qua biến `P` trỏ tới repo plugin. Huy hiệu số bản trong README.vi ghi đúng 0.4.0. Lỗi nhỏ cùng vòng:
  `docs/known-issues.md` K2-K6.

### File dùng chung của bộ ba

- Bộ kiểm dùng chung (v17, v20): hook `UserPromptSubmit` không được chặn (không `decision`, không khoá `continue`,
  không `stopReason` - hai khoá sau thêm ở v20 sau kiểm độc lập v0.4) và không nhắn người dùng
  (chỉ chèn ngữ cảnh); hook khác vẫn phải nói qua thông báo hệ thống. Bảng tính năng thêm F59 (stdout của hook
  `UserPromptSubmit` vào ngữ cảnh của Claude - có trong tài liệu hooks).
- Bộ kiểm dùng chung: không file nào trong repo (kể cả file chưa commit) được chứa link artifact có id -
  dạng thường gặp `claude.ai/…/artifact(s)/<id>`. Bài kiểm dựng link lúc chạy. Dạng lạ (host viết hoa, `%2F`, file
  UTF-16) không bắt được - xem `docs/known-issues.md`.
- `docs/claude-code-features.md` (sinh từ file dùng chung `tests/lib/feature-usage.mjs`): thêm F57 (đưa link
  artifact được chia sẻ cho Claude đọc - có trong tài liệu) và F58 (tên công cụ đọc artifact - chưa xác nhận).

## [0.3.1] - 2026-12-04

Không đổi hành vi của plugin này. Chỉ hai file dùng chung của bộ ba:

- `docs/interop.md`: mô tả luật đọc mới của `parity-table v1` ở html-to-code-handoff (dòng `Chạy kiểm`,
  bảng trong trích dẫn `>`). Không đổi version hợp đồng.
- Bộ kiểm dùng chung (người đóng góp): mục đầu CHANGELOG được là `[Unreleased]` trên nhánh phát triển;
  trên `main`, thẻ, hoặc khi đặt `RELEASE_CHECK` thì vẫn phải là số bản trùng `plugin.json`. Commit đã có thẻ cũng
  tính là nơi phát hành, và CI chạy cả khi đẩy thẻ `v*`.

## [0.3.0] - 2026-12-03

Ba plugin thành một bộ: vẫn chạy riêng được, nhưng nối nhau bằng **file có version**, và gợi ý
nhau bằng **một dòng chữ** thay vì gọi nhau.

### Bộ ba nối nhau bằng file, không gọi nhau

- **`docs/interop.md`** - đặc tả ba hợp đồng file, **giống hệt nhau ở cả ba repo**:
  `parity-table v1` · `rules.json v1` · `lessons v1`. Mỗi hợp đồng có dấu version, và mỗi bên
  đọc xử lý đúng ba trường hợp: đúng version thì im · **thiếu** khai thì NHẮC rồi chạy tiếp (file
  viết trước v0.3.0 không có khoá này) · **khác** version thì **DỪNG**, in cả hai số, không đoán.
  Trường hợp thứ ba là lý do cả mục này tồn tại: đọc định dạng mới bằng luật cũ cho ra kết quả
  trông hợp lý mà sai, và đó là loại sai không ai kiểm.
- **`scripts/trio-hint.mjs`** - gợi ý bước tiếp theo: **một lời, hai dòng** - việc nên làm, rồi lệnh cài và cách tắt trong ngoặc.
  Tắt bằng `PLUGIN_TRIO_HINTS=0`. Luôn thoát 0 kể cả khi gõ sai cờ: script này chạy ở cuối một
  việc đã xong, làm hỏng lượt trả lời vì một lời gợi ý là đánh đổi tệ nhất có thể. **Không** dò
  xem plugin kia đã cài chưa - dò sai thì in ra một câu sai, mà một dòng vẫn đủ ngắn để luôn kèm
  lệnh cài.
- **Mỗi plugin vẫn chạy đủ một mình.** Không cài hai cái kia thì không lỗi, không cảnh báo, không
  mất chức năng nào.
- **`docs/roadmap.md`** - mười thứ cố ý chưa làm, mỗi thứ kèm lý do hoãn và dấu hiệu đã tới lúc làm.
- **Repo marketplace chung** `datonefeed/claude-plugins` - liệt kê cả ba, mỗi cái trỏ về repo
  riêng bằng `source: github` có ghim thẻ. Đã cài thử thật từ đó, không chỉ `validate`.
  **Không có lệnh nào cài cả bộ bằng một lệnh** - tài liệu chính thức nói rõ
  `claude plugin install` nhận một plugin mỗi lần, nên README ghi ba dòng thay vì bịa một lệnh.

### Tài liệu và đóng gói

- **README tiếng Anh là bản chính**, `README.vi.md` là bản tiếng Việt, hai bản trỏ qua lại ở dòng đầu.
- **`docs/demo-script.md`** - kịch bản quay ảnh động 15-20 giây, kèm chỗ đặt sẵn ở đầu README.
- **`docs/issues-draft.md`** - năm việc "good first issue" đã soạn sẵn: sửa file nào, đạt khi nào.
  Chưa tạo trên GitHub.
- **Phép kiểm: một số version, khai ở đâu cũng phải khớp.** Bản 0.2.0 khai số version ở **bốn**
  chỗ chép tay - `plugin.json`, `package.json`, frontmatter bản portable, tiêu đề mục đầu
  CHANGELOG - và không có gì canh chúng khớp nhau.
- Gộp 10 dòng chú thích bị lặp trong `tests/skill-meta.test.mjs`.
- **Bước CI chạy hook không còn phụ thuộc trạng thái máy.** Hook cố ý không nhắc lại khi chữ
  ký không đổi, và nó lưu chữ ký NGOÀI kho mã - nên bước `grep -q systemMessage` ngầm dựa vào
  việc runner luôn sạch. Trên GitHub thì đúng, nhưng chạy tay lần thứ hai ở cùng thư mục là đỏ mà
  không ai hiểu vì sao. Nay bước đó trỏ `CLAUDE_PLUGIN_DATA` vào một thư mục mới mỗi lượt.

### Hợp đồng `lessons v1`

- Ghi nhớ nhận `metadata.contract`. Version lạ thì `check-memory-links` báo ĐỎ và **không kiểm
  tiếp file đó** - một định dạng khác có thể đặt `Why` ở chỗ khác, và kiểm nó bằng luật cũ cho ra
  "đạt" trên thứ chưa ai đọc.
- **Không** khai thì im lặng coi là v1: nhắc từng file một sẽ biến cả kho ghi nhớ thành một trang
  cảnh báo, và người ta tắt công cụ.
- `templates/memory-note.template.md` đã khai sẵn.
- `audit` đánh dấu riêng những luật **kiểm được bằng máy**, và gợi ý (một lời, hai dòng) sang
  `/rules-to-tests:new`. Không đánh dấu luật phải hiểu ý định mới phán được.

### Sửa sau vòng duyệt độc lập (cùng ngày)

Một người duyệt chưa từng thấy bộ này đã chạy thật, cố ý phá code **14 lần** để xem bài kiểm có
đỏ không, và tìm ra **sáu đường cho ra kết quả xanh trên thứ đang hỏng**. Sáu đường đó nay đều đỏ,
và mỗi đường có một bài kiểm riêng.

- **Năm file chép tay giữa ba repo, chỉ MỘT được canh.** `sharedSha` nay băm **cả sáu**
  (`skill-suite.mjs`, `feature-usage.mjs`, `trio-hint.test.mjs`, `interop.md`, `roadmap.md`,
  `trio-hint.mjs`). Trước đó: sửa `interop.md`, `roadmap.md`, `trio-hint.mjs` hay
  `feature-usage.mjs` - cả bộ vẫn xanh.
- **`scripts:` là danh sách chép tay, không ai soát nó phủ hết thư mục.** Thêm một script mới mà
  quên khai = không phép kiểm nào chạm tới nó. Nay có bài kiểm so danh sách với `readdirSync`.
- **`AGENTS.md` khai sai hai lần** ở chính mục "nói thẳng chỗ chưa canh được": nó liệt kê hai
  file trong khi có năm, và khai `feature-usage.mjs` được `suiteSha` canh - không hề. Mục đó là
  tài sản lớn nhất của bộ và mất giá ngay khi liệt kê thiếu, nên nay nó ghi cả hai lỗi cũ.
- **`scripts/trio-hint.mjs` không có một bài kiểm nào**, trong khi chú thích đầu file tự khai
  *"cái 'không in gì' kiểm được bằng bài kiểm"*. Nay có `tests/trio-hint.test.mjs` (9 ca).
- **Khoá `statusMessage` trong `hooks.json` không có trong bảng tính năng đã kiểm chứng** - vi
  phạm chính luật số 1 phần plugin của repo. Đã gỡ, và thêm danh sách trắng khoá hook để không tái.
- **Danh sách khoá hợp lệ của mục `plugins[]` đã lỗi thời** so với `marketplace-reference.md`:
  thiếu `tags`, `relevance`, `dependencies`, `engines`, `defaultEnabled`, `displayName`,
  `metadata`, `headers`, `headersHelper`. `tags` đang được dùng thật, nên bài kiểm sẽ ĐỎ OAN -
  đúng lớp lỗi nó được viết ra để chống.
- **Bài kiểm "con số trong tài liệu khớp số thật" không quét `README.vi.md`**, nên sau khi README
  chuyển sang tiếng Anh thì một nửa tài liệu nằm ngoài tầm. Đã thêm vào danh sách quét.
- **Job CI tên "claude plugin validate" không bao giờ đỏ được** - runner mặc định không có lệnh
  `claude` nên nó luôn rơi vào nhánh bỏ qua. Tên bước nay nói đúng điều đó, và câu in ra nói rõ
  **"KHÔNG kiểm gì cả"**. Bỏ luôn mấy dòng `echo "exit=$?"` là code chết dưới `bash -e`.
- **Số phiên bản tối thiểu cho lệnh cài một bước sai ở bản tiếng Anh**: ghi 2.1.292, tài liệu
  chính thức và bảng tự khai của repo đều ghi **2.1.275**.
- `docs/interop.md` khai *"thiếu dấu version thì NHẮC"* trong khi `check-memory-links` im lặng
  (có lý do: một kho ghi nhớ có hàng chục file). Nay có bảng nói rõ bên nào nói, bên nào im, vì sao.
- `docs/roadmap.md` khai "giống hệt ba repo" nhưng trỏ tới hai file chỉ tồn tại ở 1/3 repo.
- Công tắc `PLUGIN_TRIO_HINTS=0` tắt **dòng gợi ý**, không tắt được phần văn trong skill - README
  nay nói rõ, và nói đặt biến ở đâu. Thêm cảnh báo đừng đăng ký hai marketplace cho một plugin.
- `trio-hint.mjs`: `calledDirectly` so **đường dẫn đầy đủ** thay vì đuôi tên file (một file
  khởi chạy tên `hint.mjs` làm module tự chạy khi chỉ được import).

- **`check-single-source` nuốt im lặng cờ gõ sai** (`--kkk` → thoát 0), trong khi bốn script
  anh em đều thoát 2 và `check-parity` còn ghi hẳn lý do: *"hai script cùng gói mà hai chuẩn xử
  lý đối số chính là hai bản lệch nhau"*. Đúng script này là ngoại lệ. Nay thoát 2.
- **`check-single-source` in "Đạt." trên vùng quét RỖNG** - 0 file luật vẫn báo đạt. Hai gói anh
  em cấm chuyện này bằng chữ in đậm (`rule-lint` bắt buộc khai `allowEmpty`, `check-memory-links`
  thì ĐỎ). Nay nó nói rõ chưa kiểm được gì, và không in "Đạt".

### Sửa sau lượt dùng thử độc lập (cùng ngày)

Một agent chưa từng thấy gói cài cả ba bằng `--plugin-dir` rồi đi hết vòng quét -> dựng -> chấm ->
luật mới -> ghi nhớ. Lượt đó chạy trên một bản chép cũ, nên một phần lỗi nó báo đã sửa từ trước;
phần dưới đây là những lỗi kiểm lại trên code hiện tại thì **vẫn còn**.

- Skill `init` khai quyền chạy `check-single-source.mjs` và `check-memory-links.mjs` - bước kiểm
  cuối của nó trước đó bị từ chối trong `claude -p`.
- `references/memory-system.md` (trang skill trỏ tới để xem hình dạng một ghi nhớ) nay có dòng
  `contract: lessons v1`, khớp với mẫu và với skill.
- **Bài kiểm mới cho cả bộ (bộ kiểm dùng chung v9):** mọi lệnh `node "${CLAUDE_PLUGIN_ROOT}/scripts/…"`
  trong THÂN skill phải được `allowed-tools` phủ - không chỉ dòng chèn `!`. Nó tìm ra ba chỗ ngoài
  chỗ người dùng thử gặp. Và: skill có đối số **tuỳ chọn** không được dùng biến đối số trong dòng
  chèn `!` - bỏ trống thì biến còn nguyên và Claude Code từ chối chạy cả dòng.
- Tài liệu khai gợi ý chéo là "một dòng"; thực tế luôn là **một lời, hai dòng** (việc nên làm; lệnh
  cài và cách tắt). Sửa chữ ở `interop.md`, CHANGELOG và README hai thứ tiếng.
- README thêm một đoạn ở mục Giới hạn: chạy `claude -p` thì skill ghi file bị từ chối ghi; dùng
  `--permission-mode acceptEdits`. Gói **cố ý không** khai sẵn `Write`/`Edit` - lý do ghi ở đó.
- **`scripts/read-doc.mjs` - mở được tài liệu của chính plugin khi chạy `claude -p`.** Thư mục plugin
  nằm ngoài thư mục làm việc, nên lệnh đọc các liên kết `references/` trong skill bị từ chối khi không
  ai duyệt - lượt dùng thử lần hai gặp ở bước `scan`. Script chỉ đọc trong `references/`, `templates/`,
  `docs/` của plugin, không ra ngoài được; mọi skill có liên kết tài liệu đều chỉ cách dùng nó. Không
  khai `Read` trần vì đó là cho đọc mọi file trên máy. Thành file chép tay thứ bảy giữa ba repo.

### Sửa sau lượt dùng thử lần 2 (cùng ngày, chạy mù bằng `claude -p`)

- **`memory` nói kho nằm đâu** (Bước 0.5) và chỉ kiểm SAU khi ghi, trên đúng thư mục kho. Bản cũ chèn
  phép kiểm lúc nạp skill - trước khi ghi, và trỏ cứng vào `memory/` của thư mục làm việc.
- Câu báo version lạ của `check-memory-links` nói phải nâng gì.
- **Skill gọi script bằng Bash, MỘT lệnh đơn.** Quyền miễn hỏi chỉ khai được cho luật `Bash(...)`
  (chỗ duy nhất tài liệu chính thức xác nhận `${CLAUDE_PLUGIN_ROOT}` được thay). Trên Windows model
  từng gọi đúng script đó qua PowerShell và mất trắng bước kiểm ngược. Cả 10 skill dặn rõ; bộ kiểm
  dùng chung v11 canh câu dặn đó.
- **README, đoạn "chạy không tương tác"**: viết lại theo điều đã đo - ghi file bị từ chối, lệnh kiểm
  của dự án bị từ chối (cấp bằng `--allowedTools "Bash(npm test *)"`), script của plugin được khai
  sẵn. Câu cũ "mọi bước chỉ đọc chạy trong `-p` như tương tác" là sai.
- `trio-hint.mjs`: chú thích còn ghi "một dòng" - sửa thành một lời hai dòng.

### Sửa sau lượt dùng thử lần 4 (cùng ngày, chạy mù bằng `claude -p`)

- **Dấu version ghi nhớ đặt sai chỗ** (`contract:` ở cấp cao nhất thay vì `metadata.contract`) nay là
  LỖI. Trước đó file bị đọc như `lessons v1` trong im lặng - lượt thử đặt `lessons v9` và nhận "Đạt.".
- **Gọi agent ở TIỀN CẢNH.** Quyền miễn hỏi của skill chỉ có hiệu lực trong lượt đã gọi skill;
  agent chạy nền trả kết quả ở lượt sau, và script ở bước cuối bị từ chối khi chạy `claude -p` -
  lượt thử gặp ở `check-parity` cuối Pha 3 và `rule-lint` sau `rule-breaker`. Năm skill giao việc
  cho agent đều dặn; bộ kiểm dùng chung v12 canh.
- Gợi ý chéo: "(nếu chưa cài: …)" thay cho "(chưa cài: …)" - lệnh cài chỉ dành cho ai chưa cài.
  Phần chèn "không có lời gợi ý nào" mới là đã tắt (Claude Code có thể nối thêm dòng hệ thống).

### Sửa sau hội đồng soát trước phát hành (cùng ngày)

- **`docs/interop.md` được khôi phục (file dùng chung).** Một lần đồng bộ bằng `String.replace` đã chèn
  7909 ký tự đầu file vào giữa bảng khoá `rules.json v1`: 180 dòng lặp, một dòng bảng gãy, mất luật
  "khoá `$` là ghi chú" - trong khi cả ba bộ kiểm vẫn xanh vì mã băm được khai lại theo bản hỏng.
  Khôi phục bằng máy (bốn lần độc lập ra cùng một mã băm). Hai phép canh mới: `markdownIntegrity`
  trong bộ kiểm dùng chung (đầu / đuôi file không lặp, bảng đủ ô - trên mọi `.md`), và luật đồng bộ
  bằng chép nguyên file trong `AGENTS.md`. Xem `docs/decisions/0001-dong-bo-file-dung-chung.md`.
- **Phép canh hook của bộ kiểm dùng chung dò toàn văn**, không gỡ chú thích trước - cùng lý do với
  `rules-to-tests` (gỡ chú thích bằng regex có lúc nuốt nhầm code).
- **`docs/known-issues.md`** (lỗi vừa / nhẹ còn mở, kèm cách tránh) và **`docs/decisions/`** (ADR:
  bối cảnh, phương án, số đo, ý kiến bất đồng). README có mục trỏ tới cả hai.
- Viết lại một câu chú thích trong `hooks/rules-drift-warning.mjs` chép nguyên văn lời gọi bị cấm -
  phép canh hook nay dò cả chú thích.

### Sửa sau lượt kiểm độc lập (cùng ngày)

- Bảng ở `AGENTS.md` nói đúng phép canh `.md` bắt được gì: chèn nhầm ≥ 120 ký tự đầu / cuối file hoặc
  làm gãy dòng bảng - **có**; `$&`, `$$`, đoạn ngắn giữa đoạn văn - **không**.
- `docs/interop.md` (dùng chung) nói đúng khuôn dòng `Chạy kiểm` và cách `rule-lint` xử lý chú thích.

### Sửa sau lượt kiểm độc lập lần 2 (cùng ngày)

- `docs/interop.md` (dùng chung) nói đúng khuôn dòng `Chạy kiểm`, và nói thẳng giới hạn của việc đoán
  chú thích ở `require`.

### Sửa sau lượt so sánh với bản cũ (cùng ngày)

- `docs/interop.md` (dùng chung): `forbid` đỏ ở bất kỳ cách đọc nào; `identical` so byte.

### Sửa sau lượt kiểm cuối trước phát hành (2026-12-04)

- `docs/interop.md` (dùng chung): năm cách đọc của `forbid`, `identical` so byte trừ CRLF / khoảng trắng
  cuối file, khuôn `Chạy kiểm` đầy đủ.

### Đã biết, dự kiến sửa ở 0.3.1

Không lỗi nào còn mở cho gói này; giới hạn có chủ ý ở `docs/known-issues.md`.

## [0.2.0] - 2026-12-02

Đóng gói lại thành **plugin Claude Code**. Mỗi chức năng thành một lệnh riêng, thay cho một file
SKILL.md ở gốc.

### Thêm

- `.claude-plugin/plugin.json` + `.claude-plugin/marketplace.json` - cài được bằng
  `/plugin install ai-rules-setup --marketplace datonefeed/ai-rules-setup`, hoặc hai bước qua
  `ai-rules-setup@agent-rules-marketplace`.
- `skills/` - `audit` · `init` · `memory`, mỗi thư mục một lệnh `/ai-rules-setup:<tên>`.
- `agents/` - `rules-arbiter`, khai `tools: Read, Grep, Glob`. Không `Bash`, nên không có đường
  nào ghi file, kể cả đường vòng qua shell.
- `hooks/` - một hook trên sự kiện `SessionStart`, nhắc khi bộ luật hở về cấu trúc. Chỉ cảnh
  báo, không bao giờ chặn, không ghi gì vào dự án, không gọi mạng. Tự im khi chưa được mời.
- `portable/ai-rules-setup/SKILL.md` - bản một file cho claude.ai, Skills API và các công cụ agent khác.
  Chỉ dùng sáu khoá frontmatter mà bản đặc tả chung cho phép; một bài kiểm canh điều đó, vì khoá
  thừa làm **hỏng hẳn** lượt tải lên chứ không bị bỏ qua.
- `evals/` - 5 ca chấm plugin theo khuôn `claude plugin eval`: 4 ca **nên** kích hoạt, 1 ca
  **không nên**.
- `docs/claude-code-features.md` - bảng tính năng Claude Code, mỗi dòng ghi có trong tài liệu chính
  thức hay **chưa xác nhận**, phiên bản tối thiểu, và dùng ở đâu trong repo. Tính năng chưa xác
  nhận thì **không dùng** - có một bài kiểm canh đúng điều đó.
- `.claude-plugin/icon.png` - sinh bằng `zlib` có sẵn của Node, không kéo thư viện ảnh.
- `tests/lib/skill-suite.mjs` - bộ kiểm đóng gói dùng chung, thay ba bản chép tay khác nhau đúng
  hai dòng (chính là lỗi mà `ai-rules-setup` tồn tại để cấm).
- `references/arbitration.md` - thứ tự phân xử khi hai file luật nói ngược nhau: code đang chạy
  → sổ quyết định có ngày → ghi nhớ có ngày → hỏi người. Nói thẳng vì sao **không** chọn theo
  "file nào mới hơn": cơ chế sinh ra hai bản lệch chính là cơ chế làm bản SAI có ngày mới hơn.
- Sửa chỗ tài liệu hứa quá tay: script canh **cấu trúc**, không canh **nội dung**. Hai file tám
  dòng nói ngược nhau hoàn toàn vẫn làm nó in "Đạt" - nay điều đó được nói ở SKILL.md, README,
  và trong chính câu nhắc của hook.

### Sửa

- Cờ `--exit-zero` cho mọi script: luôn thoát 0 và đưa thông báo ra stdout. Dùng khi kết quả được
  chèn vào một skill. Lý do không dùng `|| true`: tài liệu quyền nói rõ lệnh ghép **không** được
  quy tắc `Bash(… *)` phủ, nên `node x.mjs || true` có thể bị chặn và làm hỏng lượt gọi.
- Mọi lệnh chèn dùng `${CLAUDE_PLUGIN_ROOT}`, **không** dùng `${CLAUDE_SKILL_DIR}` - biến thứ
  hai trỏ vào `skills/<tên>/`, không phải gốc plugin. Dùng nhầm thì lệnh sai đường dẫn mà không
  có gì đỏ. Một bài kiểm canh điều này.
- Bỏ `SKILL.md` ở gốc repo: khi có `skills/`, file đó nạp thành một lệnh thừa tên
  `ai-rules-setup:ai-rules-setup`.

- **`.gitattributes` khoá LF (`* text=auto eol=lf`), và CI chạy thêm trên `windows-latest`.**
  Bài kiểm `suiteSha` băm BYTE THÔ của `tests/lib/skill-suite.mjs`. Không có `.gitattributes`,
  Git for Windows (mặc định `core.autocrlf=true`) trả về file CRLF, sha lệch, và bài kiểm đỏ ngay
  lần chạy đầu sau khi clone - vì một lý do không liên quan gì tới code. Đo được: sha bản LF
  `c9c8513a0635259a`, bản CRLF `f591e63b22e9e44d`. CI cũ chỉ chạy `ubuntu-latest` nên sẽ mãi
  xanh trong khi người dùng Windows thấy đỏ - đúng kiểu "xanh giả" mà gói này viết ra để chống.
- **Bước CI không còn ghi vào `/tmp`** mà ghi vào `tmp-ci/` trong chính kho. Trên Windows, Node
  hiểu `/tmp/x` là `C:\tmp\x`, thư mục không tồn tại.
- **Glob trong CI bỏ ngoặc kép** (`node --test tests/*.test.mjs`) để shell bung thành danh sách
  file trước khi gọi Node - đúng ở mọi bản Node trong ma trận. Dạng thư mục `node --test tests/`
  không dùng được: nó nhận cả `tests/lib/*.mjs`, vốn là thư viện dùng chung chứ không phải bài kiểm.

### Sửa sau vòng thử độc lập (cùng ngày)

Ba agent làm bài tập của gói và một agent đóng vai người duyệt, mỗi agent chỉ được đọc đúng thư mục
gói. Chi tiết từng lỗi, kèm cách tái hiện, ở [tests/EVAL.md](tests/EVAL.md). Nặng nhất:

- **Lệnh trong `skills/` và `hooks/` gọi script bằng đường dẫn TƯƠNG ĐỐI.** Cài plugin rồi thì
  thư mục làm việc là dự án của người dùng - ở đó không có `scripts/`. Lệnh in ra rất tự tin mà
  chạy là `Cannot find module`. Nay mọi lệnh đi qua `${CLAUDE_PLUGIN_ROOT}`, và có một bài kiểm
  quét cả `skills/` lẫn `hooks/` để chặn tái phạm. Khối CI mẫu thì ngược lại - CI không có
  plugin - nên nó giữ đường dẫn tương đối VÀ nói thẳng là script phải được chép vào kho mã của bạn.
- **Cột "Dùng ở đâu" của `docs/claude-code-features.md` mô tả một gói KHÁC với gói đang ship.**
  Nó khai `context: fork` ở một skill không có khoá đó, khai lệnh chèn ở một skill không có lệnh
  chèn nào. Mà đó đúng là trang tự quảng cáo "mọi dòng đều đã đối chiếu". Nay cột đó **đọc ra từ
  repo** (`tests/lib/feature-usage.mjs`), và một bài kiểm sinh lại trong bộ nhớ rồi so với file
  trên đĩa - lệch là đỏ.
- **Bộ kiểm cũ không bắt được đúng thứ nó tuyên bố canh.** Người duyệt chứng minh được bốn đường
  lách, cả bốn đều giữ bài kiểm xanh: thêm `Task`/`WebFetch` cho vai soát (danh sách ĐEN bốn
  tên), hook viết `process.exit(1 + 1)`, hook thêm `fetch(...)`, hook `writeFileSync` vào thư
  mục dự án. Nay: danh sách **TRẮNG** `Read, Grep, Glob` cho vai soát; mọi `process.exit` trong
  hook phải là hằng `0`; cấm `fetch` và các mô-đun mạng; cấm lệnh ghi trên dòng có nhắc `cwd`.
  Cả bốn đường lách nay đều đỏ.
- **Gói tự áp luật một-nguồn-luật cho chính mình**: repo có `AGENTS.md` thật và một `CLAUDE.md`
  8 dòng trỏ về nó. Trước đây không repo nào có file luật, nên bước CI "gói tự soi chính nó" đi qua
  gần như rỗng.

- **Hook bỏ qua `.rules-allow.json`** (`checkSingleSource` gọi mà không truyền `allow`). Làm
  đúng thủ tục mà chính gói dạy vẫn bị nhắc **mỗi lần mở phiên**, mãi mãi - và một lời nhắc bị học
  cách phớt lờ thì tệ hơn không nhắc. Đồng thời phép kiểm "ngoại lệ phải có ngày" tắt im lặng.
- **Công cụ chống lại lời dạy của chính nó.** Skill nói `[[tên]]` trỏ tới ghi nhớ chưa viết là
  "bình thường, nó đánh dấu chỗ đáng viết sau"; script coi đó là **LỖI** và thoát 1. Làm theo lời
  khuyên thì không bao giờ xanh được, và cách nhanh nhất để xanh là **xoá liên kết** - tức là xoá
  đúng cái dấu vết đáng giữ. Nay là NHẮC; `--strict-links` cho ai muốn siết.
- **"Mồ côi" chỉ đếm `[[tên]]`, không đếm mục lục** - trong khi chính skill bắt mục lục dùng liên
  kết markdown. Theo đúng bố cục gói khuyên thì gần như mọi ghi nhớ đều bị gọi là mồ côi.
- **Ví dụ `booking-app` không có code**, nên bước 1 của chuỗi phân xử ("tra code đang chạy") không
  trả lời được, và người làm bài buộc phải dừng ở một câu trả lời yếu hơn. Nay có `migrations/`
  và `src/db/` thật để tra.
- `--index` dùng `argv[++i]` trần: `--index --json` lặng lẽ đặt tên mục lục = "--json". Nay có
  `valueOf()` như công cụ anh em, và cờ gõ sai bị từ chối.
- README của ví dụ quảng cáo một lỗi "frontmatter thiếu" **không hề được gài**.

### Sửa sau vòng duyệt thứ hai (cùng ngày)

Người duyệt chấm lại bản đã sửa và **tự tay đột biến từng hàng rào** để kiểm chứng. Nó tìm ra 12
chỗ nữa, trong đó **hai lỗi do chính đợt sửa trước đẻ ra**. Chi tiết ở [tests/EVAL.md](tests/EVAL.md).

- **Phép kiểm hook đổi từ dò mã nguồn sang CHẠY THẬT.** Mỗi repo khai 5 tình huống, ba trong đó là
  đầu vào hỏng; bài kiểm chạy hook trong thư mục tạm và đòi thoát 0 **và** đòi thư mục không đổi.
  Dò chữ không phân biệt được một mô-đun vừa-là-thư-viện-vừa-là-CLI, nên nó hoặc bỏ lọt hoặc đỏ oan.
- **Hook không còn thoát 2** khi file ngoại lệ của người dùng hỏng cú pháp (`loadAllowList` có
  chế độ không-thoát dành riêng cho hook).
- **`--exit-zero` nay được tôn trọng ở MỌI nhánh**, kể cả lỗi đối số - trước đó lời khai "luôn
  thoát 0" sai ở 5 chỗ.
- **Phép kiểm đường dẫn mở rộng** sang `agents/`, `references/`, `templates/`; `examples/`
  cố ý nằm ngoài (ví dụ chạy từ trong repo).
- **Phép kiểm "không ghi vào dự án" siết lại**: đối số thứ nhất của mọi lệnh ghi phải là `store`,
  và `store` phải tính từ thư mục dữ liệu của plugin.
- **Ô F56 của bảng tính năng đọc ra từ mã nguồn hook**, không suy từ "có hooks.json" - nó từng nói
  dối ở một repo.
- **Ba `AGENTS.md` bỏ một câu khẳng định sai** về phạm vi của `suiteSha`, thay bằng bảng nói
  đúng nó bắt được gì và không bắt được gì.
- Hai script của `html-to-code-handoff` nay từ chối cờ gõ sai; `tools:` dạng danh sách YAML
  không còn đỏ oan; `--only --json` không còn nuốt cờ trong im lặng.
- **Gói tự chạy công cụ của chính nó**: `rules-to-tests` có `rules.json` khai bốn luật về chính
  nó và CI chạy chúng; CI cả ba repo chạy hook thật; CI của `rules-to-tests` **chạy** bài kiểm nó
  vừa sinh ra và đòi nó đỏ.

### Biết nhưng chưa làm

- **`claude plugin eval` chưa chạy lần nào.** Bộ 5 ca kiểm đã viết đúng khuôn và
  `claude plugin validate` nhận, nhưng chạy nó sẽ nạp plugin và chạy hook **trên máy bạn, với
  quyền của bạn** - CLI đòi xác nhận `--trust-plugin` trước lần đầu. Hãy đọc `hooks/` rồi tự
  quyết.
- **Hai file trong `tests/lib/` giống hệt nhau ở cả ba repo của bộ** và chép tay. `suiteSha`
  bắt được chuyện sửa mà quên khai lại; nó **không** bắt được chuyện quên chép sang repo khác.
  Xem mục cuối `AGENTS.md`.
- **Bộ dò là mẫu chuỗi, không phân tích cú pháp.** Giới hạn đã ghi rõ ở `references/`, nhưng nó
  là giới hạn thật - đừng tin màu xanh hơn mức nó đáng.

## [0.1.0] - bản đầu, không phát hành công khai

Bản đầu tiên, một file `SKILL.md` ở gốc kèm `scripts/`, `references/`, `templates/`,
`examples/` và 30 bài kiểm. Xem
`tests/EVAL.md` để biết vòng thử độc lập đầu tiên đã tìm ra những gì.
