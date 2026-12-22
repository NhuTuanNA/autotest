# Buổi 05 — JavaScript I • Kiểm tra một công việc trong Postman

**75 phút** · Đã học [Buổi 04 — Assertion](04-postman-assertion.md). Hôm nay bạn sẽ đọc một response, viết hàm kiểm tra tiêu đề rồi tự áp dụng cách đó cho một công việc khác.

**Tình huống.** Người dùng mở công việc số 1 trong danh sách việc cần làm (Todo). Màn hình lại đánh dấu đã hoàn thành. API vẫn trả HTTP 200. Làm sao biết API có trả sai trạng thái không?

## 1. Chạy mẫu và đọc dữ liệu (10 phút)

Import [collection thực hành](../../exercises/postman/JavaScript-Postman.postman_collection.json) vào Postman nếu chưa có (GitHub → **Download raw file** → Postman → **Import**). Chọn **JavaScript + Postman → 05A - Todo 1**. Bấm **Send** rồi xem **Body** và **Test Results**. Mẫu có **4 PASS**.

Bạn cũng có thể tự tạo `GET https://jsonplaceholder.typicode.com/todos/1`. Mở **Scripts → Post-response** và dùng script đầy đủ ở mục 4.

```json
{
  "userId": 1,
  "id": 1,
  "title": "delectus aut autem",
  "completed": false
}
```

`id` là mã công việc, `userId` là mã người sở hữu. `completed` là trạng thái hoàn thành. Dữ liệu mẫu cho biết công việc 1 chưa xong. Nếu API trả đúng như trên mà màn hình vẫn đánh dấu đã xong, hãy kiểm tra tiếp cách giao diện đọc và hiển thị dữ liệu.

## 2. Biến, kiểu dữ liệu và phép so sánh (15 phút)

Trong 05A, mở **Scripts → Post-response** và bật **Postman Console**. Thêm đoạn sau vào **cuối** script 05A, bấm **Send**, đọc log rồi xóa đoạn vừa thêm. Đoán kết quả từng dòng trước khi chạy.

```javascript
const sample = pm.response.json();
let label = "Chưa xong";
if (sample.completed === true) {
  label = "Đã xong";
}
console.log(label);
console.log(typeof sample.id, typeof sample.title, typeof sample.completed);
console.log(sample.id === 1, sample.id === "1");
console.log(sample.completed === false, sample.completed === "false");
```

| Cú pháp | Cách đọc | Kết quả với Todo 1 |
| --- | --- | --- |
| `const sample = ...` | Đặt tên cho giá trị sẽ dùng lại. Không gán lại biến này | Dữ liệu JSON đã được đọc thành object |
| `let label = ...` | Dùng `let` khi cần gán lại, ví dụ đổi nhãn hiển thị | `Chưa xong` |
| `typeof` | Hỏi kiểu của giá trị | `number string boolean` |
| `===` | So cả kiểu và giá trị | Hai dòng cuối đều in `true false` |
| `!==` | Khác kiểu hoặc khác giá trị | `sample.id !== "1"` là `true` |

`=` dùng để gán. Viết `if (sample.completed = true)` sẽ sửa dữ liệu đang kiểm tra. Dùng `===` để so sánh. Chuỗi `"false"` có ký tự nên khi đặt trực tiếp trong `if` vẫn đi vào nhánh đúng. Vì thế cần kiểm tra boolean thật trong response.

**Thử nhanh.** Đổi `false` thành `"false"` ở biến `expectedCompleted` của 05A. Kết quả là **3 PASS, 1 FAIL** dù hai giá trị trông gần giống nhau. Xem kiểu của chúng, sau đó sửa lại.

## 3. Từ điều kiện đến hàm kiểm tra (15 phút)

Yêu cầu của bài tập là tiêu đề phải là chuỗi và có nội dung sau khi bỏ khoảng trắng ở hai đầu. Đặt tên cho quy tắc này để dùng lại.

```javascript
function isValidTitle(title) {
  return typeof title === "string" && title.trim().length > 0;
}
```

- `function` khai báo hàm. `title` là tham số. Khi gọi `isValidTitle(todo.title)`, hàm nhận tiêu đề thực tế.
- `&&` yêu cầu cả hai điều kiện đúng. Nếu vế trái sai, JavaScript bỏ qua vế phải. Nhờ đó `null` hoặc trường bị thiếu không làm lỗi khi gọi `trim()`.
- `trim()` bỏ khoảng trắng hai đầu, `length` đếm độ dài chuỗi còn lại. `> 0` nghĩa là còn nội dung.
- `return` gửi kết quả về chỗ gọi. Nếu chỉ dùng `console.log`, hàm in ra màn hình nhưng chỗ gọi nhận `undefined`.

