# Ai cấp token này, và cấp cho ai?

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Mỗi access token trả lời hai câu hỏi: ai cấp nó, và nó dành cho ai. Trong bài thực hành này, bạn chạy song song ba cách lấy token cho MCP server với các thành phần giả lập trên máy. Sau đó bạn đọc bên phát hành (`iss`), chủ thể (`sub`) và bên nhận (`aud`) của từng token, và xem server từ chối những token trả lời sai một trong hai câu hỏi.

Hãy hình dung một tòa nhà văn phòng. **Thẻ khách** là ủy quyền của người dùng: lễ tân in thẻ cho một khách, cho một tầng, sau khi khách ký tên. **Thẻ xe giao hàng** là client credentials: nó cho xe vào, nhưng không có người nào đứng sau, nên không mở được văn phòng của ai. **Thẻ nhân viên** do trụ sở chính bảo lãnh là phân quyền do doanh nghiệp quản lý (Enterprise-Managed Authorization, EMA): trụ sở viết thư bảo lãnh cho nhân viên, và lễ tân đổi thư đó lấy thẻ vào tầng. Không ai dùng thẳng thư của trụ sở để mở cửa.

Bài gồm hai phần mở rộng phân quyền đã ổn định (Stable), một thay đổi về cách client tìm siêu dữ liệu, và các kiểm tra ngăn token bị dùng sai:

