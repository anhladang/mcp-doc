# Client Streamable HTTP với Rust

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Bạn sẽ học được gì?

Bạn sẽ chạy một client Rust để tìm và gọi công cụ tính toán qua Streamable HTTP. Server chạy riêng trên cùng máy.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng SDK Rust chính thức `rmcp` 3.12.1, Rust 1.100.1 (edition 2024) và bản sao đầy đủ của kho mã có chứa dự án server ở thư mục cùng cấp. Xem lại [bài Streamable HTTP](../../../README.md).

## 1. Khởi động server Streamable HTTP

Mở terminal trong thư mục client này rồi chạy lệnh sau.

```bash
cd ../calculator-httpserver
cargo run --locked
```

Giữ nguyên terminal đang chạy server. Mở terminal thứ hai trong thư mục client để làm các bước tiếp theo.

## 2. Cài các gói phụ thuộc và biên dịch dự án

```bash
cargo build --locked
```

## 3. Chạy ví dụ

```bash
cargo run --locked
```

Client liệt kê công cụ `add` rồi in `Result: 5`. Các thông tin khác nhận được khi truy vấn server tùy thuộc vào server bạn dùng.

Endpoint mặc định là `http://127.0.0.1:8000/mcp`. Để dùng server khác trên máy, hãy truyền URL của nó vào lệnh, chẳng hạn `cargo run --locked -- http://127.0.0.1:8001/mcp`.

Client chủ động chọn chế độ discovery. SDK gửi phiên bản giao thức và khả năng của client trong `_meta` của từng yêu cầu, đồng thời đặt các header tiêu chuẩn `Mcp-Method` và `Mcp-Name` khi cần. Không có bước bắt tay khởi tạo hay mã phiên.

## 4. Kiểm thử

```bash
cargo test --locked
```

Bài kiểm thử kết nối client với server thử nghiệm qua địa chỉ loopback. Nó kiểm tra siêu dữ liệu và header trong yêu cầu thực tế, bước discovery, danh sách công cụ và phép cộng.

## Những gì bạn đã học

Bạn đã tìm và gọi công cụ qua Streamable HTTP mà không cần lưu trạng thái giao thức giữa các yêu cầu.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client không kết nối được, hãy kiểm tra xem server có đang chạy tại URL đã truyền cho client không và cổng đó có bị tiến trình khác chiếm không.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Client HTTP có tự khởi động server không? Không. Hãy chạy server trong terminal riêng trước khi khởi động client.

## Tóm tắt

Client truy vấn thông tin của server tính toán rồi gọi công cụ qua HTTP.

## Học tiếp

[MCP Inspector](../../../../13-mcp-inspector/README.md)
