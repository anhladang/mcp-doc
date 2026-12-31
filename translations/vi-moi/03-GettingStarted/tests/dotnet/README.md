# Kiểm thử các ví dụ .NET trên máy

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Tài liệu dùng C# SDK chính thức 2.4.1.

## Bạn sẽ học được gì

Đây là tài liệu tham khảo tự chọn, trình độ trung cấp, dùng cùng bài [Kiểm thử và gỡ lỗi](../../08-testing/README.md). Thời gian đã nằm trong 45–90 phút dự kiến của bài đó, chưa tính thiết lập. Bạn sẽ build các ví dụ, chạy một bài kiểm tra trên năm server, và phân biệt kết quả công cụ với việc kiểm thử mô hình thật.

## Chuẩn bị

Học xong [server đầu tiên bằng .NET](../../01-first-server/solution/dotnet/README.md). Để ôn lại client, công cụ và kênh truyền, xem [Khái niệm cốt lõi](../../../01-CoreConcepts/README.md). Dùng bản sao đầy đủ của kho mã, PowerShell 7 và [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15). Chỉ có runtime thì không build được ví dụ.

Nếu SDK không có trong `PATH`, đặt `DOTNET_HOST_PATH` là tệp chạy `dotnet` và `DOTNET_ROOT` là thư mục cài đặt.

## Bài kiểm tra hoạt động thế nào

*Kiểm thử nhanh* (smoke test) kiểm tra vài thao tác thiết yếu từ đầu đến cuối. Bài này khởi động các tệp Debug đã biên dịch (DLL), tìm hiểu tính năng của từng server và gọi công cụ. Một thành phần giả lập trên máy trả lời yêu cầu đến mô hình, không cần thông tin xác thực đám mây.

## Build và chạy

### Bước 1: Build các ví dụ

Từ thư mục gốc của kho mã, chạy khối PowerShell sau:

```powershell
$dotnet = if ($env:DOTNET_HOST_PATH) { $env:DOTNET_HOST_PATH } else { "dotnet" }
$projects = @(
    "03-GettingStarted/01-first-server/solution/dotnet/dotnet.csproj",
    "03-GettingStarted/02-client/solution/server/server.csproj",
    "03-GettingStarted/02-client/solution/dotnet/dotnet.csproj",
    "03-GettingStarted/03-llm-client/solution/dotnet/dotnet.csproj",
    "03-GettingStarted/05-stdio-server/solution/dotnet/server.csproj",
    "03-GettingStarted/06-http-streaming/solution/dotnet/server.csproj",
    "03-GettingStarted/samples/csharp/src/calculator.csproj"
)
foreach ($project in $projects) {
    & $dotnet build $project --configuration Debug
    if ($LASTEXITCODE -ne 0) { throw "Build failed: $project" }
}
```

### Bước 2: Chạy kiểm thử nhanh

Trong cùng terminal, chạy:

```powershell
& $dotnet run --project 03-GettingStarted/tests/dotnet/SmokeTests.csproj
if ($LASTEXITCODE -ne 0) { throw "Smoke tests failed" }
```

Hai dòng cuối của lần chạy thành công:

```text
PASS clients: stdio Sum 4; unapproved model tool call rejected (no cloud request).
PASS Module 03: calculator units and five MCP servers, protocol 2026-07-28.
```

Nếu PowerShell không tìm thấy SDK, chạy `& $dotnet --list-sdks` và tìm `10.0.404`. Nếu thiếu DLL, chạy lại bước 1 từ thư mục gốc: chương trình tìm trong `bin/Debug/net10.0`, không phải bản Release.

## Kiểm thử bao gồm những gì

Client yêu cầu `2026-07-28` và không lùi về phiên bản cũ. Nó dùng `server/discover` để biết server hỗ trợ gì, `tools/list` để liệt kê công cụ và `tools/call` để gọi từng công cụ. Bài kiểm thử còn kiểm tra loại kết quả, thông tin lưu đệm, thứ tự ổn định và lỗi phiên bản không được hỗ trợ (`-32022`). Yêu cầu HTTP tự mang thông tin định tuyến, không cần bắt tay khởi tạo kiểu cũ hay header phiên.

Kiểm thử đơn vị kiểm tra trực tiếp máy tính, gồm số nguyên tố và chia cho 0. Client cơ bản phải in `Result: Sum 4`. Với client dùng mô hình, thành phần giả lập đề nghị gọi `add`; khi không có người phê duyệt, client từ chối trước khi gửi đến MCP server.

Chương trình còn biên dịch chính tệp `02-client/client_example_csharp.cs` trong một dự án tạm và chạy với server stdio thật.

