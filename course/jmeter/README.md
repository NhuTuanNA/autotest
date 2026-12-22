# Học JMeter qua nghiệp vụ tra cứu lịch sử giao dịch

Dành cho bạn đã quen kiểm thử nghiệp vụ ngân hàng và mới bắt đầu dùng công cụ tự động. Bạn không cần biết lập trình. Trong khóa này, bạn đóng vai người kiểm thử chức năng **xem lịch sử giao dịch** trên một hệ thống ngân hàng giả lập tên là **Bank Lab**. Mọi tài khoản và giao dịch đều là dữ liệu giả.

Khi kiểm thử bằng tay, bạn đăng nhập, bấm xem lịch sử rồi đối chiếu từng dòng với kết quả mong đợi. Khi dùng JMeter, bạn mô tả những yêu cầu mà ứng dụng gửi đến hệ thống và quy tắc đối chiếu. JMeter có thể gửi lại các yêu cầu đó cho nhiều khách ảo. Bạn sẽ đo thời gian dịch vụ trả lời. Thời gian điện thoại vẽ xong màn hình cần được kiểm tra riêng.

**[Bắt đầu bài 01](01-setup.md)** · [Tra thuật ngữ và ghi chú](notes.md) · [Cách mở Bank Lab](../../exercises/jmeter/README.md) · [Mẫu báo cáo](report.md)

## Học một bài theo thứ tự nào?

Trong dự án, **ticket** là phiếu ghi một việc cần làm hoặc một vấn đề cần xử lý. Đầu mỗi bài, phần **Tình huống và yêu cầu kiểm thử** chính là đề bài bạn nhận được từ trưởng nhóm hoặc bộ phận nghiệp vụ.

| Bước | Việc bạn làm | Ví dụ ở bài 02 |
|---|---|---|
| 1. Đọc đề bài | Nói lại bằng lời của mình ai đang làm gì và điều gì có thể sai | Khách A xem lịch sử nhưng có thể nhận nhầm giao dịch của khách B |
| 2. Phân tích yêu cầu | Viết kết quả mong đợi trước khi mở công cụ | Nếu đăng nhập bằng demo01, chủ lịch sử phải là demo01 |
| 3. Cấu hình JMeter | Làm theo phần hướng dẫn, đọc tác dụng của từng lựa chọn trước khi chọn | Để kiểm chủ tài khoản, chọn JSON Assertion, chỉ tới trường owner, bật kiểm giá trị |
| 4. Dự đoán rồi chạy thử | Chạy đúng một lượt, sau đó thay một yếu tố để xem phép kiểm có phát hiện sai lệch không | Đổi phiên sang demo02 nhưng giữ kỳ vọng demo01. Đoán điều kiện nào sẽ báo lỗi |
| 5. Đọc kết quả và giải thích | So yêu cầu đã gửi, dữ liệu thực nhận và điều kiện đã đặt. Thử tự giải thích rồi mới mở đáp án | Hệ thống trả lời thành công nhưng tên chủ không khớp kỳ vọng. Kiểm tra lại phiên đã gửi trước khi báo lỗi |
| 6. Tổng kết | Đọc **Ghi nhớ cuối bài**, đóng hướng dẫn và làm câu tự kiểm. Viết một điều sẽ áp dụng ở dự án | Lần sau, ngoài kiểm tra đã nhận được phản hồi, tôi sẽ đối chiếu đúng khách và đúng giao dịch |

**Khi nào có thể chuyển bài?** Khi bạn giải thích được vì sao chọn cấu hình đó, thay một giá trị thì kết quả thay đổi ra sao và sẽ dùng cách này cho tình huống nghiệp vụ nào. Không cần thuộc tên tất cả các ô trên màn hình.

## Lộ trình 10 bài

