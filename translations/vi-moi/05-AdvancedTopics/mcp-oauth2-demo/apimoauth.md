# Lập kế hoạch triển khai MCP được bảo vệ bằng OAuth trên Azure

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Azure Container Apps chạy container; Azure API Management (APIM) là gateway đứng trước MCP endpoint của nó.

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Trước tiên hãy học xong [bảo mật ở module 02](../../02-Security/README.md), [bài OAuth trên máy](README.md) và [module 09](../../09-CaseStudy/README.md).
APIM là gateway có thể xác thực và định tuyến yêu cầu trước khi đến backend; nó không thay các kiểm tra quyền của backend. CORS (chia sẻ tài nguyên khác origin) kiểm soát origin trình duyệt nào được đọc phản hồi, không thay cho phân quyền. OpenID Connect (OIDC) là lớp danh tính xây trên OAuth.

> [!IMPORTANT]
> Phụ lục này là danh sách kiểm tra thiết kế, không phải công thức triển khai Azure đã kiểm thử. Demo trên máy, nếu giữ nguyên, chưa sẵn sàng để công khai. Kiểm thử trên máy không chạy Container App, chính sách APIM, nhà cung cấp danh tính bên ngoài hay thông tin xác thực đám mây nào.

## Bạn sẽ học được gì

- Xác định tài nguyên MCP công khai và issuer của máy chủ phân quyền.
- Mô tả những kiểm tra cần có ở gateway và backend.
- Lập kế hoạch kiểm thử nghiệm thu trước khi gọi một bản triển khai là sẵn sàng vận hành.

## Phiên bản dùng và mã nguồn đã kiểm thử

| Thành phần | Phiên bản |
|---|---|
| Đặc tả MCP | 2026-07-28 |
| Java LTS | Temurin 25.0.5.1+2 |
| Maven | 3.9.16 |
| Spring Boot | Xem [pom.xml](../../../../05-AdvancedTopics/mcp-oauth2-demo/pom.xml) |
| Spring AI | 2.1.0 |
| MCP Java SDK | 2.2.0 |
| MCP Inspector | 2.18.0 |
| Node.js cho Inspector | 26.14.0 |

Bắt đầu với [hướng dẫn thiết lập trên máy và Inspector](README.md). Tài liệu tham chiếu là chính mã nguồn, không phải một ví dụ cấu hình thứ hai:

- [Application.java](../../../../05-AdvancedTopics/mcp-oauth2-demo/src/main/java/com/example/mcp/Application.java) đăng ký công cụ chào và danh sách Host/Origin loopback được phép.
- [SecurityConfiguration.java](../../../../05-AdvancedTopics/mcp-oauth2-demo/src/main/java/com/example/mcp/SecurityConfiguration.java) tách bộ lọc của máy chủ phân quyền và máy chủ tài nguyên, công bố siêu dữ liệu tài nguyên được bảo vệ, và kiểm tra issuer, audience cùng scope.
- [application.properties](../../../../05-AdvancedTopics/mcp-oauth2-demo/src/main/resources/application.properties) định nghĩa issuer, tài nguyên và cổng trên máy.
- [OAuthMcpProtocolTest.java](../../../../05-AdvancedTopics/mcp-oauth2-demo/src/test/java/com/example/mcp/OAuthMcpProtocolTest.java) kiểm tra việc cấp token trên máy, siêu dữ liệu, lời gọi MCP có xác thực và các trường hợp kênh truyền từ chối.
- [SecurityConfigurationTest.java](../../../../05-AdvancedTopics/mcp-oauth2-demo/src/test/java/com/example/mcp/SecurityConfigurationTest.java) kiểm tra cấu hình client và từ chối JWT sai issuer hoặc audience.

Các bài kiểm thử đó không chứng minh gateway giữ nguyên hành vi. Bài này không cung cấp chính sách APIM triển khai được.

## Chọn tài nguyên công khai và issuer

**Issuer** xác định máy chủ phân quyền ký token. **Audience của tài nguyên** xác định API mà token được truy cập. Client ID xác định ứng dụng gọi, không phải audience của tài nguyên MCP.

Các giá trị sau chỉ là ví dụ thiết kế, không phải endpoint đã triển khai:

| Thiết lập | Ví dụ | Phải khớp với |
|---|---|---|
| Tài nguyên MCP công khai | `https://mcp.example.com/mcp` | Tham số `resource` của client, audience trong JWT, kiểm tra audience ở APIM và ở backend |
| Issuer của máy chủ phân quyền | `https://login.example.com/tenant` | Siêu dữ liệu nhà cung cấp, issuer trong JWT, cấu hình tin cậy ở APIM và backend |
| Quyền bắt buộc | `mcp.access` | Quyền trong token và quy tắc phân quyền ở cả gateway lẫn backend |
| Siêu dữ liệu tài nguyên được bảo vệ | Một URL HTTPS công khai nêu trong thông báo yêu cầu xác thực của MCP | `resource` trong siêu dữ liệu là tài nguyên MCP công khai; `authorization_servers` nêu issuer tin cậy |

