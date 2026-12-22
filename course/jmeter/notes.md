# JMeter · Ghi chú để tra khi thực hành

[Mục lục](README.md) · [Bank Lab](../../exercises/jmeter/README.md) · [Mẫu báo cáo](report.md)

## Từ thường gặp khi học JMeter

Bạn chỉ cần tra khi gặp từ mới. Tên tiếng Anh được giữ lại để bạn nhận ra đúng ô trên màn hình.

| Từ trên bài hoặc màn hình | Hiểu theo nghiệp vụ ngân hàng |
|---|---|
| Ticket | Phiếu giao việc. Trong khóa này, đó là đề bài ở đầu buổi. Khi phát hiện lỗi, nhóm có thể tạo một phiếu khác để theo dõi cách sửa |
| API, URL | API quy định ứng dụng có thể yêu cầu dịch vụ làm gì và trao đổi dữ liệu thế nào. URL là địa chỉ cụ thể để gửi yêu cầu |
| Request, response | Yêu cầu tra cứu gửi đi và câu trả lời nhận về |
| HTTP, response code | HTTP là cách ứng dụng trao đổi với dịch vụ. Mã HTTP cho biết kết quả xử lý lần gọi. Vẫn cần kiểm tra nội dung nghiệp vụ |
| JSON, JSON Path | Dữ liệu có tên trường và giá trị. Ví dụ `{"owner":"demo01"}`. Đường dẫn `$.owner` chỉ nơi cần đọc tên chủ |
| Session, token | Phiên làm việc và mã dùng để nhận ra phiên. Trong Bank Lab, mỗi lần mở phiên trả về một mã giả |
| Thread, loop, sample | Một người dùng ảo, một vòng thực hiện các bước và một kết quả được ghi lại. Một vòng có thể tạo nhiều kết quả |
| Assertion, PASS, FAIL | Điều kiện đối chiếu, kết quả đạt, kết quả không đạt. Cần tìm nguyên nhân trước khi báo lỗi cho đội phát triển |
| CSV, JMX, JTL | Tệp bảng dữ liệu, tệp kịch bản JMeter, tệp kết quả chi tiết. Trong bài thực hành, JTL cũng được lưu dạng bảng CSV |
| GUI, CLI, Terminal | GUI là giao diện bấm chọn. CLI là cách chạy bằng lệnh. Terminal là cửa sổ để nhập lệnh |
| Host, port, path | Máy chủ cần đến, cổng dịch vụ và đường dẫn chức năng. Với máy lớp là `100.106.186.86`, `18080` và `/health` |
| Dashboard, log | Báo cáo tổng hợp và nhật ký hoạt động dùng để tìm nguyên nhân khi có sự cố |
| ms, p95, OK/s | 1 giây = 1.000 mili giây. p95 của lab là mốc thời gian mà ít nhất 95% lượt thành công hoàn tất trong đó. OK/s là số lượt thành công trung bình mỗi giây |

## 1. Chọn thành phần theo việc cần làm

| Khi bạn muốn… | Chọn gì? | Điều cần nhớ |
|---|---|---|
| Mô phỏng người dùng | [Thread Group](01-setup.md) | Threads là số người ảo. Ramp-up phân bố lúc bắt đầu. Loop Count là số vòng mỗi người |
| Gọi một API | [HTTP Request](01-setup.md) | Method và Path theo tài liệu API. Parameters cho tham số, Body Data cho nội dung như JSON |
| Xem điều đã xảy ra | [View Results Tree](01-setup.md) | Request để xem dữ liệu gửi, Response data để đọc nội dung nhận, Sampler result để xem mã và thời gian |
| Kiểm mã HTTP | [Response Assertion](02-functional.md) | Chọn Response Code và Equals khi chỉ một mã được phép. Chỉ dùng Ignore Status ở assertion đầu của ca mong đợi lỗi HTTP |
| Kiểm dữ liệu | [JSON Assertion](02-functional.md) | JSON Path xác định trường. Bật Additionally assert value khi cần đúng giá trị. Dùng `[0]` cho phần tử đầu |
| Đổi khách giữa các lượt | [CSV Data Set Config](03-flow.md) | Biết trước dữ liệu đầu vào. Quyết định có được dùng lại khi hết file không |
| Lấy ID hoặc token vừa sinh | [JSON Extractor](03-flow.md) | Đặt dưới request trả dữ liệu. Lấy `$.token`, lưu tên `token`, đọc bằng `${token}` |
| Gửi thông tin phiên | [HTTP Header Manager](03-flow.md) | Gắn `Authorization: Bearer ${token}` đúng phạm vi các bước cần phiên |
| Mô phỏng người dùng dừng để đọc | [Constant Timer](03-flow.md) | Chờ trước mỗi sampler trong phạm vi, đơn vị ms |
| Điều tiết số lần gọi | [Constant Throughput Timer](04-workload.md) | Mục tiêu theo phút. Kiểm tra đã chọn cho từng thread hay cả nhóm. Đo lại tốc độ thực |
| Cho nhiều người cùng thực hiện một bước | [Synchronizing Timer](06-spike.md) | Đặt dưới bước cần đồng bộ. Chọn đúng số người và thời gian chờ hữu hạn |
| Dùng chung địa chỉ, gom bước, đo hành trình | [Defaults và Controller](09-transfer.md) | Defaults đặt giá trị chung, Simple Controller gom các bước, Transaction Controller đo nhóm bước |