**Thực hành.** 05A đã có hàm trên. Thêm các dòng dưới vào cuối script rồi Send. Kiểm tra kết quả trong Console.

```javascript
console.log(isValidTitle("  Học Postman  ")); // true
console.log(isValidTitle("   "));            // false
console.log(isValidTitle(null));             // false
console.log(isValidTitle(123));              // false
```

Thử bỏ `.trim()`. Dữ liệu thật ở 05A vẫn qua test, nhưng dòng thứ hai in `true`. Đây là lý do phải thử cả dữ liệu biên khi viết hàm kiểm tra. Khôi phục hàm và xóa bốn dòng log.

## 4. Ghép thành script và tự viết case thứ hai (20 phút)

Đây là **toàn bộ** Post-response của 05A. Nếu đang dùng collection, hãy đọc từng khối ngay trong Postman. Nếu tự tạo request, dán một lần vào ô trống. Hai biến đầu lấy từ test case. Biến `todo` lấy từ response. Mỗi lần Send, script đọc lại dữ liệu mới.

```javascript
const expectedId = 1;
const expectedCompleted = false;

function isValidTitle(title) {
  return typeof title === "string" && title.trim().length > 0;
}

pm.test("HTTP 200", function () {
  pm.response.to.have.status(200);
});

const todo = pm.response.json();
if (todo.completed === expectedCompleted) {
  console.log("Trạng thái đúng như dự kiến");
} else {
  console.log("Sai trạng thái", expectedCompleted, todo.completed);
}

pm.test("Đúng mã công việc", function () {
  pm.expect(todo.id).to.eql(expectedId);
});

pm.test("Đúng trạng thái hoàn thành", function () {
  pm.expect(todo.completed).to.eql(expectedCompleted);
});

pm.test("Tiêu đề có nội dung", function () {
  pm.expect(isValidTitle(todo.title)).to.eql(true);
});
```

`if` chọn nhánh khi điều kiện đúng, `else` chạy khi sai. Hai nhánh trên chỉ giúp chẩn đoán. Chính `pm.expect` trong `pm.test` mới ghi nhận lỗi. Nếu chỉ đặt test trạng thái **bên trong** nhánh đúng, khi trạng thái sai test đó sẽ biến mất.

**Tự làm.** Mở **05B - Todo 4** (`GET https://jsonplaceholder.typicode.com/todos/4`). Script ban đầu chỉ kiểm tra HTTP. Đóng mẫu 05A và viết tiếp theo bảng. Mỗi dòng cần một `pm.test` riêng.

| Điều cần kiểm tra | Expected |
| --- | --- |
| HTTP | 200 (đã có) |
| Mã công việc | Số 4 |
| Trạng thái | Boolean `true` |
| Tiêu đề | Qua hàm `isValidTitle` |
| Người sở hữu | Số 1 |

1. Lưu, Send và kiểm tra **5 PASS**. Đừng lấy `expectedId` từ chính `todo.id` vì khi đó API trả nhầm mã vẫn qua test.
2. Chỉ đổi URL thành `/todos/1`. Trước khi Send, dự đoán hai dòng nào sẽ lỗi. Kỳ vọng **3 PASS, 2 FAIL**. Nếu chỉ thấy một lỗi, xem có gộp hai phép kiểm tra vào cùng một test hay bỏ qua nhánh sai không.
3. Trả URL về `/todos/4` và chạy lại.

<details>
<summary>Đối chiếu sau khi tự làm 05B</summary>

Dùng lại script 05A, đặt `expectedId = 4`, `expectedCompleted = true` và thêm test sau ở cuối.

```javascript
pm.test("Công việc thuộc người dùng 1", function () {
  pm.expect(todo.userId).to.eql(1);
});
```

Với URL `/todos/1`, mã nhận được là 1 và trạng thái là `false`. Cả hai Todo cùng thuộc người dùng 1 nên test cuối vẫn PASS.

</details>

## 5. Tự chuyển quy tắc nghiệp vụ thành code (15 phút)

Quay lại [quy tắc chuyển tiền ở Buổi 03](03-api-test-design.md). Giả sử tài khoản hợp lệ, số dư và số tiền đều là số nguyên VND. Chỉ xét hai điều kiện về số tiền. Phần này chạy **JavaScript thuần trên Node.js** để luyện hàm, chưa gọi API ngân hàng.

