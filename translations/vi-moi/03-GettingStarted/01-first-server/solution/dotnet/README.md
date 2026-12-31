# MCP server đầu tiên với .NET

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) và dùng SDK C# chính thức phiên bản 2.4.1.

## Bạn sẽ học được gì?

Bạn sẽ chạy một server .NET trên máy, kết nối qua stdio rồi kiểm tra công cụ cộng hai số.

<a id="prerequisites"></a>

## Chuẩn bị

Cài [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15). Để dùng Inspector 2.18.0, hãy cài thêm [Node.js 26.14.0 LTS](https://nodejs.org/). Xem lại [bài xây dựng server đầu tiên](../../README.md) và chạy các lệnh dưới đây từ thư mục ví dụ.

SDK xử lý `server/discover`, siêu dữ liệu về phiên bản và tính năng trong từng yêu cầu, cùng trường `resultType` trong kết quả. Bài kiểm thử tự động cố định phiên bản giao thức để tránh tự động chuyển về cơ chế bắt tay cũ.

## 1. Cài đặt các gói phụ thuộc

```bash
dotnet restore
```

## 2. Chạy ví dụ

```bash
dotnet run
```

Server chờ yêu cầu của client trên luồng vào chuẩn (stdin) và ghi nhật ký vào luồng lỗi chuẩn (stderr). Nhấn `Ctrl+C` để dừng server.

## 3. Kiểm thử

Inspector tự khởi chạy một tiến trình server mới, nên bạn có thể dừng tiến trình ở bước 2. Hãy biên dịch trước rồi chạy bản đã biên dịch để các thông báo khi khôi phục gói hoặc biên dịch không lẫn vào thông điệp MCP.

```powershell
dotnet build --configuration Debug
npx @modelcontextprotocol/inspector@2.18.0 dotnet .\bin\Debug\net10.0\dotnet.dll
```

Lệnh trên khởi động một web server có giao diện kiểm thử. Khi kết nối thành công, hãy mở danh sách công cụ rồi gọi `add` với hai đối số 2 và 4. Kết quả cần có dòng `Sum 6`.

### Kiểm thử bằng dòng lệnh

Bạn cũng có thể chạy Inspector ở chế độ CLI để liệt kê công cụ.

```powershell
npx @modelcontextprotocol/inspector@2.18.0 --cli dotnet .\bin\Debug\net10.0\dotnet.dll --method tools/list --protocol-era modern
```

Danh sách cần có `add` với hai đối số nguyên `a` và `b`. Phản hồi đầy đủ còn có các trường như `resultType`, `ttlMs` và `cacheScope`. Bạn có thể thấy nhật ký server trên stderr.

> [!NOTE]
> Tên phương thức C# là `Add`. SDK MCP cho C# công bố tên công cụ theo quy ước snake_case nên client sẽ thấy tên `add`.

Chạy lệnh sau để gọi công cụ.

```powershell
npx @modelcontextprotocol/inspector@2.18.0 --cli dotnet .\bin\Debug\net10.0\dotnet.dll --method tools/call --tool-name add --tool-arg a=1 b=2 --protocol-era modern
```

Kết quả cần có dòng `Sum 3`.

> [!TIP]
> Xem thêm [hướng dẫn MCP Inspector](https://github.com/modelcontextprotocol/inspector).

### Kiểm thử giao thức tự động

Nếu đã tải đầy đủ kho mã, hãy làm theo [hướng dẫn kiểm thử .NET](../../../tests/dotnet/README.md). Bộ kiểm thử biên dịch server và kiểm tra quá trình khám phá tính năng, lấy danh sách công cụ, gọi `add` và từ chối phiên bản giao thức không được hỗ trợ.

Nếu kho gói npm chưa có đúng bản Inspector, bạn có thể biên dịch từ mã nguồn theo hướng dẫn trên. Giữ cờ `--protocol-era modern` vì CLI mặc định dùng giao thức cũ.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu Inspector không khởi chạy được server, hãy kiểm tra xem `dotnet build` đã hoàn tất chưa và tệp DLL có nằm đúng đường dẫn ở trên không.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Vì sao cần biên dịch trước khi chạy Inspector? Chạy bản đã biên dịch giúp tránh đưa thông báo biên dịch vào luồng thông điệp MCP qua stdio.

## Tóm tắt

Inspector khởi chạy server và gọi công cụ cộng hai số qua stdio.

## Học tiếp

[Xây dựng MCP client đầu tiên](../../../02-client/README.md)
