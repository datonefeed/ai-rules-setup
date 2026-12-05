<p align="center">
  <img src="assets/banner.svg" alt="ai-rules-setup" width="880">
</p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-0.2.0-34d399">
  <img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-3b82f6">
  <img alt="claude code" src="https://img.shields.io/badge/Claude%20Code-plugin-8b5cf6">
  <img alt="node" src="https://img.shields.io/badge/node-%E2%89%A5%2018-5fd39b">
  <img alt="deps" src="https://img.shields.io/badge/dependencies-0-5fd39b">
</p>

<p align="center"><a href="README.md">English</a> · <b>Tiếng Việt</b></p>

# ai-rules-setup

**Luật cho AI agent trong một dự án - một nguồn duy nhất, có lý do kèm theo, và có máy canh.**

---

## Vấn đề

Bạn viết luật cho agent vào `CLAUDE.md`. Đồng nghiệp dùng công cụ khác, công cụ đó đọc tên file
khác, nên luật được **chép** sang. Ba tuần sau hai bản nói ngược nhau - và không ai biết, vì không
có gì hỏng, không lệnh nào đỏ. Người làm theo bản sai chỉ phát hiện khi đã muộn.

Rồi một kiểu hỏng thứ hai: luật phình lên 400 dòng mà agent vẫn làm sai đúng những chỗ đã ghi rõ.
Vì **luật không có lý do thì bị bỏ qua ở lần bận đầu tiên** - người cũng thế, agent cũng thế.

Gói này giải quyết hai thứ đó: một cấu trúc ba tầng, một luật nền (**một nguồn luật**), và hai
script canh - để kỷ luật không phải là thứ duy nhất giữ bộ luật khỏi lệch.

Phương pháp đầy đủ nằm trong chính skill - gõ `/ai-rules-setup:audit`, hoặc đọc
[skills/audit/SKILL.md](skills/audit/SKILL.md). README này nói về **gói**: lệnh, cách cài, hook,
giới hạn.

---

## Ba lệnh

| Lệnh | Làm gì | Tự kích hoạt? |
|---|---|---|
| `/ai-rules-setup:audit` | soi bộ luật và kho ghi nhớ hiện tại, xếp theo mức, nói sửa gì trước | có |
| `/ai-rules-setup:init` | dựng bộ luật ba tầng, gộp luật rải rác về một nguồn | **không** - ghi file |
| `/ai-rules-setup:memory` | viết một ghi nhớ mới đúng khuôn, thêm vào mục lục, kiểm lại liên kết | **không** - ghi file |

`audit` chạy trong **ngữ cảnh tách riêng** (`context: fork`, `agent: Explore`): nó không mang theo
lịch sử phiên của bạn, nên nó không bị dẫn dắt bởi việc bạn đang làm dở, và nó chỉ đọc.

**Khi hai file luật nói ngược nhau**, `init` và `audit` đều gọi được agent
`ai-rules-setup:rules-arbiter` - một subagent khai `tools: Read, Grep, Glob` (không `Bash`, nên
không có đường nào sửa file). Nó tra theo một **thứ tự**, và thứ tự đó cố ý **không** bắt đầu bằng
"file nào mới hơn":

| Bước | Tra gì |
|---|---|
| 1 | **code đang chạy** - migration, ràng buộc, đường ghi thật, cấu hình CI |
| 2 | sổ quyết định, mục có ngày |
| 3 | ghi nhớ có ngày, có lý do |
| 4 | hỏi người - hết bằng chứng thì đừng đoán |

Vì sao không chọn bản mới hơn: cơ chế sinh ra hai bản lệch **chính là** cơ chế làm bản sai có ngày
mới hơn. Bản đúng nằm trong file nguồn, ai đó chép sang file thứ hai, rồi sửa bản chép vì nó ngay
trước mắt. Đầy đủ ở [references/arbitration.md](references/arbitration.md).

---

## Cài

**1. Qua marketplace (khuyên dùng)**

```
/plugin install ai-rules-setup --marketplace datonefeed/ai-rules-setup
```

Hoặc hai bước, nếu Claude Code của bạn cũ hơn 2.1.275:

```
/plugin marketplace add datonefeed/ai-rules-setup
/plugin install ai-rules-setup@agent-rules-marketplace
```

**2. Thử một phiên, không cài**

```bash
git clone https://github.com/datonefeed/ai-rules-setup.git && claude --plugin-dir ./ai-rules-setup
```

Sửa file trong lúc đang chạy thì gõ `/reload-plugins`.

**3. Không dùng plugin**

