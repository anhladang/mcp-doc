# Server Streamable HTTP với Rust

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Bạn sẽ học được gì?

Bạn sẽ chạy server tính toán Rust trên máy rồi kiểm thử công cụ cộng hai số qua Streamable HTTP.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng SDK Rust chính thức `rmcp` 3.12.1, Rust 1.100.1 (edition 2024) và Node.js để chạy Inspector. Xem lại [bài Streamable HTTP](../../../README.md) rồi chạy các lệnh từ thư mục ví dụ.

## 1. Cài các gói phụ thuộc và biên dịch dự án

```bash
cargo build --locked
```

## 2. Chạy ví dụ

```bash
cargo run --locked
```

Server lắng nghe tại `http://127.0.0.1:8000` và cung cấp MCP qua Streamable HTTP tại đường dẫn `/mcp`. Hãy biên dịch CLI của Inspector 2.18.0 từ mã nguồn theo [hướng dẫn cho server đầu tiên](../../../../01-first-server/solution/rust/README.md#prepare-mcp-inspector-2180) rồi kiểm thử ở chế độ giao thức hiện đại.

```bash
node "$INSPECTOR_CLI" http://127.0.0.1:8000/mcp \
  --transport http --method tools/list --protocol-era modern
node "$INSPECTOR_CLI" http://127.0.0.1:8000/mcp \
  --transport http --method tools/call --tool-name add \
  --tool-arg a=2 b=4 --protocol-era modern
```

Công cụ trả về chuỗi `6` với `isError: false`. Nếu dùng PowerShell, hãy thay `"$INSPECTOR_CLI"` bằng `$env:INSPECTOR_CLI` và đổi từng dấu `\` ở cuối dòng thành dấu huyền (backtick).

Ví dụ chỉ để học trên máy cá nhân và không xác thực bên gọi. Server chỉ lắng nghe trên địa chỉ loopback và kiểm tra header `Host`. Nó từ chối yêu cầu từ trình duyệt có header `Origin` nhưng chấp nhận yêu cầu từ client dòng lệnh không có `Origin`.

Mỗi yêu cầu gửi ngữ cảnh giao thức trong `_meta` cùng header `Mcp-Method` và thêm `Mcp-Name` khi gọi công cụ. Server xử lý từng yêu cầu độc lập, không dùng bắt tay khởi tạo, mã phiên hay luồng sự kiện GET.

## 3. Kiểm thử

```bash
cargo test --locked
```

Bộ kiểm thử chọn cổng còn trống trên địa chỉ loopback, dùng cả client Rust chính thức và yêu cầu HTTP gửi trực tiếp để kiểm tra discovery, danh sách công cụ và phép cộng. Bộ kiểm thử xác minh kiểu kết quả, chỉ dẫn lưu danh sách vào bộ nhớ đệm, lỗi phiên bản không được hỗ trợ và việc từ chối các giá trị Origin hoặc Host không hợp lệ. Nó cũng xác nhận server không cấp mã phiên và không có endpoint GET.

## Những gì bạn đã học

Bạn đã cung cấp công cụ tính toán qua Streamable HTTP, trong đó từng yêu cầu tự mang đầy đủ ngữ cảnh.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu Inspector không kết nối được, kiểm tra xem server đang chạy trên cổng 8000 chưa và có tiến trình khác đang dùng cổng đó không.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Có nên đưa server loopback này vào vận hành thực tế không? Không. Server không xác thực bên gọi và chỉ dùng để học trên máy cá nhân.

## Tóm tắt

Server cung cấp công cụ cộng hai số qua HTTP trên máy cục bộ và không yêu cầu xác thực.

## Học tiếp

[MCP Inspector](../../../../13-mcp-inspector/README.md)
