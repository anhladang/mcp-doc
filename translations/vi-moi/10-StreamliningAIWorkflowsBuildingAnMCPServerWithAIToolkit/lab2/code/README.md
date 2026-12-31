# Ví dụ tác nhân trình duyệt

Dùng CPython **3.13.17**, MCP SDK **2.3.0**, Playwright **1.65.2**, OpenAI SDK **3.59.0** và debugpy **1.8.22** (tự chọn).
Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Server bọc thẳng Playwright thay vì khởi động một MCP server bên ngoài không cố định phiên bản.

Đây là phần chạy được đi kèm [bài 2](../README.md). Nó khởi động một MCP server cho một trang đi kèm và một client gọi công cụ chỉ đọc duy nhất của server. Cài Python 3.13.17 trước khi chạy các lệnh dưới đây.
<a id="install-and-run"></a>


## Cài đặt và chạy

Từ thư mục này trong PowerShell:

```powershell
python -m venv "$env:TEMP\mcp10-browser"
$python = "$env:TEMP\mcp10-browser\Scripts\python.exe"
& $python -m pip install --require-hashes -r requirements.lock
& $python -m playwright install chromium
& $python .\agent.py
```

Lần chạy mặc định không cần thông tin xác thực và dùng stdio. Nó chủ động gửi discovery đến server, in giao thức `2026-07-28` và trả bản tóm tắt trang có tiêu đề `MCP browser lesson` cùng ba đề mục. Chromium mở `https://lesson.invalid/`, nhưng Playwright trả lời yêu cầu đó từ `lesson.html`; mọi yêu cầu mạng khác bị hủy.

Với uv, đặt `UV_PROJECT_ENVIRONMENT` là đường dẫn riêng ngắn `$env:TEMP\mcp10-browser-uv` trước khi đồng bộ. Chạy các lệnh:

```powershell
$env:UV_PROJECT_ENVIRONMENT = "$env:TEMP\mcp10-browser-uv"
uv sync --frozen --extra dev --python 3.13.17
uv run --frozen python -m playwright install chromium
uv run --frozen python agent.py
```

