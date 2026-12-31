# Lời chào MCP được bảo vệ bằng OAuth

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Java 25 LTS (Temurin 25.0.5.1+2), Maven 3.9.16, Spring AI 2.1.0 và MCP Java SDK 2.2.0. Xem phiên bản Spring Boot trong [pom.xml](../../../../05-AdvancedTopics/mcp-oauth2-demo/pom.xml).

**Giai đoạn 3 · Trung cấp · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Trước tiên hãy học xong [bảo mật ở module 02](../../02-Security/README.md) và [xác thực đơn giản](../../03-GettingStarted/11-simple-auth/README.md).

OAuth cho phép client lấy access token để dùng một tài nguyên được bảo vệ. Ở đây tài nguyên là MCP endpoint, và audience của token xác định endpoint đó. Ví dụ dùng client credentials grant cho một chương trình hoạt động với tư cách chính nó, không minh họa người dùng đăng nhập. Access token là JSON Web Token (JWT): một tập claim có chữ ký, gồm issuer, audience dự kiến và quyền. Scope là tên một quyền mà client yêu cầu.

**Issuer** là máy chủ phân quyền cấp token. **Bearer token** được client đưa ra để truy cập đúng tài nguyên, nên phải giữ bí mật. Siêu dữ liệu tài nguyên được bảo vệ cho client biết tài nguyên nào được bảo vệ và tìm máy chủ phân quyền ở đâu.

> [!WARNING]
> Đây là ví dụ học tập máy-với-máy chạy trên máy bạn, không phải nhà cung cấp danh tính cho hệ thống thật. Client và token lưu trong bộ nhớ, khóa ký thay đổi mỗi lần khởi động. Không bao giờ triển khai client secret dùng chung hoặc nằm trong mã nguồn.

## Bạn sẽ học được gì

- Cấp access token bằng OAuth client credentials grant.
- Tìm siêu dữ liệu tài nguyên được bảo vệ theo RFC 9728.
- Xin token cho tài nguyên MCP bằng tham số `resource` của RFC 8707.
- Kiểm tra issuer, audience và scope `mcp.access` của JWT ở yêu cầu MCP.
- Gọi một công cụ MCP thật bằng SDK chính thức và xác thực bearer.

Công cụ MCP `hello` có tại `/mcp`. Không có phiên hay bắt tay khi khởi động. SDK cung cấp siêu dữ liệu và header HTTP cho từng yêu cầu.

## Thiết lập

Mở PowerShell trong `05-AdvancedTopics\mcp-oauth2-demo`. Đặt `OAUTH_CLIENT_SECRET` là một giá trị riêng trên máy, không để trong mã nguồn hay lịch sử lệnh. Nhập giá trị khi được hỏi:

```powershell
$secret = Read-Host "Local client secret" -AsSecureString
$env:OAUTH_CLIENT_SECRET = [System.Net.NetworkCredential]::new("", $secret).Password
```

`.env.example` liệt kê các thiết lập; Spring Boot không tự nạp tệp `.env`.

```powershell
mvn clean verify
```

Các bài kiểm thử tự cung cấp secret tạm thời, khởi động ở cổng ngẫu nhiên trên máy, lấy token, rồi dùng SDK chính thức để tìm hiểu và gọi công cụ chào. Không dùng thông tin xác thực Azure hay nhà cung cấp phân quyền bên ngoài. Build phải kết thúc bằng `BUILD SUCCESS`. Nếu không tìm thấy Maven hoặc Java, cài các phiên bản ở trên và mở lại terminal; nếu build lỗi, đọc lỗi Maven đầu tiên trước khi chạy lệnh khởi động server.

## Chạy trên máy

Từ thư mục này, khi đã đặt `OAUTH_CLIENT_SECRET`:

```powershell
mvn spring-boot:run
```

Dịch vụ lắng nghe ở `127.0.0.1:8081`. Kênh MCP chỉ cho phép header Host và Origin loopback. Thiếu bearer token sẽ nhận 401 kèm `WWW-Authenticate` trỏ đến siêu dữ liệu tài nguyên được bảo vệ:

```powershell
curl.exe -i http://127.0.0.1:8081/mcp
curl.exe http://127.0.0.1:8081/.well-known/oauth-protected-resource
```

Trong terminal PowerShell khác, đặt cùng `OAUTH_CLIENT_SECRET`, rồi xin token mà không ghi ra tệp:

```powershell
$credentials = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("mcp-client:$env:OAUTH_CLIENT_SECRET"))
$response = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8081/oauth2/token `
    -Headers @{ Authorization = "Basic $credentials" } `
    -Body @{ grant_type = "client_credentials"; scope = "mcp.access"; resource = "http://127.0.0.1:8081/mcp" }
$token = $response.access_token
```

