# 04 · Từ số khách hàng đến số lượt tra cứu cần thử

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-04) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Chi nhánh có 1.000 khách dùng ngân hàng số. Sắp đến ngày trả lương, em thử xem dịch vụ tra cứu có chịu được không nhé.

### Phân tích đề bài

Con số 1.000 cho biết quy mô danh sách khách. Để mô phỏng giờ cao điểm, bạn còn cần biết trong một phút có bao nhiêu lượt xem, một khách xem mấy lần và thường nghỉ bao lâu giữa các thao tác. Nếu chưa biết, hãy ghi đây là thông tin cần hỏi lại.

**Việc bạn sẽ tự làm được** — Đổi số lượt tra cứu mỗi phút thành thông số chạy thử. Trước khi thử đông người, bạn sẽ kiểm tra một lượt có chạy đúng không, rồi đo tốc độ khi chỉ một khách sử dụng để làm mốc so sánh.

**Lần đầu chạy bằng lệnh** — Trong các bài trước, bạn chọn từng mục trên màn hình. Từ đây, bạn có thể yêu cầu máy chạy một kịch bản đã lưu chỉ bằng một dòng lệnh. Cách này gọi là CLI. Bạn không cần viết chương trình.

1. Mở [Bank Lab](../../exercises/jmeter/README.md) ở chế độ bình thường (`normal`).
2. Mở Terminal tại thư mục `exercises/jmeter`. Gõ lần lượt `node -v` và `jmeter -v`. Nếu không thấy số phiên bản, xem [bài 01](01-setup.md).
3. Khi gặp `node run.js smoke`, hãy hiểu là “dùng Node.js chạy tệp có sẵn run.js và chọn bài kiểm tra nhanh smoke”. Tệp này gọi kịch bản mẫu trong `solutions`. Muốn chạy tệp tự tạo, dùng lệnh JMeter trực tiếp ở phần 3.

| Khi cần… | Chọn | Câu hỏi phải trả lời trước khi đi tiếp |
|---|---|---|
| Tìm chỗ sai ở một lần thử | Giao diện (GUI), View Results Tree | Header và dữ liệu có đúng không? |
| Kiểm nhanh sau khi đổi máy, địa chỉ hoặc kịch bản | Smoke, 1 vòng | Đủ cả hai request và không lỗi? |
| Có mốc để so với lúc nhiều người dùng | Baseline, 1 người lặp 60 giây | Khi tải thấp, một lần đọc thường mất bao lâu? |
| Lặp phép đo giống nhau | Dòng lệnh (CLI) | Người khác có chạy lại đúng file và thông số không? |

## 1. Hỏi để đo đúng (15 phút)

Hãy hỏi người giao việc ba câu trước khi điền số vào JMeter.

- Vào phút đông nhất của ngày trả lương, khách xem lịch sử bao nhiêu lượt? Mỗi lượt thường xem mấy dòng?
- Khách đăng nhập một lần rồi xem nhiều lần hay mỗi lần xem lại đăng nhập? Giữa hai lượt cách nhau bao lâu?
- Khách có thể chờ tối đa bao lâu và bao nhiêu lượt lỗi thì phải dừng thử?

**Ví dụ tính nhẩm.** Với 600 lượt xem/phút, mục tiêu trung bình là 10 lượt xem/giây. Nếu một người hoàn thành một chu kỳ sau 3 giây kể cả thời gian nghĩ, ước tính ban đầu là 10 × 3 = 30 người hoạt động. Đây là bài tính, không phải lệnh chạy trên lab.

Trong lab, mỗi vòng mở phiên rồi đọc lịch sử một lần. 10 lượt hoàn chỉnh/s tương ứng khoảng 20 HTTP request/s. Đừng cộng hai nhãn rồi báo 20 giao dịch/s. Nếu thực tế một lần đăng nhập phục vụ 10 lần đọc, có thể bọc Session trong **Once Only Controller**, dùng tài khoản cố định theo thread và kiểm vòng đời token. CSV thay user mỗi vòng sẽ làm sai mô hình đó.

## 2. Chọn các thông số cho kịch bản (10 phút)

Mở [history.jmx](../../exercises/jmeter/solutions/history.jmx) trong GUI, chọn Thread Group. Xem bảng trước khi chạy. Chỉ dùng GUI cho 1–3 người để gỡ lỗi, tắt View Results Tree và Debug Sampler khi đo tải.

| Thuộc tính | Ý nghĩa |
|---|---|
| users | Số người dùng ảo. Mỗi người thực hiện các bước trong một vòng theo thứ tự |
| ramp | Số giây để lần lượt cho người dùng ảo bắt đầu |
| loops | Số vòng mỗi người. 1 cho smoke, -1 lặp đến khi hết thời lượng |
| seconds | Tổng thời lượng được lập lịch, bao gồm ramp-up. Giới hạn vòng có thể làm dừng sớm |
| think | Thời gian chờ trước History, mili giây |
| size | Số bản ghi trả về |
| host | IP lab. Mặc định 127.0.0.1 |

Trong file mẫu, `${__P(users,1)}` nghĩa là đọc thuộc tính users, dùng 1 nếu không truyền. Ví dụ `-Jusers=6` thay số thread cho lần chạy đó. Khác với `${user}` ở bài 03, đây là cấu hình chung cho cả lượt chạy. File tự tạo với ô Threads ghi cố định số 1 sẽ không tự đổi theo `-Jusers`.

