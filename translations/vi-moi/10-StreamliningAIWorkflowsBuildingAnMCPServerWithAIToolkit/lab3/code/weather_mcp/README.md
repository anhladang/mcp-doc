# MCP server thời tiết

Học về công cụ có kiểu, tài nguyên và prompt.
Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng CPython **3.13.17**, MCP SDK **2.3.0**, debugpy **1.8.22** (tự chọn) và Inspector **2.18.0** (tự chọn). Dữ liệu thời tiết là dữ liệu giả lập cố định, không phải dự báo thật; không cần tài khoản thời tiết bên ngoài.

Đây là phần chạy được đi kèm [bài 3](../../README.md). Công cụ thực hiện việc tra thời tiết, tài nguyên giải thích dữ liệu giả lập, và prompt cung cấp mẫu yêu cầu dùng lại được cho mô hình.
<a id="install-and-run"></a>


## Cài đặt và chạy

Từ thư mục này trong PowerShell:

```powershell
python -m venv "$env:TEMP\mcp10-weather"
$python = "$env:TEMP\mcp10-weather\Scripts\python.exe"
& $python -m pip install --require-hashes -r requirements.lock
& $python .\src\__init__.py http
```

Để server tiếp tục chạy. Endpoint của nó là `http://127.0.0.1:3001/mcp`. Muốn dùng stdio, chạy `& $python .\src\__init__.py stdio` qua một MCP client; stdout dành riêng cho thông điệp giao thức. Dừng HTTP server bằng Ctrl+C khi xong.

Với uv, đặt `UV_PROJECT_ENVIRONMENT` là đường dẫn riêng ngắn như `$env:TEMP\mcp10-weather-uv`. Để dùng đúng các gói gián tiếp đã commit, chạy `uv sync --frozen --extra dev --python 3.13.17`, rồi `uv run --frozen python src/__init__.py http`. Xem [ghi chú thiết lập và nền tảng của module](../../../README.md#install-and-test-the-complete-module).

## Dùng thử mọi khả năng

Làm theo [thiết lập Inspector chung](../../../inspector/README.md) thay vì cài bộ gói Inspector 2.0 cũ. Phần này tự chọn và không thuộc gói chạy của server.

| Thao tác | Đầu vào | Kết quả mong đợi |
| --- | --- | --- |
| `server/discover` | Không có đối số | Có `2026-07-28` và định danh server |
| `tools/list` | Không có đối số | `get_weather` với lược đồ đầu vào và đầu ra |
| `tools/call` | `get_weather`, Seattle | `temperature_c: 21`, `condition: Sunny` và nguồn ghi là dữ liệu giả lập |
| `resources/read` | `weather://guide` | Giải thích dữ liệu giả lập |
| `prompts/get` | `weather_report`, Seattle | Lưu ý về dữ liệu giả lập |

Liệt kê tài nguyên và prompt trước khi đọc. Địa điểm rỗng tạo kết quả công cụ có `isError: true`; thiếu tài nguyên dùng lỗi JSON-RPC `-32602`. SDK cung cấp `resultType` bắt buộc, siêu dữ liệu định danh và gợi ý lưu đệm mà không cần tự viết phần tuần tự hóa giao thức.

Với Agent Builder, tự thêm endpoint Streamable HTTP trên máy và chọn bản triển khai của bạn. Không có sẵn cấu hình `.aitk` hay kết nối tự động. Tác nhân chạy trên đám mây không truy cập được server loopback của bạn.
<a id="debug-and-test"></a>


## Gỡ lỗi và kiểm thử

Dừng server đang chạy, chọn môi trường này trong VS Code và khởi động:

```powershell
& $python -m debugpy --listen 127.0.0.1:5678 --wait-for-client `
    .\src\__init__.py http
```

Gắn Python Debugger vào `127.0.0.1:5678`, đặt breakpoint trong `get_weather` và kết nối Inspector riêng. Không có cấu hình khởi chạy kết hợp nào sẵn. Để kiểm chứng tự động, cài [môi trường kiểm thử ở gốc module](../../../README.md#install-and-test-the-complete-module), rồi chạy từ thư mục module:

```powershell
& $python -m pytest -q tests\test_protocol.py tests\test_tools.py
```

Các bài kiểm thử chạy công cụ, tài nguyên và prompt thời tiết qua SDK thật. Gỡ lỗi trực quan và kết nối Agent Builder cần kiểm tra tương tác.

## Cấu hình HTTP an toàn

Đặt `PORT` trước khi khởi động để chọn cổng khác, và cập nhật URL của client. Server chỉ nhận Host/Origin loopback tương ứng. Nó không có xác thực: đừng công khai qua đường hầm hay lắng nghe ở địa chỉ công khai. Về phân quyền, TLS, tách biệt và quyền theo người dùng cho hệ thống thật, xem [ranh giới triển khai](../../../README.md#connect-and-deploy-safely).
<a id="troubleshooting"></a>


## Xử lý sự cố

- Nếu server không khởi động được vì cổng 3001 đang bận, dừng server kia hoặc đặt `PORT` và cập nhật URL của client.
- Nếu Inspector không kết nối được, kiểm tra server đang chạy và bạn đã chọn HTTP cho URL loopback hoặc stdio cho lệnh Python.
- Nếu công cụ báo địa điểm không hợp lệ, hãy nhập chuỗi không trống, tối đa 120 ký tự. Thiếu tài nguyên là lỗi giao thức, không phải dữ liệu thời tiết.

Quay lại [bài 3](../../README.md).
