# 06 · Khi nhiều khách vào cùng lúc, có ai được cấp trùng ưu đãi?

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-06) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Đúng 9 giờ ngân hàng mở chương trình ưu đãi. Nhiều khách vào ứng dụng cùng lúc. Hãy kiểm tra sau đợt cao điểm khách có tra cứu bình thường trở lại không. Nếu chỉ còn một phiếu ưu đãi, năm khách cùng bấm nhận thì sao?

### Phân tích đề bài

Đây là hai bài kiểm tra riêng. Với tra cứu, cần đo từ trước khi đông khách đến lúc lượng khách giảm. Với ưu đãi, phải đếm được bao nhiêu người thật sự nhận thành công. Năm yêu cầu đều được xử lý chưa đủ để chứng minh chỉ cấp một phiếu.

**Việc bạn sẽ tự làm được** — Đo thời gian phục hồi và kiểm tra đúng một lần cấp thành công. Trong Bank Lab, hai phép thử chạy riêng trên hai chức năng giả lập.

| Rủi ro | Cách thử | Bằng chứng cần giữ |
|---|---|---|
| Đột ngột có nhiều khách | Spike, thêm một nhóm trong lúc nhóm nền vẫn chạy | Biểu đồ người dùng, lỗi và p95 trước, trong và sau đỉnh |
| Hết cao điểm mà khách cũ vẫn chờ lâu | Recovery, giữ nhóm nền sau khi đỉnh kết thúc | Thời gian để nhiều khoảng đo liên tiếp cùng đạt |
| Một voucher bị cấp hai lần | Concurrency, cho nhiều request cùng tranh một tài nguyên | Số lần tạo thành công, số bị từ chối và trạng thái cuối |

**Chuẩn bị** — Dùng [cách chạy bằng lệnh ở bài 04](04-workload.md) tại `exercises/jmeter`. Dành một lượt đo riêng cho spike. Nên dùng Bank Lab cá nhân cho phần voucher để tự đặt lại trạng thái.

## 1. Mô phỏng khách tăng đột ngột (Spike, 25 phút)

Hãy tưởng tượng 3 khách vẫn đang tra cứu. Đến giây 30, thêm 17 khách cùng vào trong khoảng 1 giây. Sau khoảng 15 giây, nhóm mới rời đi. Ba khách ban đầu vẫn tiếp tục xem lịch sử. Ở đây nhóm thường xuyên có tên Base, nhóm thêm vào có tên Burst.

Mở [spike.jmx](../../exercises/jmeter/solutions/spike.jmx) để xem, chạy tải từ CLI. Để tự dựng, nhân đôi nhóm Customers của bài 03, đặt Loop Count Infinite, bật **Specify Thread lifetime** cho cả hai. Bỏ chọn **Run Thread Groups consecutively** ở Test Plan. Cả hai nhóm cùng gọi Session → History, size 10, think 300 ms.

| Nhóm | Threads | Ramp-up | Startup delay | Duration |
|---|---:|---:|---:|---:|
| Base | 3 | 3 s | 0 s | 90 s |
| Burst | 17 | 1 s | 30 s | 15 s |

**Đọc lịch trước khi chạy** — Startup delay quyết định khi nào nhóm bắt đầu, ramp-up quyết định nhóm vào nhanh hay chậm, Duration giới hạn thời gian hoạt động của nhóm. Bật lặp vô hạn kèm Duration để các thread còn làm việc đến cuối pha. Nếu chỉ lặp một lần, nhóm nền có thể chạy xong trước giây 30.

**Đoán trước** — Nếu chọn Run Thread Groups consecutively, nhóm Burst phải đợi Base kết thúc. Khi đó có còn thời đoạn 20 người không? Hãy vẽ ba mốc 0, 30, 45 giây rồi đối chiếu biểu đồ thật.

```bash
node run.js spike
node summary.js results/spike-123/samples.jtl 10 29
node summary.js results/spike-123/samples.jtl 32 44
node summary.js results/spike-123/samples.jtl 55 85
```

Thay spike-123 bằng tên thực. Trên Active Threads kiểm hình dạng 3 → 20 → 3. Nếu đỉnh không đủ, điều tra lịch chạy trước khi nhận xét về server. So p95, lỗi, OK/s trong từng pha. Nếu không có 503, xem độ trễ và peak, không cố tạo lỗi bằng cách tăng ngoài giới hạn.

## 2. Đo thời gian phục hồi (Recovery, 15 phút)

