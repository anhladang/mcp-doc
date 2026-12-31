# Dùng client .NET để gọi công cụ tính toán

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng SDK C# chính thức phiên bản 2.4.1.

## Bạn sẽ học được gì?

Bạn sẽ chạy một client tự khởi động server .NET trên máy, tìm hiểu các tính năng của server rồi gọi công cụ cộng hai số qua stdio.

<a id="prerequisites"></a>

## Chuẩn bị

Cài [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15), tải đầy đủ kho mã rồi chạy các lệnh từ thư mục này. Hãy xem lại [bài viết client đầu tiên](../../README.md).

Client đặt `McpClientOptions.ProtocolVersion` thành `2026-07-28` để tránh chuyển về cơ chế bắt tay cũ. SDK thực hiện bước khám phá tính năng (discovery) và gửi siêu dữ liệu về phiên bản cùng khả năng của client trong từng yêu cầu.

## 1. Biên dịch server

Client chạy bản đã biên dịch của [dự án server](../server/README.md) ở thư mục cùng cấp. Hãy biên dịch dự án đó trước.

```bash
cd ../server
dotnet build
cd ../dotnet
```

## 2. Cài các gói phụ thuộc

```bash
dotnet restore
```

## 3. Chạy ví dụ

```bash
dotnet run
```

Client liệt kê công cụ `add` và in `Result: Sum 4`. Bạn cũng có thể thấy nhật ký server trên luồng lỗi chuẩn (stderr).

## Kiểm thử tự động

Với bản sao đầy đủ của kho mã, hãy làm theo [hướng dẫn kiểm thử .NET](../../../tests/dotnet/README.md). Bộ kiểm thử chạy client, tìm dòng `Result: Sum 4` và kiểm tra phản hồi của server ở cấp giao thức.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client không khởi động được server, hãy biên dịch lại dự án `server` ở thư mục cùng cấp như trên, kiểm tra phiên bản SDK rồi chạy client từ thư mục này.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Vì sao phải biên dịch server trước? Client cần tệp assembly tạo ra sau khi biên dịch để khởi chạy server.

## Tóm tắt

Client tự khởi động server, tìm công cụ và gọi thử công cụ đó.

## Học tiếp

[Tích hợp LLM vào client](../../../03-llm-client/README.md)
