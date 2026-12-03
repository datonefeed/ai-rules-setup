# Kịch bản quay ảnh động cho đầu README

> File này giống hệt nhau ở cả ba repo, trừ mục "Kịch bản" ở cuối.

Mục tiêu: **15-20 giây**, không tiếng, chạy lặp. Người xem phải hiểu gói này làm gì **trước khi**
họ đọc một chữ nào.

Đặt file vào `assets/demo.gif`. README đã có sẵn chỗ trỏ tới nó; chưa có file thì chỗ đó chỉ là
một liên kết hỏng - **thay hoặc gỡ**, đừng để đó.

---

## Luật của một ảnh động tốt

| Luật | Vì sao |
|---|---|
| **Một việc, một lần** | Hai việc trong 15 giây thì người xem không nhớ việc nào |
| **Bắt đầu từ kết quả, không từ cài đặt** | Không ai ở lại xem màn hình cài đặt. Mở ra là đã đang làm việc |
| **Chữ phải đọc được ở 2× thu nhỏ** | Phần lớn người xem trên điện thoại hoặc trên thẻ xem trước của GitHub |
| **Không con trỏ chuột chạy lung tung** | Chuột di chuyển vô nghĩa chiếm hết sự chú ý |
| **Dừng 2 giây ở khung cuối** | Khung cuối là thứ duy nhất người xem đọc kỹ, vì ảnh lặp lại từ đó |
| **Không có dữ liệu thật** | Ảnh động đi khắp nơi và không gỡ lại được |

## Chuẩn bị

```
Cửa sổ dòng lệnh:  120 × 30 ô
Cỡ chữ:            18-20px (to hơn lúc bạn làm việc bình thường)
Giao diện:         nền tối, tương phản cao
Thư mục:           một dự án mẫu SẠCH, không phải dự án thật của bạn
Gõ phím:           gõ thật, tốc độ bình thường. Dán nguyên dòng trông như quảng cáo
```

Che hoặc tắt: tên máy, tên người dùng, đường dẫn tuyệt đối, thanh trạng thái có tên dự án thật.
Nếu dấu nhắc lệnh hiện đường dẫn đầy đủ thì đổi nó thành `~/demo $` trước khi quay.

## Công cụ

| Hệ | Quay | Chuyển sang GIF |
|---|---|---|
| bất kỳ | [asciinema](https://asciinema.org) | `agg demo.cast assets/demo.gif` |
| Windows | ShareX, Xbox Game Bar | ShareX xuất thẳng GIF |
| macOS | Shift-Cmd-5 | `ffmpeg -i demo.mov -vf "fps=12,scale=900:-1" assets/demo.gif` |
| Linux | Peek | xuất thẳng GIF |

Nhắm **dưới 3 MB**. GitHub vẫn hiện file lớn hơn, nhưng trên mạng chậm thì người ta đã cuộn qua
trước khi nó tải xong. 12 khung/giây là đủ cho chữ.

## Sau khi quay

```bash
# Kiểm kích thước - trên 3 MB thì giảm fps hoặc cắt ngắn, đừng giảm chiều rộng xuống dưới 800
ls -lh assets/demo.gif
```

Mở lại ảnh và tự hỏi: **xem xong 15 giây, không đọc chữ nào, tôi có nói được gói này làm gì
không?** Không thì quay lại - đừng thêm chú thích để cứu một ảnh không tự nói được.

---

## Kịch bản: `ai-rules-setup`

Thông điệp cần truyền: *hai file luật nói ngược nhau, và không có gì hỏng lúc chúng lệch.*

| Giây | Trên màn hình | Ghi chú khi quay |
|---|---|---|
| 0-3 | hai file luật mở cạnh nhau, cuộn tới hai dòng nói **ngược nhau** | tô đậm hai dòng đó trước khi quay |
| 3-6 | gõ `/ai-rules-setup:audit` | gõ thật |
| 6-10 | kết quả: file luật chép nhiều bản, con trỏ quá dài, liên kết ghi nhớ chết | cuộn chậm |
| 10-14 | gõ `/ai-rules-setup:init`, cấu trúc ba tầng hiện ra | thấy rõ "một nguồn luật + con trỏ ngắn" |
| 14-16 | chạy lại script kiểm: **Đạt** | **khung cuối** |

Khung cuối ở đây được phép là xanh, vì thông điệp là "đã gom về một mối". Nhưng **phải thấy được
cảnh trước đó đang lệch** - không có cảnh lệch thì cảnh xanh chẳng chứng minh gì.

**Đừng quay**: nội dung luật thật của dự án bạn · tên người · bất kỳ đoạn nào chỉ có chữ chạy qua
mà không có thứ gì đổi trạng thái.
