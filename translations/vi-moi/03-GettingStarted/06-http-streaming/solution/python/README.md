# Theo dõi tiến độ qua HTTP bằng Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bạn sẽ chạy một HTTP server và client trên máy để theo dõi tiến độ thực thi công cụ.

## Bạn sẽ học được gì?

Nhận thông báo tiến độ qua Streamable HTTP. Mỗi thông báo chỉ thuộc về yêu cầu gọi công cụ đã tạo ra nó.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng CPython **3.13.17** và **mcp==2.3.0**.

## Thiết lập và chạy

Chạy các lệnh sau trong thư mục ví dụ.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python server.py
```

Trên macOS hoặc Linux, kích hoạt môi trường bằng `source .venv/bin/activate`.

Mở terminal thứ hai, kích hoạt cùng môi trường rồi chạy `python client.py`. Client kết nối đến `http://127.0.0.1:8000/mcp`.

Bạn sẽ lần lượt thấy `1.0/3.0`, `2.0/3.0` và `3.0/3.0`, tiếp theo là tên các tệp đã xử lý và thông điệp `hello`.

## Cách hoạt động

`process_files` mô phỏng quá trình xử lý và không đọc tệp trên đĩa. `ctx.report_progress` gửi thông báo dưới dạng Server-Sent Events (SSE) trong phản hồi cho yêu cầu HTTP POST. Một route `/stream` thông thường của FastAPI chưa triển khai giao thức MCP. Ví dụ này không dùng route đó và cũng không phục vụ tệp `welcome.html` cũ.

Server không lưu trạng thái giao thức giữa các lần gọi. Mỗi yêu cầu tự mang theo ngữ cảnh cần thiết. Server chỉ lắng nghe trên địa chỉ loopback của máy cục bộ và kiểm tra các header Host, Origin để giới hạn địa chỉ đích và nguồn yêu cầu từ trình duyệt.

Client dùng cơ chế discovery hiện hành và siêu dữ liệu trên từng yêu cầu. Client không gửi `initialize`, dùng header phiên hay mở luồng GET riêng. Muốn nhận tiến độ theo luồng, đừng bật `json_response=True`.

Ví dụ cục bộ này không xác thực người gọi. Hãy học bài phân quyền trước khi cho người khác truy cập endpoint.

Từ thư mục gốc của kho mã, chạy [bộ kiểm thử Python dùng chung](../../../tests/python/README.md). Bộ kiểm thử kiểm tra thông báo tiến độ qua HTTP thật, header định tuyến, lỗi phiên bản và cách server từ chối các giá trị Host hoặc Origin không hợp lệ.

Tham khảo [cách báo tiến độ trong SDK](https://py.sdk.modelcontextprotocol.io/handlers/progress/) và [Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http).

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client không kết nối được, hãy kiểm tra xem server trong terminal đầu tiên còn chạy không và cổng 8000 có bị tiến trình khác chiếm không. Nếu gặp lỗi import, hãy kích hoạt môi trường đã cài các gói phụ thuộc.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

`process_files` có đọc tệp trên đĩa không? Không. Công cụ mô phỏng công việc và báo tiến độ cho các tên tệp bạn cung cấp.

## Tóm tắt

Trong khi xử lý yêu cầu, HTTP server trên máy gửi cho client các thông báo tiến độ gắn với chính yêu cầu đó.

## Học tiếp

[MCP Inspector](../../../13-mcp-inspector/README.md)