Chép cả thư mục repo vào `~/.claude/skills/ai-rules-setup/` - nó tự nạp ở phiên sau dưới tên
`ai-rules-setup@skills-dir`, kèm đủ cả ba lệnh.

**Công cụ agent khác** (claude.ai, Skills API, Codex, Cursor): dùng
[portable/ai-rules-setup/SKILL.md](portable/ai-rules-setup/SKILL.md) - một file, tự đứng được, chỉ
dùng những khoá frontmatter mà bản đặc tả chung cho phép. Hai script Node chạy độc lập với mọi
công cụ:

```bash
node scripts/check-single-source.mjs .
node scripts/check-memory-links.mjs memory
```


### Lỗi "Host key verification failed" khi cài hoặc cập nhật

Claude Code tải plugin bằng git: thử SSH trước, SSH hỏng thì tự lùi sang HTTPS - **trừ khi** máy chưa
từng biết khoá host SSH của GitHub: khi đó nó dừng hẳn ở
`No ED25519 host key is known for github.com … Host key verification failed`. Thêm khoá một lần, sau
khi so dấu vân tay với trang chính thức của GitHub ("GitHub's SSH key fingerprints"):

```bash
ssh-keyscan -t ed25519 github.com > github.key
ssh-keygen -lf github.key        # phải in đúng dấu vân tay ED25519 GitHub công bố
cat github.key >> ~/.ssh/known_hosts
```

Dấu vân tay khác thì KHÔNG thêm. Rồi chạy lại lệnh cài hoặc `claude plugin update`.

---

## Bắt đầu nhanh

```
/ai-rules-setup:audit
```

```
Dự án tôi có CLAUDE.md 400 dòng mà agent vẫn làm sai. Tổ chức lại thế nào?
```

```
/ai-rules-setup:memory chốt hôm nay: migration chỉ chạy qua CI, không chạy tay trên máy chủ
```

---

## Ba tầng

<p align="center">
  <img src="assets/layers.svg" alt="ba tầng: luật chung, luật riêng, ghi nhớ" width="880">
</p>

---

## Trước / sau

```
# TRƯỚC - hai bản nội dung, cùng một thư mục
AGENTS.md    180 dòng luật
CLAUDE.md    165 dòng luật  <- bản chép, đã lệch, không ai biết

$ node scripts/check-single-source.mjs .
  LỖI  CLAUDE.md: 165 dòng - file con trỏ không được dài quá 10 dòng (đang chép lại nội dung?)
```

```
# SAU - một nguồn, một con trỏ
AGENTS.md    180 dòng luật
CLAUDE.md    5 dòng: "Luật ở AGENTS.md" + chỉ thị nạp file đó

$ node scripts/check-single-source.mjs .
  Một nguồn luật (AGENTS.md): 2 file luật, 1 file con trỏ đã kiểm.
  Đạt.
```

**Lưu ý đúng mức:** chữ "Đạt" ở trên nói rằng **cấu trúc** ổn. Nó **không** nói nội dung đúng - xem
mục Giới hạn.

---

## Hook làm gì, bật tắt thế nào

Gói đăng ký **một** hook, trên sự kiện `SessionStart` (khi một phiên bắt đầu hoặc được tiếp tục):

```
node "${CLAUDE_PLUGIN_ROOT}/hooks/rules-drift-warning.mjs"
```

| | |
|---|---|
| Làm gì | chạy phép kiểm một-nguồn-luật trên thư mục làm việc, in tối đa 5 chỗ hở, kèm lệnh xem đầy đủ |
| Chặn gì | **không bao giờ**. Nó luôn thoát 0 - trong mã nguồn không có chỗ nào trả 2 |
| Ghi gì | **không ghi gì**, ở đâu cũng vậy. Nó chỉ đọc file luật |
| Gọi mạng | không. `plugin.json` khai `network.hosts: []` - gói không chạm tới host nào |
| Bật thế nào | tự bật khi thư mục làm việc **có file nguồn** (mặc định `AGENTS.md`). Đổi tên file nguồn bằng biến môi trường `AI_RULES_SOURCE` |
| Tắt thế nào | dự án không có `AGENTS.md` thì nó đã im sẵn; hoặc tắt cả plugin bằng `/plugin disable` |

Vì sao mốc chọn tham gia là "có `AGENTS.md`": dự án chưa có file nguồn là dự án chưa theo kiểu
một-nguồn-luật, và hook không có quyền đưa ra ý kiến không ai hỏi.

