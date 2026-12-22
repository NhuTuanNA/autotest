# 02 · Kiểm tra tự động xem lịch sử có đúng khách không

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-02) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Khách hàng A đăng nhập, chọn xem một giao dịch gần nhất. Bộ phận nghiệp vụ muốn chắc rằng giao dịch hiện ra đúng là của A. Nếu khách yêu cầu số dòng vượt giới hạn, hệ thống cũng phải từ chối đúng lý do.

### Phân tích đề bài

Khi kiểm tra bằng tay, bạn sẽ đối chiếu khách đang đăng nhập với tên chủ tài khoản và nội dung giao dịch. Trên Bank Lab, khách A có mã `demo01`. Tình huống này có thể sai dù hệ thống báo đã xử lý xong. Vì vậy cần kiểm riêng mã phản hồi, chủ tài khoản và nội dung trả về.

**Việc bạn sẽ tự làm được** — Biến từng điều bạn sẽ kiểm bằng mắt thành một quy tắc để JMeter tự báo đạt hoặc không đạt. Quy tắc đó gọi là **assertion**. Ta sẽ thử trên kết quả quen thuộc ở bài 01 trước, rồi áp dụng cho lịch sử giao dịch.

**Hai từ sẽ gặp trên màn hình** — PASS nghĩa là đạt các điều kiện bạn đã đặt. FAIL nghĩa là có ít nhất một điều kiện không đạt hoặc lần gọi gặp lỗi. Đầu tiên hãy cố tình tạo một lần FAIL để biết JMeter có thực sự kiểm tra điều bạn muốn hay chưa.

Mở `my-work/first.jmx`, lưu bản sao thành `my-work/checks.jmx`. Giữ yêu cầu Health, một người dùng ảo, một vòng và mục xem kết quả View Results Tree. Nếu chưa có file, dùng [starter](../../exercises/jmeter/starter/health.jmx), chỉnh IP theo [bài 01](01-setup.md) rồi thêm listener. Trước mỗi lần chạy, dùng **Run → Clear All**.

## 1. Tập đặt hai điều kiện trên chức năng đã làm ở bài 01

Yêu cầu là “Gọi Health phải nhận HTTP 200 và trạng thái dịch vụ phải là UP”. Chạy Health một lần, nhìn **Sampler result** và **Response data** để tìm hai giá trị đó.

| Muốn biết | Giá trị thực tế lấy ở đâu? | Kỳ vọng lấy từ đâu? | Công cụ |
|---|---|---|---|
| Server có trả đúng mã HTTP? | Response code trong Sampler result | Hợp đồng API yêu cầu `200` | Response Assertion |
| Dịch vụ có sẵn sàng? | Trường `status` trong JSON | Yêu cầu nghiệp vụ quy định `UP` | JSON Assertion |

**Nguyên tắc** — Viết điều bạn mong đợi trước khi xem kết quả. Nếu cứ lấy giá trị API vừa trả về làm kỳ vọng, bạn có thể vô tình xác nhận cả một lỗi.

### 1A. Kiểm tra đúng mã HTTP (10 phút)

**Mã HTTP** là số mà dịch vụ gửi kèm câu trả lời. Trong Bank Lab, 200 nghĩa là tra cứu thành công, 400 là thông tin gửi lên không hợp lệ, 401 là thiếu hoặc sai thông tin xác nhận phiên. Đây là mã của lần gọi dịch vụ. Trên dự án ngân hàng, bạn có thể còn phải kiểm tra mã kết quả nghiệp vụ riêng trong nội dung trả về.

Chuột phải **Health → Add → Assertions → Response Assertion**. Đặt tên `Health phải trả 200`. Chọn như sau.

