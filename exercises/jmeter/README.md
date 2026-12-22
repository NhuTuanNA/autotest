# Bank Lab · API thực hành JMeter

[Khóa học 10 buổi](../../course/jmeter/README.md) · [Cài JMeter](../../course/jmeter/01-setup.md) · [Phiếu báo cáo](../../course/jmeter/report.md)

## Kết nối máy chủ lớp qua VPN

> Bank Lab ready at http://100.106.186.86:18080/health

Kết nối VPN của lớp rồi mở [health](http://100.106.186.86:18080/health) trên máy học viên. Nếu lớp dùng [Tailscale](https://tailscale.com/download), cài ứng dụng và đăng nhập tài khoản được cấp quyền truy cập. Chỉ dùng server khi nhận được status UP. Trong thư mục `exercises/jmeter`, chạy `node run.js smoke 100.106.186.86` để kiểm tra. Với các plan trong solutions, dùng `jmeter -Jhost=100.106.186.86` để mở GUI.

Nếu không có quyền VPN hoặc gặp lỗi kết nối, làm theo phần dưới để chạy trên máy cá nhân.

## Chạy nhanh trên một máy

1. [Tải ZIP nhánh course-v1](https://github.com/NhuTuanNA/autotest/archive/refs/heads/course-v1.zip) rồi giải nén toàn bộ. Giữ `bank.js` và `network.js` trong cùng thư mục.
2. [Cài Node.js LTS](https://nodejs.org/en/download) phiên bản 22 trở lên. Mở terminal mới và kiểm tra bằng `node -v`. Server chỉ cần Node.js, không cần npm install.
3. Trên máy chạy test, [cài Java và JMeter](../../course/jmeter/01-setup.md) và thêm thư mục bin của JMeter vào PATH.
4. Mở hai terminal ở thư mục gốc repo. Nếu bản ZIP giải nén có nhiều lớp thư mục, chọn thư mục chứa cả `course` và `exercises`.

```bash
# Terminal 1
cd exercises/jmeter
node bank.js
```

```bash
# Terminal 2
cd exercises/jmeter
node run.js smoke
node run.js load
```

Mở [health](http://127.0.0.1:18080/health) và [stats](http://127.0.0.1:18080/stats). Smoke cần có Session và History thành công mỗi nhãn một lần. Chỉ chuyển sang load khi smoke đạt. Mỗi lần chạy tạo `results/<tên>-<thời điểm>/` chứa run.txt, jmeter.log, samples.jtl và html/index.html. Lệnh chạy tải hoàn tất chưa nói lên việc đạt mục tiêu. Dùng [tiêu chí bài 05](../../course/jmeter/05-load.md). Dừng server chạy tay bằng Ctrl+C.

## Một server cho cả lớp

Chỉ dùng mạng LAN tin cậy hoặc VPN riêng được phép. Simulator dùng HTTP và dữ liệu giả, không có cơ chế xác thực thực tế. Không chuyển tiếp cổng ra Internet. Chạy một nhóm đo tải tại một thời điểm, tổng tối đa 20 người ảo theo quy ước lớp. Trạng thái voucher và bộ đếm dùng chung. Chọn IP của giao diện **phía server** bằng `node network.js`. Ví dụ sau dùng IP minh họa `192.168.1.20`, hãy thay bằng IP thật.

**Chạy tạm** trên server, từ `exercises/jmeter`:

```bash
node network.js
node bank.js normal 192.168.1.20
```

Server nghe ở localhost và đúng một địa chỉ đã chọn. Chấp nhận IPv4 riêng dải 10/8, 172.16/12, 192.168/16 hoặc 100.64/10 cho VPN dùng dải chia sẻ. Chỉ dùng IP VPN nếu cả hai máy có kết nối và quy tắc truy cập phù hợp. Không dùng 0.0.0.0.

**Chạy nền trên macOS** — Chọn phương án này khi cần duy trì server. Dừng phiên chạy tay trước. Từ `exercises/jmeter`:

```bash
zsh macos/BankLab.command normal 192.168.1.20
zsh macos/BankLab.command status
```

Script chép bank.js và network.js vào `~/Library/Application Support/local.autotest.banklab/`, tạo `~/Library/LaunchAgents/local.autotest.banklab.plist` cho tài khoản hiện tại, tự khởi động khi đăng nhập và chạy lại khi tiến trình thoát. Script chờ server sẵn sàng tối đa 10 lần. Chạy lại lệnh normal để cập nhật mã hoặc reset bộ đếm. Đổi normal thành slow hoặc drift để đổi chế độ. Nếu bỏ IP sẽ chỉ phục vụ localhost.

- Dừng và gỡ tự khởi động bằng `zsh macos/BankLab.command stop`. Bản sao mã nguồn và error.log vẫn nằm trong Application Support.
- Máy phải thức, còn phiên đăng nhập và có địa chỉ đã chọn. Nếu IP thay đổi, chạy lại với IP mới. Login agent không bảo đảm phục vụ lúc máy ngủ hoặc trước đăng nhập.
- Nếu không lên, xem `error.log` trong thư mục trên. Khi server lên ở Mac mà máy học viên chưa thấy, kiểm IP, VPN, quyền truy cập giữa hai máy và firewall cổng TCP 18080. Không tắt toàn bộ firewall.

**Từ máy học viên trong mạng LAN minh họa** — Các lệnh dưới đây chỉ áp dụng cho ví dụ LAN ở trên. Nếu học qua VPN của lớp, dùng `100.106.186.86` thay cho IP minh họa. Mở terminal ở `exercises/jmeter`.

```bash
node run.js smoke 192.168.1.20
node run.js load 192.168.1.20
```

Đối với GUI, chạy `jmeter -Jhost=192.168.1.20` rồi mở file trong solutions. Riêng starter/health.jmx để IP tĩnh cho bài nhập môn, sửa trực tiếp trường Server Name or IP. Với JMeter CLI tự viết, thêm `-Jhost=192.168.1.20` vào lệnh dùng plan mẫu. Mọi ví dụ `node run.js TÊN` trong giáo trình đều chấp nhận thêm IP ở cuối. Không thêm IP vào lệnh đọc JTL.

## Hồ sơ chạy

| Lệnh sau `node run.js` | Người / ramp / tổng thời gian | Đặc điểm |
|---|---|---|
| smoke | 1 / 1 s / tối đa 30 s | 1 vòng, 2 mẫu |
| baseline | 1 / 1 s / 60 s | Mốc tham chiếu |
| load | 6 / 10 s / 90 s | Mức mục tiêu |
| stress12, stress20 | 12 hoặc 20 / 10 s / 90 s | Chọn từng lệnh |
| spike | 3 trong 90 s, thêm 17 từ giây 30 trong 15 s | Hai nhóm song song |
| soak | 4 / 10 s / 600 s | So sánh normal và drift |
| small, large | 4 / 5 s / 60 s | Trang 10 hoặc 1.000 dòng |
| claim | 5 / 1 s / 1 vòng | Cần khởi động mới, nhận voucher duy nhất |

**Tự kiểm tra** — `node --test bank.test.js` kiểm logic không mở cổng. `node summary.js data/review.csv 0 10` đọc dữ liệu giả. Khi dùng với JTL, để CSV mặc định JMeter có header, timestamp dạng epoch ms. Bỏ hai số cuối để đọc toàn lượt. Dùng `node summary.js results/load-123/samples.jtl 15 85` để chọn khoảng giây sau khi thay đúng tên thư mục.

## Hợp đồng mô phỏng

| API | Đầu vào | Kết quả |
|---|---|---|
| GET /health | Không | status UP và mode |
| POST /session | JSON `{"user":"demo01"}` đến demo20 | 200 có token giả, 400 nếu sai |
| GET /history?size=10 | Header `Authorization: Bearer lab-demo01` | 200 có owner, count và items. 401 thiếu phiên, 400 ngoài 1–1000, 503 khi đã có 8 lượt đang xử lý |
| POST /claim | Body rỗng | 201 lần đầu, 409 các lần sau |
| GET /stats | Không | active, peak, rejected, calls của History, số claims, uptimeSec, rssMB |

normal mô phỏng tăng độ trễ khi nhiều yêu cầu đang chạy. slow cộng 250 ms mỗi History. drift tăng dần theo số lượt. Đây là mô hình giảng dạy, không dùng số đo để dự báo công suất hệ thống thật. Các file `solutions` là lời giải cho người học. Hãy lưu file tự làm trong `my-work`.