Quy ước lớp học là hai cửa sổ 5 giây liên tiếp sau khi Burst kết thúc đều có mẫu, không lỗi và p95 History ≤ 120% p95 trước đỉnh. Chạy lại summary cho 45–50, 50–55, 55–60… Ghi thời gian từ giây 45 đến **cuối cửa sổ thứ hai** của cặp đạt đầu tiên. Nếu 45–50 trượt và hai cửa sổ kế đạt, thời gian xác nhận là 15 giây. Nếu không đủ mẫu, báo chưa kết luận và kéo dài thời gian quan sát. Đối chiếu sai lệch mốc bằng biểu đồ thread thực.

**Ví dụ** — p95 trước đỉnh là 100 ms nên mốc phục hồi là 120 ms. Ba khoảng sau đỉnh lần lượt có p95 bằng 135, 110, 115 ms, đủ mẫu và không lỗi. Cặp đạt đầu tiên là 110 và 115 ms. Cần hai khoảng để tránh kết luận từ một nhịp nhanh tình cờ.

## 3. Năm khách cùng nhận một phiếu (Concurrency, 20 phút)

Dùng máy chủ riêng vừa khởi động. Mở [trang thống kê](http://127.0.0.1:18080/stats). Phải thấy `"claims":0`, nghĩa là chưa cấp phiếu nào. Mỗi tiến trình chỉ cấp một voucher. Nếu dùng chung, nhờ người giữ server khởi động lại giữa các lượt khi không ai chạy bài. Đừng tự restart lúc nhóm khác đang đo.

**Vì sao cần timer khác?** Ramp-up chỉ điều khiển lúc thread bắt đầu. Synchronizing Timer giữ các thread tại chính bước nhận voucher rồi cho đi khi đủ nhóm. Timeout hữu hạn giúp bài không chờ mãi khi có thread lỗi trước đó. Nếu đã hết thời gian chờ mà nhóm chưa đủ, cần xem lại thời điểm gửi trước khi kết luận về tranh chấp.

1. Tạo Thread Group 5 người, ramp 1 giây, 1 vòng. Thêm POST `/claim`, body rỗng. Dưới request thêm **Timers → Synchronizing Timer**, group size = 5, timeout = 5000 ms. Timer chờ đủ nhóm hoặc hết hạn. Kiểm timestamp gần nhau để xác nhận các request bắt đầu sát nhau. Muốn biết chúng có thực sự chồng thời gian xử lý ở server, cần thêm log phía server.
2. Dùng Response Assertion đầu tiên → Response Code → **Matches** → `201|409`, bật Ignore Status như bài 02. Dấu `|` trong biểu thức nghĩa là “hoặc”. 201 là đã cấp, 409 là voucher đã bị nhận. Equals sẽ tìm nguyên chuỗi `201|409` nên không phù hợp ở đây. Kiểm tra thủ công cả 5 dòng trong JTL. [Đối chiếu JMX](../../exercises/jmeter/solutions/claim.jmx).
3. Để chạy tệp mẫu, dùng `node run.js claim` khi chưa cấp phiếu. Nếu đã thử bằng giao diện, hãy khởi động lại Bank Lab cá nhân để có một phiếu mới trước khi chạy lệnh. Công cụ đếm chính xác một 201, bốn 409 và đọc lại `/stats` để xác nhận claims = 1. Nếu dùng tệp JMeter tự dựng, tự kiểm đủ ba điều kiện.
4. Chạy lại khi chưa khởi động lại Bank Lab. Năm phản hồi 409 có thể đều xanh trong JMeter, nhưng lệnh phải báo Claim FAIL. Giải thích khác biệt giữa assertion từng request và quy tắc tổng thể.

**Nộp bài** — Biểu đồ 3 pha, thời gian phục hồi và bảng mã phản hồi.

**Gợi ý hỏi AI nếu cần** — “Nếu 5 request đều trả 201 mà stats vẫn ghi 1 thì test có đạt không? Hãy nêu lý do dựa trên hợp đồng API.”

## Ghi nhớ sau bài 06

- Tăng người đột ngột để đo tốc độ và lỗi. Giữ tải nền sau đỉnh để đo phục hồi. Đồng bộ một thao tác để kiểm tranh chấp.
- Quy tắc “mỗi phản hồi hợp lệ” và “chỉ cấp đúng một lần” cần hai cấp kiểm tra riêng.

**Tự kiểm** — Kết quả gồm hai mã 201 và ba mã 409, cả năm sample đều xanh. Bạn báo gì?

<details>
<summary>Đáp án</summary>

Từng mã đều nằm trong tập cho phép, nhưng có hai phản hồi báo tạo thành công. Kết luận trượt quy tắc tổng thể. Lưu cả năm phản hồi và giá trị claims sau lượt, rồi xác minh trạng thái ban đầu và dữ liệu lưu phía server.

</details>

[Synchronizing Timer](https://jmeter.apache.org/usermanual/component_reference.html#Synchronizing_Timer) · [Bài 07 →](07-soak.md)
