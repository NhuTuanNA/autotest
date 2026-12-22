# 07 · Vì sao đầu ca tra cứu nhanh, cuối ca lại chậm?

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-07) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Giao dịch viên phản ánh cuối ngày xem lịch sử chậm hơn buổi sáng. Nhưng buổi chiều họ cũng hay mở nhiều dòng hơn để đối soát. Em thử tách hai khả năng này ra giúp chị.

### Phân tích đề bài

Nếu vừa cho hệ thống hoạt động lâu hơn vừa tăng số dòng mỗi trang, bạn sẽ khó biết thay đổi nào đi cùng độ trễ. Hãy thử hai lần so sánh riêng. Một lần giữ nguyên số dòng, một lần giữ nguyên thời lượng.

**Việc bạn sẽ tự làm được** — Lập hai bảng kết quả và nói rõ mỗi bảng trả lời câu hỏi nào. Chưa cần kết luận nguyên nhân kỹ thuật phía sau.

| Câu hỏi | Thay đổi | Giữ ổn định | Theo dõi |
|---|---|---|---|
| Sau nhiều lượt, cùng một thao tác có chậm đi? | So đầu, giữa, cuối của từng lần chạy dài | 4 thread, size 10, cùng nhịp nghỉ | p95, lỗi, OK/s, bộ nhớ |
| Mỗi trang lớn hơn có làm chậm thao tác? | Chỉ đổi size 10 → 1.000 | Cùng chế độ normal, 4 thread, 60 giây | bytes mỗi phản hồi, p95, OK/s |

**Chuẩn bị** — Mở hai terminal ở `exercises/jmeter`. Một cửa sổ chạy server, cửa sổ kia chạy JMeter. Dùng bản cá nhân nếu muốn tự đổi chế độ. `normal` và `drift` là hai chế độ mô phỏng của Bank Lab, không phải tùy chọn JMeter.

## 1. Cùng cách tra cứu, dùng lâu có chậm đi không? (Soak, 30 phút)

Trên máy riêng, dừng server cũ rồi chạy `node bank.js normal`. Nếu dùng server lớp, người phụ trách đổi chế độ theo [hướng dẫn](../../exercises/jmeter/README.md). Cho 4 người ảo bắt đầu dần trong 10 giây, chạy tổng 600 giây. Ghi chế độ, số giây máy chủ đã hoạt động (`uptimeSec`), giờ bắt đầu và số lượt đã gọi (`calls`).

```bash
node run.js soak
node summary.js results/soak-123/samples.jtl 30 90
node summary.js results/soak-123/samples.jtl 270 330
node summary.js results/soak-123/samples.jtl 530 590
```

Thay thư mục thật. Lặp với tiến trình mới `node bank.js drift` và cùng tham số. Chế độ drift cố ý tăng thời gian chờ sau mỗi 100 lượt History, tối đa cộng 500 ms. Không tái sử dụng tiến trình đã chạy drift cho lượt so sánh tiếp theo.

**Vì sao chọn ba khoảng 60 giây?** Các khoảng dài bằng nhau giúp so cùng quy mô thời gian. Khoảng đầu bắt đầu sau ramp-up, khoảng cuối kết thúc trước khi dừng thread. Kiểm số mẫu trong từng khoảng vì cùng số giây vẫn có thể hoàn thành số việc khác nhau.

- Mỗi phút xem `/stats` và ghi ba số. `calls` là số lượt tra cứu hợp lệ gửi tới bước xử lý, `rejected` là số lượt bị từ chối do bận, `rssMB` là lượng bộ nhớ Bank Lab đang chiếm. Ghi thêm mức sử dụng bộ xử lý (CPU) của máy chạy JMeter để phát hiện khi chính máy này quá bận.
- So p95 thành công, OK/s và lỗi của từng cửa sổ. Tiêu chí tập luyện là p95 cuối tăng không quá 20% so với đầu, không lỗi. Tính `(cuối / đầu - 1) × 100%`.
- Nếu p95 tăng trong khi RSS đi ngang, giả thuyết “rò bộ nhớ” chưa có bằng chứng. Hãy nhờ đội kỹ thuật đối chiếu lượng bộ nhớ sử dụng qua nhiều thời điểm và nhật ký ứng dụng. Bài 10 phút minh họa cách đo. Kiểm thử qua nhiều giờ cần thời gian phù hợp chu kỳ nghiệp vụ và dung lượng lưu log.

