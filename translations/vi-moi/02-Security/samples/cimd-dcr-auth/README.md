# Ví dụ phân quyền với CIMD

Bài học này dựa trên [đặc tả MCP 2026-07-28][mcp-spec].

[mcp-spec]: https://modelcontextprotocol.io/specification/2026-07-28/

**Bài thực hành nâng cao, tự chọn. Thời gian dự kiến:** 60–120 phút, chưa tính thiết lập, tải xuống, cấu hình nhà cung cấp và tạo tài nguyên đám mây. Hãy học xong [bài Bảo mật](../../README.md), [xác thực đơn giản](../../../03-GettingStarted/11-simple-auth/README.md) và [bài OAuth](../../../05-AdvancedTopics/mcp-oauth2-demo/README.md) trước. Bài thực hành cần một nhà cung cấp phân quyền bên ngoài tương thích và một endpoint HTTPS công khai. Các bài kiểm thử chạy trên máy thì không cần. Phần [thuật ngữ nâng cao](../../README.md#terms-for-the-advanced-references) giải thích JWT, PKCE và các khái niệm phân quyền liên quan.

Ví dụ TypeScript này so sánh hai cách để OAuth client có được danh tính trước khi truy cập một MCP server được bảo vệ:

- **Client ID Metadata Documents (CIMD)** dùng một URL HTTPS ổn định làm `client_id`. Đây là cách được ưu tiên khi client và máy chủ phân quyền chưa có quan hệ từ trước.
- **Dynamic Client Registration (DCR)** yêu cầu máy chủ phân quyền cấp một client ID dạng chuỗi không mang ý nghĩa trong lúc chạy. MCP `2026-07-28` chỉ giữ DCR để tương thích ngược.

Ví dụ dùng bản ổn định MCP TypeScript SDK v2 và mô hình yêu cầu không lưu trạng thái của MCP `2026-07-28`. Nó được thiết kế để làm việc với máy chủ phân quyền OAuth 2.1/OpenID Connect bên ngoài như Auth0. MCP server ở đây là resource server: nó kiểm tra access token nhưng không xác thực người dùng và không cấp token.

**Phiên bản đích:** [MCP `2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28/), các gói TypeScript server/client/core **2.4.0**, Node adapter **2.1.2** và Express adapter **2.0.2**. Server từ chối lưu lượng theo giao thức cũ. Client kiểm thử cố định phiên bản, không bật tự động chuyển về giao thức cũ. Hãy làm theo [các yêu cầu phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [thực hành bảo mật tốt nhất](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices).

## Mục tiêu bài học

Làm xong ví dụ này, bạn có thể:

- Giải thích vì sao CIMD được ưu tiên hơn DCR cho MCP client mới.
- Công bố một tài liệu CIMD hợp lệ cho native client công khai.
- Cấu hình MCP resource server cho OAuth discovery và kiểm tra JWT.
- Thử cả CIMD và DCR với cùng một MCP server và máy chủ phân quyền.
- Áp dụng scope OAuth bên trong một công cụ MCP.
- Phân biệt trách nhiệm của client, resource server và máy chủ phân quyền.

## Kiến trúc

```mermaid
flowchart LR
    Client[MCP Inspector or client]
    CIMD[HTTPS client metadata document]
    AS[OAuth authorization server]
    MCP[MCP resource server]

    Client -->|CIMD: URL client_id| AS
    AS -->|fetch and validate| CIMD
    Client -->|DCR fallback: POST registration_endpoint| AS
    AS -->|access token| Client
    Client -->|Bearer token and MCP request| MCP
    MCP -->|discover keys and validate token| AS
```

Máy chủ phân quyền chọn và kiểm tra cơ chế đăng ký. MCP server chỉ thấy claim `client_id` đã được xác minh. Một URL HTTPS có phần đường dẫn trông giống định danh CIMD, nhưng không chứng minh nhà cung cấp đã kiểm tra tài liệu siêu dữ liệu. Tương tự, một ID không mang ý nghĩa cũng chưa đủ để kết luận là DCR, vì client đăng ký trước cũng có thể dùng ID như vậy. Thiết lập tự chọn `DCR_CLIENT_ID_PREFIX` cung cấp một gợi ý riêng theo nhà cung cấp để phục vụ minh họa.
<a id="registration-priority"></a>


## Thứ tự ưu tiên khi đăng ký

MCP client hỗ trợ mọi cơ chế nên theo thứ tự này:

1. Dùng thông tin client đã đăng ký trước nếu có sẵn.
2. Dùng CIMD khi máy chủ phân quyền công bố `client_id_metadata_document_supported: true`.
3. Chỉ dùng DCR làm phương án dự phòng khi máy chủ công bố `registration_endpoint`.
4. Hỏi người dùng thông tin client đã đăng ký trước khi không dùng được cách nào ở trên.

## Cấu trúc dự án

```text
src/
  config.ts          Environment validation
  app.ts             Protected HTTP application and modern-only handler
  dcr.ts             DCR compatibility request
  mcp.ts             MCP tools and scope checks
  oauth.ts           Authorization metadata and JWT verification
  register-dcr.ts    DCR command-line helper
  registration.ts    CIMD document and mechanism classification
  server.ts          Express, OAuth discovery, and MCP endpoint
test/
  dcr.test.ts
  oauth.test.ts
  registration.test.ts
  server.test.ts
  flow.test.ts       Local authorization-code/PKCE exchange through the SDK
  fixture.ts         Isolated test issuer, keys, and resource server
  inspector.test.ts  Optional real Inspector CLI integration
```

## Chuẩn bị

- Node.js **26.14.0 LTS** trở lên. Các script dùng `--env-file` và `--import`.
- Một máy chủ phân quyền OAuth 2.1/OpenID Connect hỗ trợ:
  - Luồng authorization code với PKCE S256.
  - OAuth Protected Resource Metadata và Resource Indicators.
  - Access token dạng JWT và một endpoint JWKS.
  - CIMD, và thêm DCR nếu bạn muốn so sánh với phương án dự phòng cũ.
- MCP Inspector **2.18.0** hoặc một client khác hỗ trợ rõ ràng MCP `2026-07-28`.
- Một URL HTTPS công khai cho tài liệu CIMD. Trong bài thực hành, dùng tunnel phát triển là được. Khi vận hành thực tế, hãy dùng tên miền ổn định.

## Cài đặt và kiểm thử

Từ thư mục gốc của kho mã, vào thư mục ví dụ:

```bash
cd 02-Security/samples/cimd-dcr-auth
```

Trong PowerShell, dùng `cd 02-Security\samples\cimd-dcr-auth`. Sau đó chạy:

```bash
npm ci
npm run build
npm test
```

Bộ kiểm thử dùng khóa ký tạm thời trên máy, một issuer thử nghiệm ở địa chỉ loopback, và cùng ứng dụng HTTP cùng bộ kiểm tra JWT mà `npm start` sử dụng. Bạn không cần tài khoản máy chủ phân quyền. Nếu thành công, không có ca nào thất bại. Bộ kiểm thử bao gồm:

- Cấu trúc tài liệu CIMD và ràng buộc về URL.
- Phân loại trung thực client ID dạng URL và dạng không mang ý nghĩa.
- Xử lý yêu cầu và phản hồi DCR.
- Từ chối endpoint DCR không an toàn nằm ngoài loopback.
- Kiểm tra chữ ký, issuer, audience, thời hạn, client ID và scope của JWT.
- Discovery và cả hai công cụ qua HTTP thật, không có bắt tay hay header phiên.
- `resultType`, thông tin lưu đệm riêng tư, các header HTTP bắt buộc và lỗi `-32022`.
- Kiểm tra Host/Origin, phân tích Bearer, từ chối token và nâng scope với HTTP `403`.
- Đổi authorization code với S256, có `resource` theo RFC 8707 và thông tin xác thực lưu theo issuer, dùng client của SDK chính thức. Môi trường thử mô phỏng sự đồng ý của người dùng. Đây không phải bài thử đăng nhập tương tác bằng trình duyệt hay với nhà cung cấp thật.
- Các bước kiểm tra RFC 9207 trước khi đổi mã, gồm trường hợp có `iss` dù server không công bố và trường hợp thiếu `iss` khi server có công bố hỗ trợ.
- Đăng ký mới sau khi chọn máy chủ phân quyền khác.

Môi trường thử không tải URL CIMD công khai và không triển khai một máy chủ phân quyền dùng cho thực tế. Bạn vẫn phải tự kiểm chứng việc đặt tài liệu trên HTTPS công khai, bước xin đồng ý, việc kiểm tra CIMD, chính sách refresh token và cấu hình trang quản trị của nhà cung cấp.

### Tích hợp Inspector

Đặt `INSPECTOR_CLI` thành đường dẫn tuyệt đối đến tệp khởi chạy CLI của Inspector 2.18.0 (đã cài hoặc tự build từ mã nguồn), rồi chạy:

```powershell
$env:INSPECTOR_CLI = "C:\path\to\inspector\clients\cli\build\index.js"
npm run test:inspector
```

Lệnh này khởi động các dịch vụ loopback riêng biệt, chạy Inspector thật với `--transport http --protocol-era modern --connect-timeout 15000`, liệt kê công cụ, gọi cả hai công cụ bằng một JWT thử nghiệm đã xác minh rồi tắt mọi thứ. Nó không dùng trạng thái OAuth bạn đã lưu.

## Cấu hình máy chủ phân quyền

Tên thiết lập cụ thể khác nhau theo nhà cung cấp. Hãy cấu hình các khả năng sau:

1. Tạo một API hoặc resource server có định danh khớp chính xác với URL MCP của bạn, kể cả `/mcp`, ví dụ `http://127.0.0.1:3001/mcp`.
2. Dùng access token RS256 và có claim `client_id` hoặc `azp`.
3. Thêm quyền hoặc scope `tool:greet`.
4. Bật luồng authorization code với PKCE S256 cho native client công khai.
5. Bật Client ID Metadata Documents.
6. Chỉ để so sánh, bật Dynamic Client Registration.
7. Bảo đảm siêu dữ liệu của máy chủ phân quyền công bố:
   - `issuer`
   - `authorization_endpoint`
   - `token_endpoint`
   - `jwks_uri`
   - `client_id_metadata_document_supported: true`
   - `registration_endpoint` khi bật DCR
   - `code_challenge_methods_supported: ["S256"]`
   - `authorization_response_iss_parameter_supported: true` khi phản hồi có `iss` theo RFC 9207

### Ví dụ với Auth0

Với Auth0, bật Client ID Metadata Document Registration, OIDC Dynamic Application Registration và Resource Parameter compatibility. Tạo một API có định danh đúng bằng URL MCP rồi thêm quyền `tool:greet`. Cho phép người dùng thử nghiệm và các client bên thứ ba xin quyền đó.

Trang quản trị và tính năng của nhà cung cấp thay đổi theo thời gian. Hãy xem tài liệu của họ trước khi dùng các thiết lập này ngoài bài thực hành.

## Cấu hình ví dụ

Tạo `.env` từ tệp mẫu:

```powershell
Copy-Item .env.example .env
```

Với shell tương thích bash:

```bash
cp .env.example .env
```

Đặt các giá trị sau:

```dotenv
MCP_SERVER_URL=http://127.0.0.1:3001/mcp
AUTHORIZATION_SERVER_ISSUER=https://your-tenant.example.com/
AUTHORIZATION_SERVER_METADATA_URL=https://your-tenant.example.com/.well-known/openid-configuration
CLIENT_METADATA_URL=https://your-public-host.example.com/client-metadata.json
OAUTH_REDIRECT_URIS=http://127.0.0.1:6274/oauth/callback
DCR_CLIENT_ID_PREFIX=tpc_
```

Những chi tiết quan trọng:

- `AUTHORIZATION_SERVER_ISSUER` phải khớp chính xác với `issuer` trong siêu dữ liệu của máy chủ phân quyền, kể cả dấu gạch chéo cuối nếu có.
- `MCP_SERVER_URL` phải khớp với audience của access token.
- `CLIENT_METADATA_URL` phải dùng HTTPS, có đường dẫn khác thư mục gốc và là URL công khai trả về tài liệu siêu dữ liệu. Chuỗi truy vấn và phần `#` bị từ chối để địa chỉ và `client_id` luôn giống hệt nhau.
- `OAUTH_REDIRECT_URIS` là danh sách cho phép, phân cách bằng dấu phẩy. Mặc định là callback loopback của MCP Inspector.
- `DCR_CLIENT_ID_PREFIX` là tự chọn và tùy nhà cung cấp. Để trống nếu nhà cung cấp không có tiền tố DCR đáng tin cậy.

## Công bố tài liệu CIMD

Mở một tunnel chuyển tiếp địa chỉ HTTPS công khai đến `127.0.0.1:3001`. Đặt `CLIENT_METADATA_URL` là địa chỉ đó nối thêm `/client-metadata.json`, rồi chạy:

```bash
npm run build
npm start
```

Kiểm tra cả hai tài liệu discovery:

```bash
curl http://127.0.0.1:3001/health
curl http://127.0.0.1:3001/client-metadata.json
curl http://127.0.0.1:3001/.well-known/oauth-protected-resource/mcp
```

Endpoint kiểm tra tình trạng trả về `{"status":"ok"}`, các endpoint siêu dữ liệu trả về JSON. Đối chiếu `client_id` trong siêu dữ liệu client và định danh tài nguyên trong protected resource metadata với các URL bạn đã cấu hình.

`client_id` mà URL siêu dữ liệu HTTPS công khai trả về phải giống hệt URL đó đến từng byte. Máy chủ phân quyền phải kiểm tra tài liệu và URI chuyển hướng trong đó trước khi cấp token.

> [!NOTE]
> Để bài thực hành gọn nhẹ, ví dụ đặt tài liệu client và MCP resource server trong cùng một tiến trình. Khi vận hành thực tế, MCP client tự sở hữu và đặt tài liệu CIMD của mình, độc lập với resource server.

## So sánh CIMD và DCR

Khởi động MCP Inspector:

```bash
npx @modelcontextprotocol/inspector@2.18.0
```

Dùng Streamable HTTP và kết nối đến `http://127.0.0.1:3001/mcp`. Dùng Inspector 2.18.0 ở chế độ giao thức **modern**, đừng chọn tự động chuyển về giao thức cũ. Nếu registry chưa có bản 2.18.0, dùng [mã nguồn của bản phát hành chính thức](https://github.com/modelcontextprotocol/inspector/releases/tag/2.18.0) thay vì một Inspector cũ hơn.

### CIMD (cách được ưu tiên)

1. Nhập `CLIENT_METADATA_URL` công khai vào ô OAuth Client ID.
2. Xin scope `tool:greet` cùng các scope danh tính mà nhà cung cấp yêu cầu.
3. Hoàn tất đăng nhập và đồng ý cấp quyền.
4. Gọi `registration-info`. Kết quả có `mechanism: "cimd"`.
5. Gọi `greet` với `{"name":"Ada"}`. Khi có `tool:greet`, kết quả văn bản là `Hello, Ada.` Nếu thiếu scope này, server sẽ trả challenge yêu cầu thêm quyền.

### DCR (phương án dự phòng để tương thích)

1. Xóa trạng thái OAuth đã lưu trong Inspector.
2. Để trống OAuth Client ID để Inspector dùng `registration_endpoint` được công bố.
3. Hoàn tất đăng nhập và đồng ý cấp quyền.
4. Gọi `registration-info`.
5. Nếu `DCR_CLIENT_ID_PREFIX` khớp với ID do nhà cung cấp tạo, công cụ báo `mechanism: "dcr"`. Nếu không, công cụ báo `opaque-client-id`, và đó là kết quả đúng.

Bạn cũng có thể thử trực tiếp yêu cầu đăng ký:

```bash
npm run build
npm run register:dcr
```

Chương trình hỗ trợ in ra client ID nhận được nhưng không bao giờ in client secret. Nếu nhận được secret, hãy coi đó là thông tin nhạy cảm và cất trong kho bí mật phù hợp.

## Xử lý sự cố

- **Thiếu biến môi trường:** so `.env` với `.env.example` rồi khởi động lại server. Khi nhờ hỗ trợ, đừng chia sẻ token hay thông tin bí mật.
- **Sai issuer hoặc audience:** so khớp chính xác issuer đã cấu hình với siêu dữ liệu của nhà cung cấp, kể cả dấu gạch chéo cuối. Audience của token phải khớp với `MCP_SERVER_URL`, kể cả `/mcp`.
- **Thiếu scope:** xin `tool:greet` từ nhà cung cấp và lấy token mới trước khi gọi `greet`.
- **CIMD không được tải:** kiểm tra xem nhà cung cấp có truy cập được URL siêu dữ liệu HTTPS công khai không và URL có khớp chính xác với `client_id` trả về không. Mức hỗ trợ và thiết lập xin đồng ý khác nhau tùy nhà cung cấp.
- **Không có gói Inspector:** dùng bản phát hành từ mã nguồn chính thức theo liên kết ở trên. Bộ kiểm thử trên máy không cần Inspector.

Khi xong, nhấn Ctrl+C để dừng server và tắt tunnel.

## Các công cụ

| Công cụ | Scope cần có | Mục đích |
| --- | --- | --- |
| `registration-info` | Client đã xác minh | Cho biết loại client ID |
| `greet` | `tool:greet` | Minh họa phân quyền theo từng công cụ |

## Lưu ý bảo mật

- Kiểm tra chữ ký JWT qua endpoint JWKS của máy chủ phân quyền.
- Yêu cầu issuer và audience khớp chính xác.
- Yêu cầu có claim thời hạn và client ID.
- Không bao giờ chấp nhận token được cấp cho tài nguyên khác.
- Không bao giờ chuyển tiếp token MCP cho API phía sau.
- Gắn thông tin xác thực DCR với issuer đã tạo ra nó.
- Lưu token và thông tin đăng ký theo issuer, đăng ký lại khi đổi máy chủ phân quyền. Trước khi đổi mã, nếu có `iss` thì so sánh chính xác với issuer đã lưu trước khi chuyển hướng, kể cả khi server không công bố hỗ trợ. Từ chối nếu thiếu `iss` trong khi siêu dữ liệu công bố hỗ trợ.
- Kiểm tra URI chuyển hướng trong CIMD bằng so khớp chính xác.
- Áp dụng biện pháp chống SSRF khi máy chủ phân quyền tải URL CIMD.
- Khi tải OAuth/CIMD, áp dụng chính sách về địa chỉ sau phân giải và chuyển hướng, giới hạn kích thước phản hồi và thời gian chờ, hạn chế truy cập mạng ra ngoài. Bài thực hành này chỉ kiểm tra giao thức của endpoint đã cấu hình và định danh issuer, không phải chính sách chống SSRF tổng quát cho siêu dữ liệu công khai bất kỳ.
- Dùng HTTPS cho endpoint phân quyền và siêu dữ liệu, trừ khi phát triển trên loopback.
- Đừng suy ra DCR từ một client ID không mang ý nghĩa, trừ khi nhà cung cấp có tài liệu quy ước định danh đáng tin cậy.

## Nội dung trao đổi thực tế

Mỗi yêu cầu mang phiên bản giao thức, thông tin client và khả năng của client trong `_meta`. HTTP còn yêu cầu `MCP-Protocol-Version`, `Mcp-Method` và `Mcp-Name` cho `tools/call`. SDK tự điền và kiểm tra các trường này. Dùng `server/discover`, không dùng `initialize`. GET và DELETE trả về `405`. Server kiểm tra `Host` và `Origin` nếu có, xác minh từng JWT và khi cần sẽ trả `403 insufficient_scope` cho `greet` trước khi gọi. `registration-info` vẫn hoạt động với token đã xác minh nhưng thiếu `tool:greet`.

SDK gửi `resultType: "complete"` và mặc định đặt `ttlMs: 0`, `cacheScope: "private"` cho các kết quả discovery/liệt kê lưu đệm được. Ví dụ này chỉ cung cấp công cụ, không triển khai tài nguyên, prompt, đăng ký nhận thông báo hay MRTR. Về MRTR, mã tham chiếu trạng thái, cách ly hệ thống tệp và ghi nhật ký theo từng yêu cầu, xem [danh sách kiểm tra của module](../../README.md#secure-the-current-request-model).

### Ghi chú về các tính năng cũ

[Roots, Sampling, Logging và DCR bị khuyến cáo ngừng dùng, nhưng chưa bị loại bỏ](https://modelcontextprotocol.io/specification/2026-07-28/deprecated). Chương trình hỗ trợ DCR chỉ để so sánh cơ chế đăng ký, không bật việc phục vụ giao thức MCP cũ. Với client mới, nên dùng CIMD hoặc đăng ký trước.

## Tài liệu tham khảo

- [Đặc tả phân quyền MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Đăng ký client trong MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration)
- [Thực hành bảo mật MCP tốt nhất](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices)
- [Hướng dẫn phân quyền của MCP TypeScript SDK v2](https://ts.sdk.modelcontextprotocol.io/v2/serving/authorization)
- [OAuth Dynamic Client Registration (RFC 7591)](https://datatracker.ietf.org/doc/html/rfc7591)
- [Bản nháp OAuth Client ID Metadata Document](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)

## Lời cảm ơn

Cách dạy so sánh song song được lấy cảm hứng từ [Sambego/auth0-xmcp-cimd](https://github.com/Sambego/auth0-xmcp-cimd). Ví dụ này là bản triển khai gốc, không phụ thuộc nhà cung cấp, được viết bằng MCP TypeScript SDK v2 chính thức cho giáo trình này.

## Bạn đã học được gì

Server trên máy kiểm tra token ở mỗi yêu cầu và đòi `tool:greet` khi gọi `greet`. CIMD và DCR là hai cách nhận diện hoặc đăng ký client. Không cách nào thay thế việc resource server kiểm tra token và phân quyền.

## Học tiếp

**Bài trước:** [Bảo mật](../../README.md) và [OAuth](../../../05-AdvancedTopics/mcp-oauth2-demo/README.md).
**Bài tiếp theo:** [Bảo mật với Microsoft Entra](../../../05-AdvancedTopics/mcp-security-entra/README.md).
