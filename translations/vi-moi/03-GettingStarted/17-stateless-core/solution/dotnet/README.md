# Lõi không lưu trạng thái với .NET

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Tìm hiểu discovery thật, siêu dữ liệu trong từng yêu cầu, mã tham chiếu tường minh và phân quyền giữa các bản sao server. Đọc [bài học và cảnh báo về danh tính chỉ dùng trên máy](../../README.md) trước khi chạy chế độ HTTP.

## Chuẩn bị và thiết lập

Dùng .NET SDK 10.0.404 và Python 3.13.17 để chạy bộ kiểm thử chỉ dùng thư viện chuẩn. Trong thư mục này:

```powershell
dotnet restore
dotnet build --no-restore
```

`ModelContextProtocol` và `ModelContextProtocol.AspNetCore` cố định ở 2.4.1, nhắm đến `net10.0`. Phiên bản SDK tối thiểu là 2.0.0, ví dụ dùng bản mới hơn theo mục tiêu của kho mã. Khi biên dịch, cảnh báo được coi là lỗi.

## Chạy

```powershell
dotnet run --no-build -- --client
```

Kết quả mong đợi: `Discovered 2026-07-28`, tên hai công cụ và một kết quả chứa `guide`. Client cố định phiên bản và thực hiện discovery thật, không chuyển về giao thức cũ.

Với HTTP, giữ server này chạy:

```powershell
dotnet run --no-build -- --http
```

Trong terminal khác:

```powershell
dotnet run --no-build -- --client --url http://127.0.0.1:8017/mcp
```

Kết quả JSON phải chứa `guide`. Bài kiểm thử xác nhận bước tạo và bước tiếp nối dùng hai bản sao khác nhau. Dừng server bằng Ctrl+C.

## Kiểm chứng

```powershell
python -W error ..\..\test_protocol.py -- dotnet bin\Debug\net10.0\Stateless.dll
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/list dotnet bin\Debug\net10.0\Stateless.dll
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/call --tool-name create_basket dotnet bin\Debug\net10.0\Stateless.dll
```

Kết quả mong đợi: năm bài kiểm thử đạt và hai công cụ được liệt kê. Bộ kiểm thử tự khởi động và dừng server. Nguồn API và giới hạn của bằng chứng nằm trong [bài học](../../README.md#inspector-and-source-provenance).
