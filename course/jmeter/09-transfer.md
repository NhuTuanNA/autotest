# 09 · Tự tạo kịch bản cho khách thay đổi số dòng lịch sử

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-09) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Khách mở lịch sử và thấy 10 giao dịch. Khách chọn xem 50 giao dịch để đối chiếu thêm. Cả hai lần phải đúng tài khoản và khách không phải đăng nhập lại. Em chuẩn bị kịch bản này cho lần kiểm thử tới nhé.

### Phân tích đề bài

Một lượt sử dụng có ba bước. Mở phiên một lần, đọc 10 dòng rồi đọc 50 dòng. Hai lần đọc dùng cùng mã phiên, nhưng số dòng và giao dịch cuối cần kiểm lại khác nhau. Bạn phải quyết định cấu hình nào dùng chung và điều kiện nào đặt riêng.

**Việc bạn sẽ tự làm được** — Tự tạo kịch bản từ trang trống. Cho hai người chạy hai vòng, giải thích vì sao có 12 lần gọi và kiểm xem khi đổi máy chủ có bước nào còn gọi máy cũ không.

**Chuẩn bị** — Server Bank Lab, [CSV giả](../../exercises/jmeter/data/users.csv) và một Test Plan trống. Dùng `exercises/jmeter` làm thư mục làm việc. Phần chính vẫn chạy trên Bank Lab. Với dự án thật, bài này chỉ yêu cầu chuẩn bị kế hoạch cho môi trường thử trước phát hành (staging).

| Thành phần | Khi nào cần? | Nếu dùng sai vị trí thì sao? |
|---|---|---|
| HTTP Request Defaults | Nhiều API cùng máy chủ, cổng, giao thức hoặc timeout | Sampler có sẵn host riêng có thể tiếp tục gọi máy cũ dù đã đổi Defaults |
| Simple Controller | Gom hai bước đọc vào cùng phạm vi để dùng chung header hoặc timer | Để Authorization dưới cả Thread Group sẽ gửi cả vào bước mở phiên |
| Transaction Controller | Cần thêm thời gian cho cả hành trình có nhiều bước | Đếm cả kết quả tổng và từng request như các HTTP riêng sẽ làm số lượt cao giả tạo |
| HTTP Cookie Manager | Server trả cookie để duy trì phiên | Không tự tạo header Bearer thay cho token trong JSON của lab |

## 1. Một lần đăng nhập, hai lần xem lịch sử (30 phút)

Từ file trống, dựng luồng **mở phiên → đọc 10 giao dịch → đọc 50 giao dịch** cho cùng một khách. Đăng nhập một lần trong mỗi vòng. Đặt tên cố định `01 Session`, `02 Page10`, `03 Page50`. Không đặt tên sampler theo mã khách, tránh hàng trăm dòng trong báo cáo.

1. Đặt **Config Element → HTTP Request Defaults** dưới Test Plan, protocol http, host IP lab, port 18080, Connect Timeout 2000 ms và Response Timeout 3000 ms trong Advanced. Bỏ trống các trường tương ứng ở sampler để dùng giá trị chung.
   - **Connect Timeout** giới hạn thời gian chờ kết nối. **Response Timeout** giới hạn mỗi lần đợi phản hồi. Với dữ liệu chia nhiều phần, tổng thời gian vẫn có thể lớn hơn con số này.
   - Các giá trị 2.000 và 3.000 ms giúp tránh chờ quá lâu trong lab. Yêu cầu p95 ≤ 250 ms vẫn được đánh giá riêng. Một phản hồi mất 800 ms có thể chưa timeout nhưng vẫn là mẫu chậm.
2. Thêm CSV, Session và extractor như bài 03. Thêm **Logic Controller → Simple Controller** tên Read, chuyển hai GET vào đó. Đặt Header Manager dùng token ở Read để chỉ áp dụng cho hai GET.
3. Kiểm đúng owner, count và phần tử cuối của từng trang. Thêm timer 300 ms ở Read. Đổi cố ý Page50 thành size 49 để thấy lỗi rồi sửa.
4. Chạy 2 thread × 2 vòng. Kỳ vọng 12 sample và 4 lần mở phiên. Nếu cần đo cả hành trình, thử **Transaction Controller** trên bản sao và ghi rõ có tính timer hay không. Tách sample tổng khỏi tổng HTTP để tránh đếm hai lần.
5. Lưu `my-work/pages.jmx`. Tắt listener nặng. Chạy `jmeter -n -t my-work/pages.jmx -l results/pages.jtl -e -o results/pages-html` sau khi đã tạo results. Đặt tên mới nếu chạy lại.

