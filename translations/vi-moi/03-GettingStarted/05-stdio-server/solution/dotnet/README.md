# Xây dựng MCP server dùng stdio với .NET

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng SDK C# chính thức phiên bản 2.4.1.

## Tổng quan

Server giao tiếp qua luồng vào và ra tiêu chuẩn (stdio), nên không cần mở cổng HTTP. SDK xử lý bước khám phá tính năng, siêu dữ liệu về phiên bản và khả năng của client trong mỗi yêu cầu, cùng các trường `resultType` trong kết quả.

## Bạn sẽ học được gì?

Khởi động server dùng stdio và kiểm tra bốn công cụ của nó.

<a id="prerequisites"></a>

## Chuẩn bị

- [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15).
- [Node.js 26.14.0 LTS](https://nodejs.org/) để chạy Inspector 2.18.0.
- Kiến thức cơ bản về cơ chế tiêm phụ thuộc (dependency injection) trong .NET.
- Xem lại [bài học về stdio](../../README.md).

## Thiết lập

Chạy các lệnh dưới đây từ thư mục ví dụ.

### 1. Khôi phục các gói phụ thuộc

```bash
dotnet restore
```

### 2. Biên dịch dự án

```bash
dotnet build
```

## Chạy server

Lệnh dưới đây khởi động tiến trình giao tiếp qua stdin và stdout. Bạn không cần khởi động web server như với phiên bản HTTP cũ.

```bash
dotnet run
```

**Lưu ý.** Terminal có thể trông như bị treo vì server đang chờ thông điệp JSON-RPC trên stdin. Đây là trạng thái bình thường.

Server ghi các tên và con số bạn cung cấp vào luồng lỗi chuẩn (stderr). Hãy dùng dữ liệu không nhạy cảm và kiểm tra nhật ký trước khi chia sẻ.

## Kiểm thử server

Nếu đã tải đầy đủ kho mã, hãy làm theo [hướng dẫn kiểm thử .NET](../../../tests/dotnet/README.md) để chạy kiểm tra tự động. Bộ kiểm thử cố định phiên bản giao thức `2026-07-28`, kiểm tra bước discovery và cả bốn công cụ.

### Cách 1. Dùng giao diện MCP Inspector (khuyến nghị)

```powershell
npx @modelcontextprotocol/inspector@2.18.0 dotnet .\bin\Debug\net10.0\mcp-stdio-server.dll
```

Inspector khởi chạy server dưới dạng tiến trình con và mở giao diện web để bạn thử từng công cụ.

### Cách 2. Kiểm thử bằng dòng lệnh

Để liệt kê công cụ mà không mở giao diện web, chạy lệnh sau.

```powershell
npx @modelcontextprotocol/inspector@2.18.0 --cli dotnet .\bin\Debug\net10.0\mcp-stdio-server.dll --method tools/list --protocol-era modern
```

Nếu kho npm chưa có đúng phiên bản Inspector, xem [hướng dẫn kiểm thử .NET](../../../tests/dotnet/README.md) để biên dịch từ mã nguồn. Giữ tùy chọn `--protocol-era modern` vì CLI mặc định dùng giao thức cũ.

### Các công cụ hiện có

- `add_numbers(a, b)` cộng hai số.
- `multiply_numbers(a, b)` nhân hai số.
- `get_greeting(name)` tạo lời chào theo tên.
- `get_server_info()` lấy thông tin server.

Tên phương thức C# có dạng `AddNumbers`, `MultiplyNumbers`... SDK MCP cho C# công bố tên theo quy ước snake_case, nên hãy dùng các tên trong danh sách trên khi gọi công cụ.

### Kiểm thử với Claude Desktop

Thêm cấu hình sau vào `claude_desktop_config.json`.

```json
{
  "mcpServers": {
    "example-stdio-server": {
      "command": "dotnet",
      "args": ["/absolute/path/to/mcp-stdio-server.dll"]
    }
  }
}
```

Claude Desktop không khởi động server từ thư mục ví dụ. Hãy biên dịch trước và dùng đường dẫn tuyệt đối đến tệp DLL. Cách này cũng tránh để thông báo biên dịch lẫn vào luồng thông điệp MCP.

## Cấu trúc dự án

```text
dotnet/
├── Program.cs           # Main server setup and configuration
├── Tools.cs            # Tool implementations
├── server.csproj       # Project file with dependencies
├── server.sln         # Solution file
└── README.md          # This file
```

## Chọn kênh truyền

Ứng dụng console này dùng `Host.CreateApplicationBuilder()` và `WithStdioServerTransport()`. Nếu cần triển khai dịch vụ qua mạng, xem [ví dụ Streamable HTTP](../../../06-http-streaming/solution/dotnet/README.md) dùng ASP.NET Core và `app.MapMcp()`.

HTTP+SSE đã được khuyến cáo ngừng sử dụng. Streamable HTTP là kênh truyền khác và vẫn được hỗ trợ.

## Tính năng hỗ trợ phát triển

- Tiêm phụ thuộc (DI) cho các dịch vụ và thành phần ghi nhật ký.
- Ghi nhật ký có cấu trúc vào stderr bằng `ILogger<T>`.
- Khai báo công cụ qua thuộc tính `[McpServerTool]`.
- Hỗ trợ thao tác bất đồng bộ cho mọi công cụ.
- Xử lý và ghi lại lỗi để hỗ trợ chẩn đoán.

## Mẹo khi phát triển

- Dùng `ILogger` để ghi nhật ký. Không ghi trực tiếp vào stdout.
- Biên dịch bằng `dotnet build` trước khi kiểm thử.
- Dùng Inspector nếu muốn gỡ lỗi qua giao diện đồ họa.
- Theo mặc định, bộ ghi nhật ký console dùng stdout. Trong `Program.cs`, thiết lập `LogToStandardErrorThreshold = LogLevel.Trace` chuyển toàn bộ nhật ký sang stderr.
- Server xử lý tín hiệu dừng để có thể kết thúc tiến trình có trật tự.

Ví dụ này minh họa cách dùng stdio với .NET theo phiên bản đặc tả MCP mà bài học hướng tới.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu Inspector không khởi động được server, hãy kiểm tra xem `dotnet build` đã thành công chưa và tệp DLL có nằm đúng đường dẫn ở trên không.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Vì sao cần ghi nhật ký vào stderr? Vì stdout được dành riêng để gửi thông điệp MCP đến client.

## Tóm tắt

Server nhận và xử lý lời gọi qua stdio mà không cần mở cổng HTTP.

## Học tiếp

[Streamable HTTP](../../../06-http-streaming/README.md)