Máy chủ phân quyền từ chối khi thiếu hoặc sai tham số chỉ định tài nguyên. Máy chủ tài nguyên chỉ chấp nhận JWT ký bằng khóa của demo này, với issuer đã cấu hình, audience là tài nguyên MCP và scope bắt buộc.

`OAuthMcpProtocolTest.java` minh họa cách gắn token vào mọi yêu cầu của SDK chính thức:

```java
var transport = HttpClientMcpTransport.builder(base + "/mcp")
        .requestCustomizer(McpHttpRequestCustomizer.fromSync(
                (request, headers, context) -> headers.set("Authorization", "Bearer " + token)))
        .build();
```

Gọi `client.discover()`, `client.tools().list()`, rồi `client.tool("hello").arguments(Map.of()).call()`. Lời chào là `Hello from MCP OAuth2 Demo!`, kết quả công cụ có `resultType: "complete"`. Không có tài nguyên và prompt nào.

Với cùng `$token` trong bộ nhớ, kiểm tra lời chào qua Inspector. Bước tự chọn này cần Node.js **26.14.0** và mạng để tải đúng gói Inspector:

```powershell
npx @modelcontextprotocol/inspector@2.18.0 --cli http://127.0.0.1:8081/mcp --transport http --protocol-era modern --connect-timeout 15000 --stored-auth-only --method tools/call --tool-name hello --header "Authorization: Bearer $token"
```

Truyền rõ thời kỳ giao thức, và không để token trong tệp hay hệ thống quản lý mã nguồn. `--stored-auth-only` ngăn việc bật đăng nhập ngoài ý muốn; lệnh này cung cấp trực tiếp bearer token thay vì dùng OAuth qua trình duyệt. Kết quả mong đợi là `Hello from MCP OAuth2 Demo!` trong kết quả công cụ đã hoàn tất. Nếu nhận 401, kiểm tra server đang chạy, cả hai terminal dùng cùng secret, và token được xin cho `http://127.0.0.1:8081/mcp`. Khi xong, dừng server bằng Ctrl+C.

## Tự kiểm tra

Vì sao access token của một API khác không dùng được ở đây? Server so audience của token với tài nguyên MCP của chính nó. Ví dụ trên máy kiểm chứng ranh giới đó, không tạo ra dịch vụ danh tính cho hệ thống thật.

## Container

```powershell
docker build -t mcp-oauth2-demo .
docker run --rm -p 127.0.0.1:8081:8081 -e SERVER_ADDRESS=0.0.0.0 -e OAUTH_CLIENT_SECRET mcp-oauth2-demo
```

Container dùng Java 25. Cổng công bố trên máy vẫn chỉ là loopback. Việc chạy container tách riêng với kiểm thử Maven. Chạy trong terminal vẫn còn `OAUTH_CLIENT_SECRET`, và dừng bằng Ctrl+C.

Sau khi làm phần trên máy hoặc phần container tự chọn, xóa các biến và thiết lập môi trường trong từng terminal PowerShell:

```powershell
Remove-Variable secret, credentials, response, token -ErrorAction SilentlyContinue
Remove-Item Env:\OAUTH_CLIENT_SECRET -ErrorAction SilentlyContinue
```

## Hệ thống thật và đăng nhập tương tác

Với client có người dùng, hãy dùng máy chủ phân quyền OAuth 2.1 bên ngoài với authorization code kèm PKCE, kiểm tra issuer, khóa bền vững, token ngắn hạn gắn với tài nguyên và thông tin xác thực được quản lý. Client credentials grant trong ví dụ này không có đăng nhập qua trình duyệt, PKCE, CIMD hay DCR. Dynamic Client Registration (DCR) đăng ký client với máy chủ phân quyền. Demo này không chuyển token của nhà cung cấp mô hình đến MCP server. PKCE gắn authorization code với client đã yêu cầu nó; phương thức S256 tạo thử thách bằng hàm băm SHA-256. CIMD (Client ID Metadata Documents) mô tả client bằng siêu dữ liệu công bố. [Bài Entra](../mcp-security-entra/README.md) giải thích kỹ hơn luồng tương tác.

Nếu đổi địa chỉ trên máy, cấu hình `DEMO_OAUTH_ISSUER` và `DEMO_OAUTH_RESOURCE` nhất quán với yêu cầu token và siêu dữ liệu, và xem lại danh sách cho phép của HTTP. Đừng công khai máy chủ phân quyền trong tiến trình này như dịch vụ thật. Entra ID thật, nhà cung cấp bên ngoài, triển khai Azure và container vẫn cần thông tin xác thực và phải kiểm chứng riêng.

Xem [yêu cầu phân quyền hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).

## Học tiếp

**Bài trước:** [xác thực đơn giản](../../03-GettingStarted/11-simple-auth/README.md) ·
**Bài tiếp theo:** [Microsoft Entra ID và phân quyền MCP](../mcp-security-entra/README.md).
[Thiết kế triển khai trên Azure](./apimoauth.md) là phần nâng cao tự chọn để xem lại sau.
