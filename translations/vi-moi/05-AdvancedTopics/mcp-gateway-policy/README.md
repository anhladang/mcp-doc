# Chính sách gateway: phân quyền đúng yêu cầu mà gateway chuyển tiếp

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Nhiều hệ thống MCP đặt một gateway trước server. Gateway định tuyến, giới hạn tần suất và phân quyền, thường không phân tích JSON. Từ 2026-07-28, HTTP client sao chép phương thức JSON-RPC, tên công cụ hoặc tài nguyên, và một số đối số công cụ vào header HTTP để gateway làm việc đó nhẹ nhàng hơn. Các header này là lời khai của client, không phải sự thật. Trong bài thực hành này, bạn xây một gateway chứng minh header khớp phần thân, xác thực token, rồi phân quyền dựa vào token và phần thân nó chuyển tiếp, không bao giờ chỉ dựa vào header.

Hãy hình dung quầy lễ tân của tòa nhà văn phòng. Nhãn khách của bạn ghi "Tầng 3, gặp Sam." Bảo vệ so nhãn với lịch hẹn trong sổ, kiểm tra thẻ căn cước, rồi quyết định dựa vào lịch hẹn và thẻ. Nhãn không khớp lịch hẹn thì bạn phải quay lại lễ tân, và chỉ riêng nhãn không bao giờ mở được cửa.

## Mục tiêu bài học

- So `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name` và `Mcp-Param-*` với phần thân JSON-RPC, và từ chối khi không khớp bằng HTTP 400 và `-32020`.
- Chú thích một đối số không bí mật bằng `x-mcp-header`, và nhận ra những chú thích đặc tả cấm.
- Tách xác thực (chữ ký, issuer, audience, thời hạn) khỏi phân quyền (scope), và chứng minh header sao chép không bao giờ cấp quyền.
- Trả `403 insufficient_scope`, rồi chạy việc xin thêm quyền có giới hạn, yêu cầu hợp các scope và xử lý khi người dùng từ chối.
- Chuyển `traceparent`, `tracestate` và `baggage` theo chuẩn W3C qua chặng MCP đến nhà cung cấp phía sau, và bỏ baggage nhạy cảm trên đường đi.
- Thử lại thao tác ghi bị mất phản hồi bằng ID yêu cầu mới và cùng khóa thao tác, để việc ghi chỉ xảy ra một lần.

## Chuẩn bị

Học xong [Lời chào MCP được bảo vệ bằng OAuth](../mcp-oauth2-demo/README.md), [Định tuyến yêu cầu công cụ MCP](../mcp-routing/README.md) và [Yêu cầu không lưu trạng thái và mã tham chiếu rõ ràng](../../03-GettingStarted/17-stateless-core/README.md). [Ví dụ phân quyền CIMD](../../02-Security/samples/cimd-dcr-auth/README.md) giới thiệu các kiểm tra header và RFC 9207 mà bài này dựa vào.

| Ngôn ngữ | Runtime | SDK cố định | Hướng dẫn |
| --- | --- | --- | --- |
| Python | Python 3.13.17 | `mcp==2.3.0` | [Lời giải Python](solution/python/README.md) |
| TypeScript | Node.js 26.14.0 | `@modelcontextprotocol/server` và `@modelcontextprotocol/client` 2.4.0 | [Lời giải TypeScript](solution/typescript/README.md) |

Bạn không cần gói đăng ký đám mây, nhà cung cấp danh tính thật hay thông tin xác thực thật. Mọi thứ chạy ở `127.0.0.1` với một issuer trên máy có khóa ký cố ý công khai, nên đừng bao giờ dùng lại khóa đó. Chính sách Azure API Management ở cuối bài là phần tự chọn chưa kiểm thử.

## Yêu cầu đi qua những đâu

```mermaid
sequenceDiagram
    participant H as Host client
    participant A as Lab issuer
    participant G as Gateway
    participant S as MCP server
    participant P as Provider stub
    H->>G: tools/call get_forecast + Mcp-Method, Mcp-Name, Mcp-Param-Region, bearer token
    Note over G: 1. Authenticate the token<br/>2. Check headers against the body<br/>3. Authorize from token scopes and body
    G->>S: The same bytes, allowlisted headers only
    Note over S: Re-validate the token and re-check the scope
    S->>P: GET /forecast with the server's own credential, child traceparent, tracestate, allowlisted baggage
    P-->>S: Forecast
    S-->>H: Result (through the gateway)
    H->>G: tools/call book_slot with a forecast:read token
    G-->>H: 403 insufficient_scope, scope="slots:book"
    H->>A: Consent to forecast:read slots:book (the union)
    A-->>H: Code and iss, then a new token
    H->>G: Retry once with the new token and a new request ID
```

