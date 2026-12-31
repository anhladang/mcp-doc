# Bảo mật và nhiều tenant

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). Đọc [yêu cầu phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [thực hành bảo mật tốt nhất](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) hiện hành song song với [ứng dụng chạy được](../solution/README.md). Dành 45–90 phút, chưa tính thiết lập và tải xuống. Đọc [bài kiến trúc](../01-Architecture/README.md) trước; phần kiểm tra cô lập thật còn cần cơ sở dữ liệu riêng từ [bài 04](../04-Database/README.md).

## Mục tiêu bài học

- Triển khai và kiểm chứng RLS để cô lập dữ liệu nhiều tenant.
- Thiết kế xác thực và phân quyền với Microsoft Entra ID.
- Cấu hình nhật ký kiểm tra có bảo vệ dữ liệu phù hợp.
- Áp dụng phòng thủ nhiều lớp ở ứng dụng và cơ sở dữ liệu.
- Kiểm chứng các biện pháp kiểm soát bằng kiểm thử có hệ thống.
- Giám sát sự kiện bảo mật và xác định quy trình ứng phó.

## Xác lập ranh giới tin cậy

Ứng dụng có sẵn **chỉ dùng stdio**. Người vận hành đáng tin trên máy cung cấp `DATABASE_URL` và `ALLOWED_STORES`. Đối số công cụ, phản hồi elicitation, siêu dữ liệu client và văn bản sản phẩm lấy ra đều không đáng tin. Không thứ nào thêm được cửa hàng vào danh sách cho phép của danh tính. Dùng tiến trình riêng và thông tin xác thực cơ sở dữ liệu bị giới hạn cho mỗi ranh giới bảo mật trên máy.

`Principal.authorize` chạy cho mọi thao tác công cụ trước khi truy cập cơ sở dữ liệu/nhà cung cấp. MRTR chỉ lấy lựa chọn cửa hàng còn thiếu, không bao giờ cấp quyền. Bên gọi có thể gửi phản hồi elicitation tùy ý, nên việc kiểm tra quyền chạy lại sau khi chọn. Lời gọi công cụ, phản hồi discovery, kết nối hay trạng thái tiếp nối kín trước đó đều không chứng minh danh tính.

## Xếp lớp kiểm soát ở cơ sở dữ liệu

Xem [schema.sql](../../../../11-MCPServerHandsOnLabs/solution/schema.sql) và [`PostgresRepository`](../../../../11-MCPServerHandsOnLabs/solution/retail.py).

1. Dùng tài khoản chạy không phải chủ sở hữu, không phải superuser, kế thừa `mcp_reader`, không có `BYPASSRLS`, không có quyền ghi hay tạo lược đồ.
1. Bật và ép RLS trên mọi bảng thuộc tenant, gồm embedding và dòng hàng. Khóa ngoại ghép có khóa tenant.
1. Dùng chính sách SELECT đóng lại khi thiếu hoặc để trống thiết lập cửa hàng.
1. Mở giao dịch chỉ đọc trước khi đặt ngữ cảnh bằng `set_config('app.store_id', $1, true)`.
1. Gắn mọi giá trị truy vấn bằng tham số. Cung cấp thao tác có tên, không nhận SQL hay tên bảng/cột tùy ý từ bên gọi.
1. Giới hạn khoảng ngày, số kết quả, số kết nối và thời gian chạy.

Thiết lập tùy chỉnh của PostgreSQL **không phải cơ chế xác thực**. Ai giữ tài khoản cơ sở dữ liệu đều có thể đặt được nó. Ứng dụng phải giữ kín thông tin xác thực cơ sở dữ liệu, từ chối cửa hàng không được phép và không để lộ đường chạy SQL tùy ý. Muốn bảo vệ mạnh hơn khi ứng dụng bị xâm nhập, dùng thông tin xác thực/cơ sở dữ liệu riêng cho từng tenant, hoặc ánh xạ danh tính do cơ sở dữ liệu áp dụng.

`FORCE ROW LEVEL SECURITY` không ràng buộc superuser hay role có `BYPASSRLS`. Việc tạo tài nguyên và nạp dữ liệu dùng quyền vận hành riêng. Không bao giờ đặt các thông tin xác thực đó trong cấu hình MCP host. Ví dụ chỉ đọc tên khách hàng giả lập; thêm dữ liệu cá nhân cần phân loại dữ liệu và xem xét thời hạn lưu.
<a id="design-a-remote-http-authorization-boundary"></a>


## Thiết kế ranh giới phân quyền HTTP từ xa

Danh tính cục bộ không đủ cho Azure Container Apps hay HTTP server dùng chung. OAuth ủy quyền truy cập bằng token; **issuer** tạo token và **audience** xác định bên nhận dự kiến. Proof Key for Code Exchange (PKCE) gắn authorization code với client đã yêu cầu. Giả mạo yêu cầu xuyên trang (CSRF) lừa trình duyệt gửi yêu cầu không mong muốn; giả mạo yêu cầu phía server (SSRF) lừa server truy cập đích không mong muốn. DNS rebinding đổi kết quả phân giải tên để chuyển yêu cầu đến địa chỉ ngoài ý muốn. Transport Layer Security (TLS) bảo vệ lưu lượng mạng. Hoàn thành các biện pháp sau trước khi công khai endpoint:

| Lĩnh vực | Thiết kế bắt buộc |
| --- | --- |
| Tìm hiểu tài nguyên được bảo vệ | Công bố siêu dữ liệu RFC 9728 và thông báo `WWW-Authenticate` hữu ích; client tìm siêu dữ liệu máy chủ phân quyền đáng tin qua RFC 8414 hoặc OpenID Connect discovery. |
| Luồng authorization code | Dùng OAuth 2.1, PKCE với S256, khớp chính xác redirect URI, chống CSRF, và state ngắn hạn dùng một lần. |
| Chỉ định tài nguyên | Gửi `resource` của RFC 8707 trong cả yêu cầu phân quyền lẫn yêu cầu token, nêu URI chuẩn của MCP server. |
| Kiểm tra token | Ở mọi yêu cầu, kiểm tra chữ ký/thuật toán, issuer đáng tin, audience là MCP server, thời điểm hết hạn/bắt đầu và scope theo thao tác; ánh xạ danh tính đã kiểm tra sang cửa hàng ở phía server. |
| Kiểm tra issuer trong phản hồi | Ghi issuer mong đợi đã kiểm tra cùng yêu cầu PKCE. So chính xác `iss` nếu có, kể cả trên phản hồi lỗi, trước khi gửi code đến token endpoint. Từ chối khi thiếu `iss` nếu siêu dữ liệu khai báo `authorization_response_iss_parameter_supported=true`; nếu không khai báo và không có, đặc tả cho phép tiếp tục. Đừng chuẩn hóa chuỗi issuer. |
| Đăng ký client | Ưu tiên Client ID Metadata Documents (CIMD) hoặc đăng ký trước, tùy hỗ trợ. Dynamic Client Registration đã bị khuyến cáo ngừng dùng, không phải mặc định cho ví dụ mới. Coi siêu dữ liệu tải về là không đáng tin, chống SSRF và DNS rebinding. |
| Thông tin xác thực phía sau | Không bao giờ chuyển access token MCP của client đến PostgreSQL hay Foundry. Lấy token/thông tin xác thực riêng, đúng phạm vi, cho phía sau. |
| Ranh giới mạng | Dùng TLS, kiểm tra Host và Origin theo danh sách cho phép rõ ràng, từ chối origin không hợp lệ, bảo vệ phân giải DNS và giữ server trên máy ở loopback. Thiếu Origin không phải là đã xác thực. |
| Sự đồng ý và scope | Xin quyền tối thiểu và chỉ xin thêm cho thao tác hiện tại. Proxy cần người dùng đồng ý cho từng client trước khi phân quyền với bên thứ ba. |

Dùng hỗ trợ Streamable HTTP không lưu trạng thái hiện hành của SDK và client giao thức hiện hành. Yêu cầu HTTP gốc cần header định tuyến khớp (`Mcp-Method`, và `Mcp-Name` cho thao tác có tên), siêu dữ liệu phiên bản và Authorization ở mọi yêu cầu. Đừng đưa trở lại bắt tay, mã phiên, endpoint SSE cũ hay thiết lập `logging/setLevel` lâu dài.

Bài này mô tả ranh giới từ xa; ứng dụng không có bộ kiểm tra token hay endpoint đám mây. Hãy kiểm thử việc kết nối với máy chủ phân quyền, gateway và Entra trong bản triển khai thật, gồm cả các trường hợp phải bị từ chối.

## Ghi nhật ký kiểm tra và kiểm chứng

Ghi sự kiện kiểm tra cho người vận hành về lần từ chối quyền, kết quả công cụ, thời lượng và một mã liên kết không nhạy cảm. Giới hạn quyền xem và thời hạn lưu. Đừng ghi bearer token, chuỗi kết nối, đối số đầy đủ, embedding sản phẩm hay dữ liệu khách hàng. Dòng nhật ký là manh mối để điều tra, không chứng minh PostgreSQL đã từ chối truy cập.

Chạy [kiểm thử ngoại tuyến](../solution/README.md#run-without-external-services) cho cửa hàng bị từ chối và việc hủy MRTR. Chạy [kiểm thử cơ sở dữ liệu thật](../solution/README.md#verify-real-postgresql-isolation) cho RLS thật, dùng lại kết nối, rollback và quyền chỉ đọc. Thành phần giả lập chỉ kiểm tra giao ước của ứng dụng; phân tích SQL chỉ kiểm tra cú pháp.

## Bài tập

Lập bảng mối đe dọa gồm: bên gọi công cụ không đáng tin, host bị xâm nhập, mô tả sản phẩm độc hại, lộ thông tin xác thực cơ sở dữ liệu và sai sót về role của người vận hành. Với mỗi mục, xác định cách phòng ngừa, phát hiện, rủi ro còn lại và người chịu trách nhiệm.

Về phân quyền từ xa, thêm kế hoạch kiểm thử các trường hợp: sai audience, token hết hạn, sai issuer, `iss` có nhưng không khớp, thiếu `iss` khi đã khai báo hỗ trợ, Origin không đáng tin, quyền cửa hàng đã thu hồi và dùng mã tham chiếu của tenant khác. Ghi lỗi HTTP/giao thức mong đợi và xác nhận không có lời gọi nào đến phía sau.

Đối chiếu bảng: lộ thông tin xác thực cơ sở dữ liệu khi chạy là rủi ro còn lại, vì chỉ một thiết lập cơ sở dữ liệu không xác thực được cửa hàng. Lời gọi công cụ bị từ chối không được chạm đến repository hay nhà cung cấp.

Khi có sự cố, giới hạn truy cập, giữ bằng chứng đã làm sạch, thu hồi thông tin xác thực/mã tham chiếu bị ảnh hưởng theo quy trình được duyệt, kiểm tra ranh giới tenant và làm theo [chính sách bảo mật](../../SECURITY.md) của kho mã. Đừng công khai chi tiết lỗ hổng chưa được công bố.

## Bạn đã học được gì

Xác thực cho biết ai đang gọi; phân quyền giới hạn thao tác; RLS thêm một lớp kiểm soát ở cơ sở dữ liệu.
[Bài trước: kiến trúc](../01-Architecture/README.md) |
[Bài tiếp theo: thiết lập môi trường](../03-Setup/README.md).
