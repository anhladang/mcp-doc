# Client tính toán với Rust

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng SDK Rust chính thức `rmcp` 3.12.1.

## Bạn sẽ học được gì?

Bạn sẽ chạy client để khởi động server Rust trên máy, tìm công cụ cộng hai số rồi gọi công cụ qua stdio.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng Rust 1.100.1 (edition 2024). Client khởi chạy [server Rust ở bài đầu tiên](../../../01-first-server/solution/rust/README.md) bằng `cargo run --quiet --locked`. Bạn không cần cài .NET.

Hãy tải đầy đủ kho mã, chạy lệnh từ thư mục này và xem lại [bài viết client đầu tiên](../../README.md).

## 1. Cài các gói phụ thuộc và biên dịch dự án

```bash
cargo build --locked
```

## 2. Chạy ví dụ

```bash
cargo run --locked
```

Client tự khởi động server, liệt kê công cụ `add` rồi in `Result: 5`. Nhật ký server xuất hiện trên stderr. Các thông tin khác nhận được ở bước discovery tùy thuộc vào server.

Client chọn rõ chế độ discovery thay cho chế độ khởi tạo cũ của SDK. Mỗi yêu cầu mang theo phiên bản và khả năng của client. Server sẽ từ chối phiên bản không được hỗ trợ.

## 3. Kiểm thử

```bash
cargo test --locked
```

Bài kiểm thử nhanh (smoke test) chạy client để truy vấn thông tin của server Rust thật, liệt kê công cụ rồi gọi `add`.

## Những gì bạn đã học

Bạn đã chạy server dưới dạng tiến trình con rồi dùng stdio để tìm hiểu tính năng, lấy danh sách công cụ và gọi công cụ.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client không thể khởi động server, hãy kiểm tra xem Rust và Cargo đã sẵn sàng chưa và kho mã của bạn có chứa lời giải Rust cho bài server đầu tiên không.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Bạn có phải khởi động riêng server không? Không. Client tự tạo tiến trình con để chạy server.

## Tóm tắt

Client khởi động server Rust rồi gọi công cụ cộng hai số.

## Học tiếp

[Tích hợp LLM vào client](../../../03-llm-client/README.md)
