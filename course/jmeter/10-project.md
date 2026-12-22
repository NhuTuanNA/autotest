# 10 · Có nên đưa phiên bản mới vào sử dụng?

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-10) · [Tra thuật ngữ](notes.md) · 90 phút

## Tình huống và yêu cầu kiểm thử

> Đội phát triển đã sửa chức năng tra cứu. Trước khi cho khách sử dụng, em so bản đang chạy với bản mới và báo xem có nên đưa bản mới vào dùng không. Nếu còn vướng, cần kiểm tra thêm điều gì?

### Phân tích đề bài

Gọi bản đang dùng là A và bản mới là B. Có hai điều kiện độc lập. B cần đạt mức dịch vụ đã thống nhất với nghiệp vụ. B cũng không được chậm hơn A quá mức cho phép. Hai bản phải được thử trong điều kiện tương đương.

**Việc bạn sẽ tự làm được** — Gửi khuyến nghị ngắn gọn kèm số đo. Chọn một trong ba kết luận là đạt, chưa đạt hoặc chưa đủ dữ liệu. Ghi lại cách thử để đồng nghiệp làm lại được.

**Chuẩn bị** — [Tiêu chí tải](05-load.md), [cách đọc JTL](08-analysis.md), [phiếu báo cáo](report.md) và Bank Lab riêng hoặc lịch dùng máy lớp. Chia 90 phút thành 15 phút viết kế hoạch, 45 phút chạy và kiểm dữ liệu, 30 phút tổng hợp và phản biện.

### Thử quyết định trước khi chạy

Ví dụ giả định ba lượt A có p95 là 170, 180, 190 ms. Ba lượt B là 215, 225, 230 ms. Giả sử các điều kiện khác đều đạt. Khách yêu cầu p95 ≤ 250 ms và mức tăng so với A không quá 20%. Có nên đề xuất phát hành B không?

<details>
<summary>Đối chiếu cách tính</summary>

Sắp ba giá trị từng bản rồi chọn số đứng giữa. A có trung vị 180 ms, B là 225 ms. Mức tăng là (225 / 180 − 1) × 100% = 25%. B đạt ngưỡng tuyệt đối nhưng trượt ngưỡng thay đổi. Nếu chỉ nhìn cột “dưới 250 ms”, bạn sẽ bỏ sót việc khách phải chờ lâu hơn mức đã thống nhất.

</details>

## Thực hành so sánh hai phiên bản

- Luồng chính mở phiên, chờ 300 ms, đọc 10 giao dịch. Thông số tải và mục tiêu như [bài 05](05-load.md). Không sai chủ dữ liệu. p95 của B không được tăng quá 20% so với A trong cùng điều kiện.
- Trong Bank Lab, chế độ `normal` đóng vai bản A và `slow` đóng vai bản B. Nếu tự chạy, tại cửa sổ thứ nhất dùng `node bank.js normal`. Hoàn tất mọi phép thử bản A rồi nhấn Ctrl+C và chạy `node bank.js slow` để thử bản B. Nếu dùng máy lớp, giảng viên đổi chế độ. Kiểm trường `mode` tại `/health` trước mỗi lượt, giữ nguyên máy chạy JMeter và đường mạng.
- Viết kế hoạch **trước** khi chạy. Ghi giả định, cửa sổ, tiêu chí, rủi ro và quy tắc dừng. Dựng JMX riêng, có thể dùng bản mẫu để đối chiếu sau khi thử.
- Trên mỗi bản, dùng cửa sổ thứ hai để chạy kiểm tra nhanh (`node run.js smoke`), lấy mốc một người (`node run.js baseline`), rồi chạy tải 6 người (`node run.js load`) ba lần riêng biệt. Nếu chọn máy lớp, thêm địa chỉ IP như [bài 04](04-workload.md). Lưu lệnh và JTL riêng. Với mỗi load, dùng [15,85) giây. Báo từng lượt, dùng trung vị của 3 giá trị p95 để so A/B, không gọi trung vị này là p95 gộp.
- Tính `(trung vị B / trung vị A - 1) × 100%`. Nếu A đã trượt ngưỡng, báo cả hai vấn đề. Khi thiếu mẫu hoặc tải không đúng, chọn chưa đủ dữ liệu và chỉ rõ cần đo lại gì.
- Chọn thêm một phép thử theo rủi ro. Giải thích vì sao chọn spike, soak, volume hoặc concurrency. Chỉ thực hiện trong phạm vi được phép. Đưa server về normal khi kết thúc.
- Viết [báo cáo](report.md), một phiếu ghi nhận vấn đề có bước tái hiện và trình bày kết luận trong 3 phút. Đính kèm JMX, CSV giả, thông số, phiên bản, JTL và HTML đã rà soát thông tin nhạy cảm.

### Khi nào chọn kết luận nào?

