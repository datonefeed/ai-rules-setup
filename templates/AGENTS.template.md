# AGENTS.md - &lt;tên dự án&gt;

> Đọc mỗi phiên - cho mọi AI agent và cho người mới. File này là **nguồn luật duy nhất** của repo;
> các file `CLAUDE.md` / `GEMINI.md` / `.cursorrules` cùng thư mục chỉ trỏ sang đây.
> Đổi cách làm việc thì sửa file này, và báo người cùng làm.

> **Đây là một thực đơn, không phải một bộ xương phải giữ nguyên.** Mỗi mục dưới đây tồn tại vì
> một kiểu hỏng cụ thể - đọc phần *vì sao* của nó, và **bỏ mục nào dự án bạn chưa gặp kiểu hỏng
> đó**. Một file luật 40 dòng mà mục nào cũng có lý do thật thì được tuân; một file 200 dòng chép
> từ mẫu thì không.
>
> Dự án nhỏ, một người, một repo: thường chỉ cần mục **1, 3, 5**.

---

## 1. Dự án này là gì, và ai làm phần nào

&lt;Một đoạn: sản phẩm làm gì, gồm những phần nào, công nghệ chính, chạy ở đâu.&gt;

Phân công: &lt;đường dẫn&gt;. Có nhiều hơn một người thì mục này phải trả lời được câu
*"phần này của ai"* mà không cần hỏi ai.

**Vì sao mục này đứng đầu:** agent mở repo lên không biết nó đang ở đâu. Không có đoạn này thì nó
suy từ tên thư mục, và suy sai.

---

## 2. Mỗi loại thông tin MỘT nơi

| Hỏi | Xem |
|---|---|
| Đang làm gì, tới đâu? | `<đường dẫn>` |
| Đã chốt gì, vì sao? | `<sổ quyết định>` - chỉ thêm, không sửa |
| Còn chờ ai trả lời gì? | `<sổ câu hỏi>` |
| Từ này nghĩa là gì? | `<bảng thuật ngữ>` |
| Viết code theo khuôn nào? | `<đường dẫn>` · module mẫu: `<đường dẫn>` |
| Dựng, chạy, triển khai? | `<đường dẫn>` |

**Khi hai nơi nói khác nhau:** code và migration thắng về *"đang chạy thế nào"*; sổ quyết định
thắng về *"đã chốt gì"*. Thấy lệch thì sửa tài liệu cho khớp - hoặc báo, nếu code đang làm trái
một quyết định.

Không có chỗ ghi thì **hỏi**, đừng tạo file mới song song. File song song là cách một dự án có hai
bản sự thật.

Mã tham chiếu: đặt kiểu gì cũng được, miễn **ngắn, tra được, không đổi**. Ví dụ `DEC-01` cho quyết
định và `Q-01` cho câu hỏi treo; chọn rồi thì dùng nhất quán.

---

## 3. Làm một việc - thứ tự, và chỗ dừng

1. **Đủ đầu vào chưa.** Thiếu thì không bắt đầu; nói thiếu gì.
2. **Đã chốt hay còn hỏi.** Còn câu chặn thì **hỏi, không đoán**. Câu nhỏ thì chọn mặc định đúng
   nhất và **ghi rõ đó là đề xuất**.
3. **Khảo sát trước khi viết.** Pattern và hàm dùng chung đang có. Không viết bản thứ hai.
4. **Code kèm bài kiểm, và kiểm ngược:** *"làm sai chỗ này thì bài kiểm nào đỏ?"* Chưa trả lời được
   thì bài kiểm đó chưa chứng minh gì.
5. **Cập nhật tài liệu trong CÙNG commit.** Tách ra là quên.
6. **Tự rà trước khi commit**, rồi soát lệch tài liệu ↔ code.
7. **Báo lại:** đã / chưa commit, đã / chưa đẩy, việc còn mở.

Việc lớn thì chèn một bước thiết kế trước bước 3: yêu cầu → phương án → đánh đổi → các tình huống
(gửi lại, chạy đồng thời, dữ liệu bẩn, lùi bản, chạy lặp).

---

## 4. Luật code của dự án

Chỉ ghi những luật **đã bị phá ít nhất một lần**. Luật chưa ai phá thì chưa cần viết.

- &lt;Quy ước đặt tên: định danh bằng ngôn ngữ nào, chữ hiển thị bằng ngôn ngữ nào.&gt;
- &lt;Chuẩn dữ liệu và chuẩn phản hồi - trỏ tới tài liệu riêng, đừng chép vào đây.&gt;
- &lt;Xoá mềm hay xoá hẳn. Có nhật ký thao tác không.&gt;
- **Đổi hợp đồng API là đổi ĐỦ**: phía máy chủ + giao diện + bài kiểm + tài liệu. Quét tên cũ ở
  mọi repo liên quan, không chỉ repo đang mở.
- **Không đụng phần của người khác** - cần đổi thì ghi vào file bàn giao.
- &lt;Chỉ giữ dòng này nếu đội nhận thiết kế giao diện qua **link bàn giao** (nút bàn giao sang agent, link
  artifact) và đã từng dựng thẳng từ link rồi sót hành vi.&gt; **Mọi link bàn giao thiết kế đi qua quy
  trình đối chiếu hành vi trước khi viết code**: tải file của thiết kế về `design/`, lập bảng đối chiếu
  từng hành vi, có người duyệt bảng, rồi mới dựng. "Giống về hình" chưa phải xong - phải "đủ về hành
  vi". Đường bảo đảm là **file gốc của thiết kế**; đọc thẳng từ link là tiện nhưng phụ thuộc quyền xem
  (cùng tổ chức, đã chia sẻ). **Không chép link thiết kế vào repo công khai.** Công cụ làm được việc này:
  ví dụ plugin `html-to-code-handoff` (`/html-to-code-handoff:scan <link hoặc file>`) - không bắt buộc.

**Luật nào bị quên đi quên lại thì đừng viết lần thứ ba - biến nó thành một bài kiểm.** Ngoại lệ
ghi vào danh sách bỏ qua **kèm lý do và ngày**, không nới luật cho lọt.

---

## 5. Trước khi đẩy

```bash
<lệnh lọc mã>
<lệnh kiểm kiểu>
<lệnh dựng>
<lệnh chạy bài kiểm>
```

Nói rõ **cái nào chạy trong CI, cái nào chỉ chạy trên máy, và vì sao** - chỗ này hay bị hiểu nhầm
thành "CI không chạy được bài kiểm nào".

---

## 6. Ranh giới - việc agent KHÔNG tự làm

> Đẩy code · triển khai · đổi dữ liệu thật · chốt nghiệp vụ · sửa phần của người khác ·
> đụng cấu hình máy chủ.

Giữ mục này **ngắn và ở chỗ dễ thấy**. Mỗi công cụ agent có mặc định khác nhau về chuyện được tự
làm tới đâu - đừng để biết mặc định đó bằng cách thử.

Kèm theo, nếu dự án có: &lt;thư mục nào chứa dữ liệu thật, không vào git, không gửi ra dịch vụ
ngoài&gt;. Tài liệu trong repo: không tên khách hàng, không thông tin đăng nhập.
