# Server tính toán cho client .NET

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng SDK C# chính thức phiên bản 2.4.1.

## Bạn sẽ học được gì?

Bạn sẽ biên dịch và khởi chạy server tính toán qua stdio rồi kết nối với client .NET đi kèm.

<a id="prerequisites"></a>

## Chuẩn bị

Cài [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15), tải đầy đủ kho mã và xem lại [bài viết client đầu tiên](../../README.md).

## Biên dịch và chạy

Chạy các lệnh sau từ thư mục ví dụ.

```shell
dotnet build
dotnet run --no-build
```

Server chờ yêu cầu qua stdio và ghi nhật ký vào stderr. SDK xử lý bước khám phá tính năng, siêu dữ liệu giao thức trên từng yêu cầu và cấu trúc thông điệp trả về. Công cụ `add` nhận hai đối số nguyên `a` và `b`. Với `a=2, b=4`, kết quả là `Sum 6`.

[Client cơ bản](../dotnet/README.md) tự chạy bản server đã biên dịch. Hãy dừng tiến trình server bạn chạy thử trước khi dùng client.

## Kiểm thử

Từ thư mục gốc của kho mã, làm theo [hướng dẫn kiểm thử .NET](../../../tests/dotnet/README.md). Bộ kiểm thử dùng client chỉ chấp nhận phiên bản `2026-07-28` để truy vấn thông tin server, liệt kê và gọi `add`, rồi xác minh lỗi phiên bản không được hỗ trợ. Quá trình này không cần bắt tay khởi tạo.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client không khởi động được server, hãy chạy `dotnet build` trong thư mục này và kiểm tra xem dự án đang dùng đúng .NET 10 SDK chưa.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Bạn có phải mở riêng một tiến trình server cho client .NET không? Không. Client tự chạy bản server đã biên dịch.

## Tóm tắt

Client đi kèm khởi chạy server đã biên dịch dưới dạng tiến trình con.

## Học tiếp

[Chạy client .NET cơ bản](../dotnet/README.md)