**Tự kiểm tra phạm vi** — Mở View Results Tree ở lần chạy nhỏ. Trong tab Request, xác nhận Session có Content-Type, hai GET có Authorization và dùng đúng host. Với Page10 kiểm `$.items[9].id`, với Page50 kiểm `$.items[49].id`. Cả hai dùng cùng khách trong một vòng. Đặt timer dưới Read nghĩa là có hai lần chờ 300 ms cho mỗi vòng. Nếu chỉ muốn dừng giữa hai lần đọc, chuyển nó xuống Page50.

## 2. Chuẩn bị cho môi trường thử của dự án (20 phút)

Lấy một request đã được duyệt từ Postman hoặc đặc tả API. Điền bảng trước khi xin lịch chạy tải:

| Câu hỏi | Cần ghi |
|---|---|
| Chạy ở đâu, ai duyệt, ai dừng? | Địa chỉ máy chủ thử nghiệm, khung giờ, giới hạn, người vận hành và điều kiện dừng |
| Đầu vào là gì? | Method, path, query, header, JSON, tài khoản thử, quy trình tạo và dọn dữ liệu |
| Hệ thống nhận ra khách đã đăng nhập bằng cách nào? | Nếu dùng mã phiên như Bank Lab, xem bài 03. Nếu dùng cookie (thông tin máy chủ yêu cầu lưu và gửi lại), dùng HTTP Cookie Manager |
| Cách dùng có giống khách thật không? | Tỷ lệ mỗi thao tác, số lượt trong một phút, thời gian nghỉ, số dòng mỗi trang, có thử lại khi lỗi không |
| Tiêu chí là gì? | Ngưỡng từng API, cửa sổ đo, tỷ lệ thành công, thông lượng, yêu cầu đúng dữ liệu |
| Cần đội kỹ thuật hỗ trợ gì? | Ai theo dõi tình trạng máy chủ, bộ nhớ, kết nối dữ liệu và nhật ký lỗi trong giờ thử? |

Tạo JMX riêng cho dự án, dùng biến cho host và dữ liệu thử. So một lượt với Postman trước khi tăng tải. Loại token thật, cookie, mật khẩu và dữ liệu nhạy cảm khỏi Git, ảnh và file kết quả. Với thao tác ghi, xác định khóa chống trùng và dọn dữ liệu trước khi lặp. Công cụ `run.js` chỉ dành cho Bank Lab.

<details>
<summary>Đọc thêm khi dự án có dịch vụ khác ngoài Bank Lab (không bắt buộc)</summary>

### Khi hệ thống dùng công nghệ khác

| Đích | Thành phần và bài thử một lượt | Xác minh |
|---|---|---|
| SOAP qua HTTP | HTTP Request POST, Body Data là XML mẫu đã được duyệt. Header theo WSDL, SOAPAction nếu dịch vụ yêu cầu | XPath2 Assertion trên giá trị nghiệp vụ và kiểm SOAP Fault |
| Database thử | Đặt JDBC driver phù hợp vào lib, mở lại JMeter. Thêm JDBC Connection Configuration, đặt pool alias `labdb`, URL và tài khoản chỉ đọc. JDBC Request dùng cùng alias, Select Statement `SELECT 1 AS ok` nếu DB hỗ trợ | Kiểm 1 dòng, đối chiếu độ trễ với API, ghi kích thước pool |
| Hàng đợi JMS | Dùng thư viện và cấu hình JNDI của môi trường thử. Dùng JMS Publisher gửi một thông điệp có ID, JMS Subscriber đọc từ queue thử | Đối chiếu ID, số nhận, timeout. Thời gian gửi xong chưa cho biết thời điểm xử lý xong |

Các bài mở rộng cần hệ thống riêng của dự án. Simulator chỉ cung cấp HTTP.

</details>

**Nộp bài** — Tệp kịch bản tự viết, kết quả 12 lần gọi và bảng chuẩn bị cho môi trường thử.

**Gợi ý hỏi AI nếu cần** — “Hãy review phạm vi cookie, token và timer của cây test này, sau đó đặt 3 câu hỏi về tính đại diện của dữ liệu.”

## Ghi nhớ sau bài 09

- Dùng Defaults để sửa thông tin dùng chung ở một nơi. Đặt header hoặc timer ở phạm vi nhỏ nhất bao gồm các request cần dùng.
- Mỗi chỉ số phải có đơn vị rõ ràng. Một hành trình trong bài này gồm ba lần gọi HTTP và hai lần chờ.

**Tự kiểm** — Đã đổi host trong Defaults sang máy B, Session và Page10 đều tới B, riêng Page50 vẫn đến máy A. Nên kiểm gì đầu tiên?

<details>
<summary>Đáp án</summary>

Mở Page50 và xem có điền cứng Server Name or IP hoặc URL đầy đủ trong Path không. So địa chỉ thực ở tab Request. Bỏ giá trị riêng nếu muốn kế thừa Defaults, rồi chạy lại một vòng trước khi đo tải.

</details>

[Component Reference](https://jmeter.apache.org/usermanual/component_reference.html) · [Bài 10 →](10-project.md)
