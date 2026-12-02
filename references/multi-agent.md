# Nhiều agent, nhiều người

## Tên file từng công cụ đọc

| Công cụ | File |
|---|---|
| Claude Code | `CLAUDE.md` (nạp được file khác bằng chỉ thị `@<đường-dẫn>`) |
| Codex và các công cụ theo quy ước chung | `AGENTS.md` |
| Gemini CLI | `GEMINI.md` |
| Cursor | `.cursorrules` |
| Copilot | `.github/copilot-instructions.md` |

Danh sách này đổi theo thời gian. Script quét theo một mảng tên ở đầu file
`scripts/check-single-source.mjs` - thêm công cụ mới thì thêm một dòng vào đó.

## Cách chia

```
repo/
├── AGENTS.md          ← NGUỒN: luật chung, trong git, mọi người mọi agent đọc
├── CLAUDE.md          ← con trỏ 5 dòng
├── GEMINI.md          ← con trỏ 5 dòng
├── .gitignore         ← bỏ qua file luật riêng
└── MY-RULES.md        ← luật riêng của bạn, NGOÀI git
```

Luật riêng của bạn nạp luật chung, không chép nó:

```markdown
# Luật riêng - <tên bạn>

> Luật chung ở `AGENTS.md`, nạp ngay dưới. File này chỉ giữ phần riêng của tôi.

@AGENTS.md

## Giao tiếp
- Trả lời bằng tiếng Việt, ngắn, không vòng vo.
...
```

## Khi nhiều người cùng làm một kho mã

Luật chung phải nói rõ **ranh giới** và **cách đụng vào phần của người kia**:

- Ai làm phần nào - một bảng, cập nhật khi đổi.
- Cần sửa phần của người kia thì viết vào một file bàn giao, **không sửa thẳng**.
- Thứ dùng chung (file cấu hình, danh sách đường dẫn, dải số thứ tự migration): mỗi người một vùng,
  ghi rõ vùng của ai.

Chi tiết nhỏ nhưng hay cứu: **chia dải số cho những thứ phải đánh số tăng dần**. Hai nhánh cùng
thêm một migration trong một đợt là đụng nhau, và lúc gộp mới biết.

## Agent của người khác đọc luật của bạn

Đây là lý do luật chung phải **trong git** và viết bằng ngôn ngữ trung lập, không giả định công cụ:

- đừng viết "dùng lệnh `/xyz`" nếu lệnh đó chỉ có ở một công cụ;
- đừng giả định agent có quyền chạy lệnh, truy cập mạng, hay đọc được thư mục ngoài repo;
- việc nào agent **không được tự làm** thì nói thẳng, vì mỗi công cụ có mặc định khác nhau.

## Nhiều agent cùng lúc trên một repo

Khi bạn chạy nhiều phiên song song (hoặc nhiều subagent), thêm vào luật chung:

- **Mỗi phiên một nhánh hoặc một vùng file**, nói rõ trong lời giao việc.
- **Subagent chỉ đọc** cho việc rà soát, và giới hạn công cụ nó được dùng - đừng cho quyền ghi khi
  việc của nó là đọc.
- **Không hai phiên cùng sửa một file.** Nghe hiển nhiên, nhưng đây là nguồn gây mất code phổ biến
  nhất khi chạy song song.

## Một luật nên có ở mọi dự án

Việc agent **không được tự làm**, viết thành danh sách ngắn ở chỗ dễ thấy. Ví dụ:

> Agent không tự: đẩy code · chạy lệnh trên máy chủ · đổi dữ liệu thật · chốt nghiệp vụ · sửa phần
> của người khác.

Lý do viết ra: mỗi công cụ có mặc định khác nhau về chuyện được tự làm tới đâu, và bạn không muốn
biết mặc định đó bằng cách thử.
