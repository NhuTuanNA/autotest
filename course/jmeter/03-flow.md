# 03 · Dựng luồng nhiều người dùng từ file trắng

**Ticket** — Thay token viết cứng bằng dữ liệu phiên của từng khách. Sau buổi này bạn phải chứng minh rằng request sau dùng đúng dữ liệu request trước. [Mục lục](README.md)

| Đã học ở Postman | Dùng trong JMeter |
|---|---|
| Collection và Runner | Test Plan, Thread Group, vòng lặp |
| Data file | CSV Data Set Config |
| Post-response lưu giá trị | JSON Extractor dưới request nguồn |
| `{{token}}` | `${token}` thuộc thread hiện tại |
| Test script | Response Assertion và JSON Assertion |

## 1. Đọc dữ liệu (10 phút)

Trong `my-work` tạo `flow.jmx`. Thêm Thread Group như bài 01. Đặt **Action after a Sampler error → Start Next Thread Loop** để không dùng phiên sai khi bước đầu thất bại. Thêm View Results Tree lúc gỡ lỗi.

Thêm **Config Element → CSV Data Set Config** dưới Thread Group. File `../data/users.csv` tính từ vị trí JMX. Để trống Variable Names để lấy tiêu đề `user`, delimiter dấu phẩy, encoding UTF-8, Recycle on EOF = True, Stop thread on EOF = False, Sharing mode = All threads. [Xem CSV](../../exercises/jmeter/data/users.csv). Mỗi vòng đọc một dòng. Khi quay vòng, cùng tài khoản có thể được dùng lại. Với giao dịch ghi, nên cấp dữ liệu riêng và dừng khi hết.

## 2. Mở phiên (15 phút)

1. Thêm HTTP Request **01 Session**. Dùng cùng protocol, host và port bài 01. Chọn POST `/session`. Tab **Body Data** nhập `{"user":"${user}"}`. Thêm HTTP Header Manager con có `Content-Type` = `application/json`.
2. Chạy một lượt. Response phải có `{"token":"lab-demo01"}` nếu đọc dòng đầu.
3. Chuột phải request → **Add → Post Processors → JSON Extractor**. Điền Names of created variables = `token`, JSON Path expressions = `$.token`, Match No. = `1`, Default Values = `MISSING`.
4. Thêm assertion HTTP 200 và JSON `$.token` bằng `lab-${user}`. Quy tắc token này chỉ có trong simulator. Trên dự án thực tế, kiểm sự tồn tại và định dạng theo hợp đồng.

## 3. Đọc lịch sử (15 phút)

Thêm HTTP Request **02 History** sau Session. GET `/history?size=10`. Header con `Authorization` = `Bearer ${token}`, có một khoảng trắng sau Bearer. Gắn HTTP 200, JSON `$.owner` = `${user}`, `$.count` = `10`, `$.items[0].id` = `${user}-1`.

Thêm **Timer → Constant Timer** dưới riêng History, Thread Delay = 300 ms. Timer chờ trước sampler trong phạm vi của nó. Đặt ở cấp Thread Group thì cả hai request đều chờ. Thời gian chờ này ảnh hưởng số lượt mỗi giây, nằm ngoài elapsed của HTTP request.

## 4. Chứng minh và debug (20 phút)

- Chạy 1 thread × 3 vòng. Phải thấy 6 sample, từng cặp ứng với demo01, demo02, demo03. Sau đó thử 3 thread × 1 vòng. Ghép theo **Thread Name** vì thứ tự hoàn thành có thể xen kẽ.
- Đổi JSON Path trong Extractor thành `$.accessToken`. Quan sát Session vẫn trả đúng token, còn Request của History gửi Bearer MISSING và nhận 401. Thử **Sampler → Debug Sampler** sau Session để xem biến giả trong View Results Tree. Xóa Debug Sampler sau khi sửa.
- Chạy lại từ đầu. Nếu thấy `${user}` nguyên văn, kiểm tra tiêu đề CSV, tên biến và thư mục file. Nếu Session sai mà History vẫn chạy, xem thiết lập xử lý lỗi.
- So với [history.jmx](../../exercises/jmeter/solutions/history.jmx). Bản mẫu dùng `${__P(size,10)}` để đọc tham số CLI, mặc định 10. Khi mở GUI trên máy học viên, có thể khởi động bằng `jmeter -Jhost=100.106.186.86` để dùng máy chủ lớp qua VPN. Nếu tự chạy Bank Lab, mở `jmeter` như bình thường.

**Nộp bài** — JMX, bảng 3 khách gồm thread, user, owner, kết quả. Giải thích sự khác nhau giữa truyền dữ liệu động (correlation) và thay dữ liệu đầu vào (parameterization).

**Hỏi AI** — “Một session trả HTTP 200 nhưng request kế nhận 401. Hãy hỏi tôi 3 câu để phân biệt lỗi trích xuất, phạm vi header và dữ liệu.”

[CSV và JSON Extractor](https://jmeter.apache.org/usermanual/component_reference.html) · [Bài 04 →](04-workload.md)
