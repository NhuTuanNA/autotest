# Buổi 06 — JavaScript II • Kiểm tra danh sách và viết test theo dữ liệu

**80 phút** · Tiếp nối [Buổi 05](05-javascript-1.md). Bạn đã kiểm tra được một công việc (Todo). Bây giờ API trả về cả danh sách. Nếu chỉ công việc thứ tư thuộc nhầm người dùng, làm sao phát hiện mà không viết tay 20 test?

Cuối buổi, bạn sẽ đọc được một mảng object, dùng `for` và `for...of` để kiểm tra từng phần tử, rồi chạy cùng một quy tắc với nhiều bộ dữ liệu.

## 1. Đọc một object và một array (10 phút)

Tải [JavaScript-Postman.postman_collection.json](../../exercises/postman/JavaScript-Postman.postman_collection.json) bằng **Download raw file**, chọn **Import** trong Postman. Nếu đã sửa bài 04–05 trong collection cũ, hãy giữ bản đó và nhập bản mới thành bản sao để tránh mất bài làm.

Mở **JavaScript + Postman → 06A - Todos of user 1**. Chọn **Send** rồi xem **Body** của `GET https://jsonplaceholder.typicode.com/todos?userId=1`. Trong **Params**, `userId=1` yêu cầu API chỉ lấy công việc của người dùng số 1.

Ở Buổi 05, mỗi response là một **object**. Object dùng `{ }` để nhóm các trường của một đối tượng. Bây giờ response bắt đầu bằng `[` vì nó là một **array** (mảng). Mỗi phần tử trong mảng là một object. Đây là hai dòng đầu, đã lược bớt trường.

```json
[
  { "userId": 1, "id": 1, "completed": false },
  { "userId": 1, "id": 2, "completed": false }
]
```

Mở **Scripts → Post-response**. Script mẫu đã có `const todos = pm.response.json();`. Thêm đoạn sau vào **cuối** script, bấm **Save → Send** rồi xem **Postman Console**.

```javascript
console.log("Là mảng?", Array.isArray(todos));
console.log("Số công việc", todos.length);
console.log("Công việc đầu", todos[0]);
console.log("Mã công việc thứ hai", todos[1].id);
console.log("Trạng thái công việc thứ tư", todos[3].completed);
```

| Biểu thức | Cách đọc | Kết quả trên dữ liệu mẫu |
| --- | --- | --- |
| `Array.isArray(todos)` | Có phải mảng không? | `true` |
| `todos.length` | Có bao nhiêu phần tử? | `20` |
| `todos[0]` | Chọn phần tử đầu tiên, chỉ số bắt đầu từ 0 | Object có `id` bằng 1 |
| `todos[1].id` | Chọn phần tử thứ hai rồi đọc trường `id` | `2` |
| `todos[3].completed` | Đọc trạng thái của phần tử thứ tư | `true` |

**Thử đoán.** Phần tử cuối ở chỉ số 19 hay 20? Với mảng có dữ liệu, dùng `todos[todos.length - 1]`. Chỉ số là vị trí trong danh sách, còn `id` là mã do API trả về. Nếu đổi thứ tự sắp xếp, vị trí có thể thay đổi. Xóa các dòng log vừa thêm trước khi thử mảng rỗng.

## 2. 06A • Kiểm tra toàn bộ danh sách (20 phút)

Trong **Test Results**, tìm dòng kiểm tra công việc thứ tư. Toàn bộ script mẫu dưới đây đã có trong 06A. Hãy đối chiếu từng khối với kết quả thay vì dán thêm một bản.

```javascript
pm.test("HTTP 200", function () {
  pm.response.to.have.status(200);
});

const todos = pm.response.json();
const expectedUserId = 1;

pm.test("Người dùng mẫu có danh sách công việc", function () {
  pm.expect(Array.isArray(todos)).to.eql(true);
  pm.expect(todos.length > 0).to.eql(true);
});

if (Array.isArray(todos)) {
  for (const todo of todos) {
    pm.test("Todo " + todo.id + " thuộc đúng người dùng", function () {
      pm.expect(todo.userId).to.eql(expectedUserId);
    });
  }
}
```