| Mục trên màn hình | Chọn gì? | Vì sao? Khi nào chọn khác? |
|---|---|---|
| Field to Test | **Response Code** | Bạn muốn đọc mã HTTP. Chọn Text Response khi cần tìm chữ trong nội dung phản hồi, ví dụ một thông báo dạng văn bản |
| Pattern Matching Rules | **Equals** | Mã phải đúng từng ký tự. **Substring** chỉ yêu cầu có một đoạn chữ. **Matches** dùng mẫu biểu thức chính quy cho toàn bộ giá trị, ví dụ chấp nhận một trong hai mã ở bài 06 |
| Patterns to Test | **Add** rồi nhập `200` | Đây là giá trị mong đợi. Nút Add thêm điều kiện, không gửi thêm request |
| Ignore Status | Để trống | Bài này mong đợi thành công. Ta cần JMeter giữ cả lỗi HTTP mặc định. Phần 3 sẽ thử trường hợp mong đợi 400 |

**Thử ngay** — Chạy với `200`, sau đó đổi riêng giá trị mong đợi thành `201`. Đoán mã HTTP server sẽ trả. Chạy lại, mở dòng đỏ hoặc mục assertion bị lỗi bên dưới Health, xem phần **Assertion result** rồi so với **Sampler result**.

<details>
<summary>Vì sao request đỏ nhưng vẫn thấy HTTP 200?</summary>

Request gửi đi không đổi. Server vẫn trả 200, trong khi chính bạn yêu cầu 201. Điều này chứng minh JMeter đang kiểm tra điều kiện bạn đặt. Trả kỳ vọng về 200 trước khi học tiếp.

</details>

### 1B. Kiểm tra có trường và kiểm tra đúng giá trị (10 phút)

Chuột phải **Health → Add → Assertions → JSON Assertion**. Đặt tên `Trạng thái dịch vụ`. **JSON** là cách viết dữ liệu thành từng cặp tên và giá trị. Bạn có thể đọc `"status":"UP"` như đọc cột “Trạng thái” có giá trị “Sẵn sàng”. JSON Path chỉ nơi JMeter cần tìm trong câu trả lời. Với `{"status":"UP","mode":"normal"}`, dấu `$` chỉ toàn bộ phản hồi và `.status` chọn trường status.

| Lần chạy | Assert JSON Path exists | Additionally assert value | Expected Value | Hãy đoán trước khi chạy |
|---|---|---|---|---|
| A | `$.status` | Tắt | Để trống | Có trường status không? |
| B | `$.status` | Bật | `DOWN` | Nếu tồn tại nhưng khác giá trị thì sao? |
| C | `$.status` | Bật | `UP` | Đã kiểm đủ yêu cầu chưa? |
| D | `$.state` | Tắt | Để trống | Nếu chọn nhầm tên trường thì sao? |

Để **Match as regular expression** tắt vì cần so chữ `UP` chính xác. Chỉ bật khi yêu cầu cho phép một mẫu, chẳng hạn mã giao dịch có tiền tố cố định và phần số thay đổi. Không cần **Expect null** vì mong đợi đây là chuỗi.

<details>
<summary>Đối chiếu bốn kết quả</summary>

A PASS vì trường tồn tại. B FAIL vì giá trị thực là UP. C PASS. D FAIL vì không có trường state. Nếu ngày mai server trả `{"status":"DOWN"}` kèm HTTP 200, A vẫn PASS nhưng C sẽ FAIL. Đây là lý do nên chọn C để kiểm tra dịch vụ sẵn sàng.

</details>

Khôi phục cấu hình C. Hai assertion nằm **dưới Health** vì chúng chỉ kiểm request này. Nếu chuyển JSON Assertion lên Thread Group, JMeter sẽ áp dụng nó cho cả History ở phần sau, dù History không trả trường status. [Xem bản Health hoàn chỉnh](../../exercises/jmeter/solutions/health.jmx).

## 2. Cùng HTTP 200, làm sao biết đang xem đúng tài khoản? (20 phút)

**Yêu cầu** — Khách demo01 xem một giao dịch. API phải trả lịch sử của demo01. Trước khi thao tác, hãy tự trả lời xem chỉ kiểm `count = 1` có phát hiện nhầm chủ không.

