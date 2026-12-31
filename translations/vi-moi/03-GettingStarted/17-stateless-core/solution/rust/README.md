# Lõi không lưu trạng thái với Rust

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Tìm hiểu discovery, siêu dữ liệu trong từng lời gọi, mã tham chiếu tường minh và phân quyền giữa các bản sao server bằng Rust SDK chính thức (`rmcp`). Đọc [bài học và cảnh báo về danh tính chỉ dùng trên máy](../../README.md) trước khi chạy chế độ HTTP. Bản này có cùng công cụ, hành vi giao thức và kiểm thử với lời giải Python, TypeScript và C#.

## Chuẩn bị và thiết lập

Dùng Rust 1.100.1 (edition 2024, `rust-version = "1.100"`). Crate cố định `rmcp = "=3.12.1"`. `Cargo.lock` đã được commit, nên luôn truyền `--locked`. Trong thư mục này:

```powershell
cargo build --locked
```

Hãy build trước khi chạy client, vì client khởi động tệp `server` trong cùng thư mục `target`. Python 3.13.17 với `mcp==2.3.0` chỉ cần cho bộ kiểm thử giao thức dùng chung ở phần [Kiểm chứng](#verify).

## Chạy

```powershell
cargo run --locked --quiet --bin client
```

Kết quả mong đợi:

```text
Selected 2026-07-28 with server/discover
Unsupported version rejected: -32022
Discovered 2026-07-28: complete
Cache hints: ttlMs=0, cacheScope=private
Created on stdio; continued on stdio
Documents: guide
```

Với HTTP, giữ server này chạy. Nó in `{"url":"http://127.0.0.1:8017/mcp"}`. Truyền `--port 0` để dùng cổng tạm.

```powershell
cargo run --locked --quiet --bin server -- --http
```

Trong terminal khác:

```powershell
cargo run --locked --quiet --bin client -- --url http://127.0.0.1:8017/mcp
```

Kết quả giống ở trên, trừ dòng `Created on A; continued on B` (thứ tự có thể đảo ngược). Dừng server bằng Ctrl+C.
<a id="verify"></a>


## Kiểm chứng

Chạy các lệnh sau từ thư mục này, sau `cargo build --locked`. Trên macOS hoặc Linux, dùng `target/debug/server`.

```powershell
cargo test --locked
python -W error ..\..\test_protocol.py -- target\debug\server
python -W error ..\..\test_transcript.py -- target\debug\server
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern `
  --transport stdio --method tools/list target\debug\server
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern `
  --transport stdio --method tools/call --tool-name create_basket `
  target\debug\server
```

Kết quả mong đợi: `4 passed` (kiểm thử đơn vị) và `2 passed` (`tests/wire.rs`) từ Cargo, năm bài kiểm thử giao thức đạt, một bài kiểm thử bản ghi trao đổi đạt (chín bước) và hai công cụ được liệt kê. Kết quả `tools/call` chứa `basket_id` và `"replica": "stdio"`.

Hãy trỏ bộ kiểm thử Python đến tệp đã build, không dùng `cargo run`. Mỗi bộ chờ 15 giây cho một phản hồi, và thời gian biên dịch lần đầu của `cargo run` cũng tính vào đó.

## rmcp làm gì và không làm gì ở đây

rmcp 3.12.1 có sẵn, không cần viết thêm mã:

- `server/discover` và kiểm tra `_meta` trong từng yêu cầu. Phiên bản không được hỗ trợ trả `-32022`, thiếu siêu dữ liệu trả `-32602` (`crates/rmcp/src/handler/server.rs`, `validate_request_meta`).
- `resultType: "complete"`, các trường gợi ý lưu đệm và kiểm tra header `Mcp-Method`/`Mcp-Name` (`-32020`).
- Vòng đời client, siêu dữ liệu từng yêu cầu, các lượt MRTR trong `RunningService::call_tool` và header HTTP tiêu chuẩn.
- Kiểm tra `Host` và `Origin` trên loopback, chỉ chấp nhận nguồn `localhost` và `127.0.0.1` qua HTTP.

Ví dụ tự triển khai:

- **Thứ tự công cụ.** `ToolRouter::list_all()` sắp xếp theo tên (`handler/server/router/tool.rs`), nên `list_tools` được viết tay để giữ `create_basket` trước `add_document`. Nó đặt `ttlMs: 0` và `cacheScope: "private"`.
- **Thử phiên bản `1900-01-01` cố ý sai.** Qua STDIO, client ghi đè `_meta` cho một yêu cầu bằng `PeerRequestOptions::with_meta`. Qua HTTP, nó gửi POST thô, vì kênh truyền của SDK chỉ thêm `Mcp-Method` từ phiên bản 2026-07-28 trở đi (`transport/streamable_http_client.rs`, `build_request_headers`).
- **Danh tính, bản sao và gateway.** Middleware axum kiểm tra token dạy học và chỉ nhận Origin loopback. rmcp sao chép `Parts` của yêu cầu HTTP vào ngữ cảnh, nhờ đó hàm xử lý biết bên gọi. Hai bản sao và gateway luân phiên là axum, không phải rmcp.
- **Mã tham chiếu.** Kho dữ liệu, mã ngẫu nhiên 24 byte, thời hạn năm phút và giới hạn 100 giỏ nằm trong `Store`, dùng chung qua `Arc`.

Ví dụ không cung cấp tài nguyên, nên không kiểm tra `resources/read` có trả `-32602` khi thiếu tài nguyên hay không. Nó cũng không dùng kết quả `input_required` của MRTR, `subscriptions/listen` hay phần mở rộng Tasks. rmcp có kiểu dữ liệu cho tất cả, nhưng bài này không kiểm chứng.
<a id="windows-gnu-toolchain-notes"></a>


### Ghi chú về Windows GNU toolchain

Chúng tôi kiểm chứng với `x86_64-pc-windows-gnu`, vì MSVC toolchain cần Visual Studio Build Tools. Với GNU toolchain:

- Gói phụ thuộc `windows-link` cần `dlltool`, và công cụ này cần trình hợp ngữ (`as.exe`) mà Rust GNU toolchain không có sẵn. `dlltool` của toolchain chạy `as` từ thư mục của chính nó, không phải từ `PATH`. Vì vậy, sao chép `as.exe` của MinGW-w64 binutils (cùng các DLL bên cạnh) vào `<toolchain>\lib\rustlib\x86_64-pc-windows-gnu\bin\self-contained`. Lần thử chỉ đặt `as.exe` trong `PATH` đã thất bại với `CreateProcess`.
- `dlltool` của MinGW lỗi với đường dẫn dài hơn 260 ký tự. Nếu build báo `Can't open def file`, đặt `CARGO_TARGET_DIR` ngắn, như `C:\t`. Khi đó tệp chạy nằm ở đó thay vì `target\debug`.

Các bước này chỉ áp dụng cho Windows GNU toolchain. Bản build trên Linux, macOS và MSVC chưa được chạy cho ví dụ này.

## Khác biệt khi chuyển đổi

Dưới đây là những thay đổi từ server và client rmcp 2.x thời 2025-11-25 sang ví dụ 2026-07-28 này. rmcp 3.0.0 là bản đầu tiên hỗ trợ 2026-07-28.

- **Khởi động client.** Trong rmcp 2.x, `client_config.serve(transport)` chạy `initialize` rồi `notifications/initialized`. Client này gọi `serve_with_lifecycle` với `ClientLifecycleMode::Discover { preferred_versions: vec![V_2026_07_28] }`. Nó gửi `server/discover` và chọn phiên bản ưu tiên đầu tiên có trong danh sách của server.
- **Bắt tay.** Phiên 2025-11-25 được thỏa thuận một lần. 2026-07-28 không có bắt tay. Server này chỉ liệt kê 2026-07-28, nên rmcp từ chối `initialize` kiểu cũ bằng `-32022`.
- **Siêu dữ liệu yêu cầu.** Ở 2025-11-25, phiên mang phiên bản và khả năng. Nay mọi yêu cầu mang `_meta` gồm phiên bản giao thức, thông tin client và khả năng của client. Server từ chối phiên bản không được hỗ trợ (`-32022`) hoặc thiếu trường (`-32602`).
- **HTTP.** Server 2025-11-25 dùng `Mcp-Session-Id`, luồng GET và `with_stateful_mode`. Server này không gửi header phiên. Nó dùng `with_legacy_session_mode(false)` (đổi tên từ `with_stateful_mode`) và `with_stateless_protocol_metadata_required(true)`.
- **Trạng thái server.** Trước đây trạng thái của hàm xử lý tồn tại suốt phiên. Qua HTTP, rmcp nay tạo hàm xử lý mới cho mỗi yêu cầu, nên kho giỏ nằm bên ngoài.
- **Kết quả công cụ.** `call_tool` trước trả `CallToolResult`. Nay trả `CallToolResponse` có tính đến MRTR, và `.into()` chuyển từ `CallToolResult`.
- **Chính sách phiên bản.** Trước đây phiên bản được ngầm hiểu. Nay `supported_protocol_versions()` và `get_info().with_protocol_version(...)` nêu rõ 2026-07-28. Client dùng `Discover`, không dùng `Auto`, nên gặp bên dùng giao thức cũ sẽ báo lỗi chứ không lặng lẽ hạ phiên bản.

Cách `Discover` và `Auto` chọn giao thức có trong [thẻ chuyển đổi Rust](../../../20-migrate-legacy-peer/cards/rust.md). Để tự so sánh các chế độ, chạy ví dụ `lifecycle` với một server:

```powershell
cargo run --locked --quiet --example lifecycle -- discover target\debug\server
```

Kết quả mong đợi: `CONNECTED after ...: protocol 2026-07-28; tools/list -> Ok(2)`. Các chế độ gồm `initialize`, `discover`, `auto` và `auto-pinned`. Với server HTTP, truyền `http <url>` thay cho lệnh.

Nguồn:

- [Ghi chú phát hành rmcp-v3.0.0](https://github.com/modelcontextprotocol/rust-sdk/releases/tag/rmcp-v3.0.0) và [hướng dẫn chuyển đổi RMCP 3.0](https://github.com/modelcontextprotocol/rust-sdk/discussions/969)
- [Bản phát hành rmcp-v3.12.1](https://github.com/modelcontextprotocol/rust-sdk/releases/tag/rmcp-v3.12.1) và [nhật ký thay đổi](https://github.com/modelcontextprotocol/rust-sdk/blob/rmcp-v3.12.1/crates/rmcp/CHANGELOG.md)
- [Nhật ký thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog), [vòng đời](https://modelcontextprotocol.io/specification/2026-07-28/basic/lifecycle) và [kênh truyền Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) trong đặc tả
