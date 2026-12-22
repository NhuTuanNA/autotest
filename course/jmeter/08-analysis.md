# 08 · Vì sao báo cáo trung bình tốt mà khách vẫn phải chờ?

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-08) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Bộ phận chăm sóc khách hàng ghi nhận có người tra cứu rất lâu. Báo cáo lại cho thấy trung bình chỉ 135 mili giây. Em xem hai thông tin này có thể cùng đúng không, và có lượt nào trả sai dữ liệu không?

### Phân tích đề bài

Giống như đối soát giao dịch, chỉ nhìn con số tổng hợp sẽ khó phát hiện từng dòng bất thường. Bạn có sẵn 22 dòng kết quả giả lập. Hãy tách lượt chậm, lượt bị từ chối và lượt trả sai chủ tài khoản.

**Việc bạn sẽ tự làm được** — Dùng số liệu trả lời hai câu hỏi trên bằng lời dễ hiểu. Sau đó chọn một trường hợp cần kiểm tra thêm, chỉ rõ phải xem bằng chứng nào.

**Đọc báo cáo như đối soát sao kê** — Dashboard là bảng tổng hợp. JTL là tệp chi tiết từng lần gọi. Mỗi dòng có thời điểm, tên bước, thời gian xử lý và kết quả kiểm tra. Khi tổng hợp trông bình thường, hãy tìm các dòng bất thường trong tệp chi tiết.

| Khi cần biết | Xem trước | Sau đó kiểm lại |
|---|---|---|
| Đã tạo đủ tải chưa? | Active Threads Over Time | Đúng thời điểm, đủ thread và đủ lâu không? |
| API nào chậm? | Statistics theo nhãn | Chọn đúng giai đoạn trong JTL. Có trộn Session nhanh với History chậm không? |
| Vì sao lỗi? | Errors và cột failureMessage | So mã phản hồi, kết quả assertion và đầu vào của lượt lỗi |
| Có nên báo lỗi server? | Request, response và quy tắc mong đợi | Thử tái hiện với một khách, rồi đối chiếu log hai phía |

**Chuẩn bị** — Phần 2 chỉ cần Node.js và file mẫu, có thể làm trước nếu chưa chạy tải. Phần 3 dùng kết quả thật từ bài 05. Các lệnh chạy tại `exercises/jmeter`.

## 1. Đọc chỉ số theo đúng mẫu (15 phút)

| Trường | Cách đọc | Sai lầm thường gặp |
|---|---|---|
| elapsed | Thời gian hoàn tất sample, ms | Coi như thời gian trang web hiển thị |
| Latency / Connect | Đến phản hồi đầu tiên / thời gian kết nối | Cộng hai số này vào elapsed hoặc cho rằng connect luôn dương khi tái sử dụng kết nối |
| p95, p99 | Với 100 lượt xếp từ nhanh đến chậm, xem thời gian của lượt thứ 95, 99 theo cách tính của bài | Lấy trung bình p95 nhiều lần chạy hoặc dùng vài mẫu để kết luận p99 |
| success / responseCode | Kết quả gồm assertion / mã phản hồi | Đếm duy nhất 5xx là lỗi |
| Throughput | Số sample trên đơn vị thời gian | Nhầm tổng request với giao dịch thành công |
| grpThreads / allThreads | Thread đang hoạt động trong nhóm / toàn bài ở thời điểm lấy mẫu | Đồng nhất với số request thực sự đang được server xử lý |

Trong Dashboard, xem **Statistics** theo nhãn → **Errors** → **Active Threads Over Time** → **Response Times Over Time** → **Transactions per Second**. Xem cả đơn vị và khoảng thời gian. Với spike ngắn, dùng JTL vì một điểm biểu đồ có thể gộp nhiều pha.

## 2. Bài tập không cần server (15 phút)

Dùng [22 mẫu giả lập](../../exercises/jmeter/data/review.csv) có các cột tối thiểu để đọc bằng công cụ của lab. Đây là dữ liệu bài tập, không phải file JTL đầy đủ để dựng HTML. Hãy đoán kết quả trước khi chạy.

**Thử đọc trước khi nhờ công cụ tính** — Mở CSV trong trình soạn thảo. Nhìn hai dòng cuối. Dòng nào cho biết server từ chối? Dòng nào cho biết JMeter bác bỏ nội dung? Gạch chân cột chứng minh điều đó. Sau đó chạy hai lệnh sau. Hai số 0 và 10 chọn các mẫu bắt đầu trong 10 giây đầu. Bỏ hai số đó để đọc toàn bộ.

```bash
node summary.js data/review.csv 0 10
node summary.js data/review.csv
```