## 3. Chạy thật (20 phút)

Từ `exercises/jmeter`, server ở chế độ normal. Khi dùng chung, thay lệnh đầu bằng `node run.js smoke 100.106.186.86` và tương tự cho các lượt khác.

```bash
node run.js smoke
node run.js baseline
```

Smoke phải có hai dòng kết quả, mỗi nhãn đúng 1 mẫu và errors = 0. Nếu sai thì dừng để sửa. Baseline chạy 1 người 60 giây. Công cụ tạo thư mục mới dưới `results` cho từng lượt. Mở `html/index.html`, tìm Statistics, chụp dòng 02 History. Đối chiếu `run.txt`, `samples.jtl` và `jmeter.log`.

| Bạn cần tìm gì? | Mở file nào? |
|---|---|
| Lệnh nào đã tạo kết quả? | `run.txt` do run.js lưu, gồm mode và tham số |
| Mẫu nào sai, mất bao lâu? | `samples.jtl` chứa từng kết quả dạng bảng CSV trong lab |
| Vì sao JMeter không đọc được CSV hoặc dừng bất thường? | `jmeter.log` chứa nhật ký của công cụ |
| Xu hướng nào đáng chú ý? | `html/index.html` tổng hợp thành bảng và biểu đồ |

**Đọc ngay ba số** — Ở dòng `02 History` do `summary.js` in, `errors` đếm lượt sai, `okPerSec` là số lần đọc thành công mỗi giây. `p95SuccessMs` là mốc thời gian mà ít nhất 95% lượt thành công trong tập đo hoàn tất trong thời gian đó hoặc nhanh hơn. Với 100 mẫu thành công đã xếp từ nhanh đến chậm, lấy mẫu thứ 95. Một lượt smoke không đủ để kết luận về tốc độ thường gặp.

**Tự gõ lệnh gốc** — Sau smoke, thư mục results đã có. Dùng tên mới mỗi lần. Với máy khác, thêm `-Jhost=100.106.186.86`.

```bash
jmeter -n -t solutions/history.jmx -Jusers=1 -Jramp=1 -Jloops=-1 -Jseconds=60 -Jthink=300 -Jsize=10 -l results/base01.jtl -j results/base01.log -e -o results/base01-html
node summary.js results/base01.jtl 10 55
```

Bạn có thể tra từng phần của lệnh, không cần học thuộc. `-n` chạy không mở giao diện, `-t` chọn kịch bản, `-J` truyền giá trị cho các ô đã chuẩn bị, `-l` ghi kết quả từng lần gọi, `-j` ghi nhật ký, `-e -o` tạo báo cáo vào thư mục mới hoặc trống. Nếu chỉ còn JTL, dùng `jmeter -g results/base01.jtl -o results/rebuilt-html`. Lưu kết quả trước khi thay đổi tham số.

## 4. Nếu khách nghỉ lâu hơn giữa hai thao tác thì sao? (15 phút)

Trong lệnh gốc, đổi `-Jthink=300` thành `-Jthink=900` và mọi chữ `base01` thành `base02` ở cả hai dòng để giữ kết quả cũ. Dự đoán rồi đo số History thành công/s và p95. Với mô hình đóng, một user phải chờ phản hồi rồi mới đi tiếp, nên khi hệ thống chậm số request/s có thể tự giảm. Số thread không bảo đảm RPS (số request mỗi giây) cố định.

**Mở rộng** — Khi yêu cầu quy định số lần gọi mỗi phút, bạn có thể điều tiết tốc độ. Muốn nhắm 10 History/s, thử **Constant Throughput Timer** ở riêng History trong bản sao, 600 sample/phút, chế độ all active threads in current thread group (shared). Bỏ Constant Timer cũ, bảo đảm đủ thread và đo lại RPS thực tế. Timer chỉ có thể làm chậm luồng gửi.

**Nộp bài** — Hai kết quả baseline, thông số và giả thuyết đã kiểm.

**Gợi ý hỏi AI nếu cần** — “Vì sao số lượt xem mỗi giây giảm dù thời gian dịch vụ trả lời gần như không đổi khi tôi cho khách nghỉ lâu hơn?”

## Ghi nhớ sau bài 04

- Số tài khoản, số thread, số HTTP request và số việc hoàn thành là bốn số khác nhau. Luôn ghi đơn vị bên cạnh kết quả.
- Đổi think time là đổi nhịp thao tác của người dùng. Đổi ramp là đổi cách người dùng bắt đầu. Cả hai tác động đến tải theo cách khác nhau.

**Tự kiểm** — Giả sử Session mất 20 ms, History mất 80 ms, không có chi phí khác. Một thread có thể hoàn tất bao nhiêu lượt đọc mỗi giây với hai mức chờ vừa thử?

<details>
<summary>Đáp án và cách đối chiếu số thật</summary>

Với 300 ms chờ, một vòng mất 20 + 300 + 80 = 400 ms, khoảng 2,5 lượt/s. Chờ 900 ms thì mất 1.000 ms, khoảng 1 lượt/s. Đối chiếu `okPerSec` của History. Thực tế còn thời gian xử lý biến, mạng và các chi phí khác. So cùng cửa sổ 10–55 giây của cả hai lần.

</details>

[CLI](https://jmeter.apache.org/usermanual/get-started.html) · [Best practices](https://jmeter.apache.org/usermanual/best-practices.html) · [Bài 05 →](05-load.md)
