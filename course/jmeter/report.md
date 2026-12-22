# Phiếu kiểm thử hiệu năng · [Mã ticket / phiên bản]

**Quyết định** — Đạt / Không đạt / Chưa đủ dữ liệu. Viết hai câu nêu bằng chứng quan trọng nhất và phạm vi áp dụng.

## Trước khi chạy

- Mục tiêu nghiệp vụ, luồng chính, người duyệt, thời gian và quyền dừng:
- Môi trường, cấu hình server, máy phát tải, mạng, Java/JMeter, phiên bản JMX và dữ liệu:
- Số thread, ramp, thời lượng, think time, size, tỷ lệ luồng, trạng thái cache:
- Cửa sổ, cách tính p95, ngưỡng lỗi, OK/s, điều kiện dừng và dọn dữ liệu:

## Kết quả

| Run / mode | Nhãn và giây đo | Mẫu | Lỗi (số và %) | p95 OK ms | OK/s | Ngưỡng trượt | Bằng chứng |
|---|---|---:|---:|---:|---:|---|---|
| A-1 | | | | | | | |
| B-1 | | | | | | | |

Nhân dòng cho từng lượt. Ghi số thread thực, lỗi assertion, mã HTTP, giây phục hồi nếu có, thay đổi A/B, CPU/RAM và số liệu server cùng thời điểm. Ghi rõ số liệu thiếu.

## Ticket phát hiện

- Tiêu đề có tên API, điều kiện và tác động:
- Các bước tái hiện và lệnh chạy đã bỏ thông tin nhạy cảm:
- Kỳ vọng / thực tế / số lần tái hiện:
- Bằng chứng JTL, dashboard, log, thời điểm và múi giờ:
- Giả thuyết, cách xác minh, người phụ trách và tiêu chí retest:

## Ví dụ cách viết kết luận

“Số liệu minh họa của 20 lượt đầu trong review.csv cho thấy p95 History là 400 ms, vượt mục tiêu 250 ms dù trung bình chỉ 135 ms. Cần đo lại ở đúng tải giờ cao điểm trước khi quyết định phát hành vì bộ mẫu này chỉ có 2 lượt thành công/giây.”

[Trở về khóa học](README.md)
