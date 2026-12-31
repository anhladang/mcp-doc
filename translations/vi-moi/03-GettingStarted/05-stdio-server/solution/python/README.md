# Xây dựng server stdio bằng API cấp thấp của SDK Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Host khởi động MCP server dưới dạng tiến trình con. Hai bên trao đổi yêu cầu và phản hồi JSON-RPC có cấu trúc qua luồng vào và ra tiêu chuẩn (stdio).

## Bạn sẽ học được gì?

Bạn sẽ dùng các hàm xử lý cấp thấp để liệt kê công cụ và kiểm tra tính hợp lệ của lời gọi.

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

Server chờ yêu cầu trên stdin. Trong host hỗ trợ giao thức MCP hiện hành, hãy chọn trình thông dịch Python của môi trường vừa tạo và cung cấp đường dẫn tuyệt đối đến `server.py`.

Dành riêng stdout cho JSON-RPC và ghi thông tin chẩn đoán vào stderr. Server ghi cả tên và các con số nhận được vào nhật ký. Hãy dùng dữ liệu không nhạy cảm và kiểm tra nhật ký trước khi chia sẻ.

## Cách hoạt động

Với lớp `Server` cấp thấp, bạn truyền vào hai hàm xử lý `on_list_tools` và `on_call_tool` thay cho các decorator cũ. Server cung cấp bốn công cụ là `add`, `multiply`, `get_greeting` và `get_server_info`.

Khi dùng API cấp thấp thay cho `MCPServer`, bạn phải tự kiểm tra đối số trong hàm xử lý. Ví dụ này đối chiếu tên và kiểu dữ liệu của từng đối số với JSON Schema mà công cụ đã công bố. Nếu đối số không hợp lệ hoặc tên công cụ không tồn tại, server trả về lỗi rõ ràng.

Ví dụ, gọi `add` với `{"a": 5, "b": 3}` sẽ nhận được chuỗi `8`.

Từ thư mục gốc của kho mã, chạy [bộ kiểm thử Python dùng chung](../../../tests/python/README.md). Bộ kiểm thử gửi yêu cầu discovery đến tiến trình server thật, gọi từng công cụ rồi kiểm tra siêu dữ liệu kết quả và lỗi phiên bản không được hỗ trợ.

Tham khảo [hướng dẫn chính thức về API server cấp thấp](https://py.sdk.modelcontextprotocol.io/advanced/low-level-server/).

## Chạy thử server

Sau khi cài các gói phụ thuộc của bộ kiểm thử dùng chung, giữ nguyên môi trường Python và chạy lệnh sau từ thư mục gốc của kho mã.

```sh
python -m pytest -q 03-GettingStarted/tests/python/test_protocol.py -k 05-stdio-server
```

Các bài kiểm thử được chọn đều phải thành công. Chúng tự khởi chạy tiến trình server riêng, nên khi hoàn tất bạn nhớ dừng cả server trong terminal đầu tiên.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu gặp lỗi import, hãy kích hoạt môi trường đã cài đủ các gói cho ví dụ và bộ kiểm thử dùng chung. Trên Windows, nếu bước discovery hết thời gian chờ, thử đặt `PYTHONUNBUFFERED=1` trong terminal chạy kiểm thử rồi chạy lại. Với PowerShell, dùng `$env:PYTHONUNBUFFERED = "1"`.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Hàm xử lý cấp thấp phải làm gì trước khi chạy công cụ? Kiểm tra đối số theo đúng lược đồ đã công bố.

## Tóm tắt

Server kiểm tra đầu vào của công cụ rồi trao đổi thông điệp MCP qua stdio.

## Học tiếp

[Streamable HTTP](../../../06-http-streaming/README.md)