Mỗi lời giải có cùng bốn phần:

| Phần | Python | TypeScript | Làm gì |
| --- | --- | --- | --- |
| Gateway | `gateway.py` | `src/gateway.ts` | Kiểm tra, xác thực, phân quyền, ghi span, và chuyển tiếp đúng các byte đã kiểm tra. |
| MCP server | `server.py` | `src/server.ts` | Cung cấp `get_forecast(region)` và `book_slot(operation_key, region, slot)`, kiểm tra lại scope và gọi nhà cung cấp. |
| Client phía host | `client.py` | `src/client.ts` | Sao chép header, xin thêm scope, truyền ngữ cảnh trace và thử lại an toàn khi mất phản hồi. |
| Issuer của bài | `tokens.py` | `src/tokens.ts` | Cấp và kiểm tra token HS256, giả lập bước đồng ý và đổi code. |
<a id="run-the-lab"></a>


## Chạy bài thực hành

Từ [`solution/python`](solution/python/README.md), cài SDK cố định và chạy client phía host. Nó khởi động nhà cung cấp, MCP server và gateway ở các cổng loopback còn trống.

```powershell
cd solution/python
python -m pip install -r requirements.txt
python -W error client.py
```

Kết quả mong đợi:

```text
{"step": "tools/list", "tools": ["book_slot", "get_forecast"]}
{"step": "get_forecast", "summary": "Cold and clear", "same_trace": true}
{"step": "provider hop", "baggage": "tenant=contoso"}
{"step": "step-up consent", "scopes": ["forecast:read", "slots:book"]}
{"step": "book_slot", "replayed": true, "side_effects": 1}
```

| Kết quả | Cho thấy gì |
| --- | --- |
| `tools/list` | Không công cụ nào bị loại, nên cả hai chú thích `x-mcp-header` đều hợp lệ. |
| `same_trace` | Span của server có cùng trace ID với host. |
| `provider hop` | Host gửi `tenant=contoso,user.email=alice@example.com`. Chỉ `tenant` nằm trong danh sách cho phép đến được nhà cung cấp. |
| `step-up consent` | Token có `forecast:read`. Thông báo của `book_slot` cần `slots:book`, và client xin hợp của cả hai. |
| `book_slot` | Gateway bỏ phản hồi đầu tiên sau khi việc đặt chỗ đã được ghi. Lần thử lại dùng ID yêu cầu mới và cùng khóa thao tác, nên kho trả lại lần đặt cũ thay vì đặt thêm. |

Lời giải TypeScript chỉ có kiểm thử. Từ [`solution/typescript`](solution/typescript/README.md):

```powershell
cd solution/typescript
npm ci
npm test
npm run build
```
<a id="check-the-routing-headers-against-the-body"></a>


## So header định tuyến với phần thân

Client Streamable HTTP gửi các header sau ở mỗi POST. Gateway đọc được chúng mà không cần phân tích JSON, nên trước tiên phải chứng minh chúng đúng.

| Header | Nguồn trong phần thân | Bắt buộc ở |
| --- | --- | --- |
| `MCP-Protocol-Version` | `_meta["io.modelcontextprotocol/protocolVersion"]` | Mọi yêu cầu |
| `Mcp-Method` | `method` | Mọi yêu cầu |
| `Mcp-Name` | `params.name` | `tools/call` và `prompts/get` |
| `Mcp-Name` | `params.uri` | `resources/read` |

Phương thức không nêu tên gì, như `tools/list` hay `server/discover`, không có `Mcp-Name`, và gateway chấp nhận:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Authorization: Bearer <token>
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/list

