# Thiết lập môi trường

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). [Phần thiết lập của lời giải](../solution/README.md) là hướng dẫn chính thức để làm theo. Dành 45–90 phút cho bài này, chưa tính tải xuống và tạo tài nguyên đám mây. Đọc [bảo mật](../02-Security/README.md) trước và chuẩn bị Python, Git cùng một trình soạn thảo. Cơ sở dữ liệu và Azure là tự chọn với bài tập ngoại tuyến.

## Mục tiêu bài học

- Cài và cấu hình công cụ phát triển.
- Tạo tài nguyên Azure cần cho bài tập tự chọn với nhà cung cấp.
- Thiết lập PostgreSQL và container (tự chọn).
- Kiểm tra kết nối trước khi dùng MCP.
- Xử lý lỗi cấu hình và gói phụ thuộc.
- Hiểu cấu trúc tệp và quy trình phát triển.

## Bắt đầu ngoại tuyến

Cài bản CPython được hỗ trợ từ [trang tải Python](https://www.python.org/downloads/release/python-31317/). Dùng Git và một trình soạn thảo. Từ thư mục gốc của kho mã trong PowerShell:

```powershell
Set-Location 11-MCPServerHandsOnLabs\solution
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt
.\.venv\Scripts\python.exe -m pytest -q
```

Xác nhận trình thông dịch báo `3.13.17`. Bộ kiểm thử ngoại tuyến dùng các phụ thuộc bên ngoài chỉ dành cho kiểm thử, cùng MCP SDK thật. Nó không cần thông tin xác thực cơ sở dữ liệu/đám mây. Khi không có `TEST_DATABASE_URL`, bài kiểm thử RLS thật bị bỏ qua là đúng dự kiến; đó không phải là RLS đã đạt.

Trên macOS/Linux, dùng cùng các lệnh với `.venv/bin/python` thay cho đường dẫn tệp chạy Windows, và cú pháp thư mục/biến môi trường của shell bạn dùng. Đừng tắt kiểm tra chứng chỉ để sửa lỗi tải gói.

## Cấu hình cơ sở dữ liệu thật

Dùng một cơ sở dữ liệu PostgreSQL **riêng, dùng tạm** đã cài pgvector. Phiên bản PostgreSQL và pgvector có sẵn tùy nhà cung cấp và cách cài. Dùng [bài cơ sở dữ liệu](../04-Database/README.md) để tạo lược đồ, nạp dữ liệu và tạo tài khoản bị giới hạn. Transport Layer Security (TLS) bảo vệ lưu lượng mạng giữa ứng dụng và dịch vụ cơ sở dữ liệu.

Sao chép `.env.example` thành `.env` để tự tham khảo cấu hình. Python không tự nạp tệp này. Cung cấp giá trị qua shell hoặc cơ chế biến môi trường/secret của host. `.env` bị Git bỏ qua và không nằm trong ngữ cảnh build container. Biến môi trường là giá trị có tên cung cấp cho tiến trình; data source name (DSN) là chuỗi kết nối xác định cơ sở dữ liệu và tài khoản.

Đặt `DATABASE_URL` là DSN của tài khoản chạy bị giới hạn, và đặt `ALLOWED_STORES=seattle` trong cấu hình tiến trình đáng tin. Đừng đặt mật khẩu trong lịch sử lệnh hay tệp được git theo dõi. Trong VS Code, làm theo cách cấu hình ở [bài 09](../09-VS-Code/README.md).
<a id="add-microsoft-foundry-only-when-needed"></a>


## Chỉ thêm Microsoft Foundry khi cần

Công cụ doanh số/lược đồ/sức khỏe không cần bản triển khai embedding. Tìm kiếm và nạp dữ liệu thì cần. Theo quy trình tạo tài nguyên được tổ chức bạn phê duyệt:

1. Chọn đúng subscription Azure, khu vực, resource group và ngân sách.
1. Tạo tài nguyên Azure OpenAI trong Microsoft Foundry và triển khai một mô hình embedding hỗ trợ 1536 chiều mà ví dụ yêu cầu.
1. Cấp cho danh tính chạy/nạp dữ liệu quyền tối thiểu cần thiết, như `Cognitive Services OpenAI User`, trong phạm vi tài nguyên đó.
1. Đặt `AZURE_OPENAI_ENDPOINT` là endpoint của tài nguyên và `AZURE_OPENAI_EMBEDDING_DEPLOYMENT` là **tên bản triển khai của bạn**.
1. Đăng nhập trên máy bằng danh tính Azure CLI được phê duyệt, hoặc dùng managed identity trong môi trường Azure được phê duyệt.

Endpoint của tài nguyên không phải URL dự án Foundry. Đừng đoán tên, tính sẵn có, giới hạn token hay chi phí của bản triển khai từ một ví dụ. Làm theo [hướng dẫn embedding hiện hành](https://learn.microsoft.com/azure/foundry/openai/how-to/embeddings). Tạo tài nguyên đám mây và lời gọi tính phí là bài tập tự chọn, không thuộc lệnh kiểm thử mặc định.

## Quy trình container tự chọn

Dùng [Dockerfile có sẵn](../../../../11-MCPServerHandsOnLabs/solution/Dockerfile) làm bài tập đóng gói stdio trên máy. Đọc [các ràng buộc triển khai](../10-Deployment/README.md) trước khi chạy. Đường đi ngoại tuyến không cần cài Docker, bật ảo hóa hay triển khai hạ tầng đám mây.

## Xử lý sự cố từng lớp một

| Hiện tượng | Kiểm tra |
| --- | --- |
| Lỗi import SDK | Xác nhận trình thông dịch đã chọn và `mcp==2.3.0` trong môi trường đó. |
| Thiếu biến môi trường | Cung cấp `DATABASE_URL` và `ALLOWED_STORES` đáng tin; đừng thêm mặc định dễ dãi. |
| Không truy cập được cơ sở dữ liệu | Kiểm tra riêng mật khẩu, TLS, đường mạng, thành viên role, lược đồ và cài đặt pgvector. |
| Báo cáo rỗng | Kiểm tra dữ liệu giả lập, ngày và cửa hàng được phép. Đừng tắt RLS. |
| Nhà cung cấp trả 401/403 | Kiểm tra audience của token riêng cho nhà cung cấp và role của danh tính trong phạm vi tài nguyên. |
| Nhà cung cấp trả 404 | Kiểm tra endpoint tài nguyên và tên bản triển khai thật. |
| Lỗi số chiều vector | Khớp lược đồ, dữ liệu nạp, vector truy vấn và cấu hình bản triển khai. Nạp lại sau khi đổi mô hình. |
| Host dùng giao thức cũ | Cập nhật host hoặc dùng client chính thức; đừng đưa ví dụ này về lại bắt tay. |

## Bài tập

Chạy đường đi ngoại tuyến trong môi trường ảo mới. Ghi lại trình thông dịch, phiên bản SDK, kết quả lệnh và các bài bị bỏ qua. Sau đó quyết định có tạo dịch vụ bên ngoài không; giữ các kết quả đó tách khỏi bằng chứng ngoại tuyến.

Đối chiếu: pytest phải kết thúc không có lỗi. Khi không có `TEST_DATABASE_URL`, bài kiểm thử cơ sở dữ liệu thật bị bỏ qua; điều đó không chứng minh việc cô lập của PostgreSQL hoạt động.

## Bạn đã học được gì

Thiết lập tốt bắt đầu bằng một kiểm tra trên máy làm lại được, không phải bằng triển khai đám mây.
[Bài trước: bảo mật](../02-Security/README.md) |
[Bài tiếp theo: thiết kế cơ sở dữ liệu](../04-Database/README.md).
