# MCP server cho quy trình GitHub

Học cách phân quyền rõ ràng cho việc clone Git và mở trình soạn thảo.
Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng CPython **3.13.17**, MCP SDK **2.3.0**, debugpy **1.8.22** (tự chọn) và Inspector **2.18.0** (tự chọn). Các công cụ dạy học trên máy này không phải dịch vụ có xác thực cho hệ thống thật.

Đây là phần chạy được đi kèm [bài 4](../../README.md). Server cung cấp hai công cụ, nhưng người vận hành phải cho phép rõ ràng các tác dụng phụ của chúng. Danh sách cho phép là tập URL kho mã mà người vận hành chấp nhận.

## Cài đặt và chạy

Từ thư mục này trong PowerShell:

```powershell
python -m venv "$env:TEMP\mcp10-github"
$python = "$env:TEMP\mcp10-github\Scripts\python.exe"
& $python -m pip install --require-hashes -r requirements.lock
& $python .\src\__init__.py http
```

Endpoint là `http://127.0.0.1:3001/mcp`. Với client stdio, dùng cùng trình thông dịch với `src\__init__.py stdio`. Cả hai công cụ hiện ngay trong danh sách, nhưng tác dụng phụ bị từ chối cho đến khi người vận hành cấu hình quyền. Dừng HTTP server bằng Ctrl+C khi xong.

Với uv, đặt `UV_PROJECT_ENVIRONMENT` là đường dẫn riêng ngắn như `$env:TEMP\mcp10-github-uv`. Để dùng đúng các gói gián tiếp đã commit, chạy `uv sync --frozen --extra dev --python 3.13.17`, rồi `uv run --frozen python src/__init__.py http`. Xem [ghi chú thiết lập và nền tảng của module](../../../README.md#install-and-test-the-complete-module).

## Cho phép một quy trình cụ thể

Dừng server trước khi đổi môi trường của nó. Trong terminal của bạn, chọn một workspace riêng đã có, không phải thư mục giáo trình này. Dùng một kho GitHub HTTPS mà bạn được phép đọc:

```powershell
$env:MCP_WORKSPACE = "C:\mcp-workshop"
$env:MCP_ALLOWED_REPOSITORIES = "https://github.com/YOUR-OWNER/YOUR-REPOSITORY"
# Optional, only after approving desktop launches:
$env:MCP_ALLOW_EDITOR = "1"
$env:MCP_VSCODE_EXE = "C:\PATH-TO-TRUSTED-VSCODE\Code.exe"
& $python .\src\__init__.py http
```

Hãy tự tạo `C:\mcp-workshop` trước; server không chọn workspace thay bạn. Trên macOS/Linux, dùng đường dẫn tuyệt đối đến tệp chạy gốc của VS Code, không dùng script bọc. Bản Insiders dùng `MCP_VSCODE_INSIDERS_EXE` và đối số công cụ `use_insiders: true`.

| Công cụ | Đối số | Kết quả có cấu trúc khi thành công |
| --- | --- | --- |
| `git_clone_repo` | `repo_url`, `target_folder` | Thư mục và URL |
| `open_in_vscode` | `folder_path`, `use_insiders` | Thư mục và trình soạn thảo |

Khi clone, dùng URL khớp chính xác trong danh sách cho phép và một thư mục đích tương đối mới. Mở trình soạn thảo nhận một thư mục tương đối đã có và `use_insiders` tùy chọn. Nhiều URL kho mã được phép có thể ngăn cách bằng dấu phẩy. Không nhận ký tự đại diện, thông tin xác thực trong URL, URL Git cục bộ hay host tùy ý. Submodule không được clone theo. Đối số thư mục phải nằm hẳn trong workspace. Đừng cấp quyền ghi workspace đó cho người dùng không đáng tin trên máy: kiểm tra đường dẫn không phải môi trường cô lập trước các thay đổi hệ thống tệp đồng thời.

Trước tiên hãy thử discovery và hành vi từ chối theo [hướng dẫn Inspector chung](../../../inspector/README.md). Clone thật cần người vận hành phê duyệt và truy cập mạng. Kết quả công cụ xác nhận đã mở trình soạn thảo không chứng minh giao diện đã hiện hay dự án đáng tin. Hãy xem mã đã clone và dùng VS Code Workspace Trust trước khi bật tiện ích, tác vụ hay script của dự án.
<a id="debug-and-test"></a>


## Gỡ lỗi và kiểm thử

Dừng server rồi khởi động dưới debugpy:

```powershell
& $python -m debugpy --listen 127.0.0.1:5678 --wait-for-client `
    .\src\__init__.py http
```

Trong VS Code, chọn môi trường và gắn Python Debugger vào cổng 5678. Kết nối MCP client riêng; không có cấu hình khởi chạy Toolkit tự động.

Để chạy các công cụ mà không cần GitHub hay thao tác trên máy tính, dùng [môi trường kiểm chứng ở gốc module](../../../README.md#install-and-test-the-complete-module). Từ thư mục module:

```powershell
& $python -m pytest -q tests\test_tools.py tests\test_protocol.py
```

Các bài kiểm thử dùng kho Git tạm, tiến trình trình soạn thảo được ghi lại và việc gọi công cụ MCP thật. Chúng không clone từ GitHub, không sửa thư mục giáo trình và không mở trình soạn thảo thật.

## Ranh giới triển khai

HTTP lắng nghe trên loopback với danh sách Host/Origin chính xác. Đặt `PORT` để đổi cổng và cập nhật mọi URL của client. Đừng công khai server không xác thực này. Ưu tiên stdio cho ứng dụng trên máy tính. Dùng cho hệ thống thật cần [các biện pháp phân quyền và tách biệt](../../../README.md#connect-and-deploy-safely) mô tả trong phần tổng quan của module.
<a id="troubleshooting"></a>


## Xử lý sự cố

- Nếu việc clone bị từ chối, kiểm tra URL khớp chính xác một mục trong `MCP_ALLOWED_REPOSITORIES`, và `MCP_WORKSPACE` tồn tại. Khởi động lại server sau khi đổi biến môi trường.
- Nếu thư mục đích đã có, chọn thư mục tương đối khác. Sau khi hết thời gian chờ, xem phần đã tải dở trước khi thử lại.
- Nếu việc mở trình soạn thảo bị từ chối, xác nhận bạn đã phê duyệt, `MCP_ALLOW_EDITOR`, đường dẫn tệp chạy gốc và thư mục đã có. Đã thử mở không chứng minh cửa sổ trình soạn thảo đã hiện.
- Nếu cổng 3001 đang bận, dừng server kia hoặc đặt `PORT` và cập nhật URL của client.

Quay lại [bài 4](../../README.md).
