# Lời giải cơ sở dữ liệu bán lẻ và truy xuất dữ liệu

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng **CPython 3.13.17**, **mcp 2.3.0** và **Inspector 2.18.0** (tự chọn). Đây là ứng dụng chạy được dùng chung cho [cả 13 bài của module 11](../README.md). Bắt đầu với [phần giới thiệu](../00-Introduction/README.md), rồi dùng hướng dẫn này để thiết lập. Mỗi bài mất 45–90 phút, chưa tính thiết lập, tải xuống và tạo tài nguyên.

## Bạn sẽ xây dựng gì

Ứng dụng cung cấp các công cụ chỉ đọc: sức khỏe, lược đồ, tóm tắt doanh số, tìm kiếm theo nghĩa/kết hợp và gợi ý. Server dùng bộ định tuyến `MCPServer` chính thức. Client gọi discovery rõ ràng với `mode="2026-07-28"`. Khi thiếu cửa hàng, server dùng yêu cầu nhiều lượt (MRTR): server hỏi thông tin và client gọi lại kèm câu trả lời. Các bài kiểm thử xem kết quả hoàn chỉnh và kết quả cần thêm đầu vào trên stdio thật.

Bản chạy thật dùng PostgreSQL/pgvector và Azure OpenAI trong Microsoft Foundry. Kiểm thử chỉ thay các ranh giới bên ngoài đó qua hàm khởi tạo. Ứng dụng không có công tắc giả lập, vector giả để dự phòng, công cụ SQL tùy ý hay HTTP listener không xác thực.
<a id="run-without-external-services"></a>


## Chạy không cần dịch vụ bên ngoài

Từ thư mục gốc của kho mã trong PowerShell:

```powershell
Set-Location 11-MCPServerHandsOnLabs\solution
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt
.\.venv\Scripts\python.exe -m pytest -q
```

Xác nhận Python báo `3.13.17`. Trên macOS/Linux, thay bằng `.venv/bin/python` và cú pháp shell tương ứng.

Các gói kiểm thử gồm cả gói chạy. Mọi gói chạy trực tiếp được cố định trong [requirements.txt](../../../../11-MCPServerHandsOnLabs/solution/requirements.txt). Gói kiểm thử còn cài bộ phân tích PostgreSQL để kiểm tra cú pháp SQL. Không cần đăng nhập đám mây, cơ sở dữ liệu, Docker, dịch vụ trả phí hay host trên máy tính.

Khi không có `TEST_DATABASE_URL`, một bài kiểm thử cơ sở dữ liệu thật được báo là bỏ qua. Lần chạy ngoại tuyến thành công không có bài thất bại; bài bị bỏ qua không kiểm chứng RLS. Thành phần giả lập ngoại tuyến là mã chỉ dành cho kiểm thử, trong `tests/fakes.py` và `tests/stdio_server.py`; đừng chạy chúng làm server thật.

## Cấu hình ứng dụng thật

Xem [.env.example](../../../../11-MCPServerHandsOnLabs/solution/.env.example). Có thể sao chép trên máy nếu tiện, nhưng Python không tự nạp `.env`. Cung cấp giá trị qua shell hoặc host. Không bao giờ commit chuỗi kết nối đã điền hay token.

| Thiết lập | Ý nghĩa |
| --- | --- |
| `DATABASE_URL` | DSN PostgreSQL cho asyncpg, có mật khẩu và quyền bị giới hạn; không phải tài khoản tạo tài nguyên/superuser |
| `ALLOWED_STORES` | Các mã cửa hàng ngăn cách bằng dấu phẩy do người vận hành đáng tin trên máy chọn, ví dụ `seattle` |
| `AZURE_OPENAI_ENDPOINT` | Chỉ cần khi tìm kiếm/nạp dữ liệu: endpoint HTTPS của tài nguyên, không có đường dẫn dự án |
| `AZURE_OPENAI_EMBEDDING_DEPLOYMENT` | Tên thật của bản triển khai embedding tương thích của bạn |
| `EMBEDDING_DIMENSIONS` | `1536`, khớp lược đồ và bộ chuyển đổi |
| `INGEST_DATABASE_URL` | DSN nạp dữ liệu chỉ dành cho người vận hành; không bao giờ đưa cho MCP host |
| `TEST_DATABASE_URL` | Tự chọn: cơ sở dữ liệu tạm đã nạp dữ liệu, dùng tài khoản chạy bị giới hạn |

Đây là **ranh giới tin cậy stdio trên máy**. Đừng nhận `ALLOWED_STORES` từ bên gọi công cụ, siêu dữ liệu client hay header HTTP chưa kiểm tra. Để phục vụ từ xa/nhiều người dùng, hoàn thành [phần thiết kế phân quyền bổ sung](../02-Security/README.md) trước khi mở listener.

## Tạo cơ sở dữ liệu PostgreSQL

