# 01 · Từ máy trống đến request đầu tiên

**Nhiệm vụ** — Xác nhận môi trường trước khi đội QA vào ca. Cuối buổi tự mở JMeter và đọc được một phản hồi HTTP. [Mục lục](README.md)

## 1. Chuẩn bị máy chạy JMeter (15–25 phút)

1. [Tải bộ bài tập nhánh course-v1](https://github.com/NhuTuanNA/autotest/archive/refs/heads/course-v1.zip), giải nén. Trong VS Code mở thư mục chứa README và các thư mục course, exercises. Mở **Terminal → New Terminal**.
2. Cài [Temurin JDK 17 hoặc 21](https://adoptium.net/temurin/releases/) phù hợp hệ điều hành. Windows chọn thêm vào PATH và đặt JAVA_HOME trong trình cài. Mac Apple Silicon chọn aarch64. Mở terminal mới, chạy `java -version`.
3. [Tải JMeter từ Apache](https://jmeter.apache.org/download_jmeter.cgi) → **Binaries** → `apache-jmeter-5.6.3.zip`. Đối chiếu SHA-512 theo liên kết bên cạnh gói tải. Giải nén vào thư mục có quyền ghi. Bên trong phải có `bin`, `lib`. Khóa học dùng 5.6.3, không cần plugin.
4. [Cài Node.js LTS](https://nodejs.org/en/download) phiên bản 22 trở lên để chạy lab và công cụ đọc kết quả. Chạy `node -v`. Máy chỉ làm server cần Node.js, có thể bỏ qua bước 2–3.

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

## 2. Chọn đúng một môi trường (10 phút)

### A. Dùng máy chủ của lớp

> Bank Lab ready at http://100.106.186.86:18080/health

1. Kết nối VPN của lớp. Nếu dùng Tailscale, [tải ứng dụng tại đây](https://tailscale.com/download), đăng nhập bằng tài khoản được cấp quyền và kết nối mạng của lớp. Cài ứng dụng riêng lẻ chưa cấp quyền truy cập máy chủ.
2. Mở [trang health](http://100.106.186.86:18080/health) trên máy của bạn. Khi server ở chế độ thường, trình duyệt trả về `{"status":"UP","mode":"normal"}`. Nếu mode là slow hoặc drift, hãy ghi lại trước khi đo.
3. Khi chạy các bài sau, thêm IP ở cuối lệnh, ví dụ `node run.js smoke 100.106.186.86`. Chỉ chạy tải khi đến lượt nhóm của bạn.

### B. Tự chạy nếu chưa vào được máy chủ

Không cần VPN. Dùng [Node.js LTS](https://nodejs.org/en/download) phiên bản 22 trở lên và [bộ bài tập course-v1](https://github.com/NhuTuanNA/autotest/archive/refs/heads/course-v1.zip) đã giải nén ở bước 1. Tại thư mục gốc repo, mở terminal riêng và chạy:

```bash
cd exercises/jmeter
node bank.js
```

Giữ cửa sổ này mở. Kiểm tra [health trên máy cá nhân](http://127.0.0.1:18080/health). Khi thấy `"status":"UP"`, dùng cửa sổ đã thiết lập PATH ở bước 1 để chạy JMeter. Các lệnh `node run.js` mặc định dùng localhost khi bỏ IP. Nhấn Ctrl+C tại cửa sổ server khi học xong. [Xem hướng dẫn Bank Lab](../../exercises/jmeter/README.md).

| Cách chạy | Server Name or IP | Kiểm tra bằng CLI từ thư mục exercises/jmeter |
|---|---|---|
| VPN của lớp | `100.106.186.86` | `node run.js smoke 100.106.186.86` |
| Trên máy cá nhân | `127.0.0.1` | `node run.js smoke` |

## 3. Dựng bằng tay (20 phút)

1. Chạy `jmeter` (Windows có thể mở `bin/jmeter.bat`). Chọn **File → New**. Test Plan là file mô tả toàn bộ phép thử.
2. Chuột phải Test Plan → **Add → Threads (Users) → Thread Group**. Điền Number of Threads = 1, Ramp-up Period = 1 giây, Loop Count = 1. Đây là một người ảo thực hiện một lượt.
3. Chuột phải Thread Group → **Add → Sampler → HTTP Request**. Đặt tên Health, Protocol `http`, Server Name or IP `100.106.186.86` (VPN lớp) hoặc `127.0.0.1` (tự chạy), Port `18080`, Method GET, Path `/health`. Không dán cả URL vào ô Server.
4. Chuột phải Thread Group → **Add → Listener → View Results Tree**. Tạo thư mục `my-work` ngang hàng với `solutions`, lưu thành `my-work/first.jmx`. Bấm nút tam giác xanh **Start**.
5. Chọn dòng Health. **Sampler result** cho biết mã HTTP và Load time. **Request** cho biết địa chỉ vừa gọi. **Response data** chứa JSON. Chụp một mẫu 200, status UP.

Nếu kẹt, mở [starter/health.jmx](../../exercises/jmeter/starter/health.jmx), chỉnh IP và thêm listener. Trước mỗi lần thử, dùng **Run → Clear All** để không đọc nhầm mẫu cũ.

## 4. Tự sửa lỗi (10 phút)

Đổi path thành `/healt`. Nếu trả 404, bạn đã gặp đúng server nhưng sai tài nguyên. Đổi về `/health`. Nếu Connection refused, kiểm tra tiến trình Node, IP, cổng và kết nối riêng. Nếu không tìm thấy jmeter, dùng `where.exe jmeter` trên Windows hoặc `which jmeter` trên Mac và kiểm tra lại đường dẫn tới bin. Lỗi Java thường do terminal cũ hoặc JAVA_HOME trỏ vào thư mục bin.

**Nộp bài** — File JMX tự tạo, một mẫu đúng, một mẫu sai. Giải thích cho đồng nghiệp vì sao 127.0.0.1 trên laptop của họ không gọi được server trên Mac của giảng viên.

**Hỏi AI** — “Tôi có HTTP 404 ở /healt. Hãy gợi ý hai bước phân biệt sai path và sai host, đừng sửa hộ.”

[Apache Getting Started](https://jmeter.apache.org/usermanual/get-started.html) · [Bài 02 →](02-functional.md)