Xem [ghi chú thiết lập và nền tảng của module](../../README.md#install-and-test-the-complete-module).
<a id="use-streamable-http"></a>


## Dùng Streamable HTTP

Trong một terminal, quay lại thư mục ví dụ này và đặt `$python` là trình thông dịch của môi trường bạn đã tạo. Với pip:

```powershell
$python = "$env:TEMP\mcp10-browser\Scripts\python.exe"
```

Với uv, đặt môi trường dự án là đúng đường dẫn đã dùng cho `uv sync`:

```powershell
$env:UV_PROJECT_ENVIRONMENT = "$env:TEMP\mcp10-browser-uv"
$python = "$env:UV_PROJECT_ENVIRONMENT\Scripts\python.exe"
```

Khởi động server:

```powershell
& $python .\browser_server.py http
```

Trong terminal thứ hai, quay lại thư mục ví dụ này và đặt `$python` là trình thông dịch của môi trường bạn đã tạo. Với pip:

```powershell
$python = "$env:TEMP\mcp10-browser\Scripts\python.exe"
```

Với uv, đặt môi trường dự án là đúng đường dẫn đã dùng cho `uv sync`:

```powershell
$env:UV_PROJECT_ENVIRONMENT = "$env:TEMP\mcp10-browser-uv"
$python = "$env:UV_PROJECT_ENVIRONMENT\Scripts\python.exe"
```

Sau đó khởi động client bằng một trong hai môi trường:

```powershell
& $python .\agent.py --url http://127.0.0.1:3001/mcp
```

`PORT` đổi đồng thời cổng lắng nghe và danh sách Host/Origin được phép. Hãy cập nhật cả URL của client. Server chỉ lắng nghe trên loopback; đừng công khai server dạy học không xác thực này. Dừng nó bằng Ctrl+C khi xong.
<a id="optional-microsoft-foundry-inference"></a>


## Gọi mô hình Microsoft Foundry (tự chọn)

Dùng một bản triển khai có sẵn hỗ trợ công cụ. Endpoint phải là URL gốc HTTPS của tài nguyên, không phải URL dự án hay URL đã kết thúc bằng `/openai/v1/`. Đặt thông tin xác thực trong terminal hoặc trình quản lý bí mật được phê duyệt, không bao giờ để trong git. Ví dụ:

```powershell
$env:AZURE_OPENAI_ENDPOINT = "https://YOUR-RESOURCE.openai.azure.com"
$env:AZURE_OPENAI_DEPLOYMENT = "YOUR-DEPLOYMENT-NAME"
# Set AZURE_OPENAI_API_KEY through your approved secret-injection mechanism.
$question = "Inspect the lesson page and summarize its headings."
& $python .\agent.py --model --question $question
```

Bước này chấp nhận gọi mô hình trả phí. Client gọi [API chat-completions v1](https://learn.microsoft.com/azure/foundry/openai/api-version-lifecycle) với tên bản triển khai của bạn, lời gọi bất đồng bộ, không tự động thử lại và vòng lặp công cụ có giới hạn. Nó không dùng MCP Sampling hay endpoint GitHub Models đã ngừng. Hãy báo lỗi của nhà cung cấp thay vì thay thông tin xác thực bị thiếu hoặc bản triển khai không dùng được bằng một mô hình ghi cứng.

## Xem, gỡ lỗi và kiểm thử

Dùng [hướng dẫn Inspector chung](../../inspector/README.md) với `browser_server.py stdio` hoặc endpoint HTTP. Gọi `inspect_lesson_page` với `{}`. Thiếu Chromium sẽ tạo lỗi công cụ: chạy lệnh cài trình duyệt thay vì cho rằng trình duyệt của hệ thống tương thích.

Để dùng breakpoint Python, chọn môi trường ảo này trong VS Code và chạy script qua Python Debugger, hoặc chạy:

```powershell
& $python -m debugpy --listen 127.0.0.1:5678 --wait-for-client `
    .\browser_server.py http
```

Gắn trình gỡ lỗi vào cổng 5678 và kết nối client riêng. Không có sẵn cấu hình gỡ lỗi Toolkit nào.

Để chạy mọi bài kiểm thử, tạo [môi trường kiểm chứng ở gốc module](../../README.md#install-and-test-the-complete-module), rồi chạy từ thư mục module:

```powershell
& $python -m pytest -q tests
```

Phần này gồm chạy trình duyệt thật, discovery giao thức mới qua stdio/HTTP và siêu dữ liệu trao đổi, thông điệp công cụ có kiểu của nhà cung cấp và lời gọi không hợp lệ. Gọi mô hình Foundry thật và host có giao diện cần kiểm chứng tương tác riêng.
<a id="troubleshooting"></a>


## Xử lý sự cố

- Nếu công cụ trình duyệt báo thiếu Chromium, chạy `& $python -m playwright install chromium` trong cùng môi trường.
- Nếu HTTP không kết nối được, khởi động server trước, kiểm tra URL và cổng, và dừng server khác đang dùng cổng đó.
- Nếu `server/discover` hết thời gian chờ, kiểm tra phiên bản Python và môi trường đã chọn, và xem lỗi của server. Hết thời gian chờ nghĩa là discovery chưa hoàn tất; đừng coi là chạy thành công hay lặng lẽ dùng giao thức cũ. Nếu stdio vẫn không dùng được, thử [các bước Streamable HTTP](#use-streamable-http) trên máy.
- Nếu `--model` báo thiếu biến môi trường, đặt ba giá trị `AZURE_OPENAI_...` nêu trên. Kiểm tra quyền truy cập bản triển khai và chi tiết lỗi của nhà cung cấp, đừng đặt thông tin xác thực vào tệp mã nguồn.

Quay lại [bài 2](../README.md).
