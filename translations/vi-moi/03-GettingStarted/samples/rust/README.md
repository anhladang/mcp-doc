# Ví dụ máy tính bằng Rust

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Ví dụ tự chọn này đi kèm bài [server đầu tiên](../../01-first-server/README.md) và dùng Rust SDK chính thức `rmcp` 3.12.1.

Dùng Rust 1.100.1 (edition 2024).

## Bạn sẽ học được gì

Chạy một máy tính trên máy và xem nó báo phép chia không hợp lệ thế nào.

## Chuẩn bị

Xem lại bài server đầu tiên ở trên và dùng Rust 1.100.1. Inspector cần thêm Node.js.

Đây là phần máy tính trong [`src/main.rs`](../../../../../03-GettingStarted/samples/rust/src/main.rs):

```rust
#[derive(Debug, serde::Deserialize, schemars::JsonSchema)]
pub struct CalculatorRequest {
    pub a: f64,
    pub b: f64,
}

#[tool_router]
impl Calculator {
    #[tool(description = "Adds a and b")]
    async fn add(
        &self,
        Parameters(CalculatorRequest { a, b }): Parameters<CalculatorRequest>,
    ) -> String {
        (a + b).to_string()
    }

    #[tool(description = "Subtracts b from a")]
    async fn subtract(
        &self,
        Parameters(CalculatorRequest { a, b }): Parameters<CalculatorRequest>,
    ) -> String {
        (a - b).to_string()
    }

    #[tool(description = "Multiply a with b")]
    async fn multiply(
        &self,
        Parameters(CalculatorRequest { a, b }): Parameters<CalculatorRequest>,
    ) -> String {
        (a * b).to_string()
    }

    #[tool(description = "Divides a by b")]
    async fn divide(
        &self,
        Parameters(CalculatorRequest { a, b }): Parameters<CalculatorRequest>,
    ) -> CallToolResult {
        if b == 0.0 {
            CallToolResult::error(vec![ContentBlock::text("Division by zero")])
        } else {
            CallToolResult::success(vec![ContentBlock::text((a / b).to_string())])
        }
    }
}
```

## Cài đặt

Từ `03-GettingStarted/samples/rust`, chạy:

```bash
cargo build --locked
```

## Chạy

```bash
cargo run --locked
```

Server chờ client trên stdin và dành stdout cho thông điệp giao thức. Stdio là kết nối qua luồng vào và ra tiêu chuẩn mà client dùng. Client gửi phiên bản giao thức và khả năng trong từng yêu cầu, nên không cần bắt tay khởi tạo. Client có thể gọi `server/discover` trước để biết server hỗ trợ gì, hoặc gửi ngay yêu cầu thông thường như `tools/list`. Cả hai đều hợp lệ.

## Kiểm thử

```bash
cargo test --locked
```

Các bài kiểm thử bao gồm phép tính, chia cho 0 và một client SDK chính thức tìm hiểu server, liệt kê công cụ theo thứ tự ổn định rồi gọi mọi công cụ. Chia cho 0 là lỗi công cụ (`isError: true`), không phải kết quả văn bản thành công.

Chuẩn bị Inspector CLI 2.18.0 build từ mã nguồn theo [hướng dẫn của bài server đầu tiên](../../01-first-server/solution/rust/README.md#prepare-mcp-inspector-2180). Để xem một lời gọi công cụ, chạy ở chế độ giao thức mới:

```bash
node "$INSPECTOR_CLI" --method tools/call --tool-name add --tool-arg a=3 b=2 \
  --protocol-era modern -- cargo run --quiet --locked
```

Trong PowerShell, dùng `$env:INSPECTOR_CLI` thay cho `"$INSPECTOR_CLI"` và thay dấu `\` cuối dòng bằng dấu backtick. Kết quả phép cộng phải chứa `5`.

## Bạn đã học được gì

Cung cấp nhiều công cụ có kiểu rõ ràng qua stdio và báo lỗi tính toán một cách tường minh.

## Tự kiểm tra

Điều gì xảy ra khi số chia bằng 0? Công cụ trả về kết quả lỗi.

## Xử lý sự cố

Nếu server không build được, kiểm tra đã cài Rust và Cargo, và bạn đã chạy lệnh build trong thư mục này.

## Tóm tắt

Server trên máy cung cấp công cụ tính toán và từ chối chia cho 0.

## Học tiếp

Tiếp tục với [client đầu tiên](../../02-client/README.md).