- `for (const todo of todos)` lần lượt lấy từng object trong mảng `todos` và đặt tên là `todo` cho lượt hiện tại. Lượt đầu đọc `todos[0]`, lượt sau đọc `todos[1]`.
- Dấu `+` ghép mã công việc vào tên test. Khi lỗi, bạn biết cần tìm bản ghi nào trong Body.
- `pm.test` nằm trong vòng lặp nên mỗi Todo có một dòng kết quả riêng. Hai phép `pm.expect` trong test danh sách vẫn chỉ tạo **một** dòng.
- `if` tránh lặp trên dữ liệu sai kiểu. Test danh sách đặt bên ngoài vòng lặp để vẫn phát hiện response sai kiểu hoặc mảng rỗng.

**Kết quả mẫu** là **22 PASS** gồm 1 test HTTP, 1 test danh sách và 20 test người sở hữu. Vòng lặp xử lý một response đã nhận. Postman chỉ gửi một request.

### Cố tình làm sai một phần tử

Chỉ sửa tạm dòng `const todos = pm.response.json();` theo từng lượt trong bảng. Mỗi lần thay đúng một dòng, lưu rồi Send. Bạn đang mô phỏng dữ liệu trong script, Body gốc trên Postman vẫn giữ nguyên.

| Thay bằng | Dự đoán trong Test Results |
| --- | --- |
| `const todos = [{ id: 1, userId: 1 }, { id: 4, userId: 2 }];` | 3 PASS, 1 FAIL ở Todo 4. Expected là 1, actual là 2. Chỉ kiểm tra phần tử đầu sẽ bỏ sót lỗi. |
| `const todos = [];` | 1 PASS, 1 FAIL. Vòng lặp chạy 0 lần, test danh sách bắt lỗi. |
| `const todos = { id: 1, userId: 1 };` | 1 PASS, 1 FAIL vì API trả một object thay cho mảng. |

Khôi phục `const todos = pm.response.json();` và xác nhận 22 PASS. Điều kiện có dữ liệu áp dụng cho người dùng mẫu này. Nếu yêu cầu là tìm kiếm không có kết quả, hãy kiểm tra mảng có độ dài bằng 0.

### Khi nào dùng `for`?

Nếu muốn in cả vị trí của dòng lỗi, dùng vòng lặp có chỉ số. Thêm đoạn sau vào cuối 06A, chạy thử rồi xóa. Hai dòng đầu trong Console sẽ có số thứ tự 1 và 2.

```javascript
for (let i = 0; i < todos.length; i++) {
  const todo = todos[i];
  console.log("Dòng", i + 1, "có mã", todo.id);
}
```

`let i = 0` chạy một lần lúc bắt đầu. Trước mỗi lượt, `i < todos.length` quyết định có chạy tiếp không. Sau mỗi lượt, `i++` tăng chỉ số thêm 1. Với 20 phần tử, lượt cuối dùng `i = 19`. Nếu dùng `<=`, lượt thừa sẽ đọc `todos[20]` và gặp `undefined`.

## 3. 06B • Tự kiểm tra bình luận của một bài viết (20 phút)

Mở **06B - Comments of post 1** rồi Send `GET https://jsonplaceholder.typicode.com/posts/1/comments`. Xem hai bình luận đầu. Trường `id` là mã bình luận, còn `postId` là mã bài viết mà bình luận thuộc về.

Script ban đầu có **2 PASS** cho HTTP và danh sách có dữ liệu. Trong **Post-response**, viết tiếp ở phần TODO. Dùng `for` để tên test hiển thị số thứ tự dòng, bắt đầu từ 1.

| Yêu cầu cho mỗi bình luận | Expected |
| --- | --- |
| Thuộc đúng bài viết | `postId` bằng số `1` |
| Có nội dung đọc được | `body` là chuỗi và sau `trim()` vẫn còn ký tự |

