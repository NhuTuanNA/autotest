# 05 · Giờ cao điểm có đáp ứng được nhu cầu tra cứu không?

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-05) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Giả sử trong giờ cao điểm có 6 khách cùng tra cứu liên tục. Phía nghiệp vụ muốn biết hệ thống có đáp ứng mức này không và nếu đông hơn thì sẽ gặp vấn đề gì trước.

### Phân tích đề bài

Sáu người là con số giả định dành cho bài tập. Bạn cần nhìn cả ba mặt. Khách chờ bao lâu? Có bao nhiêu lượt lỗi? Mỗi giây có bao nhiêu lượt xem thành công? Chỉ nhìn tốc độ sẽ bỏ qua những khách không xem được lịch sử.

**Việc bạn sẽ tự làm được** — Đưa ra kết luận cho mức 6 người. Nếu đã đạt, thử tăng số người theo từng đợt, giữ nguyên các yếu tố còn lại và báo rõ đến mức nào bạn đã có bằng chứng.

| Khi người phụ trách hỏi | Phép thử | Bạn cần báo |
|---|---|---|
| 6 người có làm việc được không? | Load test | Từng tiêu chí đạt hay trượt ở đúng 6 người |
| Nếu đông hơn, điều gì hỏng trước? | Stress test | Mức tải đầu tiên quan sát thấy vi phạm và chỉ số vi phạm |
| Hiện có thể cam kết tới đâu? | Đánh giá capacity | Mức cao nhất đã kiểm chứng đạt và mức tiếp theo đã thử nhưng trượt |

**Chuẩn bị** — Giữ kết quả baseline bài 04. Mở terminal tại `exercises/jmeter`. Lệnh mẫu dùng máy cá nhân. Nếu đã được phân lượt trên VPN, thêm `100.106.186.86` cuối mỗi lệnh `node run.js`. Lệnh đọc file `node summary.js` luôn chạy trên máy bạn.

## 1. Thống nhất tiêu chí trước khi chạy (10 phút)

Hãy đọc ví dụ như khi kiểm tra thời gian phục vụ tại quầy. Nếu xếp 100 lượt thành công từ nhanh đến chậm, thời gian của lượt thứ 95 là **p95** theo cách tính của bài này. Nếu p95 là 250 mili giây (0,25 giây), ít nhất 95 trong 100 lượt này mất không quá 0,25 giây. Vẫn phải đếm riêng những khách không được phục vụ thành công.

Các số sau do lab đặt ra để tập đánh giá. Với nhãn **02 History** trong giây [15, 85) kể từ sample đầu tiên, yêu cầu đồng thời:

- p95 của các lần thành công ≤ 250 ms.
- Tỷ lệ lỗi < 1% và ít nhất 10 lần đọc thành công mỗi giây.
- Nhãn 01 Session không có lỗi. Không chấp nhận sai chủ dữ liệu ở bất kỳ lượt nào.

Đây là tiêu chí của phép load từ 6 người. Baseline 1 người không có mục tiêu 10 lần/s. Ký hiệu [15, 85) nghĩa là lấy từ giây 15 đến ngay trước giây 85. Bỏ phần khởi động và phần dừng.

**Vì sao cần cả ba số?** p95 cho biết phần lớn lượt thành công chờ bao lâu. Tỷ lệ lỗi bắt những lượt bị từ chối. OK/s kiểm tra có bao nhiêu việc thực sự hoàn thành. Một server từ chối gần hết yêu cầu trong 5 ms vẫn có thể trông rất nhanh nếu chỉ nhìn thời gian.

## 2. Đo tải mục tiêu (20 phút)

