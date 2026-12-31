# Ví dụ MCP máy tính bằng Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng CPython **3.13.17** và **mcp==2.3.0**.

Ví dụ tự chọn này đi kèm bài [server đầu tiên](../../01-first-server/README.md). Nó cung cấp bốn công cụ tính toán qua kết nối stdio trên máy, không cần dịch vụ AI hay API key.

## Bạn sẽ học được gì

Chạy một máy tính trên máy và xem nó báo phép chia không hợp lệ thế nào.

## Chuẩn bị

Xem lại bài server đầu tiên ở trên, dùng CPython 3.13.17 với MCP Python SDK.

## Thiết lập và chạy

Từ thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python mcp_calculator_server.py
```

Trên macOS hoặc Linux, kích hoạt bằng `source .venv/bin/activate`. Server chờ JSON-RPC trên stdin. Cấu hình một MCP host theo giao thức mới với tệp chạy Python của môi trường này và đường dẫn tuyệt đối đến script. Tiến trình chờ client chứ không hiện trang web là bình thường. Nhấn Ctrl+C để dừng.

## Bạn học và kiểm chứng gì

SDK tự tạo lược đồ cho `add`, `subtract`, `multiply` và `divide`. Mỗi lược đồ mô tả đầu vào mà công cụ mong đợi. Stdio nghĩa là client và server giao tiếp qua luồng vào và ra tiêu chuẩn. Chia cho 0 cho kết quả `isError: true`, không phải một chuỗi trông như thành công. Ví dụ dùng discovery và siêu dữ liệu có sẵn của SDK, không tự bọc luồng để chèn phiên bản hay sửa phản hồi lỗi.

Từ thư mục gốc của kho mã:

```powershell
python -m pip install -r 03-GettingStarted/tests/python/requirements.txt
python -m pytest -q 03-GettingStarted/tests/python 03-GettingStarted/samples/python
```

Xem [bảng kiểm thử dùng chung](../../tests/python/README.md) để biết phạm vi kiểm tra nội dung trao đổi và giới hạn. `test_calculator.py` cũng chạy độc lập được bằng pytest.

## Xử lý sự cố

Nếu Python không import được `mcp`, kích hoạt môi trường ảo và cài `requirements.txt` trong thư mục ví dụ này. Nếu thiếu `pytest`, cài các gói kiểm thử nêu trên. Host nên khởi động server dưới dạng tiến trình con stdio, không kết nối đến cổng HTTP.

Mẫu tham khảo: [công cụ trong SDK chính thức](https://py.sdk.modelcontextprotocol.io/servers/tools/).

## Tự kiểm tra

Điều gì xảy ra khi số chia bằng 0? Công cụ trả về kết quả lỗi.

## Tóm tắt

Server trên máy cung cấp bốn công cụ tính toán và từ chối chia cho 0.

## Học tiếp

Tiếp tục với [client đầu tiên](../../02-client/README.md).
