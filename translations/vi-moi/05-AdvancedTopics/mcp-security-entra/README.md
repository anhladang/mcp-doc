# Microsoft Entra ID và phân quyền MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Các bài tập Python trên máy dùng Python **3.13.17**, `mcp` **2.3.0** và `azure-identity` **1.27.0**. [Ví dụ Java được bảo vệ](../mcp-oauth2-demo/README.md) dùng Java **25.0.5.1+2**, Spring AI **2.1.0** và MCP Java SDK **2.2.0**.

**Giai đoạn 3 · Trung cấp · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Trước tiên hãy học xong [bảo mật ở module 02](../../02-Security/README.md), [xác thực đơn giản](../../03-GettingStarted/11-simple-auth/README.md) và [bài OAuth trên máy](../mcp-oauth2-demo/README.md).

Microsoft Entra ID là nhà cung cấp danh tính. Nó cấp token mà một MCP server được cấu hình riêng có thể kiểm tra; chỉ đăng ký ứng dụng thì chưa bảo vệ được endpoint.

Luồng dưới đây dùng các thuật ngữ sau:

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Issuer | Máy chủ phân quyền đã cấp token |
| Audience | Tài nguyên mà token dành cho |
| Scope hoặc role | Quyền được yêu cầu hoặc được cấp cho một thao tác |
| JWT | JSON Web Token, chứa các claim có chữ ký như issuer và audience |
| OIDC | OpenID Connect, lớp danh tính xây trên OAuth |
| SSRF | Giả mạo yêu cầu phía server: server bị lừa truy cập một đích ngoài ý muốn |
| PKCE | Proof Key for Code Exchange, gắn authorization code với client đã yêu cầu nó |
| CIMD | Client ID Metadata Documents, cách công bố thông tin đăng ký client |
| DCR | Dynamic Client Registration, cơ chế đăng ký đã bị khuyến cáo ngừng dùng trong đặc tả MCP hiện hành |

## Mục tiêu bài học

- Phân biệt OAuth client loại public và confidential với MCP server.
- Lập kế hoạch đăng ký Entra cho một tài nguyên MCP từ xa.
- Kiểm tra audience, issuer, scope và role ứng dụng ở mỗi thao tác.
- Tách phân quyền MCP khỏi thông tin xác thực Foundry phía sau.
- Kiểm thử ranh giới phân quyền trên máy trước khi triển khai cần thông tin xác thực thật.

## Vai trò và luồng xử lý

MCP server là tài nguyên được bảo vệ. MCP client lấy access token cho tài nguyên đó. Entra ID là nhà cung cấp danh tính và phân quyền bên ngoài; mô hình không phải thành phần nào trong số này.

Ứng dụng máy tính hoặc trình duyệt thường là **public client**, dù MCP server của nó chạy trên máy hay từ xa. Nó không thể giữ client secret an toàn. Dịch vụ chạy nền có thông tin xác thực được bảo vệ là **confidential client**. Vị trí của server không quyết định loại client.

Với HTTP client có người dùng:

1. Đọc phản hồi 401 của server và Protected Resource Metadata theo RFC 9728.
2. Tìm máy chủ phân quyền đã chọn qua siêu dữ liệu OAuth/OIDC đã kiểm tra.
3. Dùng client đăng ký trước, hoặc CIMD nếu nhà cung cấp hỗ trợ.
4. Xin authorization code kèm PKCE S256, có bảo vệ bằng state và tham số `resource` của RFC 8707 cho tài nguyên MCP này.
5. Trước khi đổi code, so chính xác `iss` (nếu có) trong phản hồi phân quyền với issuer đã ghi nhận. Nếu siêu dữ liệu khai báo hỗ trợ issuer, từ chối cả khi thiếu `iss`.
6. Gửi cùng tham số tài nguyên trong yêu cầu token.
7. Gửi access token gắn với audience ở mọi yêu cầu HTTP của MCP.

Đừng chuẩn hóa issuer trong phản hồi phân quyền trước khi so sánh. Lưu thông tin xác thực theo máy chủ phân quyền đã cấp, không chỉ theo tên hiển thị của server. DCR đã bị khuyến cáo ngừng dùng; nếu còn duy trì để tương thích, hãy dùng đúng `application_type` và gắn đăng ký với issuer.

Việc đăng ký ứng dụng Entra và các tham số token được hỗ trợ tùy thuộc tenant và luồng bạn chọn. Hãy kiểm chứng tích hợp theo hướng dẫn Entra và MCP hiện hành; đừng nói là tuân thủ giao thức chỉ vì một OAuth bearer token thông thường chạy được.

## Cấu hình tài nguyên từ xa một cách có chủ đích

Đăng ký một ứng dụng tài nguyên và cung cấp các quyền ủy quyền phạm vi hẹp và/hoặc role ứng dụng. Đăng ký client riêng, đúng loại public/confidential và redirect URI chính xác. Dùng issuer tin cậy riêng của tenant, trừ khi bạn đã triển khai và kiểm thử rõ ràng chính sách tin cậy nhiều tenant.

