# Kiểm thử và gỡ lỗi

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). [Thư mục kiểm thử](../../../../11-MCPServerHandsOnLabs/solution/tests) là mã chạy được, không phải mã giả. Dành 45–90 phút, chưa tính thiết lập. Học xong [phát triển công cụ](../06-Tools/README.md) và [thiết lập ngoại tuyến](../solution/README.md#run-without-external-services). Kiểm tra cơ sở dữ liệu và nhà cung cấp thật cần các dịch vụ tự chọn ở bài 04 và 07; không có chúng bạn vẫn hoàn thành được phần ngoại tuyến.

## Mục tiêu bài học

- Triển khai bộ kiểm thử đơn vị và tích hợp.
- Chọn ranh giới kiểm thử phù hợp cho công cụ/cơ sở dữ liệu.
- Gỡ lỗi giao thức, ứng dụng, cơ sở dữ liệu và nhà cung cấp.
- Kiểm chứng hiệu năng dưới tải sát thực tế.
- Giám sát kết quả bằng dữ liệu đo dùng được.
- Tự động hóa các kiểm tra ổn định trong CI.

## Chạy bộ kiểm thử ngoại tuyến

Từ `solution`, sau khi cài `requirements-test.txt`:

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

| Tệp kiểm thử | Bằng chứng | Không chứng minh |
| --- | --- | --- |
| `test_protocol.py` | Định tuyến client/server chính thức thật, mọi công cụ, thứ tự danh sách ổn định, MRTR, kiểm tra dữ liệu, cửa hàng bị từ chối, lỗi phụ thuộc | Chính sách cơ sở dữ liệu được thực thi |
| `test_stdio.py` | JSON-RPC thật qua tiến trình con, discovery, `resultType`, lỗi phiên bản, lỗi thiếu tài nguyên, MRTR, nhật ký ra stderr không kèm thông báo nhật ký của giao thức | Phân quyền HTTP hay kết nối với host |
| `test_database.py` | Thiết lập trong phạm vi giao dịch, gắn tham số, giao ước rollback/trả kết nối | PostgreSQL áp dụng RLS |
| `test_embeddings.py` | HTTP client thật với kênh truyền giả lập, giao ước về bản triển khai/phần thân/audience, lỗi nhà cung cấp | Yêu cầu Foundry thật |
| `test_documents.py` | Câu nêu phiên bản mục tiêu, cú pháp Python/SQL, dạng JSON, đoạn trích mã nguồn, liên kết cục bộ | Hành vi đám mây/cấu hình khi chạy |
| `test_live_database.py` | RLS thật với role bị giới hạn và dùng lại kết nối, khi đã cấu hình | Tính sẵn sàng cao trên đám mây hay quy mô thật |

Thành phần giả lập triển khai giao diện repository/nhà cung cấp bên ngoài. Ứng dụng không có chế độ giả lập hay cờ bỏ qua. Bộ kiểm thử nội dung trao đổi chạy một nơi lắp ghép chỉ dành cho kiểm thử, với cùng cách đăng ký công cụ và SDK thật.

## Xem hành vi nhiều lượt

Bài kiểm thử MRTR thủ công xem `InputRequiredResult` trung gian, xác nhận phương thức/dạng lược đồ và gọi lại bằng `ElicitResult`. Nó còn thử câu trả lời với cửa hàng không được phép, và các trường hợp từ chối/hủy. Bài kiểm thử JSON-RPC quan sát cùng luồng qua stdio thật.

Client kiểm thử dùng chế độ hiện hành và gửi rõ `server/discover`, kiểm tra và dùng phản hồi, rồi kiểm tra phiên bản giao thức đã chọn. Một bài hồi quy chạy điểm khởi chạy của client ví dụ qua định tuyến SDK thật, và yêu cầu có lời gọi discovery dù chế độ cố định có sẵn bộ nhớ đệm discovery tổng hợp. Nó không khởi tạo phiên kiểu cũ hay suy ra hỗ trợ giao thức chỉ từ phiên bản gói. `input_required` là kết quả trung gian, không phải báo cáo đã hoàn thành.

## Kiểm chứng riêng trên PostgreSQL thật

Tạo và nạp một cơ sở dữ liệu riêng như mô tả trong [bài 04](../04-Database/README.md). Đặt `TEST_DATABASE_URL` là tài khoản chạy bị giới hạn, rồi chạy:

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_live_database.py
```

Bài này không bao giờ tạo hay xóa cơ sở dữ liệu. Nó không chấp nhận thông tin xác thực superuser hay `BYPASSRLS` làm bằng chứng hợp lệ. Nó dùng nhóm một kết nối để thử việc dùng lại ngữ cảnh, xác minh tổng biết trước của Seattle/Redmond, kiểm tra từ chối khi thiếu ngữ cảnh, ép rollback và thử một thao tác ghi bị cấm.

Khi không có DSN đó, pytest bỏ qua phần kiểm tra thật. Phần còn lại không chứng minh PostgreSQL áp dụng RLS. Dùng cơ sở dữ liệu tạm đã nạp dữ liệu, không dùng thông tin xác thực của hệ thống thật.

## Gỡ lỗi theo ranh giới

Bắt đầu với `test_protocol.py` cho hành vi nghiệp vụ, rồi `test_stdio.py` cho việc tuần tự hóa/khung thông điệp. Khi lỗi trên hệ thống thật, kiểm tra kết nối cơ sở dữ liệu bằng tài khoản bị giới hạn trước khi khởi chạy MCP host. Kiểm chứng riêng cấu hình nhà cung cấp bằng công cụ được phê duyệt và nhật ký đã làm sạch.

Đặt breakpoint ở `operation`, giao dịch của repository và bộ chuyển đổi nhà cung cấp. Ghi tên công cụ, kết quả và thời lượng, không ghi giá trị đầu vào hay access token. Để người vận hành thấy stderr; không bao giờ thêm lệnh `print` chẩn đoán vào stdout của server stdio.

Server ghi nhật ký ra stderr qua module `logging` của Python. Nhật ký của giao thức MCP đã bị khuyến cáo ngừng dùng trong 2026-07-28, nên ví dụ không gọi hàm gửi thông báo nhật ký của SDK. Bài kiểm thử nội dung trao đổi kiểm tra rằng yêu cầu có khóa siêu dữ liệu `io.modelcontextprotocol/logLevel` vẫn không nhận `notifications/message`, dòng nhật ký vận hành xuất hiện trên stderr, và stdout chỉ có JSON-RPC. Nó không gọi phương thức đặt mức nhật ký lâu dài đã bị bỏ. Chạy bộ kiểm thử với cảnh báo thành lỗi để chứng minh ứng dụng không dùng hàm SDK đã bị khuyến cáo ngừng dùng:

```powershell
.\.venv\Scripts\python.exe -m pytest -q -W error::DeprecationWarning -W error::mcp.MCPDeprecationWarning
```

## Thiết kế kiểm thử tải có ý nghĩa

Độ trễ là thời gian một yêu cầu mất. Độ trễ p95 là mức mà 95% yêu cầu quan sát được nằm trong hoặc dưới mức đó. Job tích hợp liên tục (CI) tự động chạy kiểm tra khi có thay đổi.

Dùng dữ liệu giả lập và danh tính riêng cho thử tải. Tăng số yêu cầu đồng thời theo từng bước, giữ cố định tập truy vấn/đánh giá. Đo độ trễ p50/p95/p99, tỷ lệ hết thời gian chờ, thời gian chờ kết nối, CPU/I/O cơ sở dữ liệu, việc nhà cung cấp giới hạn tần suất và độ đúng giữa các cửa hàng. Thêm trường hợp hủy, nhà cung cấp trả 429/5xx, bộ nhớ đệm trống, và một truy vấn chậm trong khi cửa hàng khác đang hoạt động.

Nêu rõ kích thước dữ liệu, giới hạn kết nối, cấu hình chỉ mục, phần cứng/gói dịch vụ, tỷ lệ các loại yêu cầu và thời lượng quan sát. Vòng lặp công cụ giả lập chạy nhanh chỉ là phép đo nhỏ về định tuyến, không phải kết quả về thông lượng thật hay cô lập tenant.

## Giao ước CI

CI nên dùng CPython 3.13.17, cài `solution/requirements-test.txt` và chạy `python -m pytest -q` từ `solution`. Cho job thất bại khi mã thoát khác 0. Kiểm tra mặc định không cần thông tin xác thực thật. Giữ thông tin xác thực tích hợp trong một job riêng được bảo vệ, phải bật mới chạy; đừng để mã không đáng tin tiếp cận chúng.

Build container, triển khai đám mây và thao tác giao diện là các kiểm tra riêng, không phải điều mặc nhiên đúng khi kiểm thử đơn vị đạt.

## Bài tập

Đưa một cửa hàng sai vào yêu cầu chỉ dành cho kiểm thử và một phản hồi sai định dạng của nhà cung cấp vào kênh giả lập. Xác nhận mỗi cái thất bại ở đúng ranh giới. Sau đó bỏ thay đổi và chạy lại. Ghi lại bằng chứng cần có để kiểm tra từng phụ thuộc bên ngoài trong môi trường thật.

Tự kiểm tra: `test_database.py` đạt cho thấy giao ước giao dịch giả lập, không cho thấy RLS thật được áp dụng. Cần bài kiểm thử cơ sở dữ liệu thật đã cấu hình để kiểm tra chính sách.

## Bạn đã học được gì

Kiểm thử chỉ chứng minh được tính chất ở những ranh giới mà nó chạy qua.
[Bài trước: tìm kiếm theo nghĩa](../07-Semantic-Search/README.md) |
[Bài tiếp theo: tích hợp VS Code](../09-VS-Code/README.md).