| Tình huống | Kết luận đề xuất | Hành động tiếp theo |
|---|---|---|
| Sai máy chủ, thiếu mẫu, tải thực khác nhau hoặc chưa biết đúng mode | Chưa đủ dữ liệu để so sánh | Sửa điều kiện rồi chạy lại lượt không hợp lệ |
| Lượt đo hợp lệ, B sai chủ dữ liệu hoặc trượt một tiêu chí bắt buộc | Chưa đề xuất phát hành | Gửi phiếu ghi nhận vấn đề có cách tái hiện, chỉ số trượt và điều kiện kiểm tra lại |
| Đủ bằng chứng và mọi tiêu chí bắt buộc đều đạt | Đề xuất phát hành trong phạm vi đã thử | Ghi các giới hạn chưa thử và nội dung cần theo dõi |

**Bẫy khi đổi file** — `node run.js load` luôn gọi `solutions/history.jmx`. Nếu chọn JMX tự viết, dùng `jmeter -n -t my-work/tên-file.jmx` kèm tham số và đường dẫn kết quả theo [bài 04](04-workload.md). Kiểm tra các ô trong file có đọc `__P` trước khi dựa vào `-J`. Dùng cùng một file và cùng cấu hình cho cả A và B.

## Tự chấm trước khi bàn giao

| Điểm | Tiêu chí |
|---:|---|
| 20 | Hỏi rõ yêu cầu, chọn tải đúng, có ngưỡng và điều kiện dừng |
| 25 | Kịch bản chạy lại được, tự thay dữ liệu, có kiểm tra đúng khách và thử yêu cầu không hợp lệ |
| 20 | Tách môi trường A/B, kiểm tải thực, đủ lần đo, lưu được bằng chứng |
| 20 | Tính đúng phân vị, lỗi, OK/s, mức thay đổi và nhận diện giới hạn |
| 15 | Khuyến nghị có lý do, phiếu ghi nhận vấn đề rõ, trả lời được câu hỏi phản biện |

Mốc tự đánh giá của khóa là 80/100. Cần làm lại nếu gửi tải sai môi trường, lộ dữ liệu thật, bỏ qua sai owner hoặc không tái hiện được kết quả.

<details>
<summary>Gợi ý cho người review sau khi học viên nộp</summary>

Bản slow cố ý cộng 250 ms vào mỗi History. Kỳ vọng phát hiện giảm hiệu năng dù HTTP vẫn trả 200. Không chấm theo con số tuyệt đối cố định. Nếu B có vẻ nhanh hơn, kiểm mode, số mẫu, host, tỷ lệ 503 và cửa sổ. Phiếu ghi nhận vấn đề tốt nêu rõ nhãn, điều kiện, số lần tái hiện và log cần đối chiếu. Chỉ từ thời gian chờ ở máy khách, bạn chưa thể kết luận nguyên nhân nằm ở bước truy vấn cơ sở dữ liệu.

</details>

**Thử trình bày cho người phụ trách nghiệp vụ** — “Khi 6 khách cùng xem lịch sử, ít nhất 95% lượt thành công trên bản B hoàn tất trong … mili giây. So với bản A, thời gian ở mốc này tăng …%. Yêu cầu cho phép tăng tối đa 20%. Tôi đề xuất … vì …”. Điền số liệu thật và báo riêng số lượt lỗi.

**Phỏng vấn thử** — Vì sao 6 người ảo không có nghĩa là mỗi giây có 6 yêu cầu? Khi nào p95 thấp hơn nhưng trải nghiệm kém đi? Làm sao phân biệt máy phát tải yếu và server bão hòa?

**Gợi ý hỏi AI nếu cần** — “Đóng vai QA lead. Chỉ dùng số liệu trong báo cáo ẩn danh, phản biện kết luận phát hành và yêu cầu một phép thử bổ sung có giá trị nhất.”

## Ghi nhớ sau bài 10

- Kết luận cần nói rõ phiên bản, điều kiện tải, tiêu chí, số đo và việc tiếp theo. Nếu điều kiện so sánh sai, hãy ghi “chưa đủ dữ liệu”.
- Khi trượt, mô tả điều quan sát được và cách tái hiện. Chỉ nêu nguyên nhân đã có bằng chứng.
- Khi đạt, giới hạn khuyến nghị trong phạm vi đã kiểm tra.

**Tự kiểm cuối khóa** — Đóng tài liệu và kể lại trong một phút. Nếu được giao đo một API mới ngày mai, bạn sẽ hỏi gì, kiểm đúng dữ liệu thế nào, chọn mô hình tải nào và dùng số nào để quyết định?

<details>
<summary>Đối chiếu với một quy trình làm việc</summary>

Làm rõ hành vi, tải, dữ liệu, ngưỡng và môi trường được phép. Chạy từng bước với một khách, cố tình làm sai để thử assertion. Kiểm smoke và baseline, chạy đúng tải, xác nhận tải thực, so độ trễ, lỗi và lượng việc thành công. Lưu bằng chứng, ghi giới hạn và đề xuất bước tiếp theo.

</details>

[Phiếu bàn giao](report.md) · [Ôn nhanh toàn khóa](notes.md) · [Mục lục](README.md)
