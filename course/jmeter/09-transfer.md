# 09 · Từ lab sang công việc dự án

**Ticket** — QA lead giao một API mới, chưa có file JMX. Dùng 60–90 phút để tạo kịch bản có thể review. [Mục lục](README.md)

## 1. Bài bắt buộc không dùng lời giải có sẵn (30 phút)

Từ file trống, dựng luồng **mở phiên → đọc 10 giao dịch → đọc 50 giao dịch** cho cùng một khách. Login một lần mỗi vòng. Gắn tên cố định `01 Session`, `02 Page10`, `03 Page50`. Không đặt tên sampler theo mã khách, tránh hàng trăm dòng trong báo cáo.

1. Đặt **Config Element → HTTP Request Defaults** dưới Test Plan, protocol http, host IP lab, port 18080, Connect Timeout 2000 ms và Response Timeout 3000 ms trong Advanced. Bỏ trống các trường tương ứng ở sampler để dùng giá trị chung.
2. Thêm CSV, Session và extractor như bài 03. Thêm **Logic Controller → Simple Controller** tên Read, chuyển hai GET vào đó. Đặt Header Manager dùng token ở Read để chỉ áp dụng cho hai GET.
3. Kiểm đúng owner, count và phần tử cuối của từng trang. Thêm timer 300 ms ở Read. Đổi cố ý Page50 thành size 49 để thấy lỗi rồi sửa.
4. Chạy 2 thread × 2 vòng. Kỳ vọng 12 sample và 4 lần mở phiên. Nếu cần đo cả hành trình, thử **Transaction Controller** trên bản sao và ghi rõ có tính timer hay không. Tách sample tổng khỏi tổng HTTP để tránh đếm hai lần.
5. Lưu `my-work/pages.jmx`. Tắt listener nặng. Chạy `jmeter -n -t my-work/pages.jmx -l results/pages.jtl -e -o results/pages-html` sau khi đã tạo results. Đặt tên mới nếu chạy lại.

## 2. Chuyển sang staging (20 phút)

Lấy một request đã được duyệt từ Postman hoặc đặc tả API. Điền bảng trước khi xin lịch chạy tải:

| Câu hỏi | Cần ghi |
|---|---|
| Chạy ở đâu, ai duyệt, ai dừng? | Host staging, khung giờ, giới hạn, liên hệ vận hành, điều kiện dừng |
| Đầu vào là gì? | Method, path, query, header, JSON, tài khoản thử, quy trình tạo và dọn dữ liệu |
| Phiên hoạt động ra sao? | Bearer động dùng extractor. Với phiên cookie, thêm HTTP Cookie Manager và kiểm thời điểm xóa cookie |
| Traffic giống thực tế không? | Tỷ lệ luồng, tần suất, think time, cache, kích thước trang, retry |
| Tiêu chí là gì? | Ngưỡng từng API, cửa sổ đo, tỷ lệ thành công, thông lượng, yêu cầu đúng dữ liệu |
| Quan sát được gì? | CPU, RAM, GC, DB pool, trace, error log, tài nguyên máy phát tải |

Tạo JMX riêng cho dự án, dùng biến cho host và dữ liệu thử. So một lượt với Postman trước khi tăng tải. Loại token thật, cookie, mật khẩu và dữ liệu nhạy cảm khỏi Git, ảnh và file kết quả. Với thao tác ghi, xác định khóa chống trùng và dọn dữ liệu trước khi lặp. Công cụ `run.js` chỉ dành cho Bank Lab.

## 3. Khi giao thức thay đổi (15 phút, mở rộng)

| Đích | Thành phần và bài thử một lượt | Xác minh |
|---|---|---|
| SOAP qua HTTP | HTTP Request POST, Body Data là XML mẫu đã được duyệt. Header theo WSDL, SOAPAction nếu dịch vụ yêu cầu | XPath2 Assertion trên giá trị nghiệp vụ và kiểm SOAP Fault |
| Database thử | Đặt JDBC driver phù hợp vào lib, mở lại JMeter. Thêm JDBC Connection Configuration, đặt pool alias `labdb`, URL và tài khoản chỉ đọc. JDBC Request dùng cùng alias, Select Statement `SELECT 1 AS ok` nếu DB hỗ trợ | Kiểm 1 dòng, đối chiếu độ trễ với API, ghi kích thước pool |
| Hàng đợi JMS | Dùng thư viện và cấu hình JNDI của môi trường thử. Dùng JMS Publisher gửi một thông điệp có ID, JMS Subscriber đọc từ queue thử | Đối chiếu ID, số nhận, timeout. Thời gian gửi xong chưa cho biết thời điểm xử lý xong |

Các bài mở rộng cần hệ thống riêng của dự án. Simulator chỉ cung cấp HTTP.

**Nộp bài** — JMX tự viết, 12 sample và bảng staging. **Hỏi AI** — “Hãy review phạm vi cookie, token và timer của cây test này, sau đó đặt 3 câu hỏi về tính đại diện của dữ liệu.”

[Component Reference](https://jmeter.apache.org/usermanual/component_reference.html) · [Bài 10 →](10-project.md)
