# 06 · Tải đột biến, phục hồi và tranh chấp

**Ticket** — Đúng giờ phát voucher, khách mở lịch sử cùng lúc. Có hai câu hỏi riêng. API có hồi phục sau đỉnh tải? Một voucher có bị phát hai lần? [Mục lục](README.md)

## 1. Spike trong một lần chạy (25 phút)

Mở [spike.jmx](../../exercises/jmeter/solutions/spike.jmx) để xem, chạy tải từ CLI. Để tự dựng, nhân đôi nhóm Customers của bài 03, đặt Loop Count Infinite, bật **Specify Thread lifetime** cho cả hai. Bỏ chọn **Run Thread Groups consecutively** ở Test Plan. Cả hai nhóm cùng gọi Session → History, size 10, think 300 ms.

| Nhóm | Threads | Ramp-up | Startup delay | Duration |
|---|---:|---:|---:|---:|
| Base | 3 | 3 s | 0 s | 90 s |
| Burst | 17 | 1 s | 30 s | 15 s |

```bash
node run.js spike
node summary.js results/spike-123/samples.jtl 10 29
node summary.js results/spike-123/samples.jtl 32 44
node summary.js results/spike-123/samples.jtl 55 85
```

Thay spike-123 bằng tên thực. Trên Active Threads kiểm hình dạng 3 → 20 → 3. Nếu đỉnh không đủ, điều tra lịch chạy trước khi nhận xét về server. So p95, lỗi, OK/s trong từng pha. Nếu không có 503, xem độ trễ và peak, không cố tạo lỗi bằng cách tăng ngoài giới hạn.

## 2. Đo recovery (15 phút)

Quy ước lớp học là hai cửa sổ 5 giây liên tiếp sau khi Burst kết thúc đều có mẫu, không lỗi và p95 History ≤ 120% p95 trước đỉnh. Chạy lại summary cho 45–50, 50–55, 55–60… Ghi thời gian từ giây 45 đến **cuối cửa sổ thứ hai** của cặp đạt đầu tiên. Nếu 45–50 trượt và hai cửa sổ kế đạt, thời gian xác nhận là 15 giây. Nếu không đủ mẫu, báo chưa kết luận và kéo dài thời gian quan sát. Đối chiếu sai lệch mốc bằng biểu đồ thread thực.

## 3. Concurrency (20 phút)

Dùng server riêng vừa khởi động, `/stats` phải có claims = 0. Mỗi tiến trình chỉ cấp một voucher. Nếu dùng chung, nhờ người giữ server khởi động lại giữa các lượt khi không ai chạy bài. Đừng tự restart lúc nhóm khác đang đo.

1. Tạo Thread Group 5 người, ramp 1 giây, 1 vòng. Thêm POST `/claim`, body rỗng. Dưới request thêm **Timers → Synchronizing Timer**, group size = 5, timeout = 5000 ms. Timer chờ đủ nhóm hoặc hết hạn. Kiểm timestamp gần nhau để xác nhận đã tạo tranh chấp.
2. Response Assertion → Response Code → **Matches** → `201|409` và Ignore Status để 409 được đánh giá theo hợp đồng. Kiểm tra thủ công cả 5 dòng trong JTL. [Đối chiếu JMX](../../exercises/jmeter/solutions/claim.jmx).
3. Chạy `node run.js claim`. Công cụ đếm chính xác một 201, bốn 409 và đọc lại `/stats` để xác nhận claims = 1. Nếu dùng JMX tự dựng, tự kiểm đủ ba điều kiện.
4. Chạy lại khi chưa reset. Năm phản hồi 409 có thể đều xanh trong JMeter, nhưng lệnh phải báo Claim FAIL. Giải thích khác biệt giữa assertion từng request và quy tắc tổng thể.

**Nộp bài** — Biểu đồ 3 pha, thời gian phục hồi và bảng mã phản hồi. **Hỏi AI** — “Nếu 5 request đều trả 201 mà stats vẫn ghi 1 thì test có đạt không? Hãy nêu lý do dựa trên hợp đồng API.”

[Synchronizing Timer](https://jmeter.apache.org/usermanual/component_reference.html#Synchronizing_Timer) · [Bài 07 →](07-soak.md)
