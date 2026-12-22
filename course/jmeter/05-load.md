# 05 · Load, stress và xác định khoảng tải đáp ứng được

**Ticket** — Giờ cao điểm tương ứng 6 khách hoạt động đồng thời. Trưởng nhóm muốn biết còn tăng được tới đâu. [Mục lục](README.md)

## 1. Thống nhất tiêu chí trước khi chạy (10 phút)

Các số sau do lab đặt ra để tập đánh giá. Với nhãn **02 History** trong giây [15, 85) kể từ sample đầu tiên, yêu cầu đồng thời:

- p95 của các lần thành công ≤ 250 ms.
- Tỷ lệ lỗi < 1% và ít nhất 10 lần đọc thành công mỗi giây.
- Nhãn 01 Session không có lỗi. Không chấp nhận sai chủ dữ liệu ở bất kỳ lượt nào.

Đây là tiêu chí của phép load từ 6 người. Baseline 1 người không có mục tiêu 10 lần/s. Ký hiệu [15, 85) nghĩa là lấy từ giây 15 đến ngay trước giây 85. Bỏ phần khởi động và phần dừng.

## 2. Đo tải mục tiêu (20 phút)

Chọn server normal, không chạy chồng bài của nhóm khác. Ghi `/stats` trước khi thử. Chạy lần lượt từ `exercises/jmeter`.

```bash
node run.js smoke
node run.js load
```

Lấy đường dẫn samples.jtl trong thư mục vừa in. Ví dụ, thay tên thư mục bên dưới bằng tên thực.

```bash
node summary.js results/load-123/samples.jtl 15 85
```

Mở Dashboard → **Charts → Over Time → Active Threads Over Time**. Kiểm có giai đoạn giữ 6 người. Đối chiếu throughput, p95 và errors riêng từng nhãn. Nếu ngưỡng đã trượt, kiểm tra môi trường và chạy lại cùng cấu hình trước khi tăng tải.

## 3. Tăng tải theo bậc (25 phút)

Đây là các lượt **độc lập** để so ở trạng thái ổn định. Đợi active về 0, kiểm health giữa các lượt. Chỉ chạy trên simulator được dành riêng. Giới hạn lớp là 20 thread tổng. Dừng nếu có sai dữ liệu, server mất phản hồi, máy phát tải bị quá tải hoặc ảnh hưởng nhóm khác. Khi đã đủ bằng chứng vi phạm, không cần tăng tiếp.

```bash
node run.js stress12
node run.js stress20
node run.js load
```

Giữ nguyên ramp 10 giây, tổng 90 giây, think 300 ms, size 10. Với từng lượt, phân tích giây 15–85. Theo dõi `peak` và hiệu số `rejected` của `/stats`. Lab chỉ nhận tối đa 8 History đang xử lý cùng lúc, phần vượt nhận 503. Con số này khác số thread vì có người đang chờ hoặc ở bước Session.

| Users | p95 OK (ms) | Lỗi % | OK/s | Số 503 tăng thêm | Đạt? |
|---|---:|---:|---:|---:|---|
| 6 | | | | | |
| 12 | | | | | |
| 20 nếu cần | | | | | |
| 6 sau thử | | | | | |

Nếu 6 đạt và 12 trượt, thử 9 bằng lệnh sau rồi tiếp tục chia đôi khoảng. Đổi tên JTL và thư mục HTML mỗi lần. Với server lớp, thêm `-Jhost=100.106.186.86`.

```bash
jmeter -n -t solutions/history.jmx -Jusers=9 -Jloops=-1 -Jseconds=90 -Jramp=10 -l results/u9.jtl -e -o results/u9-html
```

## 4. Review (10 phút)

Báo mức cao nhất đã quan sát đạt và mức thấp nhất đã quan sát trượt. Lặp lại gần điểm chuyển ít nhất 3 lần, giữ nguyên điều kiện và báo mọi lần đo. Nếu tất cả đều đạt, chỉ khẳng định tới mức đã thử. Để đánh giá **scalability**, cần đổi tài nguyên hoặc số instance rồi lặp đúng workload. Lab một tiến trình này chưa chứng minh khả năng mở rộng.

**Bẫy** — Tăng người có thể khiến hệ thống từ chối nhanh. Thời gian trung bình giảm trong khi lượng giao dịch thành công giảm. **Hỏi AI** — “Từ bảng này, dấu hiệu nào phân biệt trả lỗi nhanh và cải thiện tốc độ thực sự?”

[Thread Group](https://jmeter.apache.org/usermanual/component_reference.html#Thread_Group) · [Bài 06 →](06-spike.md)
