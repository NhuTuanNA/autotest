# 07 · Đo độ bền và ảnh hưởng của lượng dữ liệu

**Ticket** — “Đầu ca tra cứu nhanh, cuối ca chậm. Có phải do lịch sử quá dài?” Tách thời gian chạy khỏi kích thước trang. [Mục lục](README.md)

## 1. Soak rút gọn (30 phút)

Trên máy riêng, dừng server cũ rồi chạy `node bank.js normal`. Nếu dùng server lớp, người phụ trách đổi chế độ theo [hướng dẫn](../../exercises/jmeter/README.md). Giữ 4 thread, ramp 10 giây, tổng 600 giây. Ghi chế độ, uptime, thời điểm bắt đầu và số calls ban đầu.

```bash
node run.js soak
node summary.js results/soak-123/samples.jtl 30 90
node summary.js results/soak-123/samples.jtl 270 330
node summary.js results/soak-123/samples.jtl 530 590
```

Thay thư mục thật. Lặp với tiến trình mới `node bank.js drift` và cùng tham số. Chế độ drift cố ý tăng thời gian chờ sau mỗi 100 lượt History, tối đa cộng 500 ms. Không tái sử dụng tiến trình đã chạy drift cho lượt so sánh tiếp theo.

- Mỗi phút ghi calls, rejected, rssMB từ `/stats` và CPU máy phát tải. RSS là bộ nhớ tiến trình đang chiếm trong RAM, có thể dao động theo cấp phát và thu gom rác.
- So p95 thành công, OK/s và lỗi của từng cửa sổ. Tiêu chí tập luyện là p95 cuối tăng không quá 20% so với đầu, không lỗi. Tính `(cuối / đầu - 1) × 100%`.
- Nếu p95 tăng trong khi RSS đi ngang, giả thuyết “rò bộ nhớ” chưa có bằng chứng. Cần chuỗi số liệu heap, GC, pool và log tương ứng. Bài 10 phút minh họa cách đo. Kiểm thử qua nhiều giờ cần thời gian phù hợp chu kỳ nghiệp vụ và dung lượng lưu log.

## 2. Volume theo số dòng trả về (20 phút)

Khởi động lại ở **normal**. Cả hai cấu hình giữ 4 thread, ramp 5 giây, tổng 60 giây. Chỉ đổi size.

```bash
node run.js small
node run.js large
```

So giây 10–55 mỗi lượt. Kiểm tra count và dòng đầu, dùng bài 02 để xác nhận dòng cuối. Quan sát cột **Received KB/sec**, bytes trong JTL, p95, OK/s. Thử đảo thứ tự large rồi small để xem hiệu ứng chạy trước. Giải thích vì sao bytes/request có thể tăng nhưng số request/s giảm.

Ở đây API dựng mảng trong bộ nhớ, không truy vấn cơ sở dữ liệu. Muốn đo ảnh hưởng kích thước bảng, hãy dùng môi trường thử riêng với hai bộ dữ liệu đã chuẩn bị, ví dụ 10 nghìn và 1 triệu bản ghi. Giữ size, truy vấn, index, cache và tài nguyên tương đương. Ghi chính xác yếu tố đã đổi.

## 3. Kết luận (10 phút)

Nộp bảng 2 chế độ × 3 cửa sổ và bảng 2 cỡ trang. Mỗi nhận định phải kèm một số đo, một giả thuyết và cách kiểm chứng tiếp. Đừng gộp hai phép thử để kết luận nguyên nhân.

**Tự tạo lỗi** — Trên một bản sao chạy 1 vòng, đổi size sang 1001, quan sát mã 400. Loại lượt này khỏi bảng hiệu năng.

**Hỏi AI** — “Đọc bảng đã ẩn danh. Kết luận nào về bộ nhớ hoặc database đang vượt quá bằng chứng?”

[Dashboard](https://jmeter.apache.org/usermanual/generating-dashboard.html) · [Bài 08 →](08-analysis.md)