Từ thư mục gốc repo, chạy trong PowerShell rồi mở [file điều kiện](../../exercises/javascript/session-05/01-condition.js).

```powershell
node .\exercises\javascript\session-05\01-condition.js
```

Kết quả đầu tiên là `Transfer allowed`. Thử đổi `amount` thành `0`, lưu rồi chạy lại để thấy nhánh `else` in `Transfer rejected`. Trả file về giá trị ban đầu. `amount > 0` loại số 0 và số âm. `amount <= balance` cho phép chuyển đúng bằng số dư. Dùng `&&` để bắt buộc cả hai cùng đúng.

Mở [starter](../../exercises/javascript/session-05/02-function-starter.js). Viết `isValidAmount(amount)` để kiểm tra số dương, `isEnoughBalance(balance, amount)` để kiểm tra số tiền không vượt số dư. Gọi cả hai trong `canTransfer` và trả về boolean. Để xem giá trị do hàm trả về, thêm từng lệnh như `console.log(isValidAmount(1000));` ở cuối file. Chạy lại sau mỗi lần lưu.

```powershell
node .\exercises\javascript\session-05\02-function-starter.js
```

| Hàm | Đầu vào lần lượt | Kết quả lần lượt |
| --- | --- | --- |
| `isValidAmount` | `1000`, `0`, `-1` | `true`, `false`, `false` |
| `canTransfer`, số dư 5.000.000 | `1000000`, `6000000`, `0` (3 case có sẵn) | `true`, `false`, `false` |
| `canTransfer`, cùng số dư | Thêm `5000000`, `5000001` | `true`, `false` |

Thử thay `<=` bằng `<`. Ba case có sẵn có bắt được lỗi không? Thêm case đúng bằng số dư để chứng minh rồi sửa lại.

<details>
<summary>Đối chiếu cách tách hàm</summary>

```javascript
function isValidAmount(amount) {
  return amount > 0;
}

function isEnoughBalance(balance, amount) {
  return amount <= balance;
}

function canTransfer(balance, amount) {
  return isValidAmount(amount) && isEnoughBalance(balance, amount);
}
```

[Solution trong repo](../../exercises/javascript/session-05/02-function-solution.js) gộp hai điều kiện vào một dòng. Hai cách phải cho cùng kết quả với bảng trên. Riêng `isEnoughBalance` vẫn trả `true` với số tiền âm khi số dư dương, vì vậy cần cả `isValidAmount`.

</details>

## Khi gặp lỗi

| Triệu chứng | Cách kiểm tra |
| --- | --- |
| `pm is not defined` | Đưa đoạn có `pm` vào Postman. Chỉ chạy JavaScript thuần bằng Node.js hoặc Chrome Console. |
| `isValidTitle is not defined` | Hàm trong 05A không tự có ở 05B. Khai báo lại trong script của request đang chạy. |
| `undefined` | Kiểm tra tên trường, chữ hoa/thường và câu lệnh `return`. |
| Lỗi đọc JSON | Xem status và Body trước. Nếu body là HTML hoặc rỗng, script có thể dừng ở `pm.response.json()` và thiếu test. |

## Prompt AI

> Tôi gửi yêu cầu, response và script tự viết. Hãy chỉ ra một trường hợp dữ liệu sai mà script vẫn có thể PASS. Cho tôi gợi ý để tự sửa trước khi đưa lời giải.

## Interview

1. Khi nào chọn `const`, khi nào chọn `let`? Vì sao `"false"` khác `false`?
2. Khi nào dùng `if/else`? Tại sao in “Sai trạng thái” chưa làm Postman báo FAIL?
3. Hàm kiểm tra trả về gì? Vì sao nên thử nó với cả chuỗi trắng và `null`?

## Checklist

- [ ] Giải thích được biến, kiểu, phép so sánh và giá trị trả về của hàm.
- [ ] Tự viết 05B, tạo đúng hai lỗi khi đổi URL rồi khôi phục 5 PASS.
- [ ] Chứng minh được case bằng số dư bắt lỗi `<` thay cho `<=`.

**Đọc thêm** · [F8 JavaScript cơ bản](https://f8.edu.vn/courses/javascript-co-ban) · [Postman test scripts](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts/) · [Buổi 06 — Object, array và vòng lặp](06-javascript-2.md)
