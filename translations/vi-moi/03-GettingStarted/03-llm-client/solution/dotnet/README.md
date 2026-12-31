# Kết nối mô hình với server tính toán bằng client .NET

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng SDK C# chính thức phiên bản 2.4.1.

## Bạn sẽ học được gì?

Bạn sẽ chuyển công cụ MCP thành định nghĩa mà mô hình hiểu được rồi gọi công cụ do mô hình chọn trên server cục bộ.

<a id="prerequisites"></a>

## Chuẩn bị

> [!NOTE]
> Hãy triển khai một mô hình còn hoạt động như `gpt-5.1` trong Microsoft Foundry rồi cấu hình endpoint, khóa API và tên bản triển khai.

> ```bash
> # zsh/bash
> export AZURE_OPENAI_ENDPOINT="https://<resource-name>.openai.azure.com"
> export AZURE_OPENAI_API_KEY="<api-key>"
> export AZURE_OPENAI_DEPLOYMENT="gpt-5.1"
> ```

> ```powershell
> # PowerShell
> $env:AZURE_OPENAI_ENDPOINT = "https://<resource-name>.openai.azure.com"
> $env:AZURE_OPENAI_API_KEY = "<api-key>"
> $env:AZURE_OPENAI_DEPLOYMENT = "gpt-5.1"
> ```

Cài [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15) và tải đầy đủ kho mã. Hãy chạy lệnh từ thư mục này.

Nhà cung cấp mô hình nhận câu hỏi số học có sẵn cùng định nghĩa công cụ và có thể tính phí mỗi yêu cầu. Nếu thay đổi ví dụ, chỉ dùng dữ liệu không nhạy cảm. Chương trình in cả đối số gọi công cụ nên hãy kiểm tra đầu ra trước khi chia sẻ.

Client MCP cố định phiên bản `2026-07-28` để luôn thực hiện discovery và gửi siêu dữ liệu theo từng yêu cầu, tránh chuyển về cơ chế bắt tay cũ. Client OpenAI gọi mô hình trực tiếp. Ví dụ này không dùng tính năng Sampling do MCP server khởi xướng.

## Biên dịch server

Client chạy bản server .NET đã biên dịch ở `02-client/solution/server`, nên bạn cần biên dịch server trước.

```sh
cd ../../../02-client/solution/server
dotnet build
cd ../../../03-llm-client/solution/dotnet
```

## Cài thư viện

```sh
dotnet restore
```

Lệnh này cài client OpenAI cho .NET và SDK Model Context Protocol.

## Chạy ví dụ

```sh
dotnet run
```

Nếu mô hình chọn `add`, hãy kiểm tra tên và đối số rồi nhập `y` để cho phép chạy. Nếu bạn từ chối hoặc chương trình không nhận được đầu vào tương tác, công cụ sẽ không chạy. Dưới đây là một kết quả minh họa. Mô hình có thể chọn công cụ hoặc trả lời khác đi.

```text
Setting up stdio transport
Listing tools
Connected to server with tools: add
Tool description: Adds two numbers
Tool parameters: {"type":"object","properties":{"a":{"type":"integer"},"b":{"type":"integer"}},"required":["a","b"]}
Tool definition: OpenAI.Chat.ChatTool
MCP Tools def: 0: OpenAI.Chat.ChatTool
Approve tool call {"tool":"add","arguments":{"a":2,"b":4}}? [y/N] y
Sum 6
```

Client lấy danh sách công cụ từ server, chuyển định nghĩa của chúng cho mô hình rồi in kết quả của công cụ đã chọn sau khi bạn chấp thuận. Ví dụ dừng ở đây, không gửi lại kết quả cho mô hình để tạo câu trả lời mới.

## Kiểm thử không cần thông tin xác thực đám mây

Từ bản sao đầy đủ của kho mã, làm theo [hướng dẫn kiểm thử .NET](../../../tests/dotnet/README.md). Bộ kiểm thử chạy endpoint mô phỏng mô hình trên máy, kiểm tra định nghĩa công cụ được tạo và xác nhận chương trình từ chối gọi công cụ khi thiếu đầu vào tương tác. Quá trình này không gọi dịch vụ đám mây nên không cần thông tin xác thực.

Để chạy với Microsoft Foundry, bạn vẫn cần thông tin xác thực và bản triển khai đang hoạt động. Kiểm thử mô phỏng chưa xác minh quyền truy cập hay tình trạng sẵn sàng của mô hình thật.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu không khởi chạy được server, kiểm tra xem `dotnet build` đã thành công trong thư mục server chưa. Nếu gặp lỗi từ nhà cung cấp, hãy kiểm tra endpoint, tên bản triển khai và khóa API ngay trong terminal đang chạy client. Không chia sẻ khóa.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Kiểm thử ngoại tuyến có xác nhận bạn truy cập được bản triển khai trên đám mây không? Không. Bài kiểm thử chỉ chạy client và MCP server trên máy.

## Tóm tắt

Client cung cấp định nghĩa công cụ cho mô hình rồi gọi server để thực thi công cụ đã được bạn duyệt.

## Học tiếp

[Sử dụng server trong VS Code](../../../04-vscode/README.md)
