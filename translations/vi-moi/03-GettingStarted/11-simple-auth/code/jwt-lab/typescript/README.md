# Tìm hiểu claim trong JWT đã ký bằng TypeScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bài thực hành này ký và xác minh một JSON Web Token (JWT) trên máy bằng khóa bí mật cố định dùng để dạy học. Nó không khởi động MCP server và không triển khai OAuth. Đừng dùng khóa bí mật hay token này để xác thực thật.

## Bạn sẽ học được gì

Ký một JWT và xem các claim nhận được sau khi xác minh.

## Chuẩn bị

Dùng Node.js 26.14.0 LTS và xem [bài xác thực](../../../README.md) trước. Từ thư mục này, cài các gói phụ thuộc theo lockfile:

```sh
npm ci
```

## Chạy mã

```sh
npm run build
```

```sh
npm start
```

Kết quả gồm token vừa tạo và các claim đã giải mã. Thời điểm cấp và hết hạn thay đổi theo lần chạy. Nếu xác minh thất bại, xem lỗi chương trình in ra. Khi nhờ hỗ trợ, đừng chia sẻ thông tin xác thực hay token thật.

## Khái niệm

JWT mang các claim như chủ thể và thời hạn. Chữ ký giúp phát hiện claim bị sửa đổi. Ký token không phải là triển khai đăng nhập OAuth.

## Tự kiểm tra

Có nên dùng khóa bí mật cố định của bài này để xác thực thật không? Không. Đó chỉ là giá trị để dạy học.

## Tóm tắt

Ví dụ ký và xác minh một token dạy học bằng khóa bí mật dùng chung.

## Học tiếp

Xem [lời giải phân quyền bằng JWT trên máy](../../../solution/typescript/README.md), dùng khóa bí mật sinh ngẫu nhiên và có kiểm tra scope.
