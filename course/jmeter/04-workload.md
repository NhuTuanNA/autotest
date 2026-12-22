# 04 · Biến yêu cầu thành tải, chạy CLI và lưu bằng chứng

**Ticket** — “Hệ thống có 1.000 khách. Test giúp anh 1.000 user.” Hãy khoan nhập con số đó vào Thread Group. [Mục lục](README.md)

## 1. Hỏi để đo đúng (15 phút)

Cần biết bao nhiêu người hoạt động đồng thời, hành động nào, tần suất, khoảng cao điểm, cỡ trang, dữ liệu nóng/lạnh, mục tiêu độ trễ và lỗi. Hỏi thêm khách mở phiên một lần hay mỗi lượt. Với 600 lượt xem/phút, mục tiêu trung bình là 10 lượt xem/giây. Nếu một người hoàn thành một chu kỳ sau 3 giây kể cả thời gian nghĩ, ước tính ban đầu là 10 × 3 = 30 người hoạt động. Đây là bài tính, không phải lệnh chạy trên lab.

Trong lab, mỗi vòng mở phiên rồi đọc lịch sử một lần. 10 lượt hoàn chỉnh/s tương ứng khoảng 20 HTTP request/s. Đừng cộng hai nhãn rồi báo 20 giao dịch/s. Nếu thực tế một lần đăng nhập phục vụ 10 lần đọc, có thể bọc Session trong **Once Only Controller**, dùng tài khoản cố định theo thread và kiểm vòng đời token. CSV thay user mỗi vòng sẽ làm sai mô hình đó.

## 2. Đọc file mẫu (10 phút)

Mở [history.jmx](../../exercises/jmeter/solutions/history.jmx) trong GUI, chọn Thread Group. Xem bảng trước khi chạy. Chỉ dùng GUI cho 1–3 người để gỡ lỗi, tắt View Results Tree và Debug Sampler khi đo tải.

| Thuộc tính | Ý nghĩa |
|---|---|
| users | Số thread, mỗi thread lần lượt gửi các request |
| ramp | Số giây để khởi động dần các thread |
| loops | Vòng mỗi thread. 1 cho smoke, -1 lặp đến khi hết thời lượng |
| seconds | Tổng thời lượng được lập lịch, bao gồm ramp-up. Giới hạn vòng có thể làm dừng sớm |
| think | Thời gian chờ trước History, mili giây |
| size | Số bản ghi trả về |
| host | IP lab. Mặc định 127.0.0.1 |

## 3. Chạy thật (20 phút)

Từ `exercises/jmeter`, server ở chế độ normal. Khi dùng chung, thay lệnh đầu bằng `node run.js smoke 100.106.186.86` và tương tự cho các lượt khác.

```bash
node run.js smoke
node run.js baseline
```

Smoke phải có hai dòng kết quả, mỗi nhãn đúng 1 mẫu và errors = 0. Nếu sai thì dừng để sửa. Baseline chạy 1 người 60 giây. Công cụ tạo thư mục mới dưới `results` cho từng lượt. Mở `html/index.html`, tìm Statistics, chụp dòng 02 History. Đối chiếu `run.txt`, `samples.jtl` và `jmeter.log`.

**Tự gõ lệnh gốc** — Sau smoke, thư mục results đã có. Dùng tên mới mỗi lần. Với máy khác, thêm `-Jhost=100.106.186.86`.

```bash
jmeter -n -t solutions/history.jmx -Jusers=1 -Jramp=1 -Jloops=-1 -Jseconds=60 -Jthink=300 -Jsize=10 -l results/base01.jtl -j results/base01.log -e -o results/base01-html
node summary.js results/base01.jtl 10 55
```

`-n` chạy không giao diện, `-t` chọn plan, `-J` đặt property, `-l` ghi sample, `-j` ghi nhật ký, `-e -o` sinh báo cáo vào thư mục mới hoặc trống. Nếu chỉ còn JTL, dùng `jmeter -g results/base01.jtl -o results/rebuilt-html`. Lưu kết quả trước khi thay đổi tham số.

## 4. Bài tự làm (15 phút)

Đổi think từ 300 lên 900 ms trong lệnh gốc. Dự đoán rồi đo số History thành công/s và p95. Với mô hình đóng, một user phải chờ phản hồi rồi mới đi tiếp, nên khi hệ thống chậm số request/s có thể tự giảm. Threads không bảo đảm một mức RPS cố định. Muốn nhắm 10 History/s, thử **Constant Throughput Timer** ở riêng History trong bản sao, 600 sample/phút, chế độ all active threads in current thread group (shared). Bỏ Constant Timer cũ, bảo đảm đủ thread và đo lại RPS thực tế. Timer chỉ có thể làm chậm luồng gửi.

**Nộp bài** — Hai kết quả baseline, thông số và giả thuyết đã kiểm. **Hỏi AI** — “Tại sao throughput giảm mà p95 của HTTP không tăng khi thay think time?”

[CLI](https://jmeter.apache.org/usermanual/get-started.html) · [Best practices](https://jmeter.apache.org/usermanual/best-practices.html) · [Bài 05 →](05-load.md)
