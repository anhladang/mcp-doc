# Thu thập thông tin qua nhiều lượt với .NET

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Tìm hiểu `InputRequiredException`, trạng thái được bảo vệ có thời hạn và hàm xử lý elicitation của SDK để hỏi quyết định thật của người dùng. Đọc phần [ranh giới về danh tính và phát lại](../../README.md#protect-continuation-state).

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

Bạn sẽ thấy `input_required: original request has ended`. Gõ `brief` khi được hỏi, kết quả là `complete: brief note about MCP`. Thử lại với `decline` hoặc `cancel`, sẽ không có ghi chú. SDK gửi lại trạng thái nguyên vẹn, và chỉ gửi lại sau khi hàm xử lý trả về quyết định của người dùng.

Với HTTP, giữ server này chạy:

```powershell
dotnet run --no-build -- --http
```

Trong terminal khác:

```powershell
dotnet run --no-build -- --client --url http://127.0.0.1:8018/mcp
```

Cách tương tác giống như trên. Dừng server bằng Ctrl+C.

## Kiểm chứng

```powershell
python -W error ..\..\test_protocol.py -- dotnet bin\Debug\net10.0\MultiRoundTrip.dll
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/list dotnet bin\Debug\net10.0\MultiRoundTrip.dll
```

Kết quả mong đợi: năm bài kiểm thử đạt và công cụ `preview_note`. Bộ kiểm thử tự khởi động và dừng server. Inspector kiểm tra discovery, còn bài kiểm thử dùng client SDK chạy trọn các lượt. Xem [nguồn API và bằng chứng](../../README.md#source-provenance).