Chọn chế độ normal, tránh đo chung lúc với nhóm khác. Mở trang thống kê [trên máy cá nhân](http://127.0.0.1:18080/stats) hoặc [trên máy lớp](http://100.106.186.86:18080/stats), ghi lại giá trị `rejected` (số lượt đã bị từ chối do bận) trước khi thử. Chạy lần lượt từ `exercises/jmeter`.

```bash
node run.js smoke
node run.js load
```

Lấy đường dẫn samples.jtl trong thư mục vừa in. Ví dụ, thay tên thư mục bên dưới bằng tên thực.

```bash
node summary.js results/load-123/samples.jtl 15 85
```

Mở báo cáo `html/index.html` (Dashboard) → **Charts → Over Time → Active Threads Over Time**. Kiểm có giai đoạn giữ 6 người. Đối chiếu throughput, p95 và errors riêng từng nhãn. Nếu ngưỡng đã trượt, kiểm tra môi trường và chạy lại cùng cấu hình trước khi tăng tải.

### Tập đọc kết quả trước khi tăng tải

Ví dụ minh họa trong 70 giây đo. Giả sử Session không lỗi và không sai chủ. Đọc từng dòng, chỉ ra điều kiện đầu tiên khiến bạn không thể báo đạt.

| Lượt | History thành công / tổng | p95 OK | Tự tính lỗi và OK/s |
|---|---:|---:|---|
| A | 770 / 770 | 210 ms | ? |
| B | 792 / 800 | 190 ms | ? |
| C | 630 / 630 | 180 ms | ? |

<details>
<summary>Đáp án</summary>

A đạt với 0% lỗi và 11 OK/s. B có 8/800 = 1% lỗi, trượt vì yêu cầu **dưới** 1% dù vẫn đạt 11,31 OK/s. C có 0% lỗi nhưng chỉ đạt 9 OK/s. Đối chiếu các cột `n`, `errors`, `errorPct`, `p95SuccessMs` và `okPerSec` trong kết quả thật. Gần ngưỡng, tính lại từ số mẫu gốc để tránh làm tròn.

</details>

## 3. Tăng dần số người để tìm mức bắt đầu trượt (25 phút)

Đây là các lượt **độc lập** để so ở trạng thái ổn định. Đợi active về 0, kiểm health giữa các lượt. Chỉ chạy trên simulator được dành riêng. Cả lớp dùng tối đa 20 người ảo cùng lúc cho bài này. Dừng nếu có sai dữ liệu, server mất phản hồi, máy phát tải bị quá tải hoặc ảnh hưởng nhóm khác. Khi đã đủ bằng chứng vi phạm, không cần tăng tiếp.

1. Chạy `node run.js stress12`. Nếu lần này trượt, thu hẹp khoảng 6–12. Nếu vẫn đạt và còn cần biết giới hạn, sang bước 2.
2. Chỉ khi cần, chạy `node run.js stress20`. Nếu 20 vẫn đạt, dừng ở mốc đã kiểm chứng.
3. Trở lại `node run.js load` để xem tải bình thường có còn đạt như trước không.

Giữ nguyên ramp 10 giây, tổng 90 giây, think 300 ms, size 10. Với từng lượt, phân tích giây 15–85. Mở [/stats trên máy cá nhân](http://127.0.0.1:18080/stats) hoặc [/stats trên VPN](http://100.106.186.86:18080/stats). `active` là số History đang xử lý, `peak` là đỉnh từ lúc mở server. `rejected` đếm lũy kế lượt bị từ chối do bận. Lấy số sau trừ số trước trên cùng tiến trình. Nếu có nhóm khác đang chạy, bạn không thể quy hết chênh lệch cho lượt của mình. Lab chỉ nhận tối đa 8 History đang xử lý cùng lúc, phần vượt nhận 503. Con số này khác số thread vì có người đang chờ hoặc ở bước Session.

| Người ảo | p95 OK (ms) | Lỗi % | OK/s | Số lượt bị từ chối (503) | Đạt? |
|---|---:|---:|---:|---:|---|
| 6 | | | | | |
| 12 | | | | | |
| 20 nếu cần | | | | | |
| 6 sau thử | | | | | |

Nếu 6 đạt và 12 trượt, thử 9 bằng lệnh sau rồi tiếp tục chia đôi khoảng. Đổi tên JTL và thư mục HTML mỗi lần. Với server lớp, thêm `-Jhost=100.106.186.86`.

```bash
jmeter -n -t solutions/history.jmx -Jusers=9 -Jloops=-1 -Jseconds=90 -Jramp=10 -l results/u9.jtl -e -o results/u9-html
```

## 4. Báo cáo cho trưởng nhóm (10 phút)

Báo mức cao nhất đã quan sát đạt và mức thấp nhất đã quan sát trượt. Lặp lại gần điểm chuyển ít nhất 3 lần, giữ nguyên điều kiện và báo mọi lần đo. Nếu tất cả đều đạt, chỉ khẳng định tới mức đã thử. Để biết bổ sung máy chủ có giúp phục vụ thêm khách không, đội kỹ thuật cần tăng tài nguyên rồi lặp lại cùng phép thử. Bài này chỉ cho biết kết quả của cấu hình đã chạy.

**Nộp bài** — Bảng kết quả, mức tải đã xác nhận và một điều bạn chưa thể kết luận.

**Gợi ý hỏi AI nếu cần** — “Từ bảng này, dấu hiệu nào phân biệt trả lỗi nhanh và cải thiện tốc độ thực sự?”

## Ghi nhớ sau bài 05

- Trước khi đọc kết quả, xác nhận đã tạo đúng tải. Báo từng ngưỡng và số liệu thay vì chỉ viết “chạy xong”.
- Nếu thời gian giảm còn số lỗi tăng, kiểm tra có bao nhiêu lượt thực sự hoàn thành.

**Tự kiểm** — 6 và 9 người đều đạt, 12 người trượt. Có thể báo tối đa 9 người không?

<details>
<summary>Đối chiếu kết luận</summary>

Có thể báo “đã xác nhận 9 người đạt trong điều kiện này, 12 người trượt”. Nếu cần thu hẹp giới hạn, thử 10 rồi 11 khi phù hợp, lặp lại ở mốc gần ngưỡng. Chưa có dữ liệu để loại trừ 10 hoặc 11.

</details>

[Thread Group](https://jmeter.apache.org/usermanual/component_reference.html#Thread_Group) · [Bài 06 →](06-spike.md)