Ba kiểm tra giao ước ghim các hành vi SDK có thể đổi khi nâng phiên bản. Mỗi kiểm tra chạy server và client trong cùng tiến trình và đọc JSON trao đổi:

- **Cố định giao thức.** Client có `McpClientOptions.ProtocolVersion` là `2026-07-28` gửi phiên bản đó trong `_meta` của mỗi yêu cầu. Với server chỉ hỗ trợ `2025-11-25`, nó thất bại thay vì lùi về `initialize`.
- **Kết quả có cấu trúc cho phép null.** Thành viên `null` mà lược đồ đầu ra bắt buộc phải có được ghi là `null`, và kết quả vô hướng `null` được chấp nhận. Lược đồ không cho phép `null` sẽ từ chối.
- **Nội dung có chú thích.** `annotations` của nội dung (đối tượng nhận và độ ưu tiên) và `icons` của liên kết tài nguyên được giữ nguyên qua cả hai chiều. Vai trò đối tượng nhận lạ bị từ chối.

Hai kiểm tra về null và chú thích thất bại trên C# SDK 2.4.0, vốn bỏ các thành viên `null` bắt buộc và trả `-32603` cho nội dung có chú thích. Bản 2.4.1 sửa cả hai.

Các server này khai báo công cụ, không có tài nguyên hay prompt. Bộ kiểm thử không kiểm tra lời gọi đám mây thật, Docker, triển khai, trình soạn thảo tương tác hay native ahead-of-time publishing (build thành tệp chạy độc lập). Không cần thông tin xác thực hay dịch vụ tính phí.

## Kiểm tra bằng Inspector CLI

Để tự xem một kết quả, dùng Node.js 26.14.0 LTS và [Inspector 2.18.0](https://github.com/modelcontextprotocol/inspector/releases/tag/2.18.0). Bước tự chọn này tách riêng với kiểm thử SDK.

Truyền `--protocol-era modern` để thử giao thức của bài. Khởi động DLL đã biên dịch thay vì `dotnet run` để thông báo build không lẫn vào kết nối. Nếu registry không có đúng phiên bản Inspector, dùng bản mã nguồn tương ứng, đừng dùng phiên bản cũ hơn.

Theo [hướng dẫn build Inspector từ mã nguồn](../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md) đến bước kiểm tra phiên bản. Trong phiên PowerShell đó, `$inspector` giữ đường dẫn tuyệt đối của tệp CLI đã build. Quay lại thư mục gốc của kho mã này, rồi liệt kê công cụ của server đầu tiên và gọi `add`:

```powershell
$dotnet = if ($env:DOTNET_HOST_PATH) { $env:DOTNET_HOST_PATH } else { "dotnet" }
$assembly = "03-GettingStarted\01-first-server\solution\dotnet\bin\Debug\net10.0\dotnet.dll"
$cli = @($inspector, $dotnet, $assembly)
$options = @("--protocol-era", "modern", "--connect-timeout", "15000",
    "--format", "json")
node @cli --method tools/list @options
node @cli --method tools/call --tool-name add --tool-arg a=2 b=4 @options
```

Danh sách có `add`, lời gọi trả văn bản `Sum 6`. Với HTTP, khởi động ví dụ HTTP trước, rồi thay phần tệp chạy và DLL bằng `http://127.0.0.1:3001/mcp --transport http`. Dùng tên công cụ `add_numbers`, kết quả là `6`. JSON của CLI bọc dữ liệu công cụ trong `result`. Các lệnh này không kiểm tra giao diện tương tác của Inspector.

## Quét gói phụ thuộc

Để kiểm tra các dự án và gói mà chúng phụ thuộc, dùng cùng phiên PowerShell với bước 1:

```powershell
foreach ($project in $projects) {
    & $dotnet list $project package --vulnerable --include-transitive
    if ($LASTEXITCODE -ne 0) { throw "NuGet scan failed: $project" }
}
```

Hãy đọc cả nội dung kết quả chứ không chỉ mã thoát. Lệnh thành công vẫn có thể báo gói có lỗ hổng, và nguồn cảnh báo không truy cập được không có nghĩa là kết quả sạch.

## Tự kiểm tra

Vì sao lời gọi mô hình giả lập không chạy công cụ? Bài kiểm thử chạy khi không có người phê duyệt, nên client từ chối lời gọi được đề nghị.

## Tóm tắt và bước tiếp theo

Các kiểm tra trên máy kết nối client thật với các ví dụ mà không gọi mô hình thật. Quay lại [Kiểm thử và gỡ lỗi](../../08-testing/README.md) để chọn kiểm tra cho server của bạn.
