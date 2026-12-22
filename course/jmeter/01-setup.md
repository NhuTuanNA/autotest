# 01 · Gửi yêu cầu đầu tiên và đọc kết quả

[Mục lục](README.md) · [Ghi nhớ cuối bài](#ghi-nhớ-sau-bài-01) · [Tra thuật ngữ](notes.md) · 60–75 phút

## Tình huống và yêu cầu kiểm thử

> Sáng nay nhóm chuẩn bị kiểm thử chức năng tra cứu lịch sử giao dịch. Một bạn báo không mở được dịch vụ. Em kiểm tra từ máy của mình xem dịch vụ có trả lời không, rồi gửi lại kết quả nhé.

### Phân tích đề bài

Đừng vội dùng tài khoản để tra cứu. Trước hết hãy gọi chức năng hỏi tình trạng dịch vụ, tên là `/health`. Nếu có câu trả lời, hãy đọc cả mã phản hồi lẫn trạng thái bên trong. Nếu không có câu trả lời, hãy kiểm tra địa chỉ, máy chủ và kết nối.

**Việc bạn sẽ tự làm được** — Gửi yêu cầu từ JMeter, tìm kết quả và phân biệt “gọi sai địa chỉ chức năng” với “chưa kết nối được”. Cuối buổi bạn sẽ giữ lại tệp này để học bài 02.

Nếu đã chạy được `/health`, bạn có thể [thử lại với số người và số vòng khác nhau](#4-thay-một-giá-trị-và-đoán-kết-quả).

## 1. Cần những gì trước khi chạy?

Khi bạn bấm “Tra cứu”, ứng dụng gửi yêu cầu tới máy xử lý của ngân hàng (**máy chủ**, hay server). Cách hai bên trao đổi cho một chức năng được quy định qua **API**. Địa chỉ đầy đủ của chức năng đó là **URL**.

Khi bạn nhập địa chỉ vào trình duyệt, trình duyệt gửi một yêu cầu (**request**) và nhận câu trả lời (**response**). Hôm nay JMeter đóng vai trò bên gửi. Bank Lab là ứng dụng ngân hàng giả lập nhận yêu cầu. Bạn mở cùng địa chỉ trên trình duyệt trước để có kết quả đối chiếu.

| Thành phần | Tác dụng | Khi nào cần? |
|---|---|---|
| Java | Môi trường để JMeter chạy | Trên máy mở JMeter. Không cần biết viết Java |
| JMeter | Mô tả, gửi, lặp request và ghi kết quả | Mỗi khi bạn muốn tự động chạy kịch bản |
| Node.js | Chạy Bank Lab và các tiện ích của khóa học | Cần nếu tự mở server hoặc chạy các lệnh `node`. Có thể học bài 01–03 qua giao diện với server lớp mà chưa cài Node.js |
| PATH | Danh sách thư mục terminal tìm lệnh | Thêm thư mục `bin` để gọi `jmeter` từ thư mục bài tập |

### Cài đặt lần đầu

<details open>
<summary>Nếu đã cài JMeter, bấm để thu gọn phần này và chuyển đến bước 2.</summary>

**Cách đọc hướng dẫn** — Dấu → chỉ thứ tự chọn trong thực đơn. Ví dụ **File → New** nghĩa là bấm File rồi bấm New. Khi có khối lệnh, hãy sao chép từng dòng vào **Terminal** (cửa sổ nhập lệnh) rồi nhấn Enter. Chỉ chọn phần Windows hoặc macOS phù hợp với máy bạn.

1. [Tải bộ bài tập nhánh course-v1](https://github.com/NhuTuanNA/autotest/archive/refs/heads/course-v1.zip), giải nén. Dùng [Visual Studio Code](https://code.visualstudio.com/download) (VS Code), chọn **File → Open Folder** rồi mở thư mục vừa giải nén có cả hai thư mục con `course` và `exercises`. Mở **Terminal → New Terminal**.
2. Cài [Temurin JDK 17 hoặc 21](https://adoptium.net/temurin/releases/) phù hợp hệ điều hành. Windows chọn thêm vào PATH và đặt JAVA_HOME trong trình cài. Nếu dùng Mac chip M1, M2, M3 hoặc các dòng chip Apple mới hơn, chọn aarch64 (ARM 64 bit). Mở terminal mới, chạy `java -version`.
3. [Tải JMeter từ Apache](https://jmeter.apache.org/download_jmeter.cgi) → **Binaries** → `apache-jmeter-5.6.3.zip`. Đối chiếu SHA-512 theo liên kết bên cạnh gói tải. Giải nén vào thư mục có quyền ghi. Bên trong phải có `bin`, `lib`. Khóa học dùng 5.6.3, không cần plugin.
4. [Cài Node.js LTS](https://nodejs.org/en/download) phiên bản 22 trở lên để chạy lab và công cụ đọc kết quả. Chạy `node -v`. Máy chỉ làm server cần Node.js, có thể bỏ qua bước 2–3.

Lệnh `cd exercises/jmeter` đưa bạn từ thư mục gốc vừa giải nén vào thư mục thực hành. Sau khi nhập `jmeter -v`, bạn cần thấy số phiên bản JMeter.

**PowerShell trên Windows** — Thay thư mục theo nơi giải nén. PATH dưới đây chỉ có hiệu lực trong cửa sổ đang mở.

```powershell
cd exercises/jmeter
$env:Path = "C:\Tools\apache-jmeter-5.6.3\bin;$env:Path"
jmeter -v
```

**Terminal trên macOS** — Ví dụ giải nén trong Downloads.

```bash
cd exercises/jmeter
export PATH="$HOME/Downloads/apache-jmeter-5.6.3/bin:$PATH"
jmeter -v
```

</details>

## 2. Chọn nơi thực hành (10 phút)

Chọn A nếu đã có quyền vào mạng riêng của lớp (VPN). Nếu chưa có quyền hoặc muốn tự học một mình, chọn B.

### A. Dùng máy chủ của lớp

> Bank Lab ready at http://100.106.186.86:18080/health

1. Kết nối VPN của lớp. Nếu dùng Tailscale, [tải ứng dụng tại đây](https://tailscale.com/download), đăng nhập bằng tài khoản được cấp quyền và kết nối mạng của lớp. Cài ứng dụng riêng lẻ chưa cấp quyền truy cập máy chủ.
2. Mở [trang health](http://100.106.186.86:18080/health) trên máy của bạn. Khi server ở chế độ thường, trình duyệt trả về `{"status":"UP","mode":"normal"}`. Trường `mode` cho biết chế độ mô phỏng. `normal` là bình thường, `slow` cố ý trả lời chậm, `drift` chậm dần. Cả ba đều có thể dùng để học cách gửi yêu cầu.
3. Ghi lại IP `100.106.186.86`. Chỉ chạy tải khi đến lượt nhóm của bạn.

### B. Tự chạy nếu chưa vào được máy chủ

Không cần VPN. Dùng [Node.js LTS](https://nodejs.org/en/download) phiên bản 22 trở lên và [bộ bài tập course-v1](https://github.com/NhuTuanNA/autotest/archive/refs/heads/course-v1.zip) đã giải nén ở bước 1. Tại thư mục gốc repo, mở terminal riêng và chạy:

```bash
cd exercises/jmeter
node bank.js
```

Giữ cửa sổ này mở. Kiểm tra [health trên máy cá nhân](http://127.0.0.1:18080/health). Khi thấy `"status":"UP"`, dùng cửa sổ đã thiết lập PATH ở bước 1 để chạy JMeter. Các lệnh `node run.js` mặc định dùng localhost khi bỏ IP. Nhấn Ctrl+C tại cửa sổ server khi học xong. [Xem hướng dẫn Bank Lab](../../exercises/jmeter/README.md).

## 3. Dựng một lần gọi có thể quan sát được

Mở `jmeter` hoặc `bin/jmeter.bat` trên Windows. Chọn **File → New**. Mỗi lần thêm thành phần, hãy nhìn xem nó nằm dưới mục nào trong cây bên trái. Vị trí đó quyết định nó tác động tới request nào.

| Câu hỏi | Thao tác trong JMeter | Tác dụng |
|---|---|---|
| Lưu cả kịch bản ở đâu? | Chọn **Test Plan**, đặt tên Bank Lab | Kịch bản gồm cấu hình và các bước. Lưu thành file `.jmx` để chạy lại |
| Ai thực hiện? | Chuột phải Test Plan → **Add → Threads (Users) → Thread Group** | Nhóm người dùng ảo. Mỗi thread thực hiện các bước trong nhóm theo thứ tự |
| Gửi yêu cầu gì? | Chuột phải Thread Group → **Add → Sampler → HTTP Request**. Đặt Name = Health | Sampler thực hiện một thao tác. Tên Health giúp tìm kết quả, địa chỉ đích do các ô bên dưới quyết định |
| Xem kết quả ở đâu? | Chuột phải Thread Group → **Add → Listener → View Results Tree** | Listener cho xem từng lần gọi trong nhóm. Tắt khi đo tải vì giữ nhiều kết quả trong bộ nhớ |

### Vì sao đặt ba ô của Thread Group bằng 1?

- **Number of Threads = 1** — một người ảo. Dùng khi cần xem rõ một lượt có đúng hay không.
- **Ramp-up Period = 1 giây** — khoảng thời gian phân bố việc khởi động người dùng. Ví dụ 3 thread trong 6 giây sẽ bắt đầu cách nhau khoảng 2 giây. Với một thread, người đầu có thể chạy ngay. Ô này không đặt thời gian chờ giữa hai lần gọi.
- **Loop Count = 1** — mỗi người chạy qua các bước một lần. Giữ ô Infinite tắt. Muốn một người thử lại ba lượt thì thay Loop Count, giữ số thread bằng 1.

### Từ URL sang HTTP Request

Với `http://100.106.186.86:18080/health`, điền các ô sau. Nếu tự chạy, chỉ đổi IP thành `127.0.0.1`.

| Ô | Giá trị | Vì sao cần? |
|---|---|---|
| Protocol | `http` | Cách giao tiếp mà Bank Lab cung cấp. Với URL bắt đầu bằng `https://` thì điền `https` |
| Server Name or IP | `100.106.186.86` | Máy nhận yêu cầu. `127.0.0.1` luôn chỉ chính máy đang chạy JMeter |
| Port Number | `18080` | Cổng Bank Lab đang lắng nghe. Bỏ trống với HTTP sẽ dùng cổng mặc định 80 |
| Method | `GET` | API này cho đọc trạng thái. Chọn theo tài liệu của từng API |
| Path | `/health` | Chức năng cần gọi trên máy đó. Cùng máy còn có `/stats` để xem bộ đếm |

Chọn **File → Save Test Plan As**, tạo thư mục `my-work` ngay trong `exercises/jmeter` và lưu `first.jmx`. Bấm **Start** một lần. Nếu bị kẹt, mở [bản khởi đầu](../../exercises/jmeter/starter/health.jmx), chỉnh IP và thêm View Results Tree.

Trong **View Results Tree**, chọn dòng Health. Một dòng kết quả của lần thực hiện sampler gọi là **sample**. Trong bài này, một lần gửi tạo một sample.

1. **Request** — xem phương thức và địa chỉ đã gửi. So với URL vừa mở trên trình duyệt.
2. **Sampler result** — tìm Response code và Load time. Mã `200` cho biết server báo lần gọi thành công. Load time là thời gian của mẫu này, tính bằng mili giây.
3. **Response data** — đọc nội dung. Tìm `"status":"UP"` và ghi lại `mode`. Một mẫu nhanh chưa chứng minh được hệ thống đáp ứng giờ cao điểm.

## 4. Thay một giá trị và đoán kết quả

Trước mỗi lượt, đợi lượt trước kết thúc rồi chọn **Run → Clear All**. Thao tác này xóa kết quả đang xem, vẫn giữ kịch bản và dữ liệu trên server. Chỉ để một HTTP Request trong nhóm. Trước khi bấm Start, viết dự đoán vào giấy.

| Lượt | Thread | Loop | Path | Cần quan sát |
|---|---:|---:|---|---|
| A | 1 | 1 | `/health` | Mã HTTP và trường status |
| B | 1 | 3 | `/health` | Số dòng Health và tên người dùng ảo (thread) |
| C | 3 | 1 | `/health` | Số dòng Health và số tên thread khác nhau |
| D | 1 | 1 | `/healt` | Có nhận được câu trả lời từ server không? |

<details>
<summary>Đã chạy xong? Mở để so kết quả và giải thích.</summary>

A có một mẫu 200. B và C cùng có ba mẫu. B do một người lặp ba lần, C do ba người mỗi người một lần. Xem **Thread Name** trong Sampler result để phân biệt. Request ngắn có thể kết thúc trước khi thread tiếp theo bắt đầu, nên ba thread chưa chắc gửi cùng lúc.

D có một mẫu 404 với `{"error":"not_found"}`. Bạn đã nhận được HTTP từ server. Hãy so Path với URL đúng. Nếu thấy `Connection refused` và không có mã HTTP, kiểm tra tiến trình server, IP, cổng và VPN trước.

</details>

**Thử không nhìn hướng dẫn** — Giữ nguyên địa chỉ máy chủ, chỉ thay Path bằng `/stats` và dùng GET. Tìm `uptimeSec` trong phản hồi và giải thích vì sao không cần tạo Thread Group mới. Sau đó trả Path về `/health`, để 1 thread, 1 vòng và lưu `first.jmx` cho bài 02.

## Ghi nhớ sau bài 01

- Thread Group quy định **ai chạy và lặp bao nhiêu lần**. HTTP Request quy định **gọi gì**. View Results Tree cho biết **đã xảy ra gì**.
- Với kịch bản tuần tự, số vòng cố định và không dừng sớm, số lần gọi dự kiến bằng số thread × số vòng mỗi thread × số HTTP Request chạy trong một vòng.
- Hôm nay **bạn** đọc `UP` bằng mắt. Nếu server trả 200 kèm `DOWN`, chưa có quy tắc nào trong file này yêu cầu JMeter báo lỗi vì chữ `DOWN`. Đó là việc của bài 02.

**Nếu chưa chạy được** — Nếu máy báo “không tìm thấy lệnh”, mở cửa sổ Terminal mới sau khi cài Java và nhập lại dòng thiết lập PATH cho JMeter. Nếu trình duyệt cũng không mở được trang health, quay lại phần 2. Nếu trình duyệt mở được nhưng JMeter lỗi, đối chiếu bốn ô Protocol, Server Name or IP, Port và Path.

**Nộp bài** — File `first.jmx` và hai dòng giải thích kết quả B, C. Nếu chưa giải thích được vì sao hai lượt đều có ba mẫu, hãy xem lại Thread Name.

[Apache Getting Started](https://jmeter.apache.org/usermanual/get-started.html) · [Bài 02 →](02-functional.md)