{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {"_meta": {...}}}
```

Từ một yêu cầu hợp lệ, đổi một chi tiết, gateway sẽ từ chối trước khi chuyển tiếp gì. Đây cũng là các trường hợp sai mà [ví dụ bảo mật 2.x](../../../../02-Security/samples/cimd-dcr-auth/test/server.test.ts) gửi đến server của nó:

| Thay đổi trên yêu cầu hợp lệ | Kết quả | Bài kiểm thử Python |
| --- | --- | --- |
| Bỏ `Mcp-Method` | 400, `-32020` | `test_missing_mcp_method_rejected_400_32020` |
| Gửi `Mcp-Method: tools/list` với phần thân `tools/call` | 400, `-32020` | `test_mcp_method_that_disagrees_with_body_rejected` |
| Gửi `tools/call` không có `Mcp-Name` | 400, `-32020` | `test_missing_mcp_name_on_tools_call_rejected` |
| Gửi `resources/read` với `Mcp-Name: forecast://other` | 400, `-32020` | `test_resources_read_with_other_uri_in_mcp_name_rejected` |
| Bỏ `MCP-Protocol-Version` | 400, `-32020` | `test_missing_protocol_version_rejected_400_32020` |
| Gửi `MCP-Protocol-Version: 2025-06-18` | 400, `-32022` kèm `data.supported` | `test_older_protocol_version_rejected_400_32022` |

Yêu cầu `tools/list` hợp lệ ở trên, không có `Mcp-Name`, là `test_tools_list_without_mcp_name_passes`.

Với `resources/read`, `Mcp-Name` mang URI, ví dụ `Mcp-Name: forecast://regions`. Giá trị không gửi được dưới dạng ASCII thuần dùng dạng đánh dấu `=?base64?...?=`, và gateway giải mã trước khi so sánh.

Gateway kiểm tra theo thứ tự cố định, và lỗi ở bước nào cũng dừng yêu cầu trước khi chuyển tiếp:

1. Từ chối `Origin` của trình duyệt (403), phần thân không phải JSON (415) hoặc lớn hơn 64 KB (413).
2. Xác thực bearer token (401).
3. Phân tích đúng một yêu cầu JSON-RPC (`-32700` hoặc `-32600`).
4. Từ chối header định tuyến lặp lại, thiếu `MCP-Protocol-Version` (`-32020`), hoặc phiên bản gateway không hỗ trợ (`-32022`).
5. So `Mcp-Method` và `Mcp-Name` với phần thân (`-32020`).
6. Tra công cụ hoặc phương thức trong chính sách gateway. Không có trong danh sách thì nhận 403 `access_denied`.
7. So từng header `Mcp-Param-*` với đối số công cụ (`-32020`).
8. Kiểm tra scope (403 `insufficient_scope`).
9. Ghi một span của gateway và chuyển tiếp các byte đã kiểm tra.

Header không khớp phần thân nhận HTTP 400 và một lỗi JSON-RPC, ví dụ:

```json
{"jsonrpc":"2.0","id":7,"error":{"code":-32020,"message":"Mcp-Param-Region header does not match the request body's 'region' argument"}}
```

## Sao chép đối số không bí mật bằng `Mcp-Param-Region`

Server có thể yêu cầu client sao chép một đối số công cụ vào header `Mcp-Param-{Name}`. Khu vực dự báo không phải bí mật, nên server Python chú thích nó:

```python
Region = Annotated[
    Literal["north", "south", "east", "west"],
    Field(description="Forecast region.", json_schema_extra={"x-mcp-header": "Region"}),
]
```

Khi đó `tools/list` trả lược đồ thuộc tính sau, và client gửi `Mcp-Param-Region: north` ở mỗi lời gọi:

```json
{"description": "Forecast region.", "enum": ["north", "south", "east", "west"], "title": "Region", "type": "string", "x-mcp-header": "Region"}
```

Đặc tả coi chú thích là không hợp lệ khi giá trị rỗng, không phải token theo RFC 9110, hoặc trùng với chú thích khác khi không phân biệt hoa thường. Nó cũng không hợp lệ trên tham số `number`, `object` hay `array`, hoặc trên thuộc tính nằm dưới `items`, `oneOf`, `anyOf`, `allOf`, `not`, `if`/`then`/`else` hay `$ref`. Client phải bỏ công cụ có chú thích không hợp lệ khỏi danh sách. Python SDK chặt hơn và từ chối đăng ký công cụ đó.

