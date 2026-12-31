# Bài tập với bên cũ bằng TypeScript

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là bản TypeScript của bài tập bên cũ/bên mới. Bạn kết nối client TypeScript chính thức đến cùng các bên giả lập cố định mà [lời giải Python](../python/) dùng, rồi dựa vào nội dung trao đổi để chứng minh phiên bản giao thức nào đã chạy. Các bài kiểm thử cho thấy SDK 2.4.0 lùi về 2025-11-25 khi nào, từ chối khi nào, và cách khiến việc hạ phiên bản ngầm phải báo lỗi.

Đọc [bài học](../../README.md) và [thẻ chuyển đổi TypeScript](../../cards/typescript.md) trước. Chúng giải thích các quy tắc mà bộ kiểm thử này kiểm tra.

## Bạn cần gì

- Node.js 26.14.0.
- Python 3.10 trở lên trong `PATH` với tên `python`. Các bên giả lập chỉ dùng thư viện chuẩn của Python nên không cần cài gì. Nếu trình thông dịch tên là `python3`, đặt `PYTHON=python3` trước khi chạy kiểm thử.

Client là `@modelcontextprotocol/client` cố định ở 2.4.0. TypeScript cố định ở 6.0.3 và `@types/node` ở 26.0.0. Phần ghi đè `cross-spawn` cố định ở commit phát hành 7.1.1 của dự án gốc `f408280b07671b1c24d22c7282259016da80403a`, cùng quy ước với [lời giải lõi không lưu trạng thái](../../../17-stateless-core/solution/typescript/README.md). npm kiểm tra tính toàn vẹn theo lockfile.

## Chạy kiểm thử

Từ thư mục này:

```powershell
npm ci
npm run build
npm test
```

Kết quả mong đợi: `tests 30`, `pass 30` và `fail 0` trong chưa đến 15 giây. Mỗi bài kiểm thử tự khởi động tiến trình của bên giả lập và dừng nó khi xong.

## Bộ kiểm thử hoạt động thế nào

Các bài kiểm thử không có MCP server riêng. Chúng khởi động các bên giả lập Python từ `../python` bằng `python <peer>.py`:

| Bên giả lập | Là gì |
| --- | --- |
| `auth_error_peer.py` | Server stdio 2026-07-28 nghiêm ngặt. `get_forecast` cần `WEATHER_TOKEN=let-me-in`, nếu không trả `-32010`. Nó trả lời `initialize` bằng `-32022`. |
| `legacy_peer.py` | Server stdio 2025-11-25 cố định. `--discover-error` chọn cách trả lời `server/discover`. |
| `broken_peer.py` | Bên đã hỏng, im lặng hoặc ghi rác. |
| `http_peer.py` | Server Streamable HTTP 2025-11-25 cố định, trả lời `server/discover` bằng 400, 401 hoặc 403. |

Các tệp hỗ trợ trong `src` làm phần việc của bài:

- `trace.ts` ghi mọi thông điệp JSON-RPC, qua stdio (`recordTransport`) hoặc HTTP (`recordingFetch`). `proveRevision()` chỉ dựa vào bản ghi để xác định phiên bản đã chạy. `requireModern()` ném `SilentDowngradeError`, trừ khi bản ghi có `server/discover` thành công và mọi yêu cầu sau đó mang `2026-07-28` trong `_meta`. Dùng nó làm chốt chặn trong CI.
- `peers.ts` khởi động các bên giả lập. `InPlaceStdioClientTransport` là lớp con rỗng của `StdioClientTransport`. SDK 2.4.0 chỉ dò stdio trên tiến trình song song với lớp gốc, nên lớp con giữ bước dò trên tiến trình của phiên, nơi bản ghi thấy được.
- `outcomes.ts` báo `unsupported` khi bên kia không khai báo khả năng hoặc không liệt kê công cụ, và không gửi yêu cầu. Nó báo `failed` khi yêu cầu đã gửi và hỏng.
- `policy.ts` chứa quy tắc về quyền của bài, mô tả trong [Hành vi SDK quan sát được](#observed-sdk-behavior).

## Mỗi bài kiểm thử chứng minh gì

Tên bài có dạng `suite > test`, giữ nguyên như khi chạy.

| Bài kiểm thử | Chứng minh gì | Quy tắc |
| --- | --- | --- |
| a 2026-07-28 peer in auto mode > discovers 2026-07-28, never sends initialize, and gets schema-valid structured content | `mode: 'auto'` cho `getProtocolEra() === 'modern'` và `2026-07-28`. Bản ghi là `server/discover`, `tools/list`, `tools/call`, mọi yêu cầu mang `2026-07-28` trong `_meta`, và `requireModern()` đạt. | stdio: client hỗ trợ cả hai giao thức **NÊN** (SHOULD) dò bằng `server/discover` trước mọi yêu cầu khác ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)) |
| a 2026-07-28 peer in auto mode > probes on a sibling process with the base StdioClientTransport, so the session trace can't prove the era | Với `StdioClientTransport` gốc, bản ghi của phiên bắt đầu ở `tools/list`, nên `proveRevision()` báo `unproven` và `requireModern()` ném lỗi, dù `getProtocolEra()` báo `modern`. | Kinh nghiệm: chứng minh giao thức từ nội dung bạn đã ghi |
| a 2025-11-25 peer in auto mode > falls back to initialize when server/discover gets method-not-found, invalid-params, implementation-defined or empty-result (4 bài) | `-32601`, `-32602`, `-32000` và kết quả rỗng đều lùi về `initialize` ở `2025-11-25`. Lời gọi vẫn chạy, và `requireModern()` ném lỗi. | stdio: việc lùi **KHÔNG ĐƯỢC** (MUST NOT) dựa vào một mã lỗi cụ thể |
| a 2025-11-25 peer in auto mode > shows initialize but not the probe when the base StdioClientTransport probes on a sibling process | Khi dò trên tiến trình song song, bản ghi của phiên có `initialize` và `notifications/initialized`, không có `server/discover`. | Kinh nghiệm, như trên |
| a silent downgrade fails > pin mode refuses a 2025-11-25 peer before initialize | `{ pin: '2026-07-28' }` báo `SdkError` mã `EraNegotiationFailed`. Chỉ `server/discover` được gửi. | [Quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#compatibility-matrix), client mới với server cũ: qua stdio, client **NÊN** (SHOULD) gửi `server/discover` trước để thất bại ổn định |
| a silent downgrade fails > pin mode with a sibling probe never starts the session's own process | Khi dò trên tiến trình song song, chế độ pin thất bại trước khi tiến trình của phiên gửi gì. | Quy tắc phiên bản, như trên |
| a silent downgrade fails > the default mode speaks 2025-11-25 with no probe, and the trace guard catches it | Chế độ mặc định (`'legacy'`) gửi `initialize` trước, kết nối ở `2025-11-25`, và lời gọi chạy được. Chỉ `requireModern()` nhận ra. | Kinh nghiệm: chốt chặn bản ghi của bài |
| a silent downgrade fails > the default mode fails loudly against a 2026-07-28-only peer | Bên nghiêm ngặt từ chối `initialize` bằng `UnsupportedProtocolVersionError` (`-32022`) và `supported: ['2026-07-28']`, nên `connect()` báo lỗi. | [Quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#compatibility-matrix): client cũ với server mới sẽ thất bại, mã lỗi tùy cách triển khai. Server chỉ hỗ trợ giao thức mới **NÊN** (SHOULD) nêu các phiên bản nó hỗ trợ trong lỗi trả cho `initialize` |
| a peer that never answers the probe > counts as legacy on stdio after the 500 ms probe timeout in auto mode | Không trả lời trong `probe.timeoutMs` thì lùi về `initialize`. | stdio: không trả lời trong thời gian hợp lý nghĩa là server cũ |
| a peer that never answers the probe > fails in pin mode instead of falling back | Cùng sự im lặng đó, chế độ pin báo `EraNegotiationFailed`. | Quy tắc phiên bản, như trên: thất bại ổn định |
| a peer that never answers the probe > fails within the bound when the peer is dead (silent, garbage) | Bên hỏng báo `SdkError` mã `RequestTimeout` trong thời gian chờ dò và chờ yêu cầu. Bản ghi vẫn là `unproven`. | Kinh nghiệm: giới hạn mọi lần chờ |
| auth never selects an era over Streamable HTTP > a 401 on the probe rejects connect() and never sends initialize | 401 báo `SdkHttpError` mã `ClientHttpAuthentication`, trạng thái 401. Trao đổi HTTP duy nhất là bước dò. | Kinh nghiệm: 401 và 403 đến từ [phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), không phải phiên bản |
| auth never selects an era over Streamable HTTP > a 403 with insufficient_scope escapes as InsufficientScopeError and never sends initialize | 403 có `WWW-Authenticate: Bearer error="insufficient_scope"` báo `InsufficientScopeError`, vốn không phải `SdkError`. Không có `initialize`. | Như trên |
| auth never selects an era over Streamable HTTP > a bare 403 on the probe rejects with ClientHttpForbidden | 403 không có header đó báo `SdkHttpError` mã `ClientHttpForbidden`. Bài trả lời bước dò bằng `fetch` giả lập trên máy. | Như trên |
| an outage is not era evidence over Streamable HTTP > a 500 on the probe rejects with EraNegotiationFailed | 500 báo `SdkHttpError` mã `EraNegotiationFailed`, trạng thái 500. Dùng giả lập. | Kinh nghiệm: sự cố không phải bằng chứng về giao thức |
| an outage is not era evidence over Streamable HTTP > no answer within the probe timeout rejects with RequestTimeout | Bước dò bị treo qua HTTP báo `SdkError` mã `RequestTimeout`. Không lùi. Dùng giả lập. | Như trên |
| an empty 400 on the probe > falls back to 2025-11-25 in auto mode | 400 rỗng lùi về `initialize`, sau đó `tools/list` và `tools/call` chạy được. | Streamable HTTP: khi nhận 400, client **NÊN** (SHOULD) xem nội dung phản hồi; nội dung rỗng nghĩa là lùi về `initialize` ([Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#backward-compatibility)) |
| an empty 400 on the probe > fails in pin mode instead of falling back | Cùng lỗi 400 đó, chế độ pin báo `EraNegotiationFailed`. | Như trên |
| unsupported is not failed > reports a missing capability and a missing tool as unsupported without sending them | `resources` và `get_alerts` là `unsupported`. Không gửi `resources/list` hay `tools/call`. | Kinh nghiệm: không hỗ trợ và thất bại cần cách xử lý khác nhau |
| a permission error is a failure, never a downgrade > a denied tools/call is failed, and the session stays on 2026-07-28 | `-32010` cho `tools/call` là `failed`, giao thức vẫn là `modern` và không gửi `initialize`. Có token thì lời gọi là `ok`. | Kinh nghiệm: sửa thông tin xác thực, không bao giờ hạ phiên bản |
| a permission error is a failure, never a downgrade > SDK 2.4.0 auto mode reads a denied stdio probe as legacy and sends initialize | Với `--guard-discover`, bước dò nhận `-32010`, và `'auto'` vẫn gửi `initialize`. Ghi lại hành vi của SDK. | stdio, theo đúng câu chữ: mọi lỗi khác nghĩa là server cũ |
| a permission error is a failure, never a downgrade > the lab guard stops a denied stdio probe before initialize | `refusePermissionFallback()` khiến `connect()` báo `PermissionDeniedError` trước khi gửi `initialize`. | Kinh nghiệm: bài cố ý làm khác câu chữ của đặc tả |
| a permission error is a failure, never a downgrade > pin mode also stops a denied stdio probe before initialize | Chế độ pin báo `EraNegotiationFailed`, và chỉ `server/discover` được gửi. | Quy tắc phiên bản, như trên: thất bại ổn định |
| structured content that breaks the output schema > is rejected by the client and reported as failed (modern, legacy) | Với `--bad-output`, `callTool()` ném `ProtocolError` `-32602` "Structured content does not match the tool's output schema" ở cả hai giao thức. Nội dung sai có trong bản ghi, nghĩa là công cụ đã chạy. | [Công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#output-schema): server **PHẢI** (MUST) trả kết quả có cấu trúc đúng lược đồ, và client **NÊN** (SHOULD) kiểm tra theo lược đồ đó |
| structured content that breaks the output schema > isn't checked by SDK 2.4.0 when callTool() runs before listTools() | Khi chưa gọi `listTools()`, `callTool()` trả nội dung sai mà không báo lỗi. Ghi lại hành vi của SDK. | Như trên |
<a id="observed-sdk-behavior"></a>


## Hành vi SDK quan sát được

Các kết quả sau từ lần chạy ngày 2026-12-05 với SDK 2.4.0, Node.js 26.14.0 và Python 3.13.14 trên Windows.

- **Bước dò stdio chạy trên tiến trình song song.** `StdioClientTransport` gốc dò trên một tiến trình thứ hai tồn tại ngắn, nên bản ghi của phiên không bao giờ có `server/discover`. Nếu cần bước dò trong cùng bản ghi, dùng lớp con như `InPlaceStdioClientTransport`.
- **Lỗi xác thực qua HTTP không bao giờ quyết định giao thức.** 401 cho `SdkHttpError(ClientHttpAuthentication)`, 403 trơn cho `SdkHttpError(ClientHttpForbidden)`. 403 có `error="insufficient_scope"` lại cho `InsufficientScopeError`: nhánh xin thêm scope của kênh truyền ném lỗi này khi bạn chưa cấu hình OAuth provider, và nó đến `connect()` nguyên trạng. Nếu xử lý 403, hãy bắt cả hai. Python SDK 2.3.0 lùi khi gặp 401 trơn; TypeScript SDK 2.4.0 thì không.
- **Lỗi quyền khi dò qua stdio lại quyết định giao thức.** `'auto'` coi `-32010` như mọi lỗi không nhận ra được và gửi `initialize`. Điều đó đúng câu chữ của quy tắc stdio, nhưng che mất vấn đề thật. Hãy dùng chế độ pin, hoặc một chốt chặn như `refusePermissionFallback()`.
- **Kiểm tra đầu ra cần có lược đồ đã lưu.** `callTool()` đối chiếu `structuredContent` với `outputSchema` mà `listTools()` đã lưu trước đó, ở cả hai giao thức. Nếu chưa gọi, nó không kiểm tra. Vì vậy `tryTool()` liệt kê công cụ trước.
- **Bên stdio đã hỏng vẫn nhận `initialize`.** Im lặng khi dò qua stdio nghĩa là giao thức cũ, nên `'auto'` gửi `initialize` rồi hết thời gian chờ với `RequestTimeout`. Truyền `{ timeout }` cho `connect()` để giới hạn lần chờ đó.

## Không bao gồm

**Chưa kiểm chứng (UNVERIFIED):**

- **Linux và macOS.** Bộ kiểm thử mới chạy trên Windows. CI chạy nó trên Linux, nhưng chưa có lần chạy CI nào.
- **Việc thử lại sau `-32022`.** Bộ Python kiểm tra client thử lại một lần ở phiên bản chung sau `-32022`. Bản này không có, vì cần một client đưa ra phiên bản lạ trước. Tùy chọn `supportedProtocolVersions` của SDK có thể cho phép, nhưng chưa được thử.
- **`-32020` và `-32021` khi dò.** Không bên giả lập nào gửi chúng, nên chưa chạy phần xử lý của SDK.
- **`npm ci` công khai.** Lockfile ghi proxy npm nội bộ mà các lockfile đã commit khác dùng. Chưa chạy `npm ci` từ registry công khai.