1. Tạo hai `pm.test` riêng cho mỗi bình luận. Dùng lại quy tắc kiểm tra tiêu đề ở Buổi 05 cho nội dung bình luận.
2. Lưu rồi Send. Với 5 bình luận, bạn sẽ có **12 PASS** (2 + 5 × 2).
3. Trong test liên kết bài viết, thử đọc nhầm `id` thay cho `postId`. Dự đoán dòng nào vẫn PASS. Kiểm tra **8 PASS, 4 FAIL**, giải thích nguyên nhân và sửa lại.

<details>
<summary>Đối chiếu sau khi đã thử 06B</summary>

Đoạn này nối vào cuối script có sẵn. Biến `comments` đã được khai báo trong request.

```javascript
function hasContent(text) {
  return typeof text === "string" && text.trim().length > 0;
}

if (Array.isArray(comments)) {
  for (let i = 0; i < comments.length; i++) {
    const comment = comments[i];
    const label = "Bình luận dòng " + (i + 1);

    pm.test(label + " thuộc bài 1", function () {
      pm.expect(comment.postId).to.eql(1);
    });

    pm.test(label + " có nội dung", function () {
      pm.expect(hasContent(comment.body)).to.eql(true);
    });
  }
}
```

Bình luận đầu có cả `id` và `postId` bằng 1. Bốn bình luận sau có `id` từ 2 đến 5 nhưng cùng `postId` bằng 1. Đây là lý do cần kiểm tra nhiều bản ghi.

</details>

## 4. 06C • Tạo test từ bảng dữ liệu (15 phút)

Mở **06C - Post 2 by field** và Send `GET https://jsonplaceholder.typicode.com/posts/2`. Lần này API trả **một object**. Bạn tự tạo mảng `checks` từ các dòng expected result của test case. Đây là cách viết test theo dữ liệu (data-driven testing).

```javascript
pm.test("HTTP 200", function () {
  pm.response.to.have.status(200);
});

const post = pm.response.json();
const checks = [
  { field: "id", expected: 2 },
  { field: "userId", expected: 1 }
];

for (const check of checks) {
  pm.test("Đúng trường " + check.field, function () {
    pm.expect(post[check.field]).to.eql(check.expected);
  });
}
```

| Lượt lặp | `check.field` | Giá trị đọc từ response | `check.expected` |
| --- | --- | --- | --- |
| 1 | `"id"` | `post["id"]` tương đương `post.id` | `2` |
| 2 | `"userId"` | `post["userId"]` tương đương `post.userId` | `1` |

Dùng `post[check.field]` khi tên trường nằm trong biến. Viết `post.field` sẽ tìm trường có tên đúng là `field`.

**Tự làm.** Bắt đầu với **3 PASS**. Thêm một dòng vào mảng để kiểm tra tiêu đề chính xác là `"qui est esse"`. Giữ nguyên vòng lặp. Chạy lại để thấy **4 PASS**. Sau đó đổi riêng expected của `id` thành chuỗi `"2"` để thấy **3 PASS, 1 FAIL**. Sửa lại thành số.

<details>
<summary>Đối chiếu mảng sau khi thêm tiêu đề</summary>

Thay phần khai báo `checks` bằng đoạn dưới. Chú ý dấu phẩy giữa các object.

```javascript
const checks = [
  { field: "id", expected: 2 },
  { field: "userId", expected: 1 },
  { field: "title", expected: "qui est esse" }
];
```

So khớp tiêu đề chính xác phù hợp với dữ liệu mẫu cố định. Nếu người dùng được phép sửa tiêu đề, hãy xác định expected từ dữ liệu đã chuẩn bị cho lần chạy đó.

</details>

## 5. Tự chạy 5 test case chuyển tiền trên Node.js (15 phút)

Mở [01-array-object.js](../../exercises/javascript/session-06/01-array-object.js). Trong PowerShell ở thư mục gốc repo, chạy lệnh sau.

```powershell
node .\exercises\javascript\session-06\01-array-object.js
```

