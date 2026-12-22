# JMeter OJT · Từ một request đến quyết định phát hành

Bạn đang kiểm thử chức năng **xem lịch sử giao dịch**. Đội phát triển vừa thay đổi cách lấy dữ liệu. Trước khi phát hành, bạn cần trả lời ba câu hỏi. Khách có thấy đúng giao dịch của mình? Giờ cao điểm có còn đọc được đủ nhanh? Nếu chậm, bạn có bằng chứng nào để nhóm khác kiểm tra lại?

**[Bắt đầu bài 01](01-setup.md)** · [Ghi chú tra nhanh](notes.md) · [Bộ lab](../../exercises/jmeter/README.md) · [Phiếu báo cáo](report.md)

## Mỗi bài giúp bạn tự làm được gì?

| Bài | Câu hỏi cần trả lời | Sau buổi học bạn tự làm được |
|---|---|---|
| [01 · Gửi và đọc request](01-setup.md) | API không phản hồi hay mình gọi nhầm địa chỉ? | Dựng GET, kiểm URL, phân biệt 404 với lỗi kết nối và dự đoán số lần gọi |
| [02 · Assertion](02-functional.md) | HTTP 200 có chắc là đúng? Khi nào 400 lại là PASS? | Chọn phép kiểm mã, trường và giá trị. Viết 5 ca biên và ca lỗi |
| [03 · Dữ liệu và phiên](03-flow.md) | Làm sao để mỗi khách đọc đúng lịch sử của mình? | Đọc CSV, lấy token, truyền sang request sau và tìm nguyên nhân 401 |
| [04 · Mô hình tải](04-workload.md) | Một nghìn tài khoản có nghĩa là một nghìn người cùng thao tác? | Hỏi đúng số liệu, chạy smoke và baseline, giải thích vì sao đổi thời gian nghỉ làm thay đổi số lượt |
| [05 · Khả năng đáp ứng](05-load.md) | Tải hiện tại có đạt? Đã chứng minh được đến mức nào? | Tính lỗi, p95, số lượt thành công mỗi giây và xác định khoảng tải cần thử tiếp |
| [06 · Đột biến và tranh chấp](06-spike.md) | Sau cao điểm hệ thống có hồi phục? Voucher có bị cấp hai lần? | Tạo ba pha tải, đo thời gian phục hồi và kiểm quy tắc chung của 5 request |
| [07 · Độ bền và dữ liệu](07-soak.md) | Chậm vì chạy lâu hay vì trang lớn hơn? | Tách hai thí nghiệm, giữ các yếu tố còn lại ổn định và so số liệu |
| [08 · Đọc kết quả](08-analysis.md) | Vì sao thời gian trung bình tốt mà khách vẫn phàn nàn? | Đọc JTL, tìm lỗi ẩn trong HTTP 200 và chọn bước xác minh tiếp |
| [09 · Tự dựng bài kiểm thử](09-transfer.md) | Thêm API và đổi môi trường thì cấu hình ở đâu? | Tổ chức cấu hình chung, kiểm phạm vi header, tự dựng luồng 3 request |
| [10 · Đánh giá bản phát hành](10-project.md) | Bản mới đạt ngưỡng nhưng chậm hơn bản cũ, có nên phát hành? | So A/B, đưa khuyến nghị có giới hạn và viết ticket có thể tái hiện |

## Cách học trong 60–90 phút

1. Đọc tình huống và viết một câu dự đoán trước khi chạy. Ví dụ “Nếu đổi Loop Count từ 1 thành 3, tôi sẽ thấy ba dòng cùng tên thread”.
2. Chỉ đổi một yếu tố. Ghi lại đầu vào, kỳ vọng, kết quả thực tế và chỗ trong JMeter giúp bạn xác minh.
3. Mở phần đáp án sau khi đã thử. Nếu kết quả khác, tìm lý do trước khi sửa.
4. Đọc **Ghi nhớ** ở cuối bài, đóng hướng dẫn rồi tự làm câu kiểm tra. Chỉ chuyển bài khi giải thích được lựa chọn của mình.

Dành cho manual tester. Cần biết mở terminal, đọc JSON và HTTP cơ bản. Nếu mới hoàn toàn, đọc [Postman 01](../postman/01-api-http.md) và [Postman 04](../postman/04-postman-assertion.md). Có thể học độc lập với Playwright. [Postman 07](../postman/07-postman-api-automation.md) giúp bạn nhìn ra cách nối request tương tự Postman. Không cần viết Java.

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

**Quy tắc chạy** — Dùng dữ liệu giả, môi trường được phép, thống nhất giới hạn và người có quyền dừng. API công cộng ở bài Postman chỉ dùng luyện chức năng. Tuyệt đối không chạy tải lên đó. Không gửi JTL, token hoặc log thật cho AI.

[Apache JMeter overview](https://jmeter.apache.org/) · [Hướng dẫn sử dụng](https://jmeter.apache.org/usermanual/index.html)
