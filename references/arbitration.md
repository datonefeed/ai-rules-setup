# Hai file luật nói ngược nhau - chọn bản nào

Việc này xảy ra ở mọi dự án có hơn một file luật, và nó xảy ra **im lặng**: không có gì hỏng, không
lệnh nào đỏ, hai bản cứ thế trôi xa nhau cho tới ngày có người làm theo bản sai.

Trang này nói cách phân xử. Nó không phải mẹo - nó là một thứ tự, và thứ tự đó có lý do.

---

## Luật đầu tiên: KHÔNG chọn theo "file nào mới hơn"

Đây là phản xạ tự nhiên và nó **sai thường xuyên**, vì cơ chế sinh ra hai bản lệch nhau chính là cơ
chế làm cho bản sai có ngày mới hơn:

1. Có một bản luật đúng, trong file nguồn.
2. Ai đó **chép** nó sang file thứ hai để công cụ của mình đọc được.
3. Ít lâu sau, người đó sửa bản chép - vì nó nằm ngay trước mắt - và quên bản gốc.

Kết quả: bản **mới hơn** là bản **chép tay bị sửa lệch**, còn bản cũ hơn mới là bản được cả nhóm
thống nhất. Dấu thời gian đo *lần cuối ai đó gõ vào file*, không đo *bản nào đúng*.

Ngày sửa chỉ là **dấu hiệu phụ**, dùng sau cùng, và chỉ khi mọi bằng chứng khác im lặng.

---

## Thứ tự phân xử - dừng ở bước đầu tiên cho câu trả lời

### Bước 1. Hệ thống đang chạy thế nào?

Tra **code đang chạy**, không tra tài liệu. Luật về dữ liệu thì xem migration, ràng buộc trong cơ sở
dữ liệu, và đường ghi thật. Luật về quy trình thì xem cấu hình CI, hook, script.

> Ví dụ: `AGENTS.md` nói xoá mềm, `CLAUDE.md` nói xoá hẳn. Mở migration ra: bảng có cột đánh dấu đã
> xoá, và mọi truy vấn danh sách đều lọc theo cột đó. **Bản "xoá mềm" đúng** - bất kể file nào mới
> hơn. Bản kia mà đúng thì cột đó đã không tồn tại.

Code thắng vì nó là thứ **thật sự đang chạy**. Tài liệu mô tả ý định; code mô tả hiện trạng.

**Nhưng:** code có thể đang làm sai luật. Nếu code mâu thuẫn với một quyết định đã chốt có ngày
(bước 2), thì bạn vừa tìm ra một **lỗi**, không phải tìm ra câu trả lời. Ghi lại cả hai.

### Bước 2. Có quyết định đã chốt, có ngày, trong sổ quyết định không?

Sổ quyết định trong git là nơi ghi **vì sao** và **ai chốt**. Một quyết định có ngày thắng mọi câu
chữ trong file luật, vì file luật chỉ là bản tóm tắt của nó.

Hai quyết định cùng chủ đề thì bản mới thắng **và** phải nói rõ nó thay bản nào - đó là lúc ngày
tháng dùng được, vì ở đây ngày là *một phần của nội dung*, không phải dấu vết của hệ thống file.

### Bước 3. Có ghi nhớ nào có ngày, có lý do không?

Ghi nhớ của agent đứng dưới sổ quyết định vì nó riêng tư: người khác không đọc được, nên nó không
phải thứ cả nhóm thống nhất. Nhưng một ghi nhớ ghi *"chốt ngày …, vì lần trước … hỏng"* vẫn là bằng
chứng mạnh hơn một dòng luật trần trụi.

### Bước 4. Hỏi người.

Hết bằng chứng thì **đừng đoán**. Hỏi, và hỏi cho đúng cách: đưa ra cả hai bản, nói rõ mỗi bản kéo
theo gì, và đề xuất một bản kèm lý do. Đừng hỏi trống "theo bản nào ạ?".

---

## Xong rồi thì làm ba việc, đừng làm một

Chọn được bản đúng mới là nửa việc. Nửa còn lại là làm sao chuyện này **không lặp lại**:

1. **Sửa bản sai** - và xoá hẳn nội dung luật khỏi file thứ hai, biến nó thành con trỏ ngắn. Giữ
   hai bản nội dung là hẹn ngày lệch lần nữa.
2. **Ghi một quyết định có ngày** vào sổ, kèm lý do bạn vừa dùng để phân xử. Lần sau có người hỏi
   lại thì bước 2 trả lời được ngay.
3. **Viết một ghi nhớ về chính sự cố này.** Đây là ghi nhớ giá trị nhất bạn có thể viết, vì nó có
   sự cố thật kèm theo - xem [writing-a-rule.md](writing-a-rule.md).

---

## Vì sao script không làm hộ được bước nào

`check-single-source.mjs` canh **cấu trúc**: có bao nhiêu file luật, file con trỏ dài bao nhiêu
dòng, nó có trỏ về nguồn không, ngoại lệ có ngày không.

Nó **không đọc nội dung và không bao giờ so hai bản luật với nhau**. Hai file tám dòng nói ngược
nhau hoàn toàn vẫn làm nó in "Đạt".

Đó không phải thiếu sót chưa kịp làm - so nội dung đòi hiểu nghĩa, mà hiểu nghĩa thì không phải
việc của một bộ dò mẫu chuỗi. Cách chặn thật là **đừng để có hai bản nội dung**: một nguồn luật,
mọi file khác là con trỏ. Cái đó thì script canh được, và nó canh đúng cái đó.

Nói cách khác: script không giúp bạn **phân xử**, nó giúp bạn **không bao giờ phải phân xử nữa**.
