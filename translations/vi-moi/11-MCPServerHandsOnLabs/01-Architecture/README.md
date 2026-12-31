# Các khái niệm kiến trúc cốt lõi

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). Đây là bài về kiến trúc của [ứng dụng dùng chung](../solution/README.md), không phải server thứ hai. Dành 45–90 phút, chưa tính thiết lập và tải xuống. Đọc [phần giới thiệu](../00-Introduction/README.md) trước; bài tập ngoại tuyến còn cần [thiết lập lời giải](../solution/README.md#run-without-external-services).

## Mục tiêu bài học

- Phân tích các lớp giao thức, nghiệp vụ, dữ liệu và hạ tầng.
- Giải thích trách nhiệm của từng thành phần.
- Thiết kế lược đồ quan hệ cho nhiều tenant.
- Triển khai kết nối dùng chung và quản lý vòng đời tài nguyên.
- Áp dụng các mẫu xử lý lỗi và ghi nhật ký.
- Đánh giá các đánh đổi về kiến trúc.

## Lần theo quan hệ phụ thuộc

| Tệp | Trách nhiệm | Đọc để hiểu |
| --- | --- | --- |
| [server.py](../../../../11-MCPServerHandsOnLabs/solution/server.py) | `MCPServer`, công cụ, kiểm tra danh tính, MRTR | Ranh giới yêu cầu |
| [retail.py](../../../../11-MCPServerHandsOnLabs/solution/retail.py) | Thiết lập, giao diện repository và embedder, bộ chuyển đổi thật | Vòng đời tài nguyên và SQL |
| [schema.sql](../../../../11-MCPServerHandsOnLabs/solution/schema.sql) | Bảng bán lẻ, khóa, RLS và chỉ mục | Tính toàn vẹn dữ liệu |
| [client.py](../../../../11-MCPServerHandsOnLabs/solution/client.py) | Client chính thức, discovery và lời gọi rõ ràng | Luồng giao thức phía host |
| [ingest.py](../../../../11-MCPServerHandsOnLabs/solution/ingest.py) | Nạp embedding, chỉ dành cho người vận hành | Tách quyền đọc và ghi |

`create_server(repository, embedder, principal)` ghép SDK chính thức với các phụ thuộc bên ngoài được truyền vào. Bản chạy thật tạo bộ chuyển đổi thật trong `dependencies`; kiểm thử tạo thành phần giả lập trong gói kiểm thử. Không có biến môi trường nào tắt bảo mật hay thay cơ sở dữ liệu bằng dữ liệu giả.

Khi chạy thật, server mở nhóm kết nối và HTTP client một lần rồi đóng khi dừng. Mỗi thao tác cơ sở dữ liệu lấy kết nối và giao dịch riêng. Không bao giờ giữ kết nối đã lấy ra, cửa hàng đã chọn hay bearer token trên một đối tượng "người dùng hiện tại" dùng chung cho cả tiến trình.

## Tách vòng đời kênh truyền khỏi quyền hạn

Yêu cầu MCP 2026-07-28 tự đầy đủ thông tin. Dùng lại kết nối HTTP hay luồng stdio không xác thực cho thao tác mới. Danh tính của tiến trình trên máy do người vận hành đáng tin cố định, còn mỗi lời gọi công cụ cung cấp cửa hàng và tham số truy vấn.

Với hoạt động từ xa nhiều người dùng, lấy danh tính từ token đã kiểm tra ở **từng yêu cầu HTTP**, rồi dùng danh tính theo yêu cầu đó trong cùng ranh giới dịch vụ. Đừng để client kiểm soát `ALLOWED_STORES` hay dùng header chuyển tiếp làm danh tính khi không có giao ước với gateway đã xác thực, được bảo vệ.

Các truy vấn có giới hạn này không cần mã tham chiếu qua nhiều lời gọi. Nếu bạn thêm phân trang hoặc công việc báo cáo, hãy làm mã đó tường minh, không mang ý nghĩa, ngắn hạn, thu hồi được, và gắn với bên gọi đã xác thực, tenant, thao tác cùng đối số đã chuẩn hóa. Kiểm tra lại quyền ở mỗi lần tra. Mã tham chiếu không phải thông tin xác thực hay quyền đổi cửa hàng.

## Thiết kế lớp cơ sở dữ liệu

Mỗi bảng thuộc tenant có `store_id`. Khóa ngoại ghép ngăn dòng hàng của cửa hàng này trỏ đến sản phẩm hoặc đơn bán của cửa hàng khác. Truy vấn có điều kiện cửa hàng rõ ràng **và** dùng RLS làm lớp phòng thủ bổ sung.

`PostgresRepository.connection` mở `transaction(readonly=True)` và gọi `set_config('app.store_id', $1, true)`. Tham số `true` cuối làm ngữ cảnh chỉ có hiệu lực trong giao dịch. Commit, rollback và hủy đều phải trả kết nối mà không để cửa hàng của bên gọi này dính sang bên gọi sau.

Role chạy không phải chủ bảng, superuser hay role có `BYPASSRLS`. Nó chỉ có quyền SELECT. Nhóm kết nối giới hạn ở năm kết nối đồng thời và áp dụng thời gian chờ mười giây cho lệnh/câu truy vấn. Đây là giới hạn của ví dụ, không phải khuyến nghị chung.

## Chọn lỗi và dữ liệu đo hữu ích

Lỗi đầu vào, phân quyền và phụ thuộc đã lường trước trở thành lỗi công cụ, không phải báo cáo rỗng mà vẫn báo thành công. Chi tiết của cơ sở dữ liệu/nhà cung cấp chỉ nằm trong phần chẩn đoán của người vận hành, dưới dạng loại lỗi đã được làm sạch. Tên công cụ và thời gian chạy là nhãn an toàn; prompt gốc, giá trị SQL, token và dòng dữ liệu khách hàng thì không.

Công cụ báo cáo ghi số dòng đã làm sạch ra stderr qua module `logging` của Python. Nó không gửi thông báo nhật ký MCP: nhật ký của giao thức (`logging/setLevel`, `notifications/message`) đã bị khuyến cáo ngừng dùng trong 2026-07-28, nên ví dụ không dựa vào hàm ghi nhật ký cũ của SDK. Yêu cầu có gửi khóa siêu dữ liệu `io.modelcontextprotocol/logLevel` vẫn không nhận thông báo nhật ký nào. Nhật ký vận hành ở lại stderr để stdout chỉ có JSON-RPC của MCP.

## Bài tập

Chạy [bộ kiểm thử ngoại tuyến](../solution/README.md#run-without-external-services). Theo dõi một báo cáo thành công và một lỗi cơ sở dữ liệu qua mã nguồn và kiểm thử. Sau đó vẽ ranh giới các lớp cho một danh tính từ xa xác thực bằng token, mà không đổi giao diện repository.

So thiết kế RLS dùng chung lược đồ với cơ sở dữ liệu riêng cho từng tenant. Bàn về số kết nối, việc chuyển đổi lược đồ, khôi phục sao lưu, sai sót của người vận hành và phạm vi ảnh hưởng. Giải thích vì sao ép dùng chỉ mục hay tăng số kết nối mà không đo có thể làm hiệu năng tệ hơn.

Đáp án: thiết lập cửa hàng trong phạm vi giao dịch kết thúc cùng giao dịch, còn nhóm kết nối có thể dùng lại kết nối đó. Cơ sở dữ liệu riêng cho từng tenant cho ranh giới cô lập khác nhưng thêm việc tạo và chuyển đổi.

## Bạn đã học được gì

Dùng chung hạ tầng, không dùng chung ngầm quyền của người dùng.
[Bài trước: giới thiệu](../00-Introduction/README.md) |
[Bài tiếp theo: bảo mật và nhiều tenant](../02-Security/README.md).