1. Chuột phải Health, chọn **Duplicate** để tạo bản sao trong cùng Thread Group, đặt tên **History**. Xóa JSON Assertion kiểm status ở bản sao. Giữ Response Assertion mã 200 và đổi tên cho đúng. Tạm **Disable** Health gốc để chỉ xem kết quả History.
2. Chọn **GET**, Path `/history`. Trong **Parameters** thêm Name `size` và Value `1`. Khi gọi GET, JMeter ghép thành `/history?size=1`. Tham số này cho server biết cần trả bao nhiêu dòng.
3. Chuột phải **History → Add → Config Element → HTTP Header Manager**. Thêm Name `Authorization`, Value `Bearer lab-demo01`. **Header** là thông tin đi kèm yêu cầu. Ở đây, `lab-demo01` là mã phiên thử (token) giúp Bank Lab biết khách nào đang tra cứu. Nhập nguyên giá trị, giữ một dấu cách sau Bearer. Không dùng mã phiên hoặc tài khoản ngân hàng thật. Đặt header dưới History để không gửi nó cho Health.
4. Bấm Start. Trong **Request**, kiểm tra URL và header thực gửi. Trong **Response data**, đối chiếu với ví dụ.

```json
{"owner":"demo01","count":1,"items":[{"id":"demo01-1","amount":10}]}
```

Đọc mẫu trên theo nghiệp vụ. `owner` là chủ lịch sử, `count` là số dòng hệ thống báo đã trả, `items` là danh sách các dòng. Mỗi dòng có mã giao dịch `id` và số tiền giả lập `amount`. Dấu ngoặc vuông cho biết đây là một danh sách.

Tạo ba JSON Assertion dưới History, mỗi điều kiện một tên để biết phần nào sai. Bật **Additionally assert value**, tắt regex như lần C.

| Tên | JSON Path | Expected Value | Lỗi muốn phát hiện |
|---|---|---|---|
| Đúng chủ | `$.owner` | `demo01` | Trả nhầm tài khoản |
| Đúng số lượng khai báo | `$.count` | `1` | Server báo số lượng khác yêu cầu |
| Đúng giao dịch đầu | `$.items[0].id` | `demo01-1` | Phần tử đầu thuộc khách khác. Mảng đếm từ 0 nên `[0]` là phần tử đầu tiên |

**Thử thay đúng một thứ** — Chạy lần đầu với demo01. Sau đó đổi header thành `Bearer lab-demo02`, giữ nguyên toàn bộ assertion. Viết dự đoán cho cả bốn điều kiện, kể cả mã HTTP, rồi chạy.

<details>
<summary>Hai điều kiện nào vẫn xanh? Có nên báo lỗi cho lập trình viên?</summary>

HTTP 200 và count = 1 vẫn đúng. Owner và ID đầu đổi thành demo02 và demo02-1, nên hai điều kiện này sai. Chính người thử đã đổi phiên khách hàng. Trong thí nghiệm này server trả đúng theo phiên nhận được. Chỉ báo lỗi sai chủ sau khi xác nhận request thực sự dùng phiên demo01 nhưng phản hồi lại thuộc demo02.

</details>

Khôi phục demo01. Chỉ kiểm owner và dòng đầu vẫn có thể bỏ sót giao dịch sai ở giữa danh sách. Hãy ghi rõ phạm vi mình đã kiểm.

## 3. Khi nào HTTP 400 lại là kết quả đúng? (20 phút)

Bank Lab cho phép số nguyên từ 1 đến 1.000. **Kiểm thử biên** chọn giá trị ngay trong và ngay ngoài giới hạn. **Ca âm** cố ý gửi dữ liệu sai để xác nhận API từ chối đúng lý do.

**Làm mẫu với size = 0**