Máy chủ tài nguyên phải kiểm tra chữ ký JWT bằng khóa tin cậy của issuer, issuer, audience mong đợi, các claim thời gian, và scope hoặc role mà từng công cụ yêu cầu. Chấp nhận mọi token từ một tenant quen thuộc là không đủ. Lưu đệm khóa an toàn và hỗ trợ xoay vòng; đừng tắt kiểm tra chữ ký hay thời hạn khi không tải được siêu dữ liệu.

Công bố đúng siêu dữ liệu tài nguyên được bảo vệ và phản hồi 401 hữu ích qua ứng dụng MCP hoặc gateway. Chỉ đăng ký ứng dụng Entra không tự công bố siêu dữ liệu RFC 9728 cho MCP endpoint của bạn.

## Kiểm soát ở kênh truyền và ứng dụng

Phục vụ endpoint từ xa qua HTTPS. Với HTTP trên máy, lắng nghe ở `127.0.0.1` và kiểm tra Host, Origin theo danh sách cho phép rõ ràng để giảm nguy cơ DNS rebinding. Coi việc tải siêu dữ liệu OAuth/CIMD là ranh giới SSRF, gồm cả kiểm tra chuyển hướng và phân giải DNS lại.

Đừng chuyển token Foundry hay Graph nhận được đến MCP, hay chuyển nguyên token MCP đến tài nguyên phía sau. Hãy lấy thông tin xác thực riêng, có cấp quyền, cho phía sau. Nếu đóng vai trò OAuth proxy, bắt buộc người dùng đồng ý cho từng client trước luồng phía trên; cookie đồng ý có sẵn của nhà cung cấp là không đủ.

MCP không lưu trạng thái: siêu dữ liệu client không phải danh tính. Khi ứng dụng lưu trạng thái giữa các yêu cầu, hãy gắn quyền truy cập với bên gọi đã xác thực và kiểm tra lại quyền ở mỗi lần dùng. [Danh sách kiểm tra bảo mật](../mcp-security/README.md) ở giai đoạn 5 tìm hiểu kỹ hơn về mã tham chiếu và yêu cầu nhiều lượt.

## Thực hành ranh giới phân quyền

Dùng [lời chào MCP được bảo vệ bằng OAuth](../mcp-oauth2-demo/README.md) để học về siêu dữ liệu, token gắn với tài nguyên, kiểm tra issuer/audience và lời gọi công cụ giao thức mới. Máy chủ phân quyền trong tiến trình của nó là thành phần học tập máy-với-máy, **không phải Entra ID**, và không triển khai PKCE qua trình duyệt hay CIMD.

[Cầu nối Foundry](../../../../05-AdvancedTopics/mcp-foundry-agent-integration/foundry_bridge.py) dùng `DefaultAzureCredential` cho kết nối đám mây riêng và MCP client chính thức giao thức mới cho tiến trình con trên máy. Kiểm thử của nó giả lập Foundry và kiểm tra ranh giới phê duyệt cùng dọn dẹp mà không cần thông tin xác thực.

Bài tập trên máy không bao gồm đăng nhập Entra thật, sự đồng ý của tenant, tìm máy chủ phân quyền bên ngoài hay triển khai Azure. Những phần đó cần tenant và tài nguyên đã cấu hình. Hãy hoàn thành các kiểm thử đó trước khi nói bản triển khai được bảo vệ bằng Entra ID.

## Bài tập

Ghi lại issuer dự kiến, URI/audience của tài nguyên MCP, scope ủy quyền hoặc role ứng dụng, redirect URI và loại client. Kiểm thử sai issuer, sai audience, token hết hạn, thiếu scope, siêu dữ liệu bị đổi và người dùng từ chối đồng ý. Không bao giờ dán token thật vào mã nguồn, notebook, dữ liệu kiểm thử hay nội dung issue.

Để kiểm tra trên máy, chạy lại lệnh `mvn clean verify` của ví dụ OAuth. Các bài kiểm thử phải kết thúc bằng `BUILD SUCCESS` và minh họa phân quyền gắn với tài nguyên mà không cần tenant Entra. Nếu thất bại, dùng lỗi Maven và các bước xử lý trong bài OAuth trước khi tiếp tục.

## Tự kiểm tra

Token hợp lệ từ tenant của bạn có tự động được phép dùng mọi công cụ MCP không? Không. Server còn phải kiểm tra audience dự kiến và scope hoặc role cần cho từng thao tác. Bài tập trên máy không kiểm chứng một bản triển khai Entra thật.

## Tài liệu tham khảo

- [Phân quyền MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Thực hành bảo mật MCP tốt nhất](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)
- [Nền tảng danh tính Microsoft](https://learn.microsoft.com/entra/identity-platform/)
- [Xác thực Entra cho Foundry](https://learn.microsoft.com/azure/foundry/foundry-models/how-to/configure-entra-id)

## Học tiếp

**Bài trước:** [OAuth](../mcp-oauth2-demo/README.md) ·
**Bài tiếp theo:** [kiểm thử bản triển khai MCP](../../03-GettingStarted/08-testing/README.md), rồi đến triển khai.
Xem lại [tích hợp tác nhân Foundry](../mcp-foundry-agent-integration/README.md) ở giai đoạn 5.