Tìm `account.balance` trong Console và đếm số dòng `Amount`. Bạn sẽ thấy số dư 5.000.000 và 6 số tiền. Tại sao mã tài khoản `"001"` được lưu dưới dạng chuỗi? Nếu chuyển sang số, bạn sẽ mất hai số 0 ở đầu.

Mở [02-data-driven-starter.js](../../exercises/javascript/session-06/02-data-driven-starter.js). Mỗi object trong `testCases` là một dòng gồm `name`, `balance`, `amount`, `expected`. Giả sử số dư là 5.000.000 VND và đầu vào là số nguyên.

| Case | Số tiền | Được chuyển? |
| --- | ---: | --- |
| normal | 1.000.000 | `true` |
| equal balance | 5.000.000 | `true` |
| over balance | 5.000.001 | `false` |
| zero | 0 | `false` |
| negative | -1 | `false` |

1. Dùng lại hàm `canTransfer` của Buổi 05. Trong `for (const tc of testCases)`, gọi hàm với `tc.balance` và `tc.amount`, lưu kết quả vào `actual`.
2. Dùng `if (actual === tc.expected)` để in PASS hoặc FAIL kèm tên case, expected và actual. Khi số tiền bằng 0, hàm trả `false` và test **PASS** vì đó là kết quả mong đợi.
3. Lưu file và chạy lệnh dưới. Hãy tạo **5 PASS**, đổi `<=` thành `<` trong hàm để thấy riêng `equal balance` FAIL rồi sửa lại.

```powershell
node .\exercises\javascript\session-06\02-data-driven-starter.js
```

Sau khi tự làm, xem [lời giải](../../exercises/javascript/session-06/02-data-driven-solution.js). Cú pháp `điều_kiện ? "PASS" : "FAIL"` trong lời giải là cách viết gọn để chọn một trong hai giá trị. **Thử thêm** case chuyển 1 VND với expected `true` mà không sửa vòng lặp.

## Khi gặp lỗi

| Dấu hiệu | Kiểm tra |
| --- | --- |
| HTTP 200 nhưng không thấy test từng dòng | Log `Array.isArray(todos)` và `todos.length`. Xem có gửi nhầm `/todos/1` thay cho URL danh sách không. |
| Lỗi đọc trường của `undefined` ở lượt cuối | Kiểm tra điều kiện `i < array.length` và chỉ số bắt đầu từ 0. |
| Nhiều test cùng tên, khó xác định dòng sai | Ghép thêm mã bản ghi hoặc `(i + 1)` vào tên test. |
| Không thấy 06A–06C | Kiểm tra đã import bản mới và đang mở đúng collection hay chưa. |

## Prompt AI

> Tôi gửi yêu cầu, một response mẫu và script. Hãy tìm một trường hợp mà chỉ kiểm tra phần tử đầu sẽ bỏ sót lỗi. Hỏi tôi cách xử lý mảng rỗng trước khi gợi ý sửa code.

## Interview

1. Phân biệt `todos[0].id` với `todos[0].userId`. Tại sao không thể suy ra mã từ vị trí?
2. Khi nào dùng `for`, khi nào dùng `for...of`? Nếu mảng rỗng thì mỗi vòng lặp chạy mấy lần?
3. 06A lặp qua dữ liệu nào, 06C lặp qua dữ liệu nào? Mỗi lần Send tạo bao nhiêu HTTP request?

## Checklist

- [ ] Tìm được bản ghi sai dù phần tử đầu tiên đúng và phát hiện được danh sách rỗng ngoài dự kiến.
- [ ] Hoàn thành 06B với 12 PASS và 06C với 4 PASS sau khi sửa lỗi.
- [ ] Tự chạy 5 case chuyển tiền và thêm case mới mà không sao chép logic kiểm tra.

**Học tiếp** · [Playwright 01 — UI test đầu tiên](../playwright/01-playwright-first-test.md) · [Buổi 07 — Nối request và chạy collection](07-postman-api-automation.md)

**Tài liệu** · [F8 JavaScript cơ bản](https://f8.edu.vn/courses/javascript-co-ban) · [Postman test scripts](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts/) · [JSONPlaceholder](https://jsonplaceholder.typicode.com/)
