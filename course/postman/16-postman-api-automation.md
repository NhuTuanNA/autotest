# Buổi 16 — Auto test API với Postman Collection Runner

**Thời lượng:** 60–90 phút. Học sau [Buổi 05](05-postman-assertion.md). Phần JavaScript trong [Buổi 06](06-javascript-1.md) và [Buổi 07](07-javascript-2.md) giúp bạn đọc script dễ hơn.

## Mục tiêu

- Dùng biến collection để tái sử dụng địa chỉ API và truyền dữ liệu giữa hai request.
- Viết assertion cho HTTP status, object JSON và mảng JSON.
- Chạy cả collection và phân biệt test case mong đợi HTTP 404 với assertion bị FAIL.

## Chuẩn bị

1. Tải [collection của Buổi 16](../../exercises/postman/Automation-API-Runner.postman_collection.json) bằng nút **Download raw file** trên GitHub.
2. Trong Postman, chọn **Import** và mở file JSON. Collection mới có tên **Automation API Runner**.
3. Chọn **No environment**. Trong tab **Variables** của collection, xem biến `baseUrl` và `samplePostId`. Giá trị mặc định lần lượt là `https://jsonplaceholder.typicode.com` và `1`. Biến `postId` sẽ được script điền khi chạy.

Bài dùng dữ liệu có sẵn trên JSONPlaceholder để bạn có thể chạy lại nhiều lần. API này mô phỏng thao tác tạo dữ liệu bằng POST, nên luồng thực hành dùng GET để đọc bài viết và bình luận đã có.

## 1. Chạy từng request bằng Send

| Thứ tự | Request | Kết quả mong đợi |
| --- | --- | --- |
| 01 | `GET {{baseUrl}}/posts/{{samplePostId}}` | HTTP 200, ID khớp với đầu vào, tiêu đề là chuỗi có nội dung |
| 02 | `GET {{baseUrl}}/posts/{{postId}}/comments` | HTTP 200, có ít nhất một bình luận, mọi bình luận thuộc bài viết vừa đọc |
| 03 | `GET {{baseUrl}}/posts/999999` | HTTP 404 vì bài viết không tồn tại |

1. Mở request **01 - Get a post**, chọn **Send** và xem **Test Results**. Bạn sẽ thấy 3 assertion PASS.
2. Mở **Scripts → Pre-request**. Trước khi gửi, script xóa `postId` từ lần trước. Sau đó, ở **Scripts → Post-response**, script lưu ID mới khi nhận HTTP 200 và ID khớp với `samplePostId`.
3. Gửi **02 - Get post comments**. Postman thay `{{postId}}` trong URL bằng ID vừa lưu. Bạn sẽ thấy 3 assertion PASS.
4. Gửi **03 - Get a missing post**. Response có HTTP 404 và assertion PASS vì 404 là kết quả mong đợi của test case này.

### Đọc script lấy và dùng ID

Trong request 01, đoạn sau chuyển giá trị đầu vào thành số để so sánh với ID số trong JSON.

```javascript
const expectedPostId = Number(pm.collectionVariables.get("samplePostId"));

if (pm.response.code === 200) {
    const post = pm.response.json();
    if (post.id === expectedPostId) {
        pm.collectionVariables.set("postId", post.id);
    }
}
```

Request 02 đọc `postId` và dùng `every()` để kiểm tra từng bình luận. Collection có thêm một assertion riêng để kiểm tra mảng có phần tử vì `every()` trên mảng rỗng trả về `true`.

## 2. Chạy cả collection

1. Chọn collection **Automation API Runner**, rồi bấm **Run**. Nếu giao diện có mục **Run type**, chọn **Functional → Local**.
2. Giữ thứ tự 01 → 02 → 03, đặt **Iterations** bằng `1` và bỏ chọn **Keep variable values** nếu mục này đang bật. Request sau vẫn dùng được ID trong cùng lượt chạy.
3. Bấm nút chạy collection. Kỳ vọng **3 request, 7 assertion PASS, 0 FAIL**. Mở kết quả từng request để đối chiếu status và assertion.

## 3. Cố tình tạo FAIL và tự làm

1. Trong **03 - Get a missing post**, đổi `status(404)` thành `status(200)` ở **Scripts → Post-response**, lưu và chạy lại collection. Kỳ vọng **6 PASS, 1 FAIL**. Ghi lại expected 200 và actual 404, rồi đổi assertion về 404 và chạy lại.
2. Trong **Variables**, đổi `samplePostId` thành `2`. Lưu và chạy lại. Đối chiếu response của request 02 và xác nhận các bình luận có `postId` bằng `2`. Kỳ vọng cả 7 assertion vẫn PASS.
3. Tự thêm assertion vào request 02 để kiểm tra `id` của mọi bình luận là số. Lưu và chạy lại. Kỳ vọng **8 PASS**. Gợi ý JavaScript là `Number.isInteger(comment.id)`.

### Khi kết quả khác dự kiến

| Triệu chứng | Kiểm tra |
| --- | --- |
| Request 02 bị bỏ qua, Postman Console báo thiếu `postId` | Chạy request 01 trước và kiểm tra assertion ID. Trong Runner, kiểm tra thứ tự và bảo đảm cả hai request được chọn. |
| `{{baseUrl}}` hiện màu đỏ | Kiểm tra tab **Variables** của collection và giá trị `baseUrl`. |
| Không nhận được HTTP response | Thử mở `https://jsonplaceholder.typicode.com/posts/1` trong trình duyệt để kiểm tra kết nối trước khi sửa assertion. |
| Runner vẫn dùng script cũ | Lưu thay đổi ở request rồi bắt đầu một lượt chạy mới. |

## Prompt AI

> Đây là tên request, URL đã thay biến, status và assertion bị fail. Hãy giúp tôi xác định lỗi ở thứ tự chạy, dữ liệu đầu vào hay kỳ vọng của testcase. Hỏi tôi cần kiểm tra gì tiếp theo trước khi đưa code.

## Interview

1. Khi nào response HTTP 404 làm một API test PASS?
2. Vì sao request lấy bình luận cần chạy sau request lấy bài viết?
3. Vì sao cần kiểm tra mảng có phần tử trước khi dựa vào `every()`?

## Checklist

- [ ] Chạy cả collection và giải thích được từng case.
- [ ] Tạo một FAIL, đọc expected/actual và chạy lại thành công.
- [ ] Đổi bài viết sang ID 2 và tự thêm một assertion cho bình luận.

## Tài liệu

- [Viết post-response script trong Postman](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts)
- [Chạy Collection Runner](https://learning.postman.com/latest-v-12/docs/tests-and-scripts/running-collections/intro-to-collection-runs)
- [JSONPlaceholder Guide](https://jsonplaceholder.typicode.com/guide/)