> [!IMPORTANT]
> Proxy, bộ cân bằng tải và nhật ký thấy được giá trị header. Không bao giờ chú thích mật khẩu, API key, token hay dữ liệu cá nhân. Đặc tả nói server **KHÔNG NÊN** (SHOULD NOT) làm vậy.

Gateway cũng chuyển tiếp header `Mcp-Param-*` mà nó không nhận ra, đúng như đặc tả yêu cầu, nhưng header đó không bao giờ thay đổi quyết định chính sách.

## Xác thực, rồi phân quyền theo phần thân

Gateway chạy hai kiểm tra riêng, và mỗi kiểu lỗi có bài kiểm thử riêng.

**Xác thực** trả lời "Ai đang gọi?" Gateway kiểm tra chữ ký, `iss`, `aud` và `exp`. Token từ issuer khác bị từ chối dù mang đủ scope, và token cấp cho tài nguyên khác bị từ chối vì audience phải là URL của gateway này. Cả hai nhận 401 `invalid_token`. Yêu cầu không có token nhận 401 không kèm mã lỗi, có `scope` và `resource_metadata` để client biết bắt đầu từ đâu:

```text
401 WWW-Authenticate: Bearer scope="forecast:read", resource_metadata="http://127.0.0.1:<port>/.well-known/oauth-protected-resource/mcp"
```

**Phân quyền** trả lời "Bên gọi này có được làm điều phần thân yêu cầu không?" Gateway đọc tên công cụ từ phần thân (sau khi xác nhận header khớp) và tra scope cần có. `slots:admin` bao gồm `slots:book`, vì server phải tính đến thứ bậc scope. Thiếu scope thì nhận một thông báo duy nhất liệt kê mọi scope mà thao tác cần:

```text
403 WWW-Authenticate: Bearer error="insufficient_scope", error_description="The token lacks a scope this request needs", scope="slots:book", resource_metadata="http://127.0.0.1:<port>/.well-known/oauth-protected-resource/mcp"
```

Header sao chép không bao giờ cấp quyền. Yêu cầu có header ghi `get_forecast` trong khi phần thân gọi `book_slot` bị loại ở bước kiểm tra header, trước mọi logic về scope. Danh tính bên gọi chỉ lấy từ claim `sub` của token. Gateway bỏ qua `clientInfo` và chỉ chuyển tiếp các header trong danh sách cho phép, nên header như `X-User: admin` không bao giờ đến server.

MCP server kiểm tra lại cùng token và scope, nên yêu cầu đi vòng qua gateway vẫn không làm được nhiều hơn quyền của token. Khi gọi nhà cung cấp, server dùng thông tin xác thực của chính nó, không bao giờ dùng token của người dùng.

## Xin thêm quyền khi thiếu scope

Khi host nhận `403 insufficient_scope`, nó:

1. Đọc `scope` trong thông báo.
2. Yêu cầu hợp của các scope đã xin trước đó và các scope vừa được nêu. Trong Python, `union_scopes()` của `mcp.client.auth.utils` làm việc này.
3. Chạy bước đồng ý. Issuer của bài gọi một callback mà bài kiểm thử có thể đặt để đồng ý, từ chối hoặc chỉ cấp một phần scope.
4. So `iss` trong phản hồi phân quyền với issuer đã ghi nhận trước khi đổi code (RFC 9207).
5. Thử lại yêu cầu gốc một lần với token mới và ID yêu cầu mới.

Client cho phép xin thêm một lần cho mỗi cặp server và thao tác. Nếu người dùng từ chối, client ném `StepUpDeclined`, giữ token hiện có và không hỏi lại cho thao tác đó. Các lời gọi mà token cũ cho phép vẫn chạy. Nếu issuer chỉ cấp một phần scope, lần thử lại sẽ thất bại và client dừng thay vì lặp mãi.

> [!NOTE]
> Issuer của bài không có chuyển hướng trình duyệt, PKCE, discovery hay đăng ký client. Nó chỉ minh họa bước đồng ý, hợp scope, `iss` và việc thử lại. Để xem luồng authorization code đầy đủ, dùng [ví dụ phân quyền CIMD](../../02-Security/samples/cimd-dcr-auth/README.md) hoặc nhà cung cấp danh tính thật.

## Truyền trace qua chặng MCP

Host đặt ngữ cảnh trace W3C trong `_meta` của yêu cầu:

```json
"_meta": {
  "traceparent": "00-4bf92f3577b34da6a3ce929d0e0e4736-<host span>-01",
  "tracestate": "lab=gateway",
  "baggage": "tenant=contoso,user.email=alice@example.com"
}
```

Mỗi chặng bắt đầu một span con với cùng trace ID và span ID mới:

```text
root 00f067aa0ba902b7          (the host's caller)
└── host tools/call
    ├── gateway POST /mcp tools/call
    └── mcp-server tools/call get_forecast
        └── provider GET /forecast
```

Span của gateway và của server là anh em, vì gateway chuyển tiếp phần thân nguyên vẹn nên `_meta.traceparent` vẫn trỏ đến span của host. Muốn gateway là cha của server, nó phải viết lại phần thân mà nó vừa kiểm tra.

Ở chặng đến nhà cung cấp, server gửi trace trong header HTTP chuẩn. Nó chỉ chuyển `tracestate` khi `traceparent` phân tích được, và chỉ giữ các khóa baggage trong danh sách cho phép. Nó bỏ các thuộc tính sau dấu chấm phẩy của từng thành phần, vì danh sách cho phép theo khóa không bao gồm các thuộc tính đó. Nhờ vậy `user.email` bị loại cả khi là thành phần riêng lẫn khi là thuộc tính của `tenant`. `traceparent` sai định dạng không làm lời gọi thất bại: server bắt đầu trace mới và bỏ `tracestate`, như W3C Trace Context yêu cầu.

## Thử lại khi mất phản hồi mà không lặp tác dụng phụ

Trong 2026-07-28, luồng phản hồi bị đứt sẽ làm mất yêu cầu đang chạy. Không có việc phát lại bằng `Last-Event-ID`. Client phải gửi lại với ID yêu cầu mới, nên ứng dụng của bạn phải làm cho việc thử lại an toàn.

Gateway kiểm thử chuyển tiếp lời gọi `book_slot`, để việc đặt chỗ được ghi, rồi trả một luồng sự kiện rỗng. Client không thấy phản hồi và ném `ResponseLost`. Sau đó nó gửi cùng đối số, gồm cả cùng `operation_key`, dưới ID JSON-RPC mới. Kho đặt chỗ dùng khóa là bên gọi và khóa thao tác, nên trả lần đặt đầu tiên kèm `replayed: true` thay vì đặt lại. Một bài kiểm thử tương ứng cho thấy khóa mới sẽ đặt hai lần, và một bài khác cho thấy dùng lại khóa với đối số khác sẽ thất bại.

> [!TIP]
> Tạo khóa thao tác một lần cho mỗi ý định của người dùng, trước lần thử đầu tiên, và dùng lại cho mọi lần thử lại của ý định đó.

## Yêu cầu quy phạm và quy ước của bài