## 2. So sánh trang 10 dòng và 1.000 dòng (Volume, 20 phút)

Khởi động lại ở **normal**. Cả hai cấu hình giữ 4 thread, ramp 5 giây, tổng 60 giây. Chỉ đổi size.

```bash
node run.js small
node run.js large
```

So giây 10–55 mỗi lượt. Kiểm tra count và dòng đầu, dùng bài 02 để xác nhận dòng cuối. Quan sát cột **Received KB/sec**, bytes trong JTL, p95, OK/s. Thử đảo thứ tự large rồi small để xem hiệu ứng chạy trước. Giải thích vì sao bytes/request có thể tăng nhưng số request/s giảm.

**Đọc kết quả** — `bytes` trong JTL là lượng dữ liệu nhận của từng sample. Received KB/sec là lượng nhận trên mỗi giây, phụ thuộc cả kích thước lẫn số lượt. Ví dụ, 10 phản hồi × 2 KB trong một giây cho 20 KB/s. Nếu chỉ còn 4 phản hồi × 8 KB, số lượt đã giảm dù băng thông tăng lên 32 KB/s.

Ở đây API dựng mảng trong bộ nhớ, không truy vấn cơ sở dữ liệu. Muốn đo ảnh hưởng kích thước bảng, hãy dùng môi trường thử riêng với hai bộ dữ liệu đã chuẩn bị, ví dụ 10 nghìn và 1 triệu bản ghi. Giữ nguyên số dòng mỗi trang và nhờ đội kỹ thuật giữ cách tìm dữ liệu, bộ nhớ đệm và cấu hình máy tương đương. Ghi chính xác yếu tố đã đổi.

## 3. Trả lời phản ánh của giao dịch viên (10 phút)

Nộp bảng 2 chế độ × 3 cửa sổ và bảng 2 cỡ trang. Mỗi nhận định phải kèm một số đo, một giả thuyết và cách kiểm chứng tiếp. Đừng gộp hai phép thử để kết luận nguyên nhân.

**Tự tạo lỗi** — Trên một bản sao chạy 1 vòng, đổi size sang 1001, quan sát mã 400. Loại lượt này khỏi bảng hiệu năng.

**Gợi ý hỏi AI nếu cần** — “Đọc bảng đã ẩn danh. Kết luận nào về bộ nhớ hoặc database đang vượt quá bằng chứng?”

## Ghi nhớ sau bài 07

- Soak giúp tìm xu hướng qua thời gian. Volume ở đây kiểm ảnh hưởng của độ lớn phản hồi. Đừng dùng phép thử này để kết luận về dung lượng database.
- Ở chế độ drift, độ trễ tăng theo số lượt gọi. Nếu server đã chạy từ trước, trạng thái ban đầu có thể làm sai phép so sánh.

**Tự kiểm** — p95 tăng từ 100 lên 124 ms, không có lỗi, RSS tăng rồi giảm. Có đạt tiêu chí lab không? Có đủ bằng chứng kết luận rò bộ nhớ không?

<details>
<summary>Đáp án</summary>

p95 tăng 24%, vượt mức 20% của bài. Chưa thể kết luận rò bộ nhớ. Hãy so với normal, đối chiếu thời điểm, số lượt và dữ liệu bộ nhớ qua nhiều chu kỳ.

</details>

[Dashboard](https://jmeter.apache.org/usermanual/generating-dashboard.html) · [Bài 08 →](08-analysis.md)