| Bài | Câu hỏi nghiệp vụ | Bạn sẽ tự làm được gì? |
|---|---|---|
| [01 · Kiểm tra kết nối](01-setup.md) | Dịch vụ đã sẵn sàng để thử chưa? | Gửi một yêu cầu, tìm câu trả lời và nhận biết mình gọi nhầm địa chỉ |
| [02 · Kiểm tra đúng dữ liệu](02-functional.md) | Có trả đúng lịch sử của khách và từ chối yêu cầu sai không? | Đặt quy tắc tự kiểm tra, thử cả dữ liệu hợp lệ và ngoài giới hạn |
| [03 · Đổi khách tự động](03-flow.md) | Ba khách có xem đúng lịch sử của từng người không? | Đọc danh sách khách và dùng đúng mã phiên của mỗi người |
| [04 · Xác định số lượt thử](04-workload.md) | Có 1.000 khách thì cần mô phỏng bao nhiêu người cùng lúc? | Hỏi thêm số liệu giờ cao điểm và đo tốc độ khi ít người dùng |
| [05 · Kiểm thử giờ cao điểm](05-load.md) | Khi đông khách, hệ thống còn đáp ứng đủ nhanh không? | Đánh giá thời gian chờ, số lỗi và số lượt xem thành công mỗi giây |
| [06 · Đợt ưu đãi](06-spike.md) | Hết cao điểm khi nào dịch vụ ổn định? Có cấp trùng phiếu ưu đãi không? | Tạo đợt tăng khách đột ngột và thử năm người cùng nhận phiếu cuối |
| [07 · Tra cứu cuối ca](07-soak.md) | Chậm do hoạt động lâu hay do trang có nhiều dòng? | Tách hai khả năng và đo riêng từng khả năng |
| [08 · Đọc báo cáo](08-analysis.md) | Vì sao thời gian trung bình tốt mà vẫn có khách chờ lâu? | Đối chiếu báo cáo với từng lần gọi và phát hiện kết quả bất thường |
| [09 · Tự tạo kịch bản](09-transfer.md) | Khi chuyển từ 10 sang 50 dòng, dữ liệu có còn đúng khách không? | Tự tạo ba bước kiểm thử và dùng lại cấu hình chung |
| [10 · Quyết định phát hành](10-project.md) | Có nên cho khách dùng bản mới chưa? | So hai phiên bản và viết đề xuất có số liệu cho trưởng nhóm |

**Gợi ý cho người mới** — Học từ bài 01 đến 03 bằng giao diện trước. Từ bài 04, bạn sẽ dùng thêm lệnh có sẵn để chạy lặp lại và lưu báo cáo. Mỗi bài khoảng 60–90 phút. Nếu chưa quen cách đọc dữ liệu, có thể xem [Postman 01](../postman/01-api-http.md) và [Postman 04](../postman/04-postman-assertion.md) khi cần.

## Bank Lab của lớp

> Bank Lab ready at http://100.106.186.86:18080/health

Mở [trang kiểm tra kết nối](http://100.106.186.86:18080/health) từ máy học viên sau khi kết nối VPN của lớp. Nếu thấy `"status":"UP"`, bạn có thể dùng server chung. [Tải Tailscale](https://tailscale.com/download) nếu lớp dùng Tailscale và bạn đã được cấp quyền.

**Không kết nối được?** [Tải bộ lab](https://github.com/NhuTuanNA/autotest/archive/refs/heads/course-v1.zip), [cài Node.js LTS](https://nodejs.org/en/download) rồi [tự chạy Bank Lab trên máy cá nhân](../../exercises/jmeter/README.md#chạy-nhanh-trên-một-máy). Cách này không cần VPN. [Bài 01](01-setup.md) hướng dẫn cài JMeter và chọn đúng IP.

## Tra cứu sau khi thực hành · Tên các loại kiểm thử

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

Nếu cần kiểm tra thao tác bấm nút hoặc nội dung hiển thị trên màn hình, xem [khóa Playwright](../playwright/README.md). [Phần mở rộng](09-transfer.md) hướng dẫn cách chuyển sang dự án khác. Lab chính dùng HTTP/JSON.

**Quy tắc chạy** — Dùng dữ liệu giả, môi trường được phép, thống nhất giới hạn và người có quyền dừng. API công cộng ở bài Postman chỉ dùng luyện chức năng. Tuyệt đối không chạy tải lên đó. Không gửi JTL, token hoặc log thật cho AI.

[Apache JMeter overview](https://jmeter.apache.org/) · [Hướng dẫn sử dụng](https://jmeter.apache.org/usermanual/index.html)
