# Bằng chứng xác nhận

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Ngày thẩm định: **2026-12-03 UTC**. Môi trường: Windows x64, bị cô lập
Môi trường ảo **CPython 3.13.17**, **mcp 2.3.0** chính thức.

## 10.1. Tái sản xuất séc

Từ `11-MCPServerHandsOnLabs/solution`, sử dụng:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m compileall -q server.py retail.py client.py ingest.py tests
```

Môi trường ảo được tạo bằng bộ thông dịch CPython 3.13.17 đã chọn. Các phụ thuộc được cài đặt thành công bằng pip thông thường và xác minh chứng nhận sau khi việc bắt tay TLS tải gói của uv gặp lỗi. Không có gói toàn cục hay cờ bỏ qua TLS được dùng.

## Bằng chứng quan sát được

| Kiểm tra | Kết quả và ranh giới |
| --- | --- |
| Phục hồi quan hệ phụ thuộc | PASS trong một môi trường cô lập mới sử dụng các yêu cầu ghim |
| Bộ pytest mặc định | PASS: **39 qua, 1 bỏ qua**, cảnh báo là lỗi (`-W error::DeprecationWarning -W error::mcp.MCPDeprecationWarning`); không còn cảnh báo phản đối SDK |
| Tính nhất quán quan hệ phụ thuộc | PASS: `python -m pip check` báo cáo không có yêu cầu bị hỏng |
| Biên dịch Python | PASS: nguồn lúc chạy và các phép thử biên dịch |
| Gạch xơ đánh dấu | PASS: markdownlint-cli2 0.24.2, 17 tệp đánh dấu, không vấn đề; dòng table/code dài được miễn bởi cấu hình đã duyệt của mô-đun |
| Ví dụ về PowerShell | PASS: tất cả các hàng rào PowerShell đều được phân tích bằng bộ phân tích PowerShell tự nhiên; các lệnh bên ngoài không được thực hiện đơn thuần vì chúng phân tích cú pháp |
| Định tuyến công cụ SDK chính thức | PASS cho tất cả năm công cụ, cả hai chế độ tìm kiếm, xác thực, các cửa hàng bị từ chối, hủy bỏ và lỗi phụ thuộc trường hợp; rõ ràng wire discovery validates/adopts phản hồi server và khẳng định phiên bản đã chọn |
| Stdio JSON-RPC | PASS: phát hiện, kiểu kết quả cần thiết, lỗi phiên bản không được hỗ trợ `-32022`, lỗi thiếu tài nguyên `-32602`, MRTR, thao tác đăng nhập toán tử trên stderr, và không có thông báo nhật ký giao thức ngay cả khi `logLevel` được cung cấp |
| Ranh giới cơ sở dữ liệu | PASS với pool được tiêm: ngữ cảnh người thuê cục bộ giao dịch, giá trị SQL bị ràng buộc, rollback/release về lỗi và hủy bỏ |
| Giới hạn nhà cung cấp | PASS với HTTP client và vận chuyển được tiêm: triển khai, phạm vi, thân yêu cầu, xác nhận vector và lỗi biên tập |
| Các ví dụ về tài liệu | Các đoạn trích nguồn Python và kiểm tra SQL/configuration syntax/shape chạy trong bộ pytest mặc định; đây không phải là việc thực hiện dịch vụ bên ngoài |
| Inspector 2.17.0 | PASS: `tools/list` và `tools/call` hiện đại cho cả năm công cụ so với stdio app/router thực với các phụ thuộc bên ngoài chỉ kiểm thử |

Inspector được xây dựng từ nguồn phát hành chính thức 2.17.0 tại `2069a1a4d8c777360621f4c90c04017012bd5fae`, sử dụng Node.js **26.14.0**. Đây là **bằng chứng khả năng tương tác nguồn-xây dựng**, không phải là một tuyên bố rằng các hiện vật npm được xuất bản đã được cài đặt. Các lời gọi CLI sử dụng trình thông dịch Python của ứng dụng và `tests/stdio_server.py`, `--method tools/list`, `--protocol-era modern`, và `--connect-timeout 15000`.Mỗi công cụ sau đó được gọi với `--method tools/call`, `--tool-name` của nó, và `--tool-args-json` rõ ràng.

SDK đánh dấu trình trợ giúp thông báo nhật ký đã lạc hậu (SEP-2577). Ứng dụng không còn gọi nó: công cụ báo cáo ghi nhật ký một số đếm hàng đã khử trùng qua mô-đun `logging` của Python vào stderr. Trước thay đổi này, bộ ứng dụng phát ra bốn thông điệp `MCPDeprecationWarning` từ lời gọi trợ giúp; với cảnh báo được xử lý như lỗi, nó bây giờ trôi qua sạch. Kiểm tra dây stdio khẳng định rằng không có `notifications/message` được gửi ngay cả khi yêu cầu cung cấp `io.modelcontextprotocol/logLevel`, rằng dòng stderr xuất hiện và không tồn tại đột biến cấp nhật ký liên tục.

### 2026-12-04 xác nhận lại thay đổi ghi nhật ký

Bộ được chạy lại trên 2026-12-04 UTC với CPython 3.13.17 và `mcp 2.3.0`. `httpx2` được giải quyết thành **2.16.2** thay vì được ghim
**2.17.0**: chỉ mục gói có thể tới bị dừng tại 2.16.2 và host tệp PyPI không bắt tay được TLS từ máy đó. `mcp 2.3.0` chỉ cần thiết `httpx2>=2.10.0`, còn **Chân 2.17.0 là UNVERIFIED** chính xác ở đây. Không sử dụng cờ vượt qua TLS hay cài đặt toàn cục. Inspector được chạy lại **không** để thay đổi ghi lưu này; bằng chứng Inspector ở trên có trước nó.

## Hồi quy khám phá chế độ cố định

SDK 2.3.0 nạp sẵn phát hiện tổng hợp cho `Client(mode="2026-07-28")`; `session.discover()` có thể trả lại nó mà không cần gửi yêu cầu. Các kiểm thử mẫu và giao thức bây giờ gọi `send_discover("2026-07-28")`, xác thực phản hồi thô là `DiscoverResult`, chấp nhận nó, và kiểm tra `session.protocol_version`.

Hồi quy điểm nhập-mẫu mới thất bại so với client gốc:
nó không quan sát yêu cầu khám phá nào. Nó chuyển qua với client đã sửa thông qua định tuyến SDK thật. Giao thức tập trung, kiểm tra chuẩn và tài liệu được trả về
**24 đã qua** (tại thời điểm đó với bốn cảnh báo log-helper SDK, kể từ khi bị gỡ bỏ):

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_protocol.py tests\test_stdio.py tests\test_documents.py
```

