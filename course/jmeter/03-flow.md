# 03 · Kiểm tra ba khách mà không phải nhập lại từng người

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-03) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Hôm qua em đã kiểm tra cho một khách. Hôm nay hãy thử với ba khách khác nhau. Mỗi người phải mở đúng lịch sử của mình. Có cách nào để khỏi sửa bằng tay sau mỗi lần chạy không?

### Phân tích đề bài

Bài 02 dùng sẵn thông tin của demo01. Nếu chỉ bấm chạy ba lần, bạn vẫn kiểm tra cùng một người. Trong bài này, mỗi lượt bắt đầu từ một dòng danh sách khách. Sau khi mở phiên, hệ thống cấp mã tạm gọi là **token**. Khi tra cứu phải gửi lại mã của chính lượt đó.

**Việc bạn sẽ tự làm được** — Cho JMeter lần lượt đọc ba mã khách, nhận mã phiên, dùng mã đó để tra cứu rồi so chủ tài khoản với tên khách ban đầu. Bạn phải chỉ được chỗ sai nếu khách thứ hai không xem được lịch sử.

**Chuẩn bị** — Mở Bank Lab như [bài 01](01-setup.md). Mở [users.csv](../../exercises/jmeter/data/users.csv) để xem danh sách. CSV là tệp bảng đơn giản. Ở đây bảng chỉ có một cột tên `user`. Dòng tiếp theo là demo01, rồi tới demo02.

**Hiểu cách JMeter điền dữ liệu** — Bạn có thể hình dung mẫu giấy có ô trống “Mã khách hàng”. `${user}` là chỗ trống đó. Ở lượt đầu, JMeter điền demo01. Ở lượt sau, cùng vị trí sẽ được điền demo02. Giá trị thay đổi theo lượt được gọi là **biến**.

| Dữ liệu đến từ đâu? | Ví dụ ở vòng thứ hai | Vì sao phải làm vậy? |
|---|---|---|
| CSV cung cấp `${user}` | `demo02` | Đây là người bạn định kiểm thử. Thay đầu vào theo từng lượt gọi là **tham số hóa** |
| Session nhận tên khách, cấp token | `{"token":"lab-demo02"}` | Giá trị này do server sinh ra. Ứng dụng thật có thể cấp token khác sau mỗi lần mở phiên |
| JSON Extractor đọc token, Header Manager gửi lại | `Authorization: Bearer lab-demo02` | Lấy dữ liệu từ phản hồi trước để dùng ở bước sau gọi là **correlation** |
| Assertion so owner với `${user}` | Mong đợi `demo02` | Kiểm bằng đầu vào độc lập. Nếu lấy chính owner trả về làm kỳ vọng thì không bắt được lỗi sai khách |

<details>
<summary>Nếu đã dùng Postman, mở để so cách làm hai bên</summary>

| Đã học ở Postman | Dùng trong JMeter |
|---|---|
| Collection và Runner | Test Plan, Thread Group, vòng lặp |
| Data file | CSV Data Set Config |
| Post-response lưu giá trị | JSON Extractor dưới request nguồn |
| `{{token}}` | `${token}` thuộc thread hiện tại |
| Test script | Response Assertion và JSON Assertion |

</details>

## 1. Đọc dữ liệu (10 phút)

Chọn **File → New**, lưu sớm vào `exercises/jmeter/my-work/flow.jmx` để JMeter tìm CSV theo vị trí file. Thêm Thread Group như bài 01 với 1 thread và 1 vòng. Đặt **Action after a Sampler error → Start Next Thread Loop** để không dùng phiên sai khi bước đầu thất bại. Thêm View Results Tree lúc gỡ lỗi.

Chuột phải Thread Group → **Add → Config Element → CSV Data Set Config**. Mỗi vòng đọc một dòng. Mở CSV và nhìn dòng đầu tiên để hiểu cách JMeter đặt tên biến.

| Ô | Giá trị dùng ở đây | Khi nào thay đổi? |
|---|---|---|
| Filename | `../data/users.csv` | `..` đi từ my-work lên jmeter. Nếu chuyển JMX sang thư mục khác, kiểm tra lại đường dẫn |
| Variable Names | Để trống | File có tiêu đề `user` nên JMeter dùng nó làm tên biến. File không có tiêu đề thì tự khai báo tên cột |
| Delimiter / File encoding | Dấu phẩy / UTF-8 | Chọn theo dấu phân cách và bảng mã của file |
| Sharing mode | All threads | Cả nhóm đọc chung danh sách. Nếu chọn Current thread, mỗi thread có thể bắt đầu lại từ demo01 |
| Recycle on EOF / Stop thread on EOF | True / False | Cho phép vòng lại khi hết dữ liệu đọc. Nếu mỗi tài khoản chỉ dùng một lần, đặt False / True để dừng thread khi hết dòng |

**Liên hệ bài 02** — Với năm ca độc lập, chọn Continue để xem đủ năm kết quả. Ở đây History cần phiên hợp lệ. Nếu Session lỗi, Start Next Thread Loop bỏ qua History của lượt đó để tránh báo thêm một lỗi 401 do thiếu phiên.

## 2. Mở phiên (15 phút)

