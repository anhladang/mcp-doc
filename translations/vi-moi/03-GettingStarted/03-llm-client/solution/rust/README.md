# Kết nối mô hình với server tính toán bằng Rust

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng SDK Rust chính thức `rmcp` 3.12.1.

## Bạn sẽ học được gì?

Bạn sẽ chạy client kết nối mô hình với server tính toán trên máy, cho phép mô hình chọn công cụ rồi chuyển kết quả về để mô hình tạo câu trả lời cuối cùng.

<a id="prerequisites"></a>

## Chuẩn bị

Cài Rust 1.100.1 (edition 2024) theo [hướng dẫn chính thức](https://www.rust-lang.org/tools/install). Bạn cần bản sao đầy đủ của kho mã, bao gồm dự án server Rust ở bài trước, và một mô hình đã triển khai trên Microsoft Foundry. Hãy chạy các lệnh từ thư mục này.

Client gọi mô hình qua endpoint Azure OpenAI v1. Nhà cung cấp có thể tính phí mỗi yêu cầu và sẽ nhận câu hỏi số học, định nghĩa công cụ cùng kết quả thực thi nếu mô hình chọn công cụ. Nếu thay đổi prompt, chỉ dùng dữ liệu không nhạy cảm.

> [!NOTE]
> Giá trị truyền vào `model` là tên bản triển khai trong Foundry. Tên này có thể khác với tên mô hình gốc.

## Thiết lập Microsoft Foundry

```bash
# zsh/bash
export AZURE_OPENAI_ENDPOINT="https://<resource-name>.openai.azure.com"
export AZURE_OPENAI_API_KEY="<api-key>"
export AZURE_OPENAI_DEPLOYMENT="gpt-5.1"
```

```powershell
# PowerShell
$env:AZURE_OPENAI_ENDPOINT = "https://<resource-name>.openai.azure.com"
$env:AZURE_OPENAI_API_KEY = "<api-key>"
$env:AZURE_OPENAI_DEPLOYMENT = "gpt-5.1"
```

## 1. Biên dịch ví dụ

```bash
cargo build --locked
```

## 2. Chạy client

```bash
cargo run --locked
```

Client dùng `cargo run` để khởi chạy MCP server ở `01-first-server/solution/rust`, lấy danh sách công cụ rồi yêu cầu mô hình cộng hai số.

Nếu mô hình chọn `add`, client hiển thị tên và đối số để bạn duyệt. Nhập `y` nếu đồng ý chạy. Mọi câu trả lời khác hoặc việc chạy ngoài terminal tương tác đều khiến client từ chối lời gọi. Việc bạn chấp thuận không đảm bảo công cụ an toàn.

Nếu được phép chạy, client gửi kết quả về cho mô hình rồi in câu trả lời cuối cùng. Cách diễn đạt và hành vi của mô hình có thể khác với ví dụ sau.

```text
Approve tool call {"arguments":{"a":3,"b":2},"tool":"add"}? [y/N] y
⚡ Calling tool: add
🤖 The sum of 3 and 2 is 5.
```

Kết nối MCP dùng `server/discover` mà không cần bắt tay khởi tạo. SDK đính kèm phiên bản và khả năng của client vào từng yêu cầu.

## 3. Kiểm thử ngoại tuyến

```bash
cargo test --locked
```

Bài kiểm thử dùng endpoint mô phỏng mô hình trên máy và MCP server Rust thật. Bài kiểm tra xác nhận client từ chối công cụ do mô hình chọn khi không có đầu vào tương tác. Hàm xử lý phê duyệt cũng được thử với ba trường hợp đồng ý, từ chối và bỏ trống.

Kiểm thử này không gọi Azure nên không cần khóa. Khi chạy với Foundry thật, hãy dùng bản triển khai và thông tin xác thực của bạn.

## Những gì bạn đã học

Bạn đã chuyển lược đồ công cụ MCP thành định nghĩa hàm cho mô hình rồi gửi kết quả thực thi về cho mô hình.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu server không khởi động được, kiểm tra xem kho mã đã có đủ dự án server Rust chưa. Nếu gặp lỗi từ nhà cung cấp, hãy kiểm tra endpoint, tên bản triển khai và khóa ngay trong terminal đang chạy client. Không chia sẻ khóa.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

`cargo test` có gọi mô hình trên đám mây không? Không. Lệnh này dùng mô hình mô phỏng trên máy.

## Tóm tắt

Client gọi công cụ do mô hình chọn sau khi được phê duyệt rồi trả kết quả cho mô hình.

## Học tiếp

[Sử dụng server trong VS Code](../../../04-vscode/README.md)