Dùng URI tài nguyên MCP công khai làm audience, kể cả khi APIM gọi backend qua tên host riêng khác. Hãy giữ các giá trị nhất quán, thay vì nới lỏng kiểm tra để chấp nhận client ID hay token của API không liên quan.

Ví dụ dùng client credentials grant trên máy, danh sách client trong bộ nhớ và khóa ký tạo khi khởi động. Đổi `DEMO_OAUTH_ISSUER` hoặc `DEMO_OAUTH_RESOURCE` chỉ đổi địa chỉ demo, không tích hợp nhà cung cấp danh tính bên ngoài, không lưu khóa và không cấu hình sự tin cậy cho hệ thống thật.

Với hệ thống thật, hãy triển khai và kiểm chứng việc tích hợp một máy chủ phân quyền riêng, có xoay vòng khóa bền vững và quản lý thông tin xác thực, trước khi triển khai. Client có người dùng cần OAuth 2.1 authorization code kèm PKCE, kiểm tra issuer trong phản hồi phân quyền, và các yêu cầu đăng ký client hiện hành, ưu tiên CIMD hơn DCR đã bị khuyến cáo ngừng dùng. Demo máy-với-máy không triển khai các luồng tương tác đó. Theo [yêu cầu phân quyền MCP hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).

## Chuẩn bị ranh giới Container App

Dùng một container app độc lập cho server Java này. Chạy trong container không tự thêm hay nâng cấp phân quyền MCP.

1. Build và kiểm chứng dự án trên máy theo [README](README.md), rồi build [Dockerfile](../../../../05-AdvancedTopics/mcp-oauth2-demo/Dockerfile) trong môi trường có Docker. Kiểm thử Maven trên máy không bao gồm việc chạy container.
2. Đặt cổng đích của ingress là **8081**, khớp với ví dụ. Mặc định `SERVER_ADDRESS=127.0.0.1` không truy cập được qua chuyển tiếp cổng của container. Đặt `SERVER_ADDRESS=0.0.0.0` trong container là cần thiết cho ingress, nhưng không làm ứng dụng sẵn sàng để công khai.
3. Giữ bộ kiểm tra header của SDK. Thay danh sách chỉ dành cho máy cục bộ bằng các giá trị Host của backend/gateway và Origin trình duyệt đã được xem xét, ghi rõ, theo cách bố trí bạn chọn. Đừng bỏ kiểm tra hay dùng ký tự đại diện không giới hạn để định tuyến chạy được. Chỉ tin header chuyển tiếp từ gateway bạn kiểm soát.
4. Ưu tiên backend riêng mà APIM truy cập được, hoặc giới hạn ingress của backend trong mạng của gateway. Đừng công khai Container App chỉ để cấu hình gateway dễ hơn.
5. Bắt buộc HTTPS ở ranh giới công khai và kiểm tra chứng chỉ TLS của backend. Lưu thông tin xác thực trong secret được quản lý hoặc Key Vault, không để trong lớp image, câu lệnh hay mã nguồn.
6. Giải quyết việc lưu khóa và tích hợp nhà cung cấp trước khi thêm bản sao. Khóa ký theo từng tiến trình của demo không phải dịch vụ danh tính dùng chung và thay đổi khi khởi động lại.