| Quy tắc | Mức độ | Nguồn | Bằng chứng trong bài |
| --- | --- | --- | --- |
| Gửi `Mcp-Method` ở mọi yêu cầu và `Mcp-Name` ở `tools/call`, `resources/read`, `prompts/get` | BẮT BUỘC (REQUIRED) | [Header yêu cầu chuẩn](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#standard-request-headers) (SEP-2243) | Kiểm thử định tuyến |
| Từ chối header định tuyến thiếu hoặc không khớp bằng 400 và `-32020` | PHẢI (MUST) | [Kiểm tra ở server](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#server-validation) | Kiểm thử định tuyến |
| Thành phần trung gian dựa vào header sao chép từ chối phiên bản thiếu hoặc cũ | NÊN (SHOULD) | [Kiểm tra ở server](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#server-validation) | Kiểm thử phiên bản |
| Server có thể chú thích tham số; client sao chép và bỏ công cụ có chú thích không hợp lệ | CÓ THỂ (MAY) / PHẢI (MUST) | [Header tùy chỉnh từ tham số công cụ](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#custom-headers-from-tool-parameters) (SEP-2243) | Kiểm thử `Mcp-Param` |
| Không chú thích tham số nhạy cảm | KHÔNG NÊN (SHOULD NOT) | [Công cụ: `x-mcp-header`](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#x-mcp-header) | `region` là giá trị duy nhất được chú thích |
| So giá trị header với phần thân; chuyển tiếp header `Mcp-Param-*` không nhận ra | PHẢI (MUST) | [Hành vi server với header tùy chỉnh](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#server-behavior-for-custom-headers) | Kiểm thử `Mcp-Param` |
| Kiểm tra header `Origin` và từ chối giá trị không hợp lệ bằng 403 | PHẢI (MUST) | [Bảo mật và endpoint](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#security-%26-endpoint) | Kiểm thử Origin |
| Kiểm tra audience của token; trả 401 cho token không hợp lệ hoặc hết hạn | PHẢI (MUST) | [Xử lý token](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#token-handling) | Kiểm thử xác thực |
| Không chuyển token của client đến API phía sau | KHÔNG ĐƯỢC (MUST NOT) | [Lưu ý bảo mật](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations) | Kiểm thử thông tin xác thực của nhà cung cấp |
| Trả 403 kèm `insufficient_scope`, `scope` và `resource_metadata`, liệt kê mọi scope cần trong một thông báo | NÊN (SHOULD) | [Lỗi thiếu scope khi chạy](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#runtime-insufficient-scope-errors) | Kiểm thử scope |
| Tính đến thứ bậc scope | PHẢI (MUST) | [Luồng xin thêm quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#step-up-authorization-flow) | Kiểm thử `slots:admin` |
| Yêu cầu hợp các scope, chỉ thử lại vài lần và theo dõi số lần | NÊN (SHOULD) | [Luồng xin thêm quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#step-up-authorization-flow) | Kiểm thử xin thêm quyền |
| Kiểm tra `iss` nếu có trước khi đổi code | PHẢI (MUST) | [Kiểm tra phản hồi phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization#authorization-response-validation) (SEP-2468) | Kiểm thử RFC 9207 |
| Khi có, `traceparent`, `tracestate` và `baggage` theo định dạng W3C | PHẢI (MUST) | [`_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic#_meta) (SEP-414) | Kiểm thử trace |
| Gửi lại yêu cầu từ luồng bị đứt bằng ID yêu cầu mới | PHẢI (MUST) | [Mục 9 trong nhật ký thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog) (SEP-2575) | Kiểm thử mất phản hồi |
| Từ chối công cụ lạ, chỉ chuyển tiếp header trong danh sách cho phép, lọc baggage, dùng khóa thao tác | Kinh nghiệm | Bài này | Mọi nhóm kiểm thử |

## Đưa các kiểm tra sang Azure API Management (tự chọn)

[`apim-policy.xml`](../../../../05-AdvancedTopics/mcp-gateway-policy/apim-policy.xml) phác thảo cùng các kiểm tra dưới dạng chính sách Azure API Management, theo [Cấu hình ranh giới APIM](../mcp-oauth2-demo/apimoauth.md#configure-the-apim-boundary). Nó dùng `validate-jwt` để xác thực, phân tích phần thân với `preserveContent: true`, so `Mcp-Method`, `Mcp-Name` và `Mcp-Param-Region` với phần thân, kiểm tra scope từ token đã xác thực, và chuyển tiếp yêu cầu với `buffer-response="false"`.

> [!WARNING]
> `apim-policy.xml` là phần tự chọn chưa kiểm thử. Nó chưa được triển khai hay chạy. Hãy thử trên một API Management không phải hệ thống thật trước khi dựa vào nó. Các bài kiểm thử Python và TypeScript là hành vi tham chiếu.

## Khác biệt giữa các SDK

- **Chú thích không hợp lệ:** Python ném `InvalidSignature` khi đăng ký công cụ. TypeScript 2.4.0 ghi cảnh báo rồi vẫn đăng ký, nên bài kiểm thử TypeScript kiểm tra bộ quét chú thích của chính gateway.
- **Kiểm tra định tuyến:** `classify_inbound_request()` của Python kiểm tra `Mcp-Name`. TypeScript SDK giữ các kiểm tra sự có mặt và tên ở bên trong, nên `src/gateway.ts` tự thực hiện.
- **Thông báo khi thiếu token:** Cả hai gateway không gửi mã lỗi khi thiếu token, như RFC 6750 mục 3.1 khuyến nghị. `requireBearerAuth` của TypeScript SDK thì thêm `invalid_token`.
- **Cách bố trí:** Python chạy gateway, server và nhà cung cấp thành ba điểm lắng nghe loopback. TypeScript chỉ chạy gateway trên loopback và gọi server cùng nhà cung cấp trong cùng tiến trình.
<a id="verify-the-behavior"></a>


## Kiểm chứng hành vi

Python có 44 bài trong `test_gateway.py`, TypeScript có 27 bài trong `test/gateway.test.ts`. Chúng chạy ngoại tuyến và dùng cổng loopback tạm thời.

| Tiêu chí | Bài kiểm thử Python | Bài kiểm thử TypeScript |
| --- | --- | --- |
| Yêu cầu hợp lệ không có `Mcp-Name` được chấp nhận | `test_tools_list_without_mcp_name_passes` | "tools/list without Mcp-Name passes" |
| `Mcp-Name` là URI ở `resources/read` | `test_resources_read_mcp_name_is_the_uri`, `test_resources_read_with_other_uri_in_mcp_name_rejected` | Chưa chuyển sang |
| `Mcp-Method` thiếu hoặc không khớp nhận 400 và `-32020` | `test_missing_mcp_method_rejected_400_32020`, `test_mcp_method_that_disagrees_with_body_rejected` | "missing Mcp-Method is rejected with 400 and -32020", "Mcp-Method that disagrees with the body is rejected" |
| `Mcp-Name` thiếu hoặc không khớp bị từ chối và không chuyển tiếp | `test_missing_mcp_name_on_tools_call_rejected` | "Mcp-Name that disagrees with the body is rejected and not forwarded", "a tools/call without Mcp-Name is rejected and not forwarded" |
| Kiểm tra phiên bản giao thức | `test_missing_protocol_version_rejected_400_32020`, `test_older_protocol_version_rejected_400_32022` | "missing protocol version is -32020 and an older one is -32022" |
| Từ chối header lặp lại, `Origin` và GET | `test_duplicate_routing_header_rejected`, `test_browser_origin_rejected_403`, `test_get_on_mcp_endpoint_returns_405` | "a repeated routing header is rejected" |
| Chú thích `Mcp-Param-Region` hợp lệ được sao chép và kiểm tra | `test_valid_region_annotation_is_mirrored_and_validated`, `test_base64_region_decoded_and_malformed_rejected` | "the listed schema carries x-mcp-header and the SDK client mirrors it" |
| Chú thích không hợp lệ bị từ chối | `test_invalid_annotation_rejected_at_registration`, `test_client_excludes_tool_with_invalid_annotation` | "valid and invalid x-mcp-header annotations" |
| Header `Mcp-Param` không khớp phần thân hoặc bị thiếu thì bị từ chối | `test_region_header_body_mismatch_rejected_400_32020_not_forwarded`, `test_missing_region_header_rejected`, `test_duplicate_region_header_rejected` | "a Region header that disagrees with the body is rejected and not forwarded", "a missing Region header is rejected" |
| Header `Mcp-Param` không nhận ra được chuyển tiếp và không cấp quyền gì | `test_unrecognized_mcp_param_forwarded_and_grants_nothing` | Chưa chuyển sang |
| Xác thực: thiếu token, issuer, audience, thời hạn, chữ ký | `test_missing_token_401_with_resource_metadata`, `test_wrong_issuer_401_even_with_every_scope`, `test_wrong_audience_401`, `test_expired_token_401`, `test_bad_signature_401` | "a missing token gets 401 with resource metadata and no error code", "a token from the wrong issuer gets 401 even with every scope", "a token for another resource gets 401", "an expired token gets 401" |
| Phân quyền: scope, tách riêng với issuer | `test_insufficient_scope_403_with_scope_param`, `test_resource_read_needs_forecast_scope`, `test_scope_hierarchy_admin_implies_book` | "a missing scope gets 403 insufficient_scope with the scope to request" |
| Header sao chép và `clientInfo` không cấp quyền | `test_projected_headers_do_not_authorize`, `test_identity_comes_from_token_not_client_info_or_headers` | "projected headers don't authorize: headers name an allowed tool, the body names another", "identity comes from the token, not clientInfo or a header" |
| Server kiểm tra lại scope | `test_server_rechecks_scope_when_gateway_bypassed` | "the server re-checks scopes when the gateway is bypassed" |
| Xin thêm quyền: thông báo, đồng ý, hợp scope, một lần thử lại | `test_step_up_challenge_consent_union_and_single_retry` | "challenge, consent, union of scopes, and one retry" |
| Từ chối xin thêm vẫn giữ quyền hiện có và không lặp | `test_step_up_refusal_keeps_existing_access_and_does_not_loop` | "a refusal keeps existing access and doesn't loop" |
| Số lần xin thêm có giới hạn | `test_step_up_bounded_when_issuer_grants_subset` | "retries are bounded when the issuer grants only a subset" |
| `iss` theo RFC 9207 được kiểm tra trước khi đổi code | `test_step_up_rejects_mismatched_iss_before_token_exchange`, `test_step_up_rejects_missing_advertised_iss` | "RFC 9207: a wrong or missing iss stops before the token exchange" |
| Cùng trace ID và liên kết cha đúng đến nhà cung cấp | `test_trace_reaches_provider_with_same_trace_id_and_parent_links`, `test_sdk_client_propagates_trace_and_mirrors_region` | "same trace ID, new span IDs, tracestate kept, sensitive baggage dropped" |
| Giữ `tracestate`, bỏ baggage nhạy cảm, không chuyển token người dùng | `test_tracestate_forwarded_and_sensitive_baggage_dropped`, `test_user_token_never_reaches_provider` | "same trace ID, new span IDs, tracestate kept, sensitive baggage dropped" |
| `traceparent` sai định dạng thì bắt đầu trace mới | `test_malformed_traceparent_starts_new_trace_not_rejected` | "a malformed traceparent starts a new trace instead of failing the call" |
| Mất phản hồi: ID mới, cùng khóa, một tác dụng phụ, không có `Last-Event-ID` | `test_dropped_response_retry_new_id_same_key_single_side_effect` | "new request ID, same operation key, one booking" |
| Mất phản hồi và hết lượt thử lại thì ném `ResponseLost` | `test_fresh_key_retry_would_double_book` | "a lost response surfaces as ResponseLost when retries run out" |
| Khóa mới đặt hai lần, dùng lại khóa với đối số mới thì thất bại | `test_fresh_key_retry_would_double_book`, `test_operation_key_reuse_with_different_args_rejected` | Chưa chuyển sang |
| Kết quả demo trong tài liệu khớp | `test_documented_demo_output` | Không áp dụng |

## Những gì bài này không bao gồm

- Nhà cung cấp danh tính thật, chuyển hướng trình duyệt, PKCE, tìm máy chủ phân quyền, đăng ký client và refresh token.
- OpenTelemetry SDK và bộ xuất. Bài ghi span trong bộ nhớ để kiểm thử xác nhận được.
- Lưu đệm phản hồi ở gateway. Kiểm tra `cacheScope` của từng kết quả trước khi thành phần trung gian dùng chung lưu nó.
- Phần mở rộng Tasks, giới hạn tần suất và quản lý khóa cho hệ thống thật.

## Nguồn tham chiếu

- `modelcontextprotocol/python-sdk@v2.3.0:src/mcp/shared/inbound.py` (`classify_inbound_request`, `find_duplicated_routing_header`, `unsupported_protocol_version_rejection`, `find_invalid_x_mcp_header`, `x_mcp_header_map`, `mcp_param_headers`, `validate_mcp_param_headers` và `encode_header_value`).
- `modelcontextprotocol/python-sdk@v2.3.0:src/mcp/server/mcpserver/tools/base.py` (từ chối `x-mcp-header` không hợp lệ khi đăng ký) và `src/mcp/client/auth/utils.py` (`union_scopes` và `validate_authorization_response_iss`).
- `modelcontextprotocol/typescript-sdk@v2.4.0`: `@modelcontextprotocol/server` (`createMcpHandler`, `requireBearerAuth`, `classifyInboundRequest`) và `@modelcontextprotocol/client` (`StreamableHTTPClientTransport`).
- Các mẫu trong bài theo `02-Security/samples/cimd-dcr-auth` của kho mã này, không thay đổi ví dụ đó.
- [Kênh Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http), [Phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [`_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic#_meta) và [nhật ký thay đổi 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog).
- [W3C Trace Context](https://www.w3.org/TR/trace-context/), [W3C Baggage](https://www.w3.org/TR/baggage/) và [RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207).

Quay lại [các bài chủ đề nâng cao](../README.md#lessons-and-sample-projects).
