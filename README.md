# Automation Testing Learning Path

Giáo trình nhập môn Automation Testing dành cho **Manual Tester đã có kinh nghiệm nghiệp vụ nhưng chưa có nền tảng lập trình**.

Mục tiêu là học theo kiểu:

```text
Bắt chước -> Chạy được -> Hiểu -> Tự làm -> AI review
```

Thay vì học lập trình nhiều tuần rồi mới bắt đầu automation.

---

## [Mục lục khóa học](course/README.md)

- [Common](course/common/README.md) — 4 bài dùng chung về cách học, tư duy kiểm thử, bài tổng hợp và hướng học tiếp.
- [Postman](course/postman/README.md) — 7 bài, từ HTTP đến kiểm thử API bằng JavaScript và Collection Runner.
- [Playwright](course/playwright/README.md) — 6 bài, từ UI test đầu tiên đến mini project.

## Khóa thực hành JMeter

**[JMeter OJT — 10 buổi kiểm thử hiệu năng API](course/jmeter/README.md)** dành cho manual tester. Có thể học sau Postman 04 hoặc nối tiếp Postman 07. Tự dựng kịch bản, đo tải, kiểm tra phục hồi và lập báo cáo phát hành trên [Bank Lab](exercises/jmeter/README.md) chạy local hoặc qua LAN/VPN riêng.

## Bắt đầu từ đâu?

Nếu học trên **Windows**, làm theo đúng thứ tự:

1. **[Setup Windows](setup/windows.md)** — cài VS Code, Node.js, Postman, Playwright. Nếu lỗi, xem **[Troubleshooting Windows](setup/troubleshooting-windows.md)**.
2. **[Common 01 — Cách học & dùng AI](course/common/01-learning-method.md)**.
3. Học [Common 02](course/common/02-automation-mindset.md), Postman 01–06 và Playwright 01–06 rồi làm [Common 03](course/common/03-final-challenge.md).
4. Khi bài học yêu cầu thực hành, dùng code có sẵn trong **[exercises/](exercises/)**.
5. Chỉ mở `solutions/` sau khi đã thử `starter/`.

### Kiểm tra môi trường nhanh trên Windows

Từ thư mục repo:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup\check-environment.ps1
```

JavaScript:

```powershell
node .\exercises\javascript\session-05\hello.js
```

Playwright:

```powershell
cd .\exercises\playwright
npm install
npx playwright install chromium
npm test
```

> `npm test` chỉ chạy bộ solution đã hoàn chỉnh để kiểm tra môi trường. Các bài starter/debug được chạy riêng trong từng buổi.

---

## Mục tiêu vòng 1

Sau vòng 1, người học có thể:

- Giải thích Automation Testing là gì và khi nào nên automate.
- Hiểu API, HTTP, Request, Response, JSON và status code cơ bản.
- Sử dụng Postman để gửi request và viết assertion đơn giản.
- Đọc/viết JavaScript tối thiểu phục vụ automation.
- Cài và chạy Playwright.
- Viết UI test cơ bản bằng locator + action + assertion.
- Đọc lỗi và debug test đơn giản.
- Biết dùng AI như gia sư, người gợi ý và reviewer.
- Trả lời được nhóm câu hỏi phỏng vấn Automation Junior cơ bản.

**Thời lượng:** khoảng 60–90 phút/buổi.

---

## Lộ trình vòng 1

| Buổi | Chủ đề | Thực hành chính |
|---|---|---|
| Common 01 | [Cách học & dùng AI](course/common/01-learning-method.md) | Prompt AI đúng cách |
| Common 02 | [Automation mindset](course/common/02-automation-mindset.md) | Phân loại testcase |
| Postman 01 | [API & HTTP](course/postman/01-api-http.md) | Mô hình request/response |
| Postman 02 | [Postman](course/postman/02-postman-basic.md) | Import collection + gửi request |
| Postman 03 | [API test design](course/postman/03-api-test-design.md) | Positive/negative/boundary |
| Postman 04 | [API assertion](course/postman/04-postman-assertion.md) | Tạo PASS/FAIL |
| Postman 05 | [JavaScript I](course/postman/05-javascript-1.md) | `session-05/` |
| Postman 06 | [JavaScript II](course/postman/06-javascript-2.md) | `session-06/` |
| Playwright 01 | [Playwright](course/playwright/01-playwright-first-test.md) | Setup và chạy test |
| Playwright 02 | [Anatomy of UI test](course/playwright/02-ui-test-anatomy.md) | Add Todo |
| Playwright 03 | [Locator](course/playwright/03-locators.md) | getByRole/getByText/... |
| Playwright 04 | [Codegen](course/playwright/04-codegen.md) | Record -> đọc -> chỉnh |
| Playwright 05 | [Assertion & Debug](course/playwright/05-assertion-debug.md) | `04-debug-me.spec.ts` |
| Playwright 06 | [Guided mini project](course/playwright/06-guided-mini-project.md) | 3 UI tests |
| Common 03 | [Final challenge](course/common/03-final-challenge.md) | API + JS + UI + interview |

Bắt đầu tại **[Common 01 — Cách học và dùng AI](course/common/01-learning-method.md)**.

---

## Cấu trúc repo

```text
autotest/
├── README.md
├── setup/
│   ├── windows.md
│   ├── troubleshooting-windows.md
│   └── check-environment.ps1
├── course/
│   ├── common/
│   ├── postman/
│   ├── playwright/
│   └── jmeter/
├── exercises/
│   ├── jmeter/
│   ├── javascript/
│   │   ├── session-05/
│   │   └── session-06/
│   ├── postman/
│   │   ├── Automation-Learning.postman_collection.json
│   │   ├── JavaScript-Postman.postman_collection.json
│   │   └── Automation-API-Runner.postman_collection.json
│   └── playwright/
│       ├── package.json
│       ├── playwright.config.ts
│       └── tests/
│           ├── starter/
│           └── solutions/
└── interview/
    └── README.md