Về các lựa chọn chạy và ingress được hỗ trợ, xem [MCP trên Container Apps](https://learn.microsoft.com/azure/container-apps/mcp-overview) và [ingress của Container Apps](https://learn.microsoft.com/azure/container-apps/ingress-overview).
<a id="configure-the-apim-boundary"></a>


## Cấu hình ranh giới APIM

Dùng APIM để bảo vệ và định tuyến MCP endpoint HTTP hiện có. Đừng giả định rằng bật tính năng MCP được quản lý sẽ nâng cấp giao thức của backend.

**Kiểm tra ở cả hai ranh giới.** Cấu hình chính sách kiểm tra token phù hợp để xác nhận chữ ký tin cậy, issuer, thời hạn, audience MCP công khai và quyền bắt buộc trước khi định tuyến yêu cầu công cụ. Theo đúng định dạng claim scope hoặc quyền ứng dụng của nhà cung cấp. Giữ kiểm tra JWT và quyền ở backend kể cả khi APIM đã kiểm tra cùng yêu cầu.

Chính sách `validate-jwt` của APIM có thể dùng tài liệu OpenID Connect discovery của nhà cung cấp để tìm khóa ký. Dùng đúng siêu dữ liệu và cấu hình xoay vòng khóa mà nhà cung cấp hỗ trợ. Demo này không bật OIDC discovery: đừng giả định `/.well-known/openid-configuration` tồn tại, và đừng nhầm việc tìm máy chủ phân quyền với siêu dữ liệu tài nguyên được bảo vệ của MCP.

**Giữ cho discovery truy cập được.** Định tuyến siêu dữ liệu tài nguyên được bảo vệ mà không đòi access token, vì client đang đi lấy chính token đó. Giữ nguyên thông báo 401 `WWW-Authenticate` và URL `resource_metadata` của nó. Thông báo và siêu dữ liệu phải chứa URL HTTPS công khai truy cập được, không phải loopback hay địa chỉ container riêng. Nếu APIM từ chối trước khi đến backend, phản hồi 401 của chính APIM phải kèm thông tin siêu dữ liệu phù hợp. Để endpoint discovery và token của máy chủ phân quyền nằm ngoài yêu cầu access token của đường dẫn công cụ MCP; token endpoint vẫn cần xác thực client theo nhà cung cấp.

Demo gộp trên máy dựng thông báo từ issuer cục bộ, vì cả hai vai trò dùng chung một origin. Khi tách máy chủ phân quyền khỏi tài nguyên MCP, phải sửa logic đó và kiểm thử qua gateway; chỉ đổi thuộc tính địa chỉ là không đủ.

**Giữ nguyên giao thức.** Chuyển tiếp POST `/mcp`, phần thân JSON gồm `_meta` của từng yêu cầu, `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name` và các header thỏa thuận nội dung bắt buộc. Giữ lỗi JSON-RPC và phản hồi POST dạng luồng, không thay bằng trang HTML đăng nhập, không giữ tiến độ lại đến khi xong, không đặt thời gian chờ không phù hợp. Đừng thêm bắt tay khi khởi động, header phiên hay kênh GET tiếp nối được. Đừng lưu đệm dùng chung kết quả MCP đã xác thực giữa các bên gọi.

**Không chuyển token không liên quan.** Cùng một bearer token gắn với tài nguyên MCP có thể đi qua APIM đến chính backend MCP đó, nơi nó được kiểm tra lại. Đó là gateway chuyển tiếp cho một tài nguyên logic, không phải cho phép nhận token của API khác hay chuyển nó đến dịch vụ phía sau. Với lời gọi phía sau, hãy lấy thông tin xác thực riêng, được cấp quyền và đúng đích. Không bao giờ tắt kiểm tra ở backend hay thay kiểm tra audience chỉ để token được chấp nhận.

Xem [bảo vệ truy cập MCP trong APIM](https://learn.microsoft.com/azure/api-management/secure-mcp-servers) và [tài liệu chính sách validate-jwt](https://learn.microsoft.com/azure/api-management/validate-jwt-policy).

## Danh sách nghiệm thu khi triển khai

Chạy các kiểm tra sau trên gateway công khai, ghi lại lệnh và kết quả thật trước khi nói bản triển khai đã hoạt động:

- Thiếu token thì trả 401 kèm thông tin siêu dữ liệu truy cập được; siêu dữ liệu nêu đúng tài nguyên công khai và issuer tin cậy.
- Sai issuer, audience, quyền, token hết hạn và chữ ký không hợp lệ đều bị cả APIM lẫn backend từ chối. Không có đường vòng nào bỏ qua kiểm tra.
- Client giao thức hiện hành được cấp quyền tìm hiểu được server, liệt kê và gọi `hello`, và nhận đúng lời chào qua APIM.
- Phản hồi gốc giữ `resultType`; phiên bản không hỗ trợ bị từ chối; bảo vệ Origin/Host và quy tắc chỉ nhận POST vẫn có hiệu lực.
- Nếu dùng luồng, tiến độ và kết thúc được giữ nguyên. Lưu đệm, CORS, chính sách lỗi và thời gian chờ của gateway không làm đổi giao ước MCP.
- Thử khởi động lại, xoay vòng khóa ký và nhiều bản sao vẫn giữ đúng cách phân quyền, không để lộ token trong nhật ký.

Kết quả Java và Inspector trên máy chỉ áp dụng cho ví dụ trên máy, không chứng minh hành vi trên Azure. Hãy kiểm chứng tài nguyên Azure, định tuyến, chính sách, sự tin cậy với nhà cung cấp và chi phí trên bản triển khai của chính bạn.

## Tự kiểm tra và bước tiếp theo

Nếu gateway đã kiểm tra token, backend có được bỏ kiểm tra audience và quyền của mình không? Không. Hãy áp dụng và kiểm chứng phân quyền ở cả hai ranh giới. Phụ lục này là bài tập thiết kế, không phải công thức triển khai. Quay lại [mục lục chủ đề nâng cao](../README.md) để chọn chủ đề khác của giai đoạn 5.
