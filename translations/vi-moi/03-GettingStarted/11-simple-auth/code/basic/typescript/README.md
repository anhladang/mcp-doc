# Xác thực bearer trên máy

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Chạy một server trên máy được bảo vệ bằng bearer credential.

## Bạn sẽ học được gì

Gửi token dạy học kèm yêu cầu và quan sát token sai bị từ chối.

## Chuẩn bị

Dùng Node.js 26.14.0 LTS. Đây là thông tin xác thực để dạy học trên máy, không phải máy chủ phân quyền OAuth hay thiết kế cho hệ thống thật. Triển khai từ xa cần HTTPS và luồng phân quyền theo đặc tả. Hãy xem [bài xác thực](../../../README.md) trước.

## Thiết lập và chạy

Từ thư mục này, cài gói phụ thuộc và build ví dụ:

```sh
npm ci
npm run build
```

Trong PowerShell, tạo một token ngẫu nhiên rồi khởi động server:

```powershell
$env:MCP_TOKEN = [Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
$env:MCP_TOKEN
npm start
```

Sao chép token hiển thị và giữ kín. Đừng commit hay chia sẻ nội dung terminal. Mở PowerShell thứ hai trong thư mục này, đặt `$env:MCP_TOKEN = "<the-token-from-the-first-terminal>"` rồi chạy `npm run client`.

Client đã cố định phiên bản, tìm hiểu server rồi gọi `get-current-time`. Kết quả liệt kê công cụ đó và giờ UTC hiện tại, giá trị thay đổi theo thời gian. Server chỉ lắng nghe ở `127.0.0.1:8000`, kiểm tra Host và Origin, và kiểm tra bearer credential ở mọi yêu cầu. Nó không tạo phiên MCP.

Đổi giá trị biến môi trường của client để thấy `401 Unauthorized`. Yêu cầu thiếu thông tin xác thực hoặc thiếu tiền tố `Bearer` cũng bị từ chối.

## Khái niệm

Bearer credential cấp quyền cho bất kỳ ai xuất trình nó, nên phải giữ kín. Ví dụ này so sánh với một token trên máy, không cấp hay kiểm tra token OAuth.

## Xử lý sự cố

Nếu client không kết nối được, kiểm tra server còn chạy không, hai terminal có dùng cùng token không và cổng 8000 có bị tiến trình khác chiếm không.

## Tự kiểm tra

Token dạy học này có phải bản triển khai OAuth cho hệ thống thật không? Không. Ví dụ dùng bearer credential trên máy và không có máy chủ phân quyền.

## Tóm tắt

Client gửi token dạy học kèm mỗi yêu cầu đến server.

## Học tiếp

Tiếp tục với [lời giải phần xác thực](../../../solution/README.md).