Bộ ứng dụng đầy đủ đã được chạy lại với kết quả ở trên. Bằng chứng Inspector trước đó vẫn còn độc lập; Inspector không được chạy lại để sửa chữa client Python này.

## Rõ ràng là chưa được xác minh

- **Live PostgreSQL/pgvector/RLS:** không có cơ sở dữ liệu thử hạt giống đã cấu hình. `test_live_database.py` bỏ qua một cách rõ ràng mà không có `TEST_DATABASE_URL`. Mocks và bộ phân tích SQL không được ghi nhận là chứng minh RLS.
- **Nhà máy đúc:** không có endpoint trực tiếp, triển khai hoặc thông tin Azure; tiêu thụ thực tế, ủy quyền nhà cung cấp, chất lượng tương đồng, độ trễ và hành vi hạn ngạch chưa được xác minh.
- **VS Code:** không có sự tương tác với máy tính để bàn hay kiểm tra khả năng thao tác với host.
- **Container:** không có Docker build/run hay base-image/platform xác thực.
- **Đám mây:** không triển khai Azure, kiểm thử HTTP authorization-server/gateway, PostgreSQL HA/failover, nhận Thông tin Báo cáo Ứng dụng hoặc đo lường chi phí đám mây.
- **Load/backup:** không có chuẩn quy mô sản xuất hoặc kiểm thử backup/restore sống.

Đây là các bài tập chấp nhận bên ngoài với các điều kiện tiên quyết rõ ràng, không phải là lý do để lại ứng dụng MCP chạy được trên một giao thức cũ hơn.
[Ánh xạ lesson/source](../README.md) phân biệt việc thực hiện với công việc điều hành có hướng dẫn.
