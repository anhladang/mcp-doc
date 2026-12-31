# Kết nối mô hình với công cụ MCP bằng Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Bạn sẽ học được gì?

Bạn sẽ dùng client Python để kết nối mô hình với server tính toán trên máy. Mô hình chọn công cụ, client gọi công cụ rồi gửi kết quả về để mô hình tạo câu trả lời cuối cùng.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng CPython **3.13.17**, **mcp==2.3.0** và **openai==3.44.0**. Bạn cần một dịch vụ tương thích với API OpenAI và một mô hình đã cấu hình. Xem lại [ví dụ client Python](../../../02-client/solution/python/README.md) về discovery và cách truyền thông điệp qua luồng vào và ra tiêu chuẩn (stdio).

## Thiết lập và chạy

Chạy các lệnh sau từ thư mục ví dụ.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` và `[ -e .env ] || cp .env.example .env`. Lệnh sao chép này sẽ giữ nguyên tệp `.env` nếu tệp đã tồn tại.

Điền `OPENAI_BASE_URL`, `OPENAI_API_KEY` và `OPENAI_MODEL` trong `.env`. Dùng endpoint tương thích với OpenAI, chẳng hạn `https://<resource>.openai.azure.com/openai/v1/` của tài nguyên Azure OpenAI, cùng tên bản triển khai mô hình của bạn.

Giữ kín `.env`, không commit tệp này và tuyệt đối không gửi thông tin xác thực của nhà cung cấp cho MCP server. Dịch vụ có thể tính phí mỗi yêu cầu. Nhà cung cấp sẽ nhận prompt, mô tả công cụ và kết quả gọi công cụ. Hãy xem chính sách xử lý dữ liệu của họ và chỉ dùng ví dụ không nhạy cảm.

```powershell
python client.py
```

Kiểm tra tên và đối số công cụ mà mô hình đề xuất rồi nhập `y` nếu đồng ý. Nếu bạn từ chối hoặc không có đầu vào tương tác, client sẽ không gọi công cụ. Client in câu trả lời cuối cùng của mô hình cho yêu cầu `Add 2 to 20`. Kết quả đúng là `22`, nhưng cách trả lời và hành vi của mô hình có thể khác nhau.

Client chạy `server.py` qua stdio, chủ động gửi yêu cầu discovery đến server theo giao thức hiện hành rồi chuyển lược đồ công cụ cho mô hình. Client hỏi ý kiến bạn trước khi gọi công cụ đã chọn và gửi kết quả về cho nhà cung cấp để mô hình trả lời. Nếu tên công cụ không tồn tại hoặc đối số JSON sai định dạng, client báo lỗi rõ ràng.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu thiếu biến bắt đầu bằng `OPENAI_`, kiểm tra xem tệp `.env` có nằm đúng thư mục này và có đủ endpoint, khóa API và tên bản triển khai không. Nếu dịch vụ từ chối yêu cầu, hãy kiểm tra ba giá trị trên cùng trạng thái bản triển khai. Đừng chia sẻ khóa.

## Kiến thức và cách kiểm chứng

Lược đồ công cụ mô tả các tham số đầu vào. Khi gửi kết quả về cho nhà cung cấp, hãy giữ nguyên lời gọi do mô hình đề xuất và `tool_call_id` trong lịch sử hội thoại. Mã này ghép kết quả với đúng lời gọi để mô hình dùng dữ liệu thật thay vì đoán.

Từ thư mục gốc của kho mã, chạy [bộ kiểm thử Python dùng chung](../../../tests/python/README.md). Dịch vụ mô phỏng yêu cầu gọi `add(2, 20)` qua client SDK thật rồi kiểm tra xem có nhận lại `22` không. Để chạy trên đám mây, bạn cần thông tin xác thực của nhà cung cấp và một mô hình đã triển khai.

Tham khảo [client trong SDK chính thức](https://py.sdk.modelcontextprotocol.io/client/).

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Ai gọi công cụ do mô hình chọn? MCP client gửi yêu cầu đến MCP server rồi chuyển kết quả về cho mô hình.

## Tóm tắt

Mô hình chọn công cụ. Client thực hiện lời gọi sau khi được bạn chấp thuận rồi gửi kết quả lại cho mô hình.

## Học tiếp

[Sử dụng server trong VS Code](../../../04-vscode/README.md)