**Mẹo đặt vị trí** — Đọc câu “quy tắc này đúng cho những request nào?”. Chỉ Health cần `$.status` thì đặt assertion dưới Health. Hai GET cùng cần token thì nhóm chúng lại và đặt Header Manager trong nhóm đó.

## 2. Đọc một kết quả đúng cách

Giả sử nhận `HTTP 200` kèm `{"owner":"demo02","count":1}`. Bài kiểm mong đợi demo01.

| Điều đã kiểm | Kết quả | Điều còn có thể bỏ sót |
|---|---|---|
| Mã bằng 200 | PASS | Có thể sai người |
| Có trường owner | PASS | Có thể sai giá trị |
| Owner bằng demo01 | FAIL | Cần xem request dùng phiên nào trước khi báo lỗi |

Khi gặp lỗi, kiểm lần lượt **địa chỉ và đầu vào → phản hồi thật → điều kiện mong đợi → phạm vi áp dụng**. Thử lại với một khách trước khi chạy tải.

## 3. Trước khi báo đạt

| Câu hỏi | Cách kiểm |
|---|---|
| Đã chạy đúng phép thử chưa? | [Bài 04](04-workload.md). Xem host, mode, file JMX, số người, nhịp nghỉ, dữ liệu, thời lượng và biểu đồ thread thực tế |
| Tốc độ và số lỗi có cùng đạt? | [Bài 05](05-load.md). Tính lỗi = lượt lỗi / tổng lượt × 100%. OK/s = lượt thành công / số giây. p95 của lab là phần tử thứ `0,95 × số lượt thành công` (làm tròn lên) sau khi xếp thời gian từ nhỏ đến lớn, đếm từ 1 |
| Hết đỉnh tải đã ổn định chưa? | [Bài 06](06-spike.md). So cùng một nhãn trước, trong, sau đỉnh và kiểm nhiều khoảng liên tiếp |
| Có thay đổi hai yếu tố cùng lúc không? | [Bài 07](07-soak.md). Giữ cỡ trang khi đo độ bền. Giữ thời lượng và tải khi so cỡ trang |
| Kết luận dựa trên gì? | [Bài 08](08-analysis.md) và [bài 10](10-project.md). Ghi cửa sổ, số mẫu, cách lọc, tiêu chí, kết quả và giới hạn. Nếu không có mẫu thành công, p95 thành công không xác định |

## 4. Mẫu ghi chép sau mỗi lần thử

Sao chép năm dòng dưới vào sổ cá nhân. Mỗi dòng chỉ cần một câu.

- Tôi đang kiểm tra điều gì?
- Tôi chọn thành phần nào, đặt dưới đâu và vì sao?
- Tôi dự đoán điều gì khi thay một giá trị?
- Tôi thực sự thấy gì, ở tab hoặc cột nào?
- Lần sau gặp vấn đề tương tự, tôi sẽ làm gì trước?

**Ví dụ của bài 02** — “Tôi muốn phát hiện trạng thái DOWN dù HTTP là 200. Tôi đặt JSON Assertion dưới Health. Tôi dự đoán chỉ kiểm sự tồn tại sẽ bỏ lọt giá trị sai. Khi tôi đổi kỳ vọng từ UP sang DOWN, Response data vẫn là UP nhưng assertion thất bại. Lần sau tôi sẽ ghi rõ giá trị cần kiểm trước khi chọn ô.”