Dùng một cơ sở dữ liệu riêng mới, dùng tạm, có pgvector và cấu hình mật khẩu/TLS/mạng phù hợp. Với vai trò người tạo tài nguyên, áp dụng [schema.sql](../../../../11-MCPServerHandsOnLabs/solution/schema.sql) một lần, rồi [seed.sql](../../../../11-MCPServerHandsOnLabs/solution/seed.sql). Làm theo [bài cơ sở dữ liệu](../04-Database/README.md) cho các bước về role/mật khẩu.

Lược đồ tạo role `mcp_reader` chỉ có SELECT và ép RLS trên mọi bảng tenant. Cho ứng dụng một tài khoản riêng không phải chủ sở hữu, kế thừa role này. Không bao giờ cấp cho nó superuser, `BYPASSRLS`, quyền ghi hay quyền tạo lược đồ tùy ý. Khi khởi động, ứng dụng từ chối các role bỏ qua RLS dễ nhận thấy; quyền và quyền sở hữu trong cơ sở dữ liệu vẫn cần người vận hành xem xét và kiểm chứng thật.

Dữ liệu ban đầu là giả lập và có tổng biết trước: doanh thu áo mưa ở Seattle là `"160.00"` cho hai chiếc; doanh thu găng tay làm vườn ở Redmond là `"36.00"` cho ba đôi. Script không bịa embedding nào.
<a id="run-against-real-dependencies"></a>


## Chạy với các phụ thuộc thật

Khi đã cung cấp `DATABASE_URL` và `ALLOWED_STORES=seattle`, chạy:

```powershell
$dsn = Read-Host "Restricted PostgreSQL DSN" -AsSecureString
$env:DATABASE_URL = [System.Net.NetworkCredential]::new('', $dsn).Password
Remove-Variable dsn
$env:ALLOWED_STORES = 'seattle'
.\.venv\Scripts\python.exe client.py
```

Nhập DSN chạy đầy đủ vào ô nhập được che, ví dụ `postgresql://zava_app:<password>@<host>:5432/zava_lab` với mật khẩu và máy chủ thật của bạn. Mã hóa phần trăm các ký tự dành riêng trong mật khẩu theo quy định của URI kết nối PostgreSQL. Đừng dán thông tin xác thực vào tệp được git theo dõi hay issue. Tiến trình này và các tiến trình con đọc được biến môi trường thu được; hãy dùng terminal đáng tin và xóa biến khi xong bằng `Remove-Item Env:DATABASE_URL`.

Client dùng Python của môi trường này để khởi chạy `server.py`, gọi discovery rõ ràng và yêu cầu báo cáo doanh số Seattle. Lệnh để host chạy riêng server là `python server.py` với môi trường ảo này. Nó chờ đầu vào MCP qua stdio; đó không phải URL cho trình duyệt.

Chỉ tìm kiếm và nạp dữ liệu cần cấu hình Foundry. Dùng [bài tìm kiếm](../07-Semantic-Search/README.md) để cấp quyền cho danh tính riêng của nhà cung cấp, tạo vector thật bằng `python ingest.py`, và so kết quả theo nghĩa/kết hợp/gợi ý. Đổi mô hình thì phải nạp lại cho tương thích, không trộn các không gian vector.
<a id="verify-real-postgresql-isolation"></a>


## Kiểm chứng việc cô lập trên PostgreSQL thật

Đặt `TEST_DATABASE_URL` là tài khoản chạy bị giới hạn của cơ sở dữ liệu riêng đã nạp dữ liệu. Sau đó chạy từ `solution`:

```powershell
$env:TEST_DATABASE_URL = $env:DATABASE_URL
.\.venv\Scripts\python.exe -m pytest -q tests\test_live_database.py
Remove-Item Env:TEST_DATABASE_URL
```

Trước tiên đặt `DATABASE_URL` bằng ô nhập được che ở trên. Bài kiểm thử thật cần quyền truy cập cả hai cửa hàng có sẵn, nên dùng tài khoản cơ sở dữ liệu bị giới hạn của bài 04, không dùng tài khoản tạo tài nguyên. Xóa cả hai biến môi trường khi làm xong các bài thật.

Bài kiểm thử không tạo/xóa cơ sở dữ liệu, không tạo role và không triển khai gì. Nó kiểm tra RLS thật từ chối khi thiếu ngữ cảnh, cả hai cửa hàng trên một kết nối dùng lại, thao tác đồng thời, dọn dẹp sau rollback và việc ghi bị từ chối. Khi không có DSN, pytest bỏ qua các kiểm tra này; thành phần giả lập không chứng minh hành vi RLS thật.

## Bạn đã học được gì

Một ứng dụng nhất quán có thể dạy định tuyến giao thức, truy cập cơ sở dữ liệu an toàn, truy xuất và ranh giới vận hành mà không lặp lại những đoạn mã dở dang. Quay lại [bản đồ các bài](../README.md) hoặc bắt đầu với [phần giới thiệu](../00-Introduction/README.md).