Vì sao không ship ở trạng thái tắt: hook của plugin chạy ngay khi plugin được bật, và tài liệu nói
rõ *"There is no way to disable an individual hook while keeping it in the configuration"*. Nên nó
**tự im** thay vì tự tắt. Mã nguồn khoảng 60 dòng - hook chạy bằng quyền của bạn, nên hãy đọc trước
khi bật, kể cả hook này.

---

## Cấu trúc

```
.claude-plugin/   plugin.json · marketplace.json · icon.png
skills/           audit · init · memory              -> ba lệnh /…
agents/           rules-arbiter.md  (chỉ Read, Grep, Glob)
hooks/            hooks.json + rules-drift-warning.mjs  (chỉ cảnh báo)
scripts/          check-single-source.mjs · check-memory-links.mjs
references/       8 trang - ba tầng, một nguồn, viết luật, ghi nhớ, phân xử, nhiều agent
templates/        7 mẫu: file nguồn, con trỏ, luật riêng, ghi nhớ, mục lục, sổ quyết định, sổ câu hỏi
examples/         dự án mẫu đã cài sẵn hai file luật lệch nhau + kho ghi nhớ đang mục rữa
portable/         bản một file cho công cụ không phải Claude Code
evals/            5 ca chấm plugin (4 nên kích hoạt, 1 KHÔNG nên)
docs/             bảng tính năng Claude Code đã kiểm chứng
tests/            bài kiểm của gói, không phụ thuộc gì
```

---

## Giới hạn - đọc trước khi tin chữ "Đạt"

**`check-single-source.mjs` canh CẤU TRÚC, không canh NỘI DUNG.** Nó đếm số file luật, đo độ dài
file con trỏ, kiểm con trỏ có nhắc tới nguồn không, và đòi ngoại lệ phải có ngày. Nó **không bao
giờ so hai bản luật với nhau**: hai file tám dòng nói ngược nhau hoàn toàn vẫn làm nó in "Đạt".

Đó không phải thiếu sót chưa kịp làm - so nội dung đòi hiểu nghĩa. Cách chặn thật là **đừng để có
hai bản nội dung**, và cái đó thì script canh được. Nói cách khác: script không giúp bạn *phân xử*,
nó giúp bạn *không bao giờ phải phân xử nữa*.

Vài giới hạn nhỏ hơn:

- Mục lục kho ghi nhớ chỉ nhận dòng ở **dạng liên kết markdown**. Viết bằng gạch đầu dòng kèm dấu
  huyền sẽ ăn lỗi "không có trong mục lục".
- Danh sách ngoại lệ (`.rules-allow.json`) chỉ được đọc **ở gốc vùng quét**. Cùng một lệnh, hai
  nghĩa tuỳ chỗ bạn đứng.
- Gói chưa có ý kiến gì về việc đặt kho ghi nhớ **trong** hay **ngoài** git. Ví dụ trong repo để
  trong cho dễ đọc; kho thật của bạn thường nên để ngoài, vì ghi nhớ là riêng.

**Chạy không tương tác (`claude -p`, CI, agent gọi agent).** Không ai ở đó để duyệt gì, nên ba thứ
khác đi - thấy ở các lượt dùng thử độc lập (CHANGELOG), không phải đoán:

- **Ghi file mặc định bị từ chối.** `init` ghi vào dự án của bạn; `memory` ghi vào kho ghi nhớ của agent, thường nằm NGOÀI dự án
  (với Claude Code là `~/.claude/projects/<project>/memory/`). Chạy với `--permission-mode acceptEdits`, hoặc duyệt
  trong phiên tương tác. Gói **cố ý không** khai sẵn `Write` hay `Edit`: làm vậy là cho plugin ghi
  bất kỳ đâu trong dự án mà không hỏi, mỗi lần skill chạy.
- **Lệnh kiểm của chính dự án bị từ chối** (`npm test`, `node --test`…). Gói không tự cấp quyền chạy
  code của bạn. Muốn skill tự chạy bài kiểm thì cấp đúng quyền đó, ví dụ
  `--allowedTools "Bash(npm test *)"`.
- **Script của chính plugin đã được khai sẵn quyền**, dưới dạng một lệnh Bash đơn. Tài liệu tham
  khảo của plugin nằm ngoài thư mục làm việc nên đọc thẳng cũng bị từ chối; skill in nó ra bằng
  `scripts/read-doc.mjs`.

---

## Lỗi đã biết

