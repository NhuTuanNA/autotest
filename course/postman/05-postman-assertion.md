# Buổi 05 — Viết assertion bằng JavaScript trong Postman

**70 phút** · Dùng lại hai API của [Buổi 03](03-postman-basic.md). Sau buổi này, bạn có thể biến từng dòng expected result thành một test, đọc lý do FAIL và tự kiểm tra dữ liệu gửi lên bằng POST.

**Tình huống.** Bạn yêu cầu bài viết số 1. API trả HTTP 200 nhưng lại gửi bài số 2. Nếu chỉ nhìn status, bạn sẽ bỏ sót lỗi nào? Hãy viết test để lần sau Postman tự phát hiện.

## 1. Gửi request và đối chiếu bằng mắt (10 phút)

1. Tải [JavaScript-Postman.postman_collection.json](../../exercises/postman/JavaScript-Postman.postman_collection.json) bằng **Download raw file** trên GitHub. Trong Postman, chọn **Import** và mở file. Bài này dùng collection **JavaScript + Postman**, tách riêng để giữ nguyên bài tập Buổi 03.
2. Mở **05A - GET Post 1** rồi bấm **Send**. Xem status, sau đó mở **Body**. Đối chiếu từng dòng trong bảng trước khi xem kết quả tự động.
3. Mở **Test Results**. Bạn sẽ thấy **2 PASS** đầu tiên. Chọn **Scripts → Post-response** để xem JavaScript đã chạy sau khi nhận response. Giao diện cũ gọi phần này là **Tests**.

| Yêu cầu cho `GET https://jsonplaceholder.typicode.com/posts/1` | Xem ở đâu? | Expected | Script mẫu |
| --- | --- | --- | --- |
| Lấy thành công | HTTP status | 200 | Đã có |
| Đúng bài viết | Body → `id` | Số 1 | Đã có |
| Đúng tác giả của dữ liệu mẫu | Body → `userId` | Số 1 | Tự viết |
| Có trường tiêu đề | Body → `title` | Có trường này | Tự viết |

`id` và `userId` tình cờ cùng bằng 1. Chúng trả lời hai câu hỏi khác nhau. Mục 3 sẽ giúp bạn kiểm tra xem mình có đọc nhầm trường hay không.

## 2. Đọc và viết lại hai test đầu (15 phút)

**Assertion** là phép kiểm tra kết quả thực tế (*actual*) so với điều mong đợi (*expected*). Xem hai test có sẵn dưới đây rồi thử gõ lại. Nếu tự tạo request, dán trọn khối vào **Post-response**. Nếu đã import, thay nội dung cũ để tránh test trùng.

```javascript
pm.test("HTTP 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Đúng bài viết số 1", function () {
  const post = pm.response.json();
  pm.expect(post.id).to.eql(1);
});
```

| Thành phần | Khi chạy, điều gì xảy ra? |
| --- | --- |
| `pm` | Postman cung cấp đối tượng này để script truy cập request, response và chức năng test. |
| `pm.test("tên", function () { ... });` | Tạo một dòng kết quả. Postman gọi hàm trong đó để thực hiện các bước kiểm tra. |
| `pm.response.to.have.status(200)` | So HTTP status thực nhận với 200. |
| `const post = pm.response.json()` | Đọc body JSON thành dữ liệu JavaScript, đặt tên là `post`. |
| `post.id` | Dấu chấm lấy giá trị trường `id` từ bài viết. |
| `pm.expect(post.id).to.eql(1)` | Bên trong `expect` là actual. Bên trong `eql` là expected. Số `1` khác chuỗi `"1"`. |

Dấu `{ }` bao phần việc của hàm. Biến `post` khai báo trong hàm thứ hai chỉ dùng được ở bên trong hàm đó. Khi viết test mới, bạn có thể đọc JSON lại hoặc đặt biến dùng chung bên ngoài các hàm như ở mục 4.

**Thử quan sát.** Thêm `console.log("ID nhận được", post.id);` ngay dưới dòng khai báo `post`. Bấm **Save → Send**, mở **Postman Console**. Bạn sẽ thấy ID nhưng số test vẫn bằng 2. Log giúp xem dữ liệu. Assertion mới kiểm tra dữ liệu đó.

## 3. Tạo lỗi có chủ đích rồi tự bổ sung test (20 phút)

1. Giữ URL, đổi `.to.eql(1)` của ID thành `.to.eql(999)`. Lưu và gửi lại. Dự kiến **1 PASS, 1 FAIL**.
2. Mở dòng lỗi. Với thông báo dạng `expected 1 to deeply equal 999`, số **1 là actual**, **999 là expected**. Đối chiếu URL và Body để xác định chính test vừa bị sửa sai. Khôi phục expected về 1 rồi chạy lại.
3. Tự viết hai test còn thiếu ở bảng mục 1. Mỗi test đặt tên riêng. Gợi ý cho tiêu đề là `pm.expect(post).to.have.property("title")`. Lưu, gửi lại và kiểm tra **4 PASS**.

<details>
<summary>Đối chiếu hai test cần thêm sau khi đã tự viết</summary>

```javascript
pm.test("Bài viết thuộc người dùng 1", function () {
  const post = pm.response.json();
  pm.expect(post.userId).to.eql(1);
});

pm.test("Có trường title", function () {
  const post = pm.response.json();
  pm.expect(post).to.have.property("title");
});
```