Tìm p95, tỷ lệ lỗi và số request thành công/s ở cửa sổ đầu. Cả file có bao nhiêu lỗi? Tại sao nhiều hơn số phản hồi 503? Nếu cam kết p95 ≤ 250 ms thì có đạt không?

<details>
<summary>Đáp án sau khi tự tính</summary>

20 mẫu đầu có 18 lần 100 ms, một lần 400 ms và một lần 500 ms. Trung bình 135 ms. Phân vị theo cách lấy hạng gần nhất dùng vị trí làm tròn lên của 0,95 × 20 = 19, tức 400 ms. Có 2 lần thành công/s và 0% lỗi. Vẫn trượt ngưỡng p95. Cả file có 2/22 lỗi (9,091%), gồm một 503 và một 200 sai owner. Cần ưu tiên điều tra sai dữ liệu dù API trả nhanh.

</details>

`summary.js` chọn theo thời điểm **bắt đầu** của từng lần gọi. Mốc 0 là lúc yêu cầu đầu tiên bắt đầu. Nhập 0 và 10 nghĩa là tính từ giây 0 đến ngay trước giây 10. OK/s = số sample thành công chia độ dài cửa sổ. p95 chỉ lấy mẫu thành công, làm tròn hạng lên, không có mẫu thành công thì N/A. Dashboard có thể dùng tập mẫu, khoảng thời gian và cách tính phân vị khác. Ghi rõ cách tính trong báo cáo. Nếu thấy Window truncated, kiểm tra thời lượng trước khi kết luận.

## 3. Điều tra một lượt thật (20 phút)

Mở JTL của lần chạy load bằng trình soạn thảo hoặc nhập file dạng CSV vào bảng tính. Lọc nhãn 02 History. Tìm mẫu lỗi đầu tiên, hoặc mẫu chậm nhất nếu không có lỗi. Ghi mốc thời gian, tên thread và mã. Mở dashboard cùng lượt, xem lúc đó nhóm đang khởi động hay đã đủ tải. Từ bảng dưới đây, chọn **một** bước xác minh tiếp theo và giải thích vì sao chọn bước đó.

| Dấu hiệu | Bước xác minh tiếp |
|---|---|
| HTTP 200 nhưng success=false | Xem failureMessage. Chạy lại 1 thread, kiểm input, owner, JSON Path |
| 401 ở History | So Session, token vừa extract và header gửi đi bằng dữ liệu giả |
| 503 tăng, throughput đứng | So mức tăng rejected, peak, số thread thực. Kiểm giới hạn server rồi thử giảm tải |
| Độ trễ cao cả hai nhãn | Kiểm tra máy chạy JMeter có quá bận hoặc thiếu bộ nhớ không. Đối chiếu đường mạng và nhật ký máy chủ cùng thời điểm |
| Lỗi chỉ xuất hiện gần cuối | Đối chiếu thời điểm hết dữ liệu, phiên hết hạn và tài nguyên. Lặp cùng điều kiện |
| Ít mẫu hơn dự kiến | Kiểm tra số vòng, thời lượng, danh sách khách, lỗi mở phiên, thời gian chờ và số người ảo thực tế |

JTL mặc định không đủ nội dung để xem toàn bộ response. Dùng bản sao 1 người có View Results Tree để tái hiện. Không ghi token hoặc thông tin khách vào báo cáo.

**Nộp bài** — Điền [phiếu](report.md) từ lượt load. Tách quan sát, giả thuyết và phép thử tiếp.

**Gợi ý hỏi AI nếu cần** — “Hãy tìm mâu thuẫn giữa số mẫu, thời gian, tỷ lệ lỗi và kết luận của báo cáo ẩn danh này.”

## Ghi nhớ sau bài 08

- Trước khi so hai số, xác nhận chúng cùng nhãn, đơn vị, khoảng thời gian và cách lọc mẫu.
- Với một lỗi, hãy viết ba dòng tách biệt. “Tôi quan sát được gì?”, “Tôi nghi ngờ điều gì?”, “Tôi sẽ kiểm chứng bằng cách nào?”.

**Tự kiểm** — Từ hai dòng cuối của CSV, đồng nghiệp kết luận “chỉ có một lỗi vì thấy một HTTP 503”. Hãy sửa câu đó.

<details>
<summary>Ví dụ một câu trả lời có bằng chứng</summary>

“Trong 22 mẫu History có hai mẫu thất bại. Một mẫu bị từ chối với 503. Mẫu còn lại trả 200 nhưng assertion mong đợi demo01 và nhận demo02. Cần đối chiếu phiên khách gửi đi trước khi xác định nguyên nhân.”

</details>

[Dashboard Apache](https://jmeter.apache.org/usermanual/generating-dashboard.html) · [Bài 09 →](09-transfer.md)
