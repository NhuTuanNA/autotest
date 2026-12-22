# 02 · Vì sao HTTP 200 vẫn có thể FAIL?

**Ticket** — Người dùng thấy lịch sử của người khác. Một request màu xanh liệu đã đủ? Mở bài 01, chỉ dùng 1 thread, 1 vòng. [Mục lục](README.md)

## 1. Tạo lỗi có chủ đích (15 phút)

1. Chuột phải Health → **Add → Assertions → Response Assertion**. Chọn **Response Code**, **Equals**, bấm Add dưới Patterns to Test và nhập `200`.
2. Thêm **Assertions → JSON Assertion** vào cùng request. Điền JSON Path `$.status`, bật **Additionally assert value**, nhập `UP`, bỏ chọn so theo regex. Dấu `$` chỉ gốc của JSON.
3. Chạy, rồi đổi giá trị mong đợi thành `DOWN`. Xem **View Results Tree → Health → Assertion result**. Mã HTTP vẫn là 200 nhưng assertion báo sai. Sửa lại và đối chiếu [lời giải](../../exercises/jmeter/solutions/health.jmx).
4. Giữ assertion đúng phạm vi. Đặt `$.status` dưới Thread Group sẽ áp dụng cho cả request không có trường status.

## 2. Kiểm tra lịch sử của khách (20 phút)

Tạo bản sao Health tên History, **xóa assertion status UP**. Giữ mã 200. Đặt GET `/history`, tab **Parameters** thêm `size` giá trị `10`. Chuột phải History → **Add → Config Element → HTTP Header Manager**. Thêm Name `Authorization`, Value `Bearer lab-demo01`. Đây là token giả dành riêng cho bài học.

Phản hồi rút gọn cho size = 1:

```json
{"owner":"demo01","count":1,"items":[{"id":"demo01-1","amount":10}]}
```

Thêm từng JSON Assertion riêng. Kiểm `$.owner` bằng `demo01`, `$.count` bằng `10`, `$.items[0].id` bằng `demo01-1`. Đổi header sang demo02, giữ nguyên kỳ vọng. Xác định hai assertion sai và một assertion vẫn đúng. Trả header về demo01.

## 3. Tự lập ma trận (25 phút)

Nhân bản History thành từng sampler, sửa tên, tham số, header và assertion tương ứng. Với case lỗi, bỏ các assertion của dữ liệu thành công. Chọn **Continue** cho Action to be taken after a Sampler error khi muốn xem toàn bộ case độc lập.

| Case | Đầu vào | HTTP | Kiểm tra JSON |
|---|---|---|---|
| Nhỏ nhất | 1 | 200 | count = 1, phần tử đầu đúng chủ |
| Lớn nhất | 1000 | 200 | count = 1000, items[999].id = demo01-1000 |
| Quá nhỏ | 0 | 400 | error = invalid_size |
| Quá lớn | 1001 | 400 | error = invalid_size |
| Thiếu phiên | 10, tắt Header Manager | 401 | error = session_required |

Với 400/401 có chủ đích, **Response Assertion → Response Code → Equals** đúng mã và bật **Ignore Status** trên assertion đó, giữ kiểm tra JSON sau nó. JMeter sẽ xét lại trạng thái bằng điều kiện bạn đặt. Thử nhập kỳ vọng 403 để chứng minh vẫn phát hiện lỗi. Không bật tùy chọn này cho cả luồng tải. Tách case âm khỏi số liệu lỗi của giờ cao điểm.

**Nộp bài** — 5 case, cột actual và PASS/FAIL. Trả lời phỏng vấn “Vì sao không chỉ kiểm count do server tự khai báo?”. Gợi ý kiểm thêm phần tử cuối và xác nhận đường dẫn `$.items[1000]` không tồn tại bằng Invert assertion với trang 1.000 dòng.

**Hỏi AI** — “Đóng vai QA lead, tìm một tình huống sai dữ liệu mà 5 case trên có thể bỏ sót.”

[Component Reference](https://jmeter.apache.org/usermanual/component_reference.html) · [Bài 03 →](03-flow.md)