Một trường `title` có giá trị `""` hoặc `null` vẫn tồn tại. Sang Buổi 06, bạn sẽ viết hàm phát hiện cả trường hợp tiêu đề chỉ chứa khoảng trắng.

</details>

**Kiểm tra xem test có bắt đúng lỗi.** Đổi riêng URL thành `https://jsonplaceholder.typicode.com/posts/2`. Bài 2 cũng thuộc người dùng 1. Kết quả phải là **3 PASS, 1 FAIL** ở dòng mã bài viết. Nếu cả bốn đều PASS, xem lại bạn có lấy `userId` để kiểm tra mã bài viết hoặc lấy expected từ chính response không. Đưa URL về `/posts/1` rồi chạy lại.

## 4. Tự làm với POST và dữ liệu thay đổi (20 phút)

Mở **05B - POST Post**. Trong **Body → raw → JSON**, kiểm tra dữ liệu gửi đến `POST https://jsonplaceholder.typicode.com/posts`.

```json
{
  "title": "bank transfer",
  "body": "first API test",
  "userId": 1
}
```

Đây là bài viết có tiêu đề “bank transfer”. JSONPlaceholder mô phỏng việc tạo bài viết và trả HTTP 201. Dữ liệu mới không được lưu lâu dài nên không dùng GET tiếp theo để chứng minh POST đã lưu.

**Bài toán.** Mỗi lần đổi tiêu đề, bạn có muốn sửa cả script? Với yêu cầu API trả lại đúng dữ liệu đã gửi, hãy lấy expected từ request. Script của 05B đã có phần sau.

```javascript
pm.test("Tạo bài viết trả HTTP 201", function () {
  pm.response.to.have.status(201);
});

const sent = JSON.parse(pm.request.body.raw);
const created = pm.response.json();

pm.test("Trả lại đúng tiêu đề đã gửi", function () {
  pm.expect(created.title).to.eql(sent.title);
});
```

- `pm.request.body.raw` là chuỗi JSON đã nhập. `JSON.parse(...)` chuyển chuỗi thành object để lấy `sent.title`. Bài này dùng JSON thuần, không có biến mẫu.
- `created` là dữ liệu nhận về. `created.body` là trường nội dung của bài viết trong JSON, còn `pm.response` đại diện cho toàn bộ phản hồi HTTP.
- Nếu gõ `pm.expect(created.title).to.eql(created.title)`, bạn đang so một giá trị với chính nó. Cách đó bỏ sót lỗi API trả sai tiêu đề.

**Thực hành độc lập**

1. Send, xác nhận **2 PASS**. Đổi `title` thành `"đối soát cuối ngày"`, đổi `userId` thành số `7` rồi gửi lại. Kiểm tra cả Body và hai kết quả.
2. Viết thêm ba test, lần lượt kiểm tra `userId`, nội dung `body` khớp dữ liệu đã gửi và response có trường `id`. Kỳ vọng **5 PASS**.
3. Trong test nội dung, cố tình so `created.body` với `sent.title`. Kỳ vọng **4 PASS, 1 FAIL**. Ghi lại hai giá trị khác nhau, sửa đúng trường rồi gửi lại.

<details>
<summary>Đối chiếu ba test cần thêm vào cuối 05B</summary>

```javascript
pm.test("Đúng người tạo", function () {
  pm.expect(created.userId).to.eql(sent.userId);
});

pm.test("Đúng nội dung", function () {
  pm.expect(created.body).to.eql(sent.body);
});

pm.test("Có mã bài viết", function () {
  pm.expect(created).to.have.property("id");
});
```

</details>

## 5. Kinh nghiệm (5 phút)

| Dấu hiệu | Việc cần kiểm tra |
| --- | --- |
| Không thấy dòng test nào | Mở đúng request, kiểm tra **Post-response**, lưu rồi Send. Xem Console nếu có lỗi cú pháp. |
| `post is not defined` | Biến có nằm trong một hàm khác không? Xem lại phạm vi biến ở mục 2. |
| Lỗi `JSON.parse` ở 05B | Kiểm tra Body → raw → JSON, dấu phẩy, dấu ngoặc kép và Content-Type `application/json`. |
| Status đúng nhưng thiếu test body | Xem response có phải JSON không. Lỗi khi đọc JSON ngoài `pm.test` có thể làm dừng các dòng tiếp theo. |

**Prompt AI**

> Tôi gửi URL, request body, response và một test bị lỗi. Hãy chỉ ra actual, expected và căn cứ để chọn expected. Cho tôi hai gợi ý tự tìm lỗi trước khi đưa code.

**Interview**

1. Assertion là gì? Một test PASS chứng minh được điều gì?
2. Nếu HTTP 200 nhưng ID sai, hai dòng kết quả sẽ ra sao?
3. Khi nào nên lấy expected từ request? Vì sao không lấy từ chính trường response đang kiểm tra?

**Checklist**

- [ ] Tự viết lại được test status và test một trường JSON.
- [ ] Gây lỗi, đọc đúng actual/expected và đưa 05A về 4 PASS, 05B về 5 PASS.
- [ ] Giải thích được khác biệt giữa trường tồn tại và trường có nội dung hợp lệ.

**Học tiếp** · [Buổi 06 — JavaScript I](06-javascript-1.md) · [Buổi 16 — Collection Runner](16-postman-api-automation.md)

**Tài liệu** · [Video tham khảo](https://www.youtube.com/watch?v=E-GD4jK5fIQ) · [Postman test scripts](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts/) · [JSONPlaceholder Guide](https://jsonplaceholder.typicode.com/guide/)