- [Phân quyền do doanh nghiệp quản lý](https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization) (`io.modelcontextprotocol/enterprise-managed-authorization`, SEP-990, Stable)
- [OAuth Client Credentials](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials) (`io.modelcontextprotocol/oauth-client-credentials`, SEP-1046, Stable)
- [Tìm máy chủ phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery) khi issuer có đường dẫn (SEP-2351)
- [Refresh token](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#refresh-tokens) mà máy chủ phân quyền có thể từ chối cấp (SEP-2207)
- Kiểm tra issuer trong phản hồi phân quyền ([RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207)), và lưu thông tin xác thực của client theo từng issuer

> [!IMPORTANT]
> Mọi thứ ở đây chỉ để dạy học. Nhà cung cấp danh tính, máy chủ phân quyền và MCP server là các đối tượng Python ký token bằng khóa ES256 dùng một lần và đồng hồ cố định. Yêu cầu không bao giờ ra khỏi tiến trình. Đừng sao chép chúng vào hệ thống thật. Hãy dùng nhà cung cấp danh tính của bạn và MCP SDK.

## Mục tiêu bài học

- Vẽ được ba luồng: ủy quyền của người dùng bằng authorization code và PKCE, máy với máy (M2M) bằng phần mở rộng client credentials, và EMA đổi xác nhận danh tính lấy access token.
- Nêu được issuer, subject và audience của mọi token trong từng luồng, và giải thích vì sao ID token, ID-JAG và access token có ba audience khác nhau.
- So sánh danh tính dịch vụ với người dùng được ủy quyền qua nhà cung cấp danh tính (IdP) của doanh nghiệp.
- Phát hiện khi máy chủ phân quyền không khai báo một phần mở rộng, rồi lùi về luồng cốt lõi hoặc báo lỗi rõ ràng.
- Dựng các URL siêu dữ liệu cho issuer có đường dẫn, theo đúng thứ tự MCP yêu cầu.
- Xử lý khi máy chủ phân quyền không cấp refresh token, mà không xin thêm quyền.
- Phân biệt ba lần kiểm tra issuer: trong siêu dữ liệu, trong phản hồi phân quyền và trong access token.
- Lưu thông tin xác thực của client theo issuer của máy chủ phân quyền, và đăng ký theo thứ tự khuyến nghị.

## Chuẩn bị

Đọc các phần về OAuth trong [Bảo mật MCP](../../02-Security/README.md). [Bài Entra ID](../mcp-security-entra/README.md) và [demo OAuth 2.0](../mcp-oauth2-demo/README.md) cho thấy một tenant thật và một máy chủ phân quyền Spring. Bài này không cần cả hai.

| Ngôn ngữ | Runtime | SDK cố định | Hướng dẫn |
| --- | --- | --- | --- |
| Python | Python 3.13.17 | `mcp==2.3.0` | [Lời giải Python](solution/python/README.md) |
| TypeScript | Node.js 26.14.0 | Không có; TypeScript `6.0.3` để build | [Lời giải TypeScript](solution/typescript/README.md) |
| HTTP | Trình xem Markdown bất kỳ | Không có | [Bản ghi trao đổi](#run-the-lab) |

Không cần tài nguyên đám mây, tài khoản hay mạng. Bản TypeScript chạy phần cốt lõi với cùng các issuer trên máy. Nó không lặp lại mọi bài kiểm thử Python, xem README của nó.

Dự kiến mất 60 đến 90 phút.

## Các bên tham gia

| Bên | Định danh | Vai trò |
| --- | --- | --- |
| IdP của doanh nghiệp | `https://idp.example.com` | Cho người dùng đăng nhập, cấp ID token và ID-JAG |
| Máy chủ phân quyền MCP, tenant 1 | `https://auth.example.com/tenant1` | Cấp access token cho cả hai MCP server. Issuer của nó có đường dẫn. |
| Máy chủ phân quyền MCP, tenant 2 | `https://auth.example.com/tenant2` | Chỉ dùng khi server ghi chú chuyển nơi |
| MCP server A | `https://mcp.example.com/notes` | Công cụ ghi chú: `list_my_notes`, `create_note`, `index_stats` |
| MCP server B | `https://mcp.example.com/reports` | Công cụ báo cáo: `nightly_summary` |
| Người dùng | `00u-alice` (tài chính), `00u-bob` (kinh doanh) | Chính sách doanh nghiệp cho nhóm tài chính đọc và ghi, nhóm kinh doanh chỉ đọc |

Các client là `notes-desktop` (ứng dụng máy tính có người dùng đăng nhập), `notes-agent` (tác nhân AI được IdP doanh nghiệp bảo lãnh), và hai dịch vụ không có người dùng: `notes-indexer` và `nightly-report-bot`.

## Ba cách lấy access token

### Ủy quyền của người dùng bằng authorization code và PKCE

Đây là luồng cốt lõi của MCP. Alice dùng một ứng dụng máy tính. Ứng dụng chuyển trình duyệt của Alice đến máy chủ phân quyền MCP, kèm thử thách PKCE ([RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)) và tham số `resource` ([RFC 8707](https://datatracker.ietf.org/doc/html/rfc8707)) nêu tên MCP server. Access token nhận về nói về Alice và chỉ dùng cho đúng server đó.

```mermaid
sequenceDiagram
    autonumber
    participant U as Alice in a browser
    participant C as notes-desktop
    participant AS as MCP authorization server<br/>https://auth.example.com/tenant1
    participant RS as MCP server<br/>https://mcp.example.com/notes
    C->>RS: tools/call list_my_notes, no token
    RS-->>C: 401 with resource_metadata URL
    C->>RS: GET protected resource metadata (RFC 9728)
    RS-->>C: authorization_servers, scopes_supported
    C->>AS: GET authorization server metadata (SEP-2351 order)
    C->>U: Open /authorize with code_challenge (S256)<br/>and resource=https://mcp.example.com/notes
    U->>AS: Sign in and consent
    AS-->>C: Redirect with code and iss=https://auth.example.com/tenant1
    Note over C: Check iss (RFC 9207) before<br/>sending the code anywhere
    C->>AS: POST /token with code, code_verifier, resource
    AS-->>C: Access token, sub 00u-alice, aud the notes server
    C->>RS: tools/call list_my_notes with Bearer token
    RS-->>C: 200, acting for 00u-alice via notes-desktop
```

Khi `create_note` trả `403 insufficient_scope`, ứng dụng chạy [luồng xin thêm quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#step-up-authorization-flow) và yêu cầu hợp của những scope đã xin trước đó với những scope được nêu trong thông báo (SEP-2350). Xem [bản ghi 01](transcripts/01-user-delegation.md).

### Máy với máy bằng phần mở rộng client credentials

Tác vụ chạy hằng đêm không có người dùng. Nó chứng minh danh tính của chính mình bằng một xác nhận client có chữ ký ([RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523)) và dùng grant `client_credentials`. Không có trình duyệt và không có màn hình đồng ý.

```mermaid
sequenceDiagram
    autonumber
    participant B as nightly-report-bot
    participant AS as MCP authorization server<br/>https://auth.example.com/tenant1
    participant RS as MCP server<br/>https://mcp.example.com/reports
    B->>RS: tools/call nightly_summary, no token
    RS-->>B: 401 with resource_metadata URL
    B->>RS: GET protected resource metadata (RFC 9728)
    B->>AS: GET authorization server metadata (SEP-2351 order)
    AS-->>B: grant_types_supported includes client_credentials
    Note over B: Sign a client assertion<br/>iss and sub = nightly-report-bot<br/>aud = the authorization server issuer
    B->>AS: POST /token, grant_type=client_credentials<br/>client_assertion, resource, scope=reports:read
    AS-->>B: Access token, sub nightly-report-bot, no refresh token
    B->>RS: tools/call nightly_summary with Bearer token
    RS-->>B: 200, acting for nobody
```

Xem [bản ghi 02](transcripts/02-client-credentials.md). Bản ghi này còn có `notes-indexer`, dịch vụ thứ hai xác thực bằng client secret.

### Phân quyền do doanh nghiệp quản lý

Alice đã đăng nhập vào một tác nhân AI qua IdP của công ty, nên tác nhân có ID token của Alice. Tác nhân nhờ IdP đổi ID token đó lấy một Identity Assertion JWT Authorization Grant (ID-JAG) bằng cơ chế đổi token ([RFC 8693](https://datatracker.ietf.org/doc/html/rfc8693)). Sau đó nó gửi ID-JAG đến máy chủ phân quyền MCP bằng JWT bearer grant. Alice không thấy màn hình đồng ý nào, và chính sách của IdP quyết định tác nhân được làm gì.

```mermaid
sequenceDiagram
    autonumber
    participant A as notes-agent
    participant IdP as Enterprise IdP<br/>https://idp.example.com
    participant AS as MCP authorization server<br/>https://auth.example.com/tenant1
    participant RS as MCP server<br/>https://mcp.example.com/notes
    Note over A,IdP: Alice signed in to the agent with SSO.<br/>The agent holds her ID token.
    A->>RS: tools/call list_my_notes, no token
    RS-->>A: 401 with resource_metadata URL
    A->>RS: GET protected resource metadata (RFC 9728)
    A->>AS: GET authorization server metadata (SEP-2351 order)
    AS-->>A: authorization_grant_profiles_supported includes id-jag
    A->>IdP: POST /token, token exchange (RFC 8693)<br/>subject_token = ID token<br/>audience = https://auth.example.com/tenant1<br/>resource = https://mcp.example.com/notes
    Note over IdP: Enterprise policy: may Alice use<br/>this agent with this server and scope?
    IdP-->>A: ID-JAG, typ oauth-id-jag+jwt
    A->>AS: POST /token, grant_type=jwt-bearer<br/>assertion = ID-JAG
    Note over AS: Check signature, iss, aud,<br/>client_id, resource, expiry
    AS-->>A: Access token, aud the notes server, no refresh token
    A->>RS: tools/call list_my_notes with Bearer token
    RS-->>A: 200, acting for 00u-alice via notes-agent
```

Xem [bản ghi 03](transcripts/03-enterprise-managed-authorization.md). Yêu cầu cuối trong đó gửi thẳng ID-JAG đến MCP server và bị từ chối.

## Đọc issuer và audience của từng token

### Issuer và audience khi đổi ID-JAG

Ba token, hai issuer, ba audience. Mỗi token chỉ có giá trị ở chặng kế tiếp. Các nhãn là giá trị claim thật của bài, và có một bài kiểm thử so sánh chúng với token được trao đổi.

```mermaid
flowchart LR
    idp(["Enterprise IdP<br/>https://idp.example.com"])
    mas(["MCP authorization server<br/>https://auth.example.com/tenant1"])
    rs(["MCP server<br/>https://mcp.example.com/notes"])
    idt["ID token<br/>typ: jwt<br/>iss: https://idp.example.com<br/>sub: 00u-alice<br/>aud: notes-agent-sso"]
    jag["ID-JAG<br/>typ: oauth-id-jag+jwt<br/>iss: https://idp.example.com<br/>sub: 00u-alice<br/>aud: https://auth.example.com/tenant1<br/>resource: https://mcp.example.com/notes"]
    acc["Access token<br/>typ: at+jwt<br/>iss: https://auth.example.com/tenant1<br/>sub: 00u-alice<br/>aud: https://mcp.example.com/notes"]
    idp -->|"issues at SSO"| idt
    idt -->|"subject_token in token exchange at the IdP"| jag
    jag -->|"assertion in the JWT bearer grant"| mas
    mas -->|"issues"| acc
    acc -->|"Authorization: Bearer"| rs
    jag -.->|"sent directly: 401 invalid_token"| rs
```

- Audience của **ID token** là client đăng nhập một lần (`notes-agent-sso`). Nó chứng minh Alice đã đăng nhập vào tác nhân, và không có giá trị ở nơi khác.
- Audience của **ID-JAG** là issuer của máy chủ phân quyền MCP. Đặc tả EMA nói `audience` khi đổi token **PHẢI** (MUST) là định danh issuer của máy chủ phân quyền của tài nguyên, và `resource`, nếu có, **PHẢI** (MUST) là định danh tài nguyên của MCP server ([EMA mục 4](https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/enterprise-managed-authorization/2026-07-28/enterprise-managed-authorization.mdx)).
- Audience của **access token** là MCP server. Máy chủ phân quyền **PHẢI** (MUST) giới hạn token cho đúng MCP server nêu trong claim `resource` của ID-JAG (EMA mục 5.1).

MCP server chỉ chấp nhận token `at+jwt` ([RFC 9068](https://datatracker.ietf.org/doc/html/rfc9068)) từ máy chủ phân quyền của chính nó, với chính nó là audience. Vì vậy nó không bao giờ chấp nhận ID-JAG, dù Alice là subject của cả hai.

### Issuer và audience trong luồng client credentials

Với M2M, client tự phát hành xác nhận của mình, và không có người dùng ở đâu cả.

```mermaid
flowchart LR
    bot(["Service client<br/>nightly-report-bot"])
    mas(["MCP authorization server<br/>https://auth.example.com/tenant1"])
    rs(["MCP server<br/>https://mcp.example.com/reports"])
    ca["Client assertion<br/>typ: client-authentication+jwt<br/>iss: nightly-report-bot<br/>sub: nightly-report-bot<br/>aud: https://auth.example.com/tenant1"]
    acc["Access token<br/>typ: at+jwt<br/>iss: https://auth.example.com/tenant1<br/>sub: nightly-report-bot<br/>aud: https://mcp.example.com/reports"]
    bot -->|"signs with its own key"| ca
    ca -->|"client_assertion in the client_credentials grant"| mas
    mas -->|"issues"| acc
    acc -->|"Authorization: Bearer"| rs
```

Phần mở rộng client credentials nói `iss` và `sub` của xác nhận là client ID, và `aud` chỉ có một giá trị duy nhất là định danh issuer của máy chủ phân quyền, không phải URL token endpoint ([OAuth Client Credentials](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials#jwt-bearer-assertions-recommended)). Thành phần giả lập từ chối xác nhận gửi cho token endpoint, và từ chối xác nhận bị phát lại.
<a id="every-token-in-the-lab"></a>


### Mọi token trong bài

| Token | Issuer (`iss`) | Subject (`sub`) | Audience (`aud`) | Thay mặt ai | Bên kiểm tra |
| --- | --- | --- | --- | --- | --- |
| Access token khi người dùng ủy quyền | `https://auth.example.com/tenant1` | `00u-alice` | `https://mcp.example.com/notes` | Alice, qua `notes-desktop` | MCP server A |
| Xác nhận của client | `nightly-report-bot` | `nightly-report-bot` | `https://auth.example.com/tenant1` | Không ai. Nó chứng minh danh tính của client. | Máy chủ phân quyền MCP |
| Access token client credentials | `https://auth.example.com/tenant1` | `nightly-report-bot` | `https://mcp.example.com/reports` | Chính dịch vụ | MCP server B |
| ID token | `https://idp.example.com` | `00u-alice` | `notes-agent-sso` | Alice, khi đăng nhập vào tác nhân | Tác nhân |
| ID-JAG | `https://idp.example.com` | `00u-alice` | `https://auth.example.com/tenant1` | Alice, qua `notes-agent` | Máy chủ phân quyền MCP |
| Access token EMA | `https://auth.example.com/tenant1` | `00u-alice` | `https://mcp.example.com/notes` | Alice, qua `notes-agent` | MCP server A |

Token của server B bị từ chối ở server A. Token có cả hai server trong audience, token của tenant 2, token ghi issuer gốc `https://auth.example.com` và token hết hạn cũng vậy. Mỗi token đều nhận `401 invalid_token`.

## Danh tính dịch vụ và ủy quyền của người dùng

Cả hai phần mở rộng đều bỏ qua trình duyệt nên dễ nhầm. Khác biệt là token nói về ai. Ở đây, `notes-indexer` dùng client credentials còn `notes-agent` dùng EMA, với cùng server ghi chú.

| Câu hỏi | Client credentials (danh tính dịch vụ) | Phân quyền do doanh nghiệp quản lý (ủy quyền của người dùng) |
| --- | --- | --- |
| Phần mở rộng | `io.modelcontextprotocol/oauth-client-credentials` (Stable) | `io.modelcontextprotocol/enterprise-managed-authorization` (Stable) |
| Ai khởi động | Tác vụ theo lịch, không có người dùng | Alice, qua tác nhân AI đã đăng nhập |
| Ai bảo lãnh cho bên gọi | Chính client, bằng secret hoặc xác nhận có chữ ký | IdP của doanh nghiệp, bằng ID-JAG về Alice |
| Grant ở máy chủ phân quyền MCP | `client_credentials` | `urn:ietf:params:oauth:grant-type:jwt-bearer` |
| Chuyển hướng trình duyệt | Không | Không. Tác nhân không bao giờ vào authorization endpoint của máy chủ phân quyền MCP. |
| `sub` của access token | `notes-indexer`, là client | `00u-alice`, là người dùng |
| `client_id` của access token | `notes-indexer` | `notes-agent` |
| `aud` của access token | `https://mcp.example.com/notes` | `https://mcp.example.com/notes` |
| Ai giới hạn scope | Mức máy chủ phân quyền cho phép với client đó (`notes:read`) | Chính sách IdP cho nhóm của người dùng, rồi đến máy chủ phân quyền |
| `list_my_notes` (thay mặt người dùng) | 403 `user_delegation_required` | 200, thay mặt `00u-alice` |
| `index_stats` (công cụ dịch vụ) | 200, không có người dùng: dịch vụ hoạt động với tư cách chính nó | 200, thay mặt `00u-alice` |
| Refresh token | Không có. Xin token mới bằng cùng thông tin xác thực. | Không có. Lấy ID-JAG mới từ IdP. |

Token client credentials có `sub` bằng `client_id`. Server ghi chú hiểu đó là "không có người dùng" và từ chối các công cụ cần thay mặt người dùng. Đây là chính sách của server trong bài, không phải quy tắc của phần mở rộng. Server của bạn quyết định dịch vụ được gọi công cụ nào. Đừng bao giờ để một client ID tình cờ trùng với subject của người dùng hoạt động như người dùng đó; máy chủ phân quyền trong bài từ chối đăng ký client như vậy.

Chính sách qua EMA hoạt động tương tự. Bob thuộc nhóm kinh doanh nên IdP chỉ cho `notes:read`. Khi `create_note` cần `notes:write`, tác nhân xin thêm quyền, IdP vẫn trả lời chỉ đọc, và tác nhân dừng với `403 insufficient_scope` thay vì thử lại.

## Thỏa thuận phần mở rộng, và cách lùi khi không có

Phần mở rộng phải được chủ động bật và không bao giờ có sẵn mặc định ([EMA](https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization)). Mỗi bên cho biết mình hỗ trợ gì:

- Client liệt kê phần mở rộng trong `_meta["io.modelcontextprotocol/clientCapabilities"].extensions` của mỗi yêu cầu. Bản ghi cho thấy nó ở mọi `tools/call`.
- Với EMA, client kiểm tra siêu dữ liệu của máy chủ phân quyền MCP có `urn:ietf:params:oauth:grant-profile:id-jag` trong `authorization_grant_profiles_supported` không (EMA mục 6), và siêu dữ liệu của IdP có `urn:ietf:params:oauth:token-type:id-jag` trong `identity_chaining_requested_token_types_supported` không.
- Với client credentials, máy chủ phân quyền liệt kê `client_credentials` trong `grant_types_supported`. MCP server cũng có thể khai báo phần mở rộng trong khả năng của `server/discover`; phần mở rộng gọi đây là tùy chọn nhưng nên có.

Khi một bên không hỗ trợ phần mở rộng, bên có hỗ trợ phải lùi về hành vi giao thức cốt lõi, hoặc từ chối yêu cầu bằng lỗi phù hợp nếu phần mở rộng là bắt buộc ([Lùi về mức cơ bản](https://modelcontextprotocol.io/extensions/overview#graceful-degradation)). Bài kiểm tra cả hai trường hợp:

| Tình huống | Client làm gì | Quyền được cấp |
| --- | --- | --- |
| Máy chủ phân quyền không khai báo ID-JAG, và tác nhân có đường lùi | Dùng luồng authorization code cốt lõi. Không gọi IdP. | Cùng `notes:read` mà nó vốn sẽ xin |
| Như trên, nhưng tác nhân bắt buộc EMA | Ném `ExtensionUnavailable` trước khi gửi yêu cầu token nào | Không có |
| Máy chủ phân quyền không hỗ trợ `client_credentials` | Ném `ExtensionUnavailable`. Không gửi thông tin xác thực. | Không có |
| MCP server không khai báo phần mở rộng client credentials | Vẫn chạy: siêu dữ liệu của máy chủ phân quyền quyết định | Chỉ `reports:read` |

Lùi không bao giờ có nghĩa là xin thêm. Client khi lùi chỉ xin những scope mà MCP server nêu tên, không phải những gì phần mở rộng có thể đã cho phép. Xem [bản ghi 04](transcripts/04-extension-not-advertised.md).

## Tìm siêu dữ liệu của issuer có đường dẫn

Issuer của tenant 1 có đường dẫn: `https://auth.example.com/tenant1`. Có hai cách đặt tên `/.well-known/` vào một URL như vậy:

- **Chèn vào giữa** đặt tên well-known giữa host và đường dẫn.
- **Nối vào cuối** thêm tên well-known sau đường dẫn.

Với URL issuer có đường dẫn, client **PHẢI** (MUST) thử các endpoint theo thứ tự ưu tiên sau ([Tìm máy chủ phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery), SEP-2351):

1. Siêu dữ liệu máy chủ phân quyền OAuth 2.0, chèn vào giữa: `https://auth.example.com/.well-known/oauth-authorization-server/tenant1`
2. OpenID Connect discovery, chèn vào giữa: `https://auth.example.com/.well-known/openid-configuration/tenant1`
3. OpenID Connect discovery, nối vào cuối: `https://auth.example.com/tenant1/.well-known/openid-configuration`

Với issuer không có đường dẫn như IdP, client thử `/.well-known/oauth-authorization-server` rồi `/.well-known/openid-configuration` ở gốc.

```python
def authorization_server_metadata_urls(issuer: str) -> list[str]:
    origin, path = _split_issuer(issuer)
    if not path:
        return [origin + OAUTH_SUFFIX, origin + OIDC_SUFFIX]
    return [
        origin + OAUTH_SUFFIX + path,
        origin + OIDC_SUFFIX + path,
        origin + path + OIDC_SUFFIX,
    ]
```

Thành phần giả lập có thể phục vụ siêu dữ liệu của tenant 1 ở bất kỳ URL nào trong ba URL. Nó còn đặt một tài liệu mồi ở gốc host, ghi issuer `https://auth.example.com` và có scope `notes:admin`. Client dừng ở `200` đầu tiên, không bao giờ gọi URL gốc, và từ chối tài liệu nào có `issuer` không giống hệt issuer đã tra. Đặc tả nói nếu issuer khác nhau, client **KHÔNG ĐƯỢC** (MUST NOT) dùng siêu dữ liệu. MCP Python SDK dựng cùng danh sách này, và có bài kiểm thử so sánh hai bên. Xem [bản ghi 05](transcripts/05-pathful-issuer-discovery.md), trong đó hai URL đầu trả `404`.

## Đừng trông chờ refresh token

[Quy tắc về refresh token](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#refresh-tokens) (SEP-2207) cho phép client xin, không hứa sẽ có. Client **CÓ THỂ** (MAY) thêm `offline_access` vào tham số `scope` khi máy chủ phân quyền liệt kê nó trong `scopes_supported`, và **KHÔNG ĐƯỢC** (MUST NOT) giả định sẽ được cấp refresh token, vì quyền quyết định thuộc về máy chủ phân quyền. MCP server **KHÔNG NÊN** (SHOULD NOT) liệt kê `offline_access` trong siêu dữ liệu tài nguyên được bảo vệ.

Tenant 1 liệt kê `offline_access` và grant `refresh_token`, nhưng trong kịch bản này nó không cấp. Nó cấp `notes:read` và bỏ `offline_access`.

```mermaid
flowchart TD
    ask["Request notes:read offline_access"] --> got{"Refresh token in the response?"}
    got -->|"No: granted notes:read only"| use["Use the access token until it expires"]
    use --> again["Authorize again with the same scopes"]
    got -->|"Yes"| refresh["Refresh with the same or fewer scopes"]
    again --> ok["Same access as before, never more"]
    refresh --> ok
```

Client không thử lại với thêm scope, và không gửi yêu cầu làm mới khi không có token để làm mới. Khi access token hết hạn, nó xin phân quyền lại với đúng các scope lần đầu. Xem [bản ghi 06](transcripts/06-refresh-token-declined.md).

Hai quy tắc liên quan áp dụng ở mọi nơi trong bài:

- Làm mới không bao giờ mở rộng scope. Yêu cầu làm mới xin nhiều hơn quyền ban đầu nhận `invalid_scope` ([RFC 6749 mục 6](https://datatracker.ietf.org/doc/html/rfc6749#section-6)). Refresh token không chuyển được sang tài nguyên khác, và mỗi refresh token xoay vòng chỉ dùng một lần. Muốn thêm scope thì luôn phải hỏi lại người dùng.
- Access token EMA không kèm refresh token. Máy chủ phân quyền KHÔNG NÊN (SHOULD NOT) trả refresh token cho ID-JAG, và client lấy ID-JAG mới khi access token hết hạn ([ID-JAG mục 4.4.3](https://www.ietf.org/archive/id/draft-ietf-oauth-identity-assertion-authz-grant-04.html#section-4.4.3)).

## Kiểm tra ba issuer khác nhau

"Issuer" xuất hiện trong ba lần kiểm tra riêng, mỗi lần chặn một kiểu tấn công:

| Kiểm tra | So sánh | Với | Quy tắc | Khi không khớp |
| --- | --- | --- | --- | --- |
| Issuer trong siêu dữ liệu | `issuer` trong tài liệu siêu dữ liệu | Issuer bạn dùng để dựng URL | [RFC 8414 mục 3.3](https://datatracker.ietf.org/doc/html/rfc8414#section-3.3) | Không dùng siêu dữ liệu |
| Issuer trong phản hồi phân quyền | `iss` khi chuyển hướng về ứng dụng | Issuer mà bạn đã đưa người dùng đến | [RFC 9207 mục 2.4](https://datatracker.ietf.org/doc/html/rfc9207#section-2.4) | Không đổi code, và không hiển thị lỗi |
| Issuer trong access token | Claim `iss` trong token | Máy chủ phân quyền của chính MCP server | [RFC 9068 mục 4](https://datatracker.ietf.org/doc/html/rfc9068#section-4) | `401 invalid_token` |

Kiểm tra thứ hai chặn tấn công nhầm lẫn (mix-up), trong đó máy chủ phân quyền độc hại lừa ứng dụng gửi code của máy chủ khác cho nó. MCP client **PHẢI** (MUST) áp dụng kiểm tra trong RFC9207 mục 2.4 trước khi gửi authorization code đến bất kỳ token endpoint nào, và so sánh chuỗi đơn giản, không đổi chữ hoa/thường và không chuẩn hóa dấu gạch chéo cuối ([Kiểm tra phản hồi phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#authorization-response-validation)).

| `authorization_response_iss_parameter_supported` | `iss` trong phản hồi | Client làm gì |
| --- | --- | --- |
| `true` | Có | So với issuer đã ghi nhận |
| `true` | Không có | Từ chối phản hồi |
| `false` hoặc không có | Có | So với issuer đã ghi nhận |
| `false` hoặc không có | Không có | Tiếp tục |

Các bài kiểm thử chạy mọi dòng của bảng với `validate_authorization_response_iss` của MCP Python SDK, và kiểm tra rằng khi không khớp, client dừng trước mọi yêu cầu token. Ví dụ TypeScript trong [Bảo mật MCP](../../02-Security/samples/cimd-dcr-auth/README.md) có cùng các kiểm tra trong [`flow.test.ts`](../../../../02-Security/samples/cimd-dcr-auth/test/flow.test.ts): "issuer mismatch must stop before token exchange".

> [!WARNING]
> Subject của token không cho biết ai cấp nó. ID-JAG và access token đều nói về `00u-alice`. Luôn kiểm tra `iss`, `aud` và `typ` cùng nhau, và chỉ tin các issuer bạn đã cấu hình.

## Đăng ký một lần cho mỗi máy chủ phân quyền

Client hỗ trợ mọi cách **NÊN** (SHOULD) đăng ký theo thứ tự sau ([Đăng ký client](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration)):

1. Thông tin client đã đăng ký trước cho máy chủ phân quyền đó.
2. Client ID Metadata Document (CIMD), khi máy chủ phân quyền đặt `client_id_metadata_document_supported`.
3. Dynamic Client Registration (DCR), đã bị khuyến cáo ngừng dùng và chỉ giữ để tương thích ngược.
4. Hỏi người dùng.

Thông tin xác thực thuộc về máy chủ phân quyền đã cấp nó. Client **PHẢI** (MUST) gắn thông tin đó với đúng máy chủ đã cấp, theo khóa là định danh `issuer`, và **KHÔNG ĐƯỢC** (MUST NOT) dùng lại thông tin xác thực của máy chủ phân quyền khác (cùng trang, mục gắn kết với máy chủ phân quyền).

Trong [bản ghi 07](transcripts/07-client-registration.md), server ghi chú chuyển từ tenant 1 sang tenant 2. Ba client máy tính đang giữ `notes-desktop` do tenant 1 cấp, nên không client nào gửi nó cho tenant 2:

- Client CIMD dùng client ID dạng HTTPS, dùng được ở mọi máy chủ phân quyền hỗ trợ CIMD. Nó không bao giờ gọi registration endpoint.
- Client DCR bỏ `application_type` bị từ chối, vì OIDC hiểu là `web`, mà ứng dụng `web` không được dùng redirect URI loopback. Client DCR **PHẢI** (MUST) nêu `application_type` phù hợp.
- Client DCR gửi `application_type: "native"` thành công, và lưu client ID mới theo issuer của tenant 2.

DCR cũng không tạo được danh tính dịch vụ. Máy chủ phân quyền trong bài chỉ đăng ký public client với grant `authorization_code` và `refresh_token`, và tài liệu CIMD không thể tự cấp cho mình `client_credentials`.

## Gửi siêu dữ liệu yêu cầu để server kiểm tra được

Mỗi yêu cầu MCP trong các bản ghi mang header `Mcp-Method` và `Mcp-Name` bên cạnh phần thân JSON-RPC ([Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)). MCP server giả lập kiểm tra token, rồi từ chối yêu cầu có header không khớp phần thân bằng HTTP `400` và lỗi JSON-RPC `-32020`, trước khi chạy công cụ nào. Client còn gửi phiên bản giao thức và thông tin client trong `_meta` ở mỗi yêu cầu, vì không có phiên nào ghi nhớ chúng.
<a id="run-the-lab"></a>


## Chạy bài thực hành

Theo [lời giải Python](solution/python/README.md) để thiết lập, rồi chạy demo từ `solution/python`:

```powershell
python -W error demo.py
```

Demo chạy tám kịch bản và in một báo cáo JSON. Các bản ghi HTTP đã commit cho thấy cùng các yêu cầu đó:

| Bản ghi | Cần xem gì |
| --- | --- |
| [01 Ủy quyền của người dùng](transcripts/01-user-delegation.md) | PKCE, `resource`, `iss` khi chuyển hướng, xin thêm quyền lên `notes:read notes:write` |
| [02 Client credentials](transcripts/02-client-credentials.md) | Xác nhận của client, `sub` bằng `client_id`, `403 user_delegation_required` |
| [03 Phân quyền do doanh nghiệp quản lý](transcripts/03-enterprise-managed-authorization.md) | `audience` khi đổi token, JWT bearer grant, ID-JAG bị MCP server từ chối |
| [04 Phần mở rộng không được khai báo](transcripts/04-extension-not-advertised.md) | Không có yêu cầu đến IdP, lùi về luồng authorization code |
| [05 Tìm issuer có đường dẫn](transcripts/05-pathful-issuer-discovery.md) | Hai phản hồi `404`, rồi siêu dữ liệu ở URL thứ ba |
| [06 Không được cấp refresh token](transcripts/06-refresh-token-declined.md) | Xin `offline_access`, được `notes:read`, xin phân quyền lại |
| [07 Đăng ký client](transcripts/07-client-registration.md) | CIMD, một yêu cầu DCR bị từ chối, rồi `application_type` là `native` |
<a id="expected-output"></a>


### Kết quả mong đợi

Báo cáo dưới đây được rút gọn: một số khóa bị bỏ, và mọi giá trị hiển thị khớp chính xác với demo. Có một bài kiểm thử so sánh khối này với `demo.py`.

```json
{
  "user_delegation": {
    "steps": ["authorize:pre-registered", "step-up", "authorize:pre-registered"],
    "granted_scopes": ["notes:read", "notes:write"],
    "create_note": {"status": 200, "acting_for": "00u-alice", "via_client": "notes-desktop"}
  },
  "client_credentials": {
    "reports_server_extensions": ["io.modelcontextprotocol/oauth-client-credentials"],
    "nightly_summary": {"status": 200, "acting_for": null, "via_client": "nightly-report-bot", "audience": "https://mcp.example.com/reports"},
    "list_my_notes": {"status": 403, "error": "user_delegation_required"},
    "refresh_tokens_issued": 0
  },
  "enterprise_managed": {
    "steps": ["token-exchange", "jwt-bearer"],
    "audiences": {
      "id_token": "notes-agent-sso",
      "id_jag": "https://auth.example.com/tenant1",
      "access_token": "https://mcp.example.com/notes"
    },
    "id_jag_presented_to_mcp_server": {"status": 401, "error": "invalid_token"},
    "refresh_tokens_issued": 0
  },
  "enterprise_policy": {
    "alice_scopes": ["notes:read", "notes:write"],
    "bob_create_note": {"status": 403, "error": "insufficient_scope"},
    "bob_scopes": ["notes:read"]
  },
  "extension_not_advertised": {
    "steps": ["fallback:authorization_code"],
    "fallback_steps": ["authorize:pre-registered"],
    "idp_requests": 0
  },
  "pathful_discovery": {
    "metadata_requests": [
      {"url": "https://auth.example.com/.well-known/oauth-authorization-server/tenant1", "status": 404},
      {"url": "https://auth.example.com/.well-known/openid-configuration/tenant1", "status": 404},
      {"url": "https://auth.example.com/tenant1/.well-known/openid-configuration", "status": 200}
    ],
    "root_decoy_requested": false
  },
  "refresh_declined": {
    "requested_scopes": ["notes:read offline_access", "notes:read offline_access"],
    "granted_scopes": ["notes:read", "notes:read"],
    "refresh_token_issued": false,
    "refresh_requests": 0,
    "steps": ["authorize:pre-registered", "reauthorize", "authorize:pre-registered"]
  },
  "client_registration": {
    "cimd": {"steps": ["authorize:cimd"], "client_id": "https://client.example.com/oauth/client-metadata.json"},
    "dcr_native": {"steps": ["authorize:dcr"]},
    "credentials_by_issuer": {
      "https://auth.example.com/tenant1": "notes-desktop (pre-registered)",
      "https://auth.example.com/tenant2": "tenant2-dcr-1 (dcr)"
    },
    "registration_requests": 2
  }
}
```
<a id="verify-the-behavior"></a>


## Kiểm chứng hành vi

Từ `solution/python`, chạy:

```powershell
python -W error -m pytest -q
```

Kết quả mong đợi: 33 bài đạt. Mỗi bài kết thúc bằng một bước rà soát: đọc nhật ký yêu cầu, kiểm tra từng token đã cấp hoặc đã chấp nhận, rồi đối chiếu với giới hạn trong cấu hình: scope mà mỗi MCP server định nghĩa, mức cho phép của từng dịch vụ và chính sách IdP của từng nhóm. Lần làm mới còn được đối chiếu với quyền gốc của nó. Vì vậy không bài nào đạt được khi có luồng lặng lẽ mở rộng quyền, và có một bài riêng chứng minh bước rà soát bắt được từng kiểu mở rộng.

| Tiêu chí | Bài kiểm thử |
| --- | --- |
| Issuer và audience trong sơ đồ đổi ID-JAG khớp token thật | `test_c1_id_jag_exchange_issuers_and_audiences` |
| Issuer và audience trong sơ đồ client credentials khớp token thật | `test_c1_client_credentials_contract_issuers_and_audiences` |
| Bảng danh tính dịch vụ và ủy quyền của người dùng khớp thành phần giả lập | `test_c2_service_identity_versus_user_delegation_table` |
| Chỉ dùng siêu dữ liệu trên máy, đã tắt socket | `test_c3_all_metadata_comes_from_local_fixtures` |
| Issuer có đường dẫn: chèn vào giữa rồi nối vào cuối, theo thứ tự SEP-2351 | `test_c4_pathful_issuer_insertion_then_appending_order` |
| Máy chủ phân quyền không cấp refresh token, client xin lại với cùng scope | `test_c5_as_declines_refresh_token_client_reauthorizes_same_scope` |
| Ủy quyền của người dùng với PKCE và `resource` | `test_user_delegation_auth_code_pkce_resource_indicator` |
| Ba audience khác nhau, và MCP server không bao giờ chấp nhận ID-JAG | `test_c1_id_jag_exchange_issuers_and_audiences` |
| Token sai audience bị từ chối | `test_wrong_audience_token_rejected` |
| Lùi khi EMA không được khai báo | `test_ema_not_advertised_falls_back_to_standard_user_delegation`, `test_ema_required_but_not_advertised_fails_cleanly` |
| Không hỗ trợ client credentials | `test_client_credentials_not_supported_fails_cleanly` |
| `iss` không khớp theo RFC 9207 bị từ chối trước yêu cầu token | `test_rfc9207_iss_mismatch_rejected_before_token_request`, `test_rfc9207_decision_table_matches_sdk` |
| Ba lần kiểm tra issuer là riêng biệt | `test_three_issuer_checks_are_distinct` |
| Làm mới không bao giờ mở rộng scope | `test_refresh_never_broadens_scope` |
| EMA gia hạn bằng ID-JAG mới, không bằng refresh token | `test_ema_access_token_has_no_refresh_and_renews_with_new_id_jag` |
| Máy chủ phân quyền từ chối ID-JAG sai: sai `aud`, `resource`, `client_id`, `typ` hoặc khóa ký, hết hạn, không có subject, hoặc scope vượt ID-JAG | `test_as_rejects_id_jag_claim_violations` |
| IdP áp dụng chính sách nhóm và quy tắc audience khi đổi token | `test_idp_enforces_policy_on_token_exchange` |
| Client credentials nằm trong mức cho phép của từng dịch vụ | `test_client_credentials_limits`, `test_client_id_colliding_with_user_subject_is_refused` |
| Cả hai token endpoint từ chối nhiều cách xác thực client cùng lúc bằng HTTP 400 `invalid_request` | `test_token_endpoints_reject_multiple_client_authentication_methods` |
| `Mcp-Method` và `Mcp-Name` phải khớp phần thân | `test_mcp_request_headers_must_match_body` |
| Thông tin xác thực lưu theo issuer | `test_credentials_keyed_by_issuer_after_server_moves` |
| Thứ tự đăng ký, CIMD và `application_type` của DCR | `test_registration_priority_pre_registered_then_cimd_then_dcr`, `test_cimd_client_id_is_portable_and_preferred_over_dcr`, `test_dcr_application_type_native_for_loopback_redirect`, `test_dcr_cannot_register_a_service_identity` |
| Các provider của MCP Python SDK chạy được với thành phần giả lập | `test_sdk_client_credentials_provider_with_secret`, `test_sdk_private_key_jwt_provider`, `test_sdk_identity_assertion_provider`, `test_fixture_token_verifier_matches_sdk_protocol` |
| Bước rà soát phát hiện việc mở rộng quyền | `test_audit_detects_each_kind_of_broadening` |
| Bản ghi và README khớp thành phần giả lập | `test_transcripts_match_fixtures`, `test_readme_matches_fixtures` |

[Bản TypeScript](solution/typescript/README.md) chạy các bài kiểm thử với cùng bước rà soát. Từ `solution/typescript`, chạy `npm ci`, `npm run build` và `npm test`. Chúng bao gồm ba audience, từ chối token sai audience, việc lùi và báo lỗi rõ ràng, `iss` không khớp theo RFC 9207, không được cấp refresh token, tìm issuer có đường dẫn và lưu thông tin xác thực theo issuer.

## Thử với tenant thật

Để lặp lại bài với nhà cung cấp danh tính thật, trước tiên hãy xem siêu dữ liệu họ công bố. Tìm `authorization_grant_profiles_supported` trên máy chủ phân quyền MCP và `identity_chaining_requested_token_types_supported` trên IdP. Nếu thiếu một trong hai, nhà cung cấp không hỗ trợ EMA và client nên lùi như bản ghi 04. Sau đó so sánh token đã giải mã với bảng trong [Mọi token trong bài](#every-token-in-the-lab).

> [!NOTE]
> Bài này chưa chạy với Microsoft Entra ID, Okta hay IdP nào khác. Một nhà cung cấp cụ thể có cấp ID-JAG không, và với claim nào, là **UNVERIFIED** (chưa kiểm chứng). [Bài Entra ID](../mcp-security-entra/README.md) trình bày cách thiết lập ủy quyền của người dùng chạy được với tenant thật.

## Những gì bài này chưa kiểm chứng

Các mục sau nằm ngoài phạm vi kiểm thử, và đều là **UNVERIFIED** (chưa kiểm chứng):

- Hành vi của nhà cung cấp danh tính thật, gồm Microsoft Entra ID và Okta.
- Mạng thật và TLS. Mọi yêu cầu là lời gọi hàm trong cùng tiến trình.
- Những phần của bài Python mà bản TypeScript không lặp lại, như kiểm thử provider của SDK và đăng ký CIMD, DCR. README của nó liệt kê đầy đủ.
- Lint Markdown và hiển thị Mermaid của README này.
- Tính tuân thủ đầy đủ của MCP server. Server giả lập chỉ trả lời `tools/call`. Đối tượng khả năng của nó giống cái mà kết quả `server/discover` sẽ mang, nhưng nó không phục vụ phương thức `server/discover`.
- Dùng xác nhận SAML hoặc refresh token của IdP làm subject khi đổi token.
- Quản lý khóa trong hệ thống thật. Các thành phần giả lập tạo khóa dùng một lần khi khởi động.

## Liên hệ với các bài khác

- [Bảo mật MCP](../../02-Security/README.md) giới thiệu OAuth cho MCP và có ví dụ TypeScript về CIMD và DCR.
- [Entra ID](../mcp-security-entra/README.md) cấp access token Entra thông thường cho ủy quyền của người dùng. Bài đó không trình bày việc đổi ID-JAG.
- [Demo OAuth 2.0](../mcp-oauth2-demo/README.md) chạy máy chủ phân quyền Spring với `client_credentials`. Nó có trước các quy định của phần mở rộng client credentials, như audience của xác nhận client.

## Nguồn tham chiếu

Đã kiểm tra ngày 2026-12-03 theo các trang dưới đây. Cả hai phần mở rộng phân quyền đều ở mức **Stable** trong [trang tổng quan phần mở rộng](https://modelcontextprotocol.io/extensions/overview).

### Nguồn quy phạm

| Chủ đề | Nguồn | Trạng thái |
| --- | --- | --- |
| EMA: `audience` và `resource` khi đổi token (MUST), audience của access token (MUST), tìm hiểu qua `authorization_grant_profiles_supported` | [Tổng quan EMA](https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization), [đặc tả EMA 2026-07-28](https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/enterprise-managed-authorization/2026-07-28/enterprise-managed-authorization.mdx) mục 4, 5.1, 6 | SEP-990, Stable |
| Định dạng ID-JAG, `typ` là `oauth-id-jag+jwt`, không có refresh token (SHOULD NOT), siêu dữ liệu IdP | [draft-ietf-oauth-identity-assertion-authz-grant-04](https://www.ietf.org/archive/id/draft-ietf-oauth-identity-assertion-authz-grant-04.html) mục 4.4.1, 4.4.3, 7 | IETF Internet-Draft |
| Client credentials: `iss`, `sub` và `aud` của xác nhận (chỉ issuer), khả năng của client trong `_meta`, khai báo tùy chọn ở server | [OAuth Client Credentials](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials), [đặc tả 2026-07-28](https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/oauth-client-credentials/2026-07-28/oauth-client-credentials.mdx) | SEP-1046, Stable |
| Phần mở rộng phải được bật; lùi hoặc từ chối khi không hỗ trợ | [Tổng quan phần mở rộng](https://modelcontextprotocol.io/extensions/overview#graceful-degradation) | Hiện hành |
| Thứ tự tìm issuer có đường dẫn (MUST), issuer trong siêu dữ liệu phải khớp chính xác (MUST) | [Tìm máy chủ phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery) | SEP-2351, 2026-07-28 |
| `offline_access` (MAY), không giả định có refresh token (MUST NOT), không đưa vào siêu dữ liệu tài nguyên (SHOULD NOT) | [Refresh token](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#refresh-tokens) | SEP-2207, 2026-07-28 |
| Xin thêm quyền dùng hợp của các scope | [Luồng xin thêm quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#step-up-authorization-flow) | SEP-2350, 2026-07-28 |
| Kiểm tra `iss` trong phản hồi phân quyền (MUST), không chuẩn hóa (MUST NOT) | [Kiểm tra phản hồi phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#authorization-response-validation), [RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207#section-2.4) | 2026-07-28 |
| Thứ tự đăng ký (SHOULD), `application_type` (MUST), thông tin xác thực theo issuer (MUST) | [Đăng ký client](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration) | 2026-07-28; DCR bị khuyến cáo ngừng dùng |
| Làm mới không mở rộng được scope | [RFC 6749 mục 6](https://datatracker.ietf.org/doc/html/rfc6749#section-6) | RFC |
| URL siêu dữ liệu và khớp issuer | [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) mục 3.1 và 3.3 | RFC |
| `typ` của access token là `at+jwt`, kiểm tra `iss` và `aud` | [RFC 9068](https://datatracker.ietf.org/doc/html/rfc9068) mục 4 | RFC |
| Đổi token, JWT bearer grant và xác nhận client, PKCE, resource indicator, siêu dữ liệu tài nguyên được bảo vệ | [RFC 8693](https://datatracker.ietf.org/doc/html/rfc8693), [RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523), [RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636), [RFC 8707](https://datatracker.ietf.org/doc/html/rfc8707), [RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728) | RFC |

### Quy ước của bài, không thuộc đặc tả

- Lỗi `user_delegation_required` và quy tắc token dịch vụ không gọi được công cụ của người dùng là chính sách server trong bài.
- Chính sách nhóm của IdP, mức scope cho phép của từng dịch vụ và việc máy chủ phân quyền bỏ `offline_access` là thiết lập giả lập.
- Xin phân quyền lại với cùng scope khi không được cấp refresh token là cách làm an toàn suy ra từ MUST NOT ở trên. Đặc tả không quy định client phải làm gì tiếp theo.
- Từ chối client ID trùng subject của người dùng, từ chối xác nhận bị phát lại và giới hạn thời hạn xác nhận ở 300 giây là các lựa chọn tăng cường bảo mật.
- `X-Fixture-User` thay cho phiên trình duyệt. Máy chủ phân quyền thật dùng cookie và trang đăng nhập.

Quay lại [Chủ đề nâng cao](../README.md).
