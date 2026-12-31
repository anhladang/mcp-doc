# MCP server đầu tiên với Rust

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Ví dụ dùng SDK Rust chính thức `rmcp` 3.12.1 để tạo server có công cụ cộng hai số.

## Bạn sẽ học được gì?

Bạn sẽ khởi chạy server trên máy và kiểm tra công cụ qua stdio.

<a id="prerequisites"></a>

## Chuẩn bị

Cài Rust 1.100.1 (edition 2024) bằng [rustup](https://rustup.rs/). Để chạy các lệnh Inspector, bạn cần thêm [Node.js](https://nodejs.org/). Hãy chạy lệnh từ thư mục ví dụ và xem lại [bài xây dựng server đầu tiên](../../README.md).

## 1. Cài các gói phụ thuộc và biên dịch dự án

```bash
cargo build --locked
```

## 2. Chạy ví dụ

```bash
cargo run --locked
```

Server dùng stdio và chờ client gửi yêu cầu qua stdin. Cargo có thể hiển thị thông báo biên dịch. Nhấn `Ctrl+C` để dừng server.

## 3. Kiểm thử

Chạy các bài kiểm thử phép tính, client của SDK chính thức và thông điệp giao thức gốc.

```bash
cargo test --locked
```

Client gọi `server/discover` rồi gửi phiên bản và các tính năng được hỗ trợ trong trường `_meta` của từng yêu cầu. Không cần bắt tay khởi tạo. Các bài kiểm thử còn kiểm tra `resultType`, chỉ dẫn lưu danh sách vào bộ nhớ đệm và việc từ chối phiên bản giao thức không được hỗ trợ.

<a id="prepare-mcp-inspector-2180"></a>

### Chuẩn bị MCP Inspector 2.18.0

Các lệnh dưới đây dùng CLI biên dịch từ [mã nguồn chính thức của Inspector 2.18.0](https://github.com/modelcontextprotocol/inspector/tree/2.18.0). Nếu kho npm chưa có gói tương ứng, hãy tự biên dịch bằng các lệnh sau trong một thư mục dành riêng cho công cụ.

```bash
set -e
git clone --branch 2.18.0 --depth 1 https://github.com/modelcontextprotocol/inspector.git
cd inspector
test "$(git rev-parse HEAD)" = "20660ba5501e9a2637f46301782fdb4c595cad7e"
cross_spawn="https://codeload.github.com/moxystudio/node-cross-spawn/tar.gz/f408280b07671b1c24d22c7282259016da80403a"
npm pkg set "overrides.cross-spawn=$cross_spawn" \
  overrides.shell-quote=1.8.4 overrides.minimatch=11.0.10
npm install --package-lock-only --ignore-scripts
npm ci --ignore-scripts
npm audit --audit-level=low
npm --prefix clients/cli ci --ignore-scripts
npm --prefix clients/cli run build
export INSPECTOR_CLI="$PWD/clients/cli/build/index.js"
```

Nếu dùng PowerShell, hãy làm theo [hướng dẫn biên dịch từ mã nguồn](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md#build-the-official-cli), sau đó đặt `$env:INSPECTOR_CLI = $inspector`. Trong các lệnh dưới đây, dùng `$env:INSPECTOR_CLI` thay cho `"$INSPECTOR_CLI"` và đổi mỗi dấu `\` cuối dòng thành dấu huyền (backtick).

Quay lại thư mục ví dụ Rust trước khi chạy Inspector. Inspector lọc các biến môi trường truyền cho server. Nếu bạn chỉ thiết lập Rust cho phiên làm việc hiện tại, hãy truyền rõ các biến `RUSTUP_HOME`, `CARGO_HOME`, `RUSTUP_TOOLCHAIN` và `CARGO_TARGET_DIR` bằng cách thêm một tùy chọn `-e KEY=VALUE` cho từng biến trước dấu `--`.

Bạn có thể dừng server ở bước 2 vì Inspector tự khởi chạy một server riêng.

Để liệt kê công cụ, hãy chạy lệnh sau.

```bash
node "$INSPECTOR_CLI" --method tools/list --protocol-era modern \
  -- cargo run --quiet --locked
```

Danh sách cần có `add` với hai tham số kiểu số `a` và `b`.

Gọi thử công cụ bằng lệnh sau.

```bash
node "$INSPECTOR_CLI" --method tools/call --tool-name add --tool-arg a=1 b=2 \
  --protocol-era modern -- cargo run --quiet --locked
```

Kết quả cần chứa `3` và cho biết công cụ không gặp lỗi.

Inspector chỉ hiển thị nội dung công cụ trả về. Các bài kiểm thử thông điệp gốc sẽ kiểm tra riêng trường `resultType: "complete"`. Cờ `--protocol-era modern` chọn phiên bản giao thức sử dụng cơ chế khám phá tính năng (discovery).

## Những gì bạn đã học

Bạn đã tạo một công cụ tính toán có khai báo kiểu dữ liệu, cung cấp công cụ qua stdio và tìm thấy nó bằng một yêu cầu MCP độc lập.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu Inspector không khởi chạy được server, hãy kiểm tra xem bạn đã cài Rust và Cargo chưa, rồi chạy `cargo build --locked` trong thư mục này để xác nhận dự án biên dịch thành công.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Có cần giữ server ở bước 2 chạy khi dùng Inspector không? Không. Mỗi lệnh Inspector ở trên đều tự khởi động server.

## Tóm tắt

Inspector khởi chạy server và gọi công cụ cộng hai số qua stdio.

## Học tiếp

[Xây dựng MCP client đầu tiên](../../../02-client/README.md)