Lỗi vừa và nhẹ còn mở của bản này - mỗi lỗi kèm chuyện gì xảy ra, vì sao chưa sửa, cách tránh - ở
[docs/known-issues.md](docs/known-issues.md). Lỗi nặng (báo xanh trên thứ hỏng, mất hoặc ghi đè dữ
liệu người dùng, lệnh chính không chạy) được sửa trước khi phát hành, không ghi ở đó. Các quyết định
gần đây, kèm số đo và ý kiến bất đồng, ở [docs/decisions/](docs/decisions/).

## FAQ

**Tôi đã có `CLAUDE.md` rồi, có cần đổi sang `AGENTS.md` không?** Không bắt buộc. Cái cần là **một**
file giữ nội dung, các file khác trỏ về. Đổi tên nguồn bằng `--source <tên>`.

**Luật riêng để ngoài git thì đồng nghiệp làm sao biết?** Họ không cần biết - đó là điểm chính. Thứ
cả nhóm cần biết thì không thuộc tầng đó.

**Agent phân xử có sửa luật giúp tôi không?** Không. Nó khai `tools: Read, Grep, Glob`. Ai sửa luật
thì phải là người chịu trách nhiệm về nó.

**Luật đã viết mà vẫn bị quên thì sao?** Đừng viết lần thứ ba - biến nó thành một bài kiểm. Phần
nối hai bên ở [references/keeping-rules-alive.md](references/keeping-rules-alive.md).

---

## Benchmark

ai-rules-setup chưa có benchmark, nên README này không đưa ra con số nào về việc gói giúp được bao nhiêu. Thứ đứng sau các hành vi
mô tả ở đây là bộ bài kiểm (`node --test "tests/*.test.mjs"`, không cần Claude, không cần mạng). Trong bộ ba, gói duy nhất
có benchmark đã đo là html-to-code-handoff - xem
[`benchmarks/`](https://github.com/datonefeed/html-to-code-handoff/tree/main/benchmarks).

## Bộ ba

Ba plugin, mỗi cái **chạy đủ một mình**, nối nhau bằng **file có version** chứ không gọi nhau:

```
  bản thiết kế
       │
       ▼
  ① scan  ② convert  ③ review   html-to-code-handoff   →  parity-table v1
       │  ↘ thấy một lỗi LẶP LẠI?
  ④ new                          rules-to-tests        →  rules.json v1
       │  ↘ bài học đáng giữ giữa các phiên?
  ⑤ memory                       ai-rules-setup        →  lessons v1
```

| Repo | Dùng khi |
|---|---|
| [html-to-code-handoff](https://github.com/datonefeed/html-to-code-handoff) | một bản thiết kế phải thành code, và mọi chỗ hở - kể cả chỗ bản thiết kế tự mâu thuẫn - phải tới tay người quyết thay vì bị tự chọn im lặng |
| [rules-to-tests](https://github.com/datonefeed/rules-to-tests) | cùng một lỗi quay lại mãi, và viết vào tài liệu thêm lần nữa đã hết tác dụng |
| **ai-rules-setup** (repo này) | luật cho agent đã phình to, hoặc hai file luật đã lệch nhau |

Mỗi mũi tên là **một lời gợi ý hai dòng** (việc nên làm; lệnh cài và cách tắt), không bao giờ là một lệnh tự chạy. Tắt gợi ý:
`PLUGIN_TRIO_HINTS=0`. Định dạng file: [docs/interop.md](docs/interop.md) - giống hệt nhau ở cả
ba repo. Cài cả bộ: [datonefeed/claude-plugins](https://github.com/datonefeed/claude-plugins).

> **Về gợi ý chéo.** `PLUGIN_TRIO_HINTS=0` tắt **dòng gợi ý** do script sinh ra. Nó không xoá
> được phần văn trong skill nói rằng bước tiếp theo tồn tại - đó là hướng dẫn cho mô hình, không
> phải thứ bật tắt được. Đặt biến này ở môi trường shell nơi bạn khởi chạy Claude Code.
>
> **Đừng đăng ký hai marketplace cho cùng một plugin.** Chọn **một** đường: hoặc marketplace
> riêng của repo này, hoặc marketplace chung `datonefeed/claude-plugins`.

## Đóng góp

Xem [CONTRIBUTING.md](CONTRIBUTING.md) và [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
Trước khi gửi:

```bash
node --test "tests/*.test.mjs"
claude plugin validate . --profile directory
```

**Lỗ hổng bảo mật:** đừng mở issue công khai - xem [SECURITY.md](SECURITY.md). Ở đó cũng ghi rõ
gói này chạm vào những gì trên máy bạn, và chỗ nào có bài kiểm canh lời hứa đó.

**Giấy phép:** [MIT](LICENSE) © Phạm Thành Đạt.

---
