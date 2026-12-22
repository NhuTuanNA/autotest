# Buổi 04 — Lộ trình tự làm dự án trong 2–4 tuần

Sau [bài tổng hợp](03-final-challenge.md), chuyển từ **bắt chước** sang **tự làm**.

## Tuần 3 — JavaScript + API sâu hơn

Bắt đầu phần thực hành API với [Postman 07 — Auto test API với Postman](../postman/07-postman-api-automation.md) để nối request bằng biến collection và chạy cả bộ test.
- async/await trực quan
- destructuring cơ bản
- array methods cần thiết
- environment/variable trong Postman
- authentication
- data-driven API tests

AI hỗ trợ khoảng 50%.

## Tuần 4 — Playwright sâu hơn
- locator strategies
- auto-wait
- assertions
- hooks: beforeEach
- test data
- screenshots / trace / report
- API testing bằng Playwright ở mức nhập môn

AI hỗ trợ khoảng 40%.

## Tuần 5 — Tổ chức test
- Page Object Model
- tách test data
- config
- reusable helper
- naming convention
- tránh flaky tests

AI hỗ trợ khoảng 30%.

## Tuần 6 — Banking Mini Project
Gợi ý module:
- Login
- Account overview
- Transfer
- Transaction history

Mục tiêu:
- 5 API tests
- 10 UI tests
- positive + negative + boundary
- README mô tả strategy
- tự giải thích architecture ở mức junior

## CI/CD
Chỉ cần hiểu:
```text
Code/Test thay đổi
      ↓
CI server chạy automation
      ↓
PASS / FAIL report
```
Chưa cần tự cấu hình GitHub Actions/Jenkins nếu mục tiêu hiện tại là tiếp cận nhanh.