```

---

## Cách dùng bài tập

### Postman

Import:

```text
exercises/postman/Automation-Learning.postman_collection.json
```

Có sẵn GET/POST và assertion mẫu. Học tiếp với **[Postman 07 — Auto test API với Postman](course/postman/07-postman-api-automation.md)** và [collection thực hành Collection Runner](exercises/postman/Automation-API-Runner.postman_collection.json).

### JavaScript

Ví dụ:

```powershell
node .\exercises\javascript\session-05\01-condition.js
node .\exercises\javascript\session-05\02-function-starter.js
```

Sau khi tự làm mới xem:

```text
02-function-solution.js
```

### Playwright

Cài một lần:

```powershell
cd .\exercises\playwright
npm install
npx playwright install chromium
```

Chạy bộ solution để kiểm tra:

```powershell
npm test
```

Chạy một bài starter:

```powershell
npx playwright test tests\starter\01-add-todo.spec.ts --headed
```

Chạy bài debug cố tình FAIL:

```powershell
npx playwright test tests\starter\04-debug-me.spec.ts --headed
```

---

## Nguyên tắc học

- Không học JavaScript dài ngày trước khi automation.
- Mỗi kiến thức code phải gắn với một bài test cụ thể.
- Mỗi buổi có: mục tiêu -> tài liệu -> ví dụ -> bài tập -> prompt AI -> interview -> checklist.
- Luôn cố tình tạo ít nhất một test **FAIL** để học đọc lỗi.
- AI được dùng ngay từ đầu, nhưng ưu tiên **giải thích / gợi ý / review**, không copy mù quáng.
- Vòng đầu chưa cần Git/GitHub Actions/Jenkins/Docker/Selenium/Java.
- CI/CD chỉ cần hiểu khái niệm ở mức phỏng vấn.

---

## Nguồn học chính

- Anh Tester / WeTest — API Testing with Postman: https://anhtester.com/blog/category/api-testing-with-postman
- F8 — JavaScript cơ bản: https://f8.edu.vn/courses/javascript-co-ban
- Playwright Việt Nam: https://playwrightvn.com/
- Playwright Official Docs: https://playwright.dev/docs/intro
- Postman Docs: https://learning.postman.com/

---

## Sau vòng 1

Tiếp tục tại **[Common 04 — Hướng học tiếp](course/common/04-next-steps.md)** để chuyển sang 2–4 tuần đào sâu và làm Banking Automation mini project.

Bộ câu hỏi phỏng vấn: **[interview/README.md](interview/README.md)**.