1. Thêm HTTP Request **01 Session** (mở phiên làm việc). Dùng cùng protocol, host và port bài 01. Chọn phương thức **POST** và điền Path `/session`. Ở đây cần gửi tên khách lên để hệ thống tạo phiên. Đây là lý do dùng POST theo quy định của Bank Lab. Tab **Body Data** nhập `{"user":"${user}"}`. Thêm HTTP Header Manager con có `Content-Type` = `application/json`.
2. Chạy một lượt. Response phải có `{"token":"lab-demo01"}` nếu đọc dòng đầu.
3. Chuột phải request → **Add → Post Processors → JSON Extractor**. Điền Names of created variables = `token`, JSON Path expressions = `$.token`, Match No. = `1`, Default Values = `MISSING`.
4. Thêm assertion HTTP 200 và JSON `$.token` bằng `lab-${user}`. Quy tắc token này chỉ có trong simulator. Trên dự án thực tế, kiểm sự tồn tại và định dạng theo hợp đồng.

**Đọc bốn ô của Extractor** — `token` là tên biến sẽ lưu, `$.token` là vị trí cần đọc trong JSON, `1` chọn kết quả khớp đầu tiên, `MISSING` là dấu hiệu dễ nhận ra khi không tìm thấy. Không gõ `${token}` vào ô đặt tên. Cú pháp đó dùng ở nơi **đọc lại** biến.

**Dễ nhầm** — Body Data mang dữ liệu gửi lên, Content-Type báo cho server cách đọc phần thân đó. Extractor sao chép giá trị sau khi có phản hồi. Assertion đánh giá đúng sai. Một Extractor đọc được token vẫn chưa chứng minh token thuộc đúng người.

## 3. Đọc lịch sử (15 phút)

Thêm HTTP Request **02 History** cùng cấp và sau Session, cùng địa chỉ máy chủ và cổng như bước mở phiên. GET `/history?size=10`. Header con `Authorization` = `Bearer ${token}`, có một khoảng trắng sau Bearer. Gắn HTTP 200, JSON `$.owner` = `${user}`, `$.count` = `10`, `$.items[0].id` = `${user}-1`.

Thêm **Timer → Constant Timer** dưới riêng History, Thread Delay = 300 ms (0,3 giây). Khoảng nghỉ này mô phỏng khách đọc màn hình trước khi bấm xem lịch sử. Timer chờ trước sampler trong phạm vi của nó. Đặt ở cấp Thread Group thì cả hai request đều chờ. Thời gian chờ này ảnh hưởng số lượt mỗi giây, nằm ngoài elapsed của HTTP request.

## 4. Kiểm tra từng lượt và tìm chỗ sai (20 phút)

- Chạy 1 thread × 3 vòng. Phải thấy 6 sample, từng cặp ứng với demo01, demo02, demo03. Sau đó thử 3 thread × 1 vòng. Ghép theo **Thread Name** vì thứ tự hoàn thành có thể xen kẽ.
- Trước khi sửa gì, quay về 1 thread, 1 vòng. Nếu Session vẫn trả token đúng nhưng Extractor tìm nhầm trường, bạn dự đoán request nào đỏ?
- Đổi JSON Path trong Extractor thành `$.accessToken`. Quan sát Session vẫn trả đúng token, còn Request của History gửi Bearer MISSING và nhận 401. Thử **Sampler → Debug Sampler** sau Session để xem biến giả trong View Results Tree. Xóa Debug Sampler sau khi sửa.
- Trả đường dẫn về `$.token` và chạy lại từ đầu. Nếu thấy `${user}` nguyên văn, kiểm tra tiêu đề CSV, tên biến và thư mục file. Nếu bước mở phiên sai mà bước xem lịch sử vẫn chạy, xem lại thiết lập xử lý lỗi.
- So với [history.jmx](../../exercises/jmeter/solutions/history.jmx). Bản mẫu dùng `${__P(size,10)}` để đọc tham số CLI, mặc định 10. Khi mở GUI trên máy học viên, có thể khởi động bằng `jmeter -Jhost=100.106.186.86` để dùng máy chủ lớp qua VPN. Nếu tự chạy Bank Lab, mở `jmeter` như bình thường.

**Nộp bài** — Lưu tệp `flow.jmx`. Tạo bảng ba dòng, mỗi khách một dòng. Ghi tên người dùng ảo (Thread Name), khách dự định kiểm tra (user), chủ lịch sử thực nhận (owner) và kết quả. Không chép mã phiên vào báo cáo.

**Gợi ý hỏi AI nếu cần** — “Một session trả HTTP 200 nhưng request kế nhận 401. Hãy hỏi tôi 3 câu để phân biệt lỗi trích xuất, phạm vi header và dữ liệu.”

## Ghi nhớ sau bài 03

- Dữ liệu biết trước nằm trong CSV. Giá trị chỉ có sau khi server trả lời cần Extractor. Quy tắc đúng sai cần Assertion.
- Token của khách nào phải theo đúng thread và lượt của khách đó. Khi lỗi 401, xem header thực gửi rồi lần ngược tới biến và phản hồi Session.

**Tự kiểm** — API tạo đơn trả `{"orderId":"A92"}`. Bước tiếp theo gọi `GET /orders/A92`. Bạn sẽ lấy ID từ CSV hay từ đâu?

<details>
<summary>Đối chiếu cách làm</summary>

Đặt JSON Extractor dưới request tạo đơn, tên biến `orderId`, đường dẫn `$.orderId`. Dùng `/orders/${orderId}` ở GET. Kiểm thêm mã khách hoặc số tiền từ dữ liệu đầu vào để biết có trả đúng đơn.

</details>

[CSV và JSON Extractor](https://jmeter.apache.org/usermanual/component_reference.html) · [Bài 04 →](04-workload.md)