1. Nhân bản History, đặt tên `Size 0`, đổi Parameters thành 0. Bỏ ba JSON Assertion dành cho thành công. Chạy một lần để quan sát HTTP 400 và `{"error":"invalid_size"}`.
2. Trong Response Assertion đầu tiên của Size 0, giữ **Equals**, thay giá trị trong **Patterns to Test** từ `200` thành `400`, vẫn để Ignore Status tắt. Chạy lại. JMeter mặc định coi 400 là lỗi HTTP, nên chỉ khớp mã vẫn chưa làm sample thành công.
3. Bật **Ignore Status** ở **Response Assertion đầu tiên của riêng Size 0**. Thêm JSON Assertion sau nó, kiểm `$.error` bằng `invalid_size`. Chạy lại, lúc này ca âm phải PASS.
4. Đổi kỳ vọng mã thành 403 để thấy FAIL rồi trả về 400. Thử đổi riêng lý do thành `session_required` để thấy FAIL một lần nữa. Khôi phục cả hai.

> **Lưu ý** — Ignore Status đặt lại trạng thái thành công trước khi kiểm điều kiện. Dùng nó ở assertion phía sau có thể xóa kết quả FAIL đã có. Chỉ dùng ở phép kiểm đầu tiên của ca cần chấp nhận lỗi HTTP dự kiến, kèm mã và nội dung cụ thể.

**Hoàn thiện bảng 5 ca** — Dùng History ở phần 2 làm ca nhỏ nhất và giữ Size 0 vừa làm. Tạo thêm 3 ca còn thiếu. Với 400 và 401, chỉ giữ assertion mã dự kiến có Ignore Status và assertion `$.error` tương ứng. Tổng cộng có 5 sampler đang bật. Chọn **Continue** trong Thread Group để ca độc lập sau vẫn chạy dù ca trước lỗi. Với ca cần phiên hợp lệ, giữ header demo01. Ghi thêm cột Thực tế và PASS/FAIL vào bản nộp.

| Ca | Size | HTTP mong đợi | JSON cần kiểm |
|---|---:|---:|---|
| Nhỏ nhất | 1 | 200 | `$.count` = 1 và `$.items[0].id` = demo01-1 |
| Lớn nhất | 1000 | 200 | `$.count` = 1000 và `$.items[999].id` = demo01-1000 |
| Quá nhỏ | 0 | 400 | `$.error` = invalid_size |
| Quá lớn | 1001 | 400 | `$.error` = invalid_size |
| Thiếu phiên | 10 | 401 | Tắt Header Manager của riêng ca này. `$.error` = session_required |

**Tự kiểm** — Lượt cuối phải thấy 5 sample, cả 5 PASS, trong đó có hai mã 400 và một mã 401. Nếu nhân bản ca âm để làm ca dương, nhớ tắt Ignore Status và thay các assertion cũ. Để riêng bộ ca âm khi đo tỷ lệ lỗi của tải thông thường.

## Ghi nhớ sau bài 02

- **Request** cho biết mình đã gửi gì. **Response** cho biết server đã trả gì. **Assertion** quyết định kết quả có đáp ứng yêu cầu không.
- Khi chỉ cần biết có trường, kiểm đường dẫn. Khi nghiệp vụ yêu cầu một giá trị, bật kiểm giá trị và so với kỳ vọng độc lập.
- Khi thấy FAIL, kiểm dữ liệu gửi đi và phép so trước khi kết luận ứng dụng sai.

**Nộp bài** — `checks.jmx`, bảng 5 ca và câu trả lời cho tình huống sau. API trả `{"owner":"demo02","count":1}` với HTTP 200, trong khi khách đăng nhập là demo01. Chỉ có hai assertion kiểm 200 và count. Kết quả JMeter hiện là gì? Bạn thêm phép kiểm nào?

<details>
<summary>Đáp án tự chấm</summary>

Cả hai điều kiện hiện có đều PASS. Thêm JSON Assertion kiểm `$.owner` bằng `demo01`. Khi chạy cho nhiều khách, cần lấy tên khách từ dữ liệu đầu vào của từng lượt. [Bài 03](03-flow.md) sẽ thay cả tên khách và token viết cố định bằng biến.

</details>

[Response Assertion](https://jmeter.apache.org/usermanual/component_reference.html#Response_Assertion) · [JSON Assertion](https://jmeter.apache.org/usermanual/component_reference.html#JSON_Assertion) · [Bài 03 →](03-flow.md)
