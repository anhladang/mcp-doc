# Server Streamable HTTP với .NET

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng SDK C# chính thức phiên bản 2.4.1.

## Bạn sẽ học được gì?

Bạn sẽ chạy server tính toán trên máy, tìm và gọi công cụ cộng hai số qua Streamable HTTP.

<a id="prerequisites"></a>

## Chuẩn bị

Cài [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15) và [Node.js 26.14.0 LTS](https://nodejs.org/) để chạy Inspector 2.18.0. Hãy chạy lệnh từ thư mục này và xem lại [bài Streamable HTTP](../../README.md).

SDK xử lý từng yêu cầu độc lập, hỗ trợ `server/discover`, siêu dữ liệu về phiên bản và tính năng trên mỗi yêu cầu cùng trường `resultType` trong kết quả. Client HTTP theo giao thức hiện hành gửi header `Mcp-Method` và thêm `Mcp-Name` khi gọi công cụ. Hai bên không cần bắt tay khởi tạo hay thiết lập phiên MCP.

## 1. Cài đặt các gói phụ thuộc

```bash
dotnet restore
```

## 2. Chạy ví dụ

```bash
dotnet run
```

Theo mặc định, server lắng nghe tại `127.0.0.1:3001` và cung cấp endpoint Streamable HTTP tại `/mcp`. Danh sách `Host` cho phép chỉ gồm tên và địa chỉ trỏ về chính máy này (loopback). Server chấp nhận yêu cầu thiếu header `Origin`. Nếu có, giá trị `Origin` phải khớp chính xác với giao thức, tên máy và cổng trong địa chỉ yêu cầu.

Ví dụ cục bộ này không xác thực người gọi. Trước khi cho phép truy cập từ xa, hãy bật HTTPS, triển khai phân quyền và thêm tên máy triển khai vào `AllowedHosts`.

## 3. Kiểm thử

Để server chạy trong terminal đầu tiên, mở terminal thứ hai rồi chạy lệnh sau.

```bash
npx @modelcontextprotocol/inspector@2.18.0 http://127.0.0.1:3001/mcp
```

Inspector mở giao diện web để bạn kiểm thử. Chọn **Streamable HTTP** làm kênh truyền và nhập URL `http://127.0.0.1:3001/mcp`.

Sau khi kết nối, mở danh sách công cụ rồi gọi `add_numbers` với đối số 2 và 4. Kết quả cần có số 6.

> [!NOTE]
> Tên phương thức C# là `AddNumbers`. SDK MCP cho C# dùng quy ước snake_case để công bố tên công cụ nên bạn sẽ thấy `add_numbers`.

### Kiểm thử bằng dòng lệnh

Chạy lệnh sau để liệt kê công cụ.

```bash
npx @modelcontextprotocol/inspector@2.18.0 --cli http://127.0.0.1:3001/mcp --transport http --method tools/list --protocol-era modern
```

Danh sách cần có `add_numbers` với hai đầu vào kiểu số nguyên `a` và `b`. Phản hồi đầy đủ còn có `resultType`, `ttlMs` và `cacheScope`.

Gọi thử công cụ bằng lệnh sau.

```bash
npx @modelcontextprotocol/inspector@2.18.0 --cli http://127.0.0.1:3001/mcp --transport http --method tools/call --tool-name add_numbers --tool-arg a=1 b=2 --protocol-era modern
```

Kết quả cần chứa `3`.

> [!TIP]
> Đọc thêm về [MCP Inspector](https://github.com/modelcontextprotocol/inspector).

### Kiểm thử giao thức tự động

Tải đầy đủ kho mã rồi làm theo [hướng dẫn kiểm thử .NET](../../../tests/dotnet/README.md). Bộ kiểm thử kiểm tra discovery, danh sách công cụ, phép cộng `add_numbers`, lỗi phiên bản không được hỗ trợ và các header HTTP chứa siêu dữ liệu. Nó cũng xác nhận server không tạo phiên MCP và từ chối các yêu cầu có nguồn không đáng tin cậy, có tên máy ngoài danh sách cho phép hoặc đòi mở luồng GET riêng.

Nếu kho npm chưa có đúng bản Inspector, xem cách biên dịch từ mã nguồn trong hướng dẫn trên. Giữ tùy chọn `--protocol-era modern` vì CLI mặc định dùng giao thức cũ.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu Inspector không kết nối được, kiểm tra xem server đang chạy trên cổng 3001 chưa và bạn đã chọn Streamable HTTP với đúng URL ở trên chưa.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Server chạy trên địa chỉ loopback này có xác thực bên gọi không? Không. Hãy bổ sung cơ chế phân quyền và các biện pháp kiểm soát triển khai phù hợp trước khi cho phép truy cập từ xa.

## Tóm tắt

Server cục bộ nhận và xử lý lời gọi công cụ tính toán qua Streamable HTTP.

## Học tiếp

[MCP Inspector](../../../13-mcp-inspector/README.md)
