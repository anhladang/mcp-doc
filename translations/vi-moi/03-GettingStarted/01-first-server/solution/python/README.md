# MCP server đầu tiên với Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bạn sẽ tạo một server trên máy để thực hiện phép tính và cung cấp lời chào. Server và client trao đổi thông điệp JSON-RPC qua luồng vào và luồng ra tiêu chuẩn (stdio).

## Bạn sẽ học được gì?

Khởi động server dùng stdio rồi kết nối client để gọi công cụ và đọc tài nguyên.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng CPython **3.13.17** và SDK Python chính thức **mcp==2.3.0**.

## Thiết lập và chạy

Trong thư mục ví dụ, hãy tạo và kích hoạt môi trường ảo.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python server.py
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` để kích hoạt môi trường. Server đang chờ thông điệp JSON-RPC trên stdin nên terminal có thể chưa hiển thị gì. Nhấn Ctrl+C khi muốn dừng server.

Để thử client mẫu, hãy mở terminal thứ hai, kích hoạt cùng môi trường ảo rồi chạy lệnh sau từ thư mục ví dụ.

```sh
python ../../../02-client/client_example_python.py
```

Client tự khởi động một server riêng, tìm hiểu các tính năng của server, gọi `add` và `subtract` rồi đọc `greeting://World`. Bạn sẽ thấy hai kết quả `8` và `6` cùng lời chào `Hello, World!`. Client xác định đường dẫn đến server mà không phụ thuộc vào thư mục làm việc hiện tại. Khi hoàn tất, nhớ dừng cả server trong terminal đầu tiên.

## Cách hoạt động

`MCPServer` suy ra lược đồ đầu vào của công cụ từ các chú thích kiểu (type hint) và đăng ký một mẫu tài nguyên động. Ví dụ, `a: int` cho biết đối số `a` phải là số nguyên. Trong mẫu URI `greeting://{name}`, biến `{name}` cho phép bạn thay đổi tên người nhận lời chào.

SDK xử lý bước khám phá tính năng, siêu dữ liệu đi kèm từng yêu cầu và các lỗi. Bạn không cần tự viết bộ chuyển đổi luồng thông điệp hay thực hiện bước bắt tay khởi tạo.

Tại thư mục gốc của kho mã, làm theo [hướng dẫn kiểm thử Python dùng chung](../../../tests/python/README.md). Bộ kiểm thử chạy server thật qua stdio và kiểm tra cả hai công cụ, mẫu tài nguyên, đối số không hợp lệ, tính nhất quán của danh sách, chỉ dẫn về bộ nhớ đệm và cách xử lý phiên bản không được hỗ trợ.

Ví dụ này dựa trên [hướng dẫn nhập môn của SDK chính thức](https://py.sdk.modelcontextprotocol.io/get-started/first-steps/).

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client không import được `mcp`, hãy kích hoạt đúng môi trường bạn đã dùng để cài các gói phụ thuộc. Nếu server có vẻ đứng yên, hãy kiểm tra xem client đã gửi yêu cầu qua stdio chưa.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Client mẫu có cần server trong terminal đầu tiên không? Không. Client tự khởi động một tiến trình server riêng.

## Tóm tắt

Server cung cấp công cụ tính toán và tài nguyên lời chào qua stdio.

## Học tiếp

[Xây dựng MCP client đầu tiên](../../../02-client/README.md)
