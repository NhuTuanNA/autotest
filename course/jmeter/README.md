# JMeter OJT · Kiểm thử hiệu năng API ngân hàng

**Ticket QA-17** — Sau khi đổi cách truy vấn lịch sử giao dịch, đội sản phẩm hỏi liệu bản mới còn đáp ứng giờ cao điểm. Bạn phải chứng minh dữ liệu trả về đúng, dựng tải theo hành vi khách hàng và đưa khuyến nghị phát hành có số liệu.

Dành cho manual tester. Cần biết mở terminal, đọc JSON và HTTP cơ bản. Nếu mới hoàn toàn, đọc [Postman 01](../postman/01-api-http.md) và [Postman 04](../postman/04-postman-assertion.md). Có thể học độc lập với Playwright. [Postman 07](../postman/07-postman-api-automation.md) giúp bạn nhìn ra cách nối request tương tự Postman. Không cần viết Java.

**Bắt đầu** → [Bài 01](01-setup.md) · [Bộ lab và cách chạy server](../../exercises/jmeter/README.md) · [Phiếu bàn giao](report.md)

## Bank Lab của lớp

> Bank Lab ready at http://100.106.186.86:18080/health

Mở [trang kiểm tra kết nối](http://100.106.186.86:18080/health) từ máy học viên sau khi kết nối VPN của lớp. Nếu thấy `"status":"UP"`, bạn có thể dùng server chung. [Tải Tailscale](https://tailscale.com/download) nếu lớp dùng Tailscale và bạn đã được cấp quyền.

**Không kết nối được?** [Tải bộ lab](https://github.com/NhuTuanNA/autotest/archive/refs/heads/course-v1.zip), [cài Node.js LTS](https://nodejs.org/en/download) rồi [tự chạy Bank Lab trên máy cá nhân](../../exercises/jmeter/README.md#chạy-nhanh-trên-một-máy). Cách này không cần VPN. [Bài 01](01-setup.md) hướng dẫn cài JMeter và chọn đúng IP.

## Chọn phép thử theo câu hỏi

Performance testing là tên chung cho việc đánh giá thời gian đáp ứng, lượng công việc xử lý được và tính ổn định dưới điều kiện xác định. Trong JMeter, cùng một luồng HTTP có thể dùng cho nhiều phép thử bằng cách đổi lượng người dùng, thời gian, nhịp gửi hoặc dữ liệu.

| Câu hỏi của dự án | Phép thử | Cách làm trong lab |
|---|---|---|
| API có trả đúng dữ liệu cho đúng khách? | Functional API, regression | So mã HTTP và trường JSON, kiểm cả dữ liệu biên |
| Script và môi trường có sẵn sàng? | Smoke | 1 người, 1 lượt, đúng 2 request |
| Bình thường nhanh đến đâu? | Baseline | 1 người trong 60 giây, đo lặp lại |
| Tải dự kiến có đạt cam kết? | Load | 6 người, tăng dần trong 10 giây, chạy tổng 90 giây |
| Mức nào bắt đầu vi phạm? | Stress và capacity | Thử 6, 12, 20 người, thu hẹp khoảng đạt/trượt |
| Tải tăng đột ngột, sau đó có hồi phục? | Spike và recovery | 3 → 20 → 3 trong cùng lượt đo |
| Để lâu có chậm dần? | Soak / endurance | Giữ 4 người, so các cửa sổ đầu, giữa, cuối |
| Trả nhiều bản ghi có làm chậm API? | Volume, giới hạn ở kích thước phản hồi | So trang 10 và 1.000 dòng với cùng tải |
| Năm người cùng nhận voucher cuối thì sao? | Concurrency | Đồng bộ 5 request, kiểm số lần cấp thành công và trạng thái sau cùng |
| Bản mới chậm hơn bản cũ bao nhiêu? | Performance regression | So A/B với cùng kịch bản, dữ liệu, máy và cửa sổ đo |

JMeter gửi request ở tầng giao thức. Dùng Playwright khi cần kiểm tra DOM, thao tác và kết quả hiển thị. JMeter còn có sampler cho SOAP, JDBC, JMS, FTP và TCP. [Phần mở rộng](09-transfer.md) hướng dẫn cách chuyển sang dự án khác. Lab chính dùng HTTP/JSON.

## Lộ trình 10 buổi

Mỗi buổi khoảng 60–90 phút. Thực hành trước khi xem lời giải. Mỗi lần nộp bài cần kèm một lỗi đã chủ động tạo, bằng chứng và cách sửa. Chỉ gây lỗi trên lab riêng.

| Bài | Thực hành | Đầu ra cần review |
|---|---|---|
| [01](01-setup.md) | Cài công cụ, gọi API đầu tiên | 1 mẫu Health thành công |
| [02](02-functional.md) | Assertion, positive, negative, boundary | Bảng expected/actual, một lỗi HTTP 200 |
| [03](03-flow.md) | CSV, POST, token, JSON Extractor | JMX tự dựng chạy 3 khách |
| [04](04-workload.md) | Từ yêu cầu đến mô hình tải và CLI | Smoke, baseline, JTL và dashboard |
| [05](05-load.md) | Load, stress, capacity | Bảng mức tải và khoảng giới hạn |
| [06](06-spike.md) | Spike, recovery, concurrency | Biểu đồ ba pha và bằng chứng voucher |
| [07](07-soak.md) | Soak, volume | So xu hướng và kích thước phản hồi |
| [08](08-analysis.md) | Đọc kết quả, khoanh vùng lỗi | Báo cáo có thể kiểm tra lại |
| [09](09-transfer.md) | Tự chuyển một API khác sang JMeter | Kế hoạch chạy trên staging |
| [10](10-project.md) | Nhận ticket, đánh giá A/B, bảo vệ kết luận | Bộ bàn giao cho QA lead |

**Quy tắc chạy** — Dùng dữ liệu giả, môi trường được phép, thống nhất giới hạn và người có quyền dừng. API công cộng ở bài Postman chỉ dùng luyện chức năng. Tuyệt đối không chạy tải lên đó. Không gửi JTL, token hoặc log thật cho AI.

[Apache JMeter overview](https://jmeter.apache.org/) · [Hướng dẫn sử dụng](https://jmeter.apache.org/usermanual/index.html)
