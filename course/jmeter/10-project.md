# 10 · Bài tốt nghiệp QA-17

**Thời gian** — 90 phút. Bạn phụ trách kiểm thử API lịch sử trước khi phát hành. Đội phát triển cung cấp hai bản A và B. Trưởng nhóm muốn biết có nên phát hành B và còn thiếu bằng chứng gì. [Mục lục](README.md)

## Đề bài cho học viên

- Luồng chính mở phiên, chờ 300 ms, đọc 10 giao dịch. Thông số tải và mục tiêu như [bài 05](05-load.md). Không sai chủ dữ liệu. p95 của B không được tăng quá 20% so với A trong cùng điều kiện.
- Chạy A = normal, B = slow. Server dùng chung do giảng viên đổi chế độ. Kiểm `/health` trước mỗi lượt, giữ cùng đường mạng và máy phát tải.
- Viết kế hoạch **trước** khi chạy. Ghi giả định, cửa sổ, tiêu chí, rủi ro và quy tắc dừng. Dựng JMX riêng, có thể dùng bản mẫu để đối chiếu sau khi thử.
- Trên mỗi bản, smoke → baseline → 3 lượt load. Lưu lệnh và JTL riêng. Với mỗi load, dùng [15,85) giây. Báo từng lượt, dùng trung vị của 3 giá trị p95 để so A/B, không gọi trung vị này là p95 gộp.
- Tính `(trung vị B / trung vị A - 1) × 100%`. Nếu A đã trượt ngưỡng, báo cả hai vấn đề. Khi thiếu mẫu hoặc tải không đúng, chọn chưa đủ dữ liệu và chỉ rõ cần đo lại gì.
- Chọn thêm một phép thử theo rủi ro. Giải thích vì sao chọn spike, soak, volume hoặc concurrency. Chỉ thực hiện trong phạm vi được phép. Đưa server về normal khi kết thúc.
- Viết [báo cáo](report.md), một ticket có bước tái hiện và trình bày kết luận trong 3 phút. Đính kèm JMX, CSV giả, thông số, phiên bản, JTL và HTML đã rà soát thông tin nhạy cảm.

## Phiếu review

| Điểm | Tiêu chí |
|---:|---|
| 20 | Hỏi rõ yêu cầu, chọn tải đúng, có ngưỡng và điều kiện dừng |
| 25 | JMX chạy lại được, dữ liệu động, có assertion nghiệp vụ và case âm |
| 20 | Tách môi trường A/B, kiểm tải thực, đủ lần đo, lưu được bằng chứng |
| 20 | Tính đúng phân vị, lỗi, OK/s, mức thay đổi và nhận diện giới hạn |
| 15 | Khuyến nghị có lý do, ticket rõ, trả lời được câu hỏi phản biện |

Mốc tự đánh giá của khóa là 80/100. Cần làm lại nếu gửi tải sai môi trường, lộ dữ liệu thật, bỏ qua sai owner hoặc không tái hiện được kết quả.

<details>
<summary>Gợi ý cho người review sau khi học viên nộp</summary>

Bản slow cố ý cộng 250 ms vào mỗi History. Kỳ vọng phát hiện giảm hiệu năng dù HTTP vẫn trả 200. Không chấm theo con số tuyệt đối cố định. Nếu B có vẻ nhanh hơn, kiểm mode, số mẫu, host, tỷ lệ 503 và cửa sổ. Mẫu ticket tốt nêu rõ nhãn, điều kiện, số lần tái hiện và log cần đối chiếu. Bằng chứng từ client chưa đủ để kết luận lỗi do câu SQL.

</details>

**Phỏng vấn thử** — Vì sao 6 user không đồng nghĩa 6 RPS? Khi nào p95 thấp hơn nhưng trải nghiệm kém đi? Làm sao phân biệt máy phát tải yếu và server bão hòa?

**Hỏi AI** — “Đóng vai QA lead. Chỉ dùng số liệu trong báo cáo ẩn danh, phản biện kết luận phát hành và yêu cầu một phép thử bổ sung có giá trị nhất.”
