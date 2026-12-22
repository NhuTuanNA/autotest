# Phiếu báo cáo kiểm thử · Tra cứu lịch sử giao dịch

Điền phần 1 trước khi chạy, phần 2 trong lúc thử và phần 3 khi đã đối chiếu số liệu. Dùng dữ liệu giả. Không gửi tên thật, số tài khoản thật hoặc mã phiên.

## 1. Chúng ta cần kiểm tra điều gì?

| Câu hỏi | Câu trả lời của bạn |
|---|---|
| Ai sử dụng, thực hiện thao tác gì, điều gì dễ xảy ra sai sót? | |
| Phiên bản, máy chủ, chế độ Bank Lab, ngày giờ và múi giờ? | |
| Bao nhiêu người cùng thao tác, nghỉ bao lâu, xem bao nhiêu dòng? | |
| Tăng dần số người trong bao lâu, chạy tổng bao lâu, lấy số liệu khoảng nào? | |
| Mức chờ chấp nhận được, tỷ lệ lỗi cho phép, số lượt tối thiểu mỗi giây? | |
| Ai đồng ý cho chạy, khi nào phải dừng và ai có thể hỗ trợ? | |

## 2. Đã quan sát thấy gì?

Mỗi lượt đo ghi một dòng cho từng bước như mở phiên hoặc xem lịch sử. Báo riêng trường hợp trả nhầm dữ liệu kể cả khi mã HTTP là 200.

| Bản và lượt | Bước, khoảng đo | Số lần gọi | Số lỗi và tỷ lệ | p95 thành công (ms) | Lượt thành công/giây | Tiêu chí chưa đạt |
|---|---|---:|---:|---:|---:|---|
| A lần 1 | | | | | | |
| B lần 1 | | | | | | |

Lưu cùng báo cáo phiên bản Java/JMeter, cấu hình máy và mạng, tệp kịch bản, dữ liệu giả, lệnh chạy, kết quả chi tiết và biểu đồ. Ghi rõ trường hợp thiếu dữ liệu hoặc không tạo đủ số người như dự định.

## 3. Đề xuất cho người phụ trách nghiệp vụ

**Kết luận** — Đạt / Chưa đạt / Chưa đủ dữ liệu. Nêu hai số liệu quan trọng và hành động đề xuất.

Ví dụ dùng 20 lượt đầu trong bài 08. “Trung bình khách chờ 135 mili giây. Tuy nhiên chỉ 18 trong 20 lượt hoàn tất trong 250 mili giây, tương ứng 90%. Yêu cầu là ít nhất 95%. Bộ mẫu này chưa đạt yêu cầu về thời gian. Cần đo lại ở đúng mức tải giờ cao điểm trước khi quyết định phát hành.”

## 4. Phiếu ghi nhận vấn đề nếu phát hiện lỗi

- **Hiện tượng và tác động** — Khách gặp khó khăn gì, ở bước nào?
- **Cách thử lại** — Dùng bản nào, dữ liệu thử nào và thực hiện những bước gì?
- **Mong đợi và thực tế** — Điều kiện nào không đạt, xảy ra bao nhiêu lần trên tổng số lần thử?
- **Bằng chứng** — Ghi tên tệp, nhãn, thời điểm và đường dẫn đến kết quả đã loại bỏ thông tin nhạy cảm.
- **Bước tiếp theo** — Điều gì mới là giả thuyết? Nhờ ai xác minh? Khi nào có thể xác nhận đã sửa?

[Tra thuật ngữ](notes.md) · [Bài 10](10-project.md) · [Mục lục](README.md)
