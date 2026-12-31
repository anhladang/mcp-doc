# Bài tập với bên cũ bằng Java

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là bản Java của bài tập bên cũ/bên mới. Bạn kết nối [MCP Java SDK 2.2.0](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0) chính thức đến cùng các bên giả lập cố định mà [lời giải Python](../python/README.md) dùng, rồi dựa vào nội dung trao đổi để chứng minh phiên bản giao thức nào đã chạy. Bài chỉ bao gồm tính năng cốt lõi, không có bài tập phần mở rộng cho Java.

Java SDK 2.2.0 không tự lùi phiên bản. Client mới (`io.modelcontextprotocol.modern.client`) chỉ dùng 2026-07-28 và không bao giờ gửi `initialize`. Client cũ (`io.modelcontextprotocol.client`) dùng các phiên bản 2025 và luôn bắt đầu bằng `initialize`. Không client nào tự chuyển sang client kia. Vì vậy lời giải này biến việc hạ phiên bản thành lựa chọn phải bật rõ ràng, và các bài kiểm thử cho thấy client bắt buộc 2026-07-28 báo lỗi rõ khi gặp bên cũ, thay vì lặng lẽ chạy 2025-11-25.

Đọc [bài học](../../README.md) và [thẻ chuyển đổi Java](../../cards/java.md) trước. Chúng giải thích các quy tắc mà bộ kiểm thử này kiểm tra.

## Chuẩn bị

- Temurin JDK 25 (đã kiểm tra với 25.0.5.1+2) và Maven 3.9.x (đã kiểm tra với 3.9.11).
- Python 3.10 trở lên trong `PATH` với tên `python`. Các bên giả lập chỉ dùng thư viện chuẩn của Python nên không cần cài gì. Nếu trình thông dịch có tên khác, đặt biến môi trường `PYTHON`, ví dụ `$env:PYTHON = "python3"`.

Dự án cố định `io.modelcontextprotocol.sdk:mcp` 2.2.0, `slf4j-simple` 2.0.20 để ghi nhật ký và JUnit 6.1.3.

## Chạy kiểm thử

Từ thư mục này:

```powershell
mvn -B -ntp verify
```

Kết quả mong đợi: `Tests run: 19, Failures: 0, Errors: 0, Skipped: 0` và `BUILD SUCCESS` sau khoảng 20 giây. Mỗi bài kiểm thử tự khởi động tiến trình của bên giả lập và dừng nó khi xong. Để chạy một lớp, thêm `-Dtest=SilentDowngradeTest`.

Lần chạy cũng cố ý in vài dòng nhật ký của SDK. Các dòng sau là bình thường:

- `DiscoverResult: missing required fields during deserialization; substituting defaults`: bên cũ trả lời bước dò bằng `{}`.
- `Ignoring a malformed message from the server` và `Error processing inbound message for line: <html>502 Bad Gateway</html>`: bên ghi rác, nhìn từ kênh truyền mới rồi kênh truyền cũ.
- `Tool call result validation failed`: client cũ từ chối `--bad-output`.
- `MCP server process failed with code 1`: Windows báo mã thoát này khi client cũ dừng bên giả lập.

## Bộ kiểm thử hoạt động thế nào

Bộ kiểm thử không có MCP server riêng. Các bài kiểm thử khởi động các bên giả lập Python từ `../python` bằng `python -u <peer>.py`:

<!-- markdownlint-disable MD013 -->
| Bên giả lập | Là gì |
| --- | --- |
| `auth_error_peer.py` | Server stdio 2026-07-28 nghiêm ngặt. `get_forecast` cần `WEATHER_TOKEN=let-me-in`, nếu không trả `-32010`. Nó trả lời `initialize` bằng `-32022`. Khi có token, đây là bên mới. |
| `legacy_peer.py` | Server stdio 2025-11-25 cố định. `--discover-error` chọn cách trả lời `server/discover`: `-32601`, `-32602`, `-32000`, `{}` hoặc im lặng. |
| `broken_peer.py` | Bên đã hỏng, im lặng hoặc ghi rác. |
| `http_peer.py` | Server Streamable HTTP 2025-11-25 cố định, trả lời `server/discover` bằng 400, 401 hoặc 403. |
<!-- markdownlint-enable MD013 -->

Các lớp trong `src/main/java/com/microsoft/mcp/sample/migration` làm phần việc của bài:

- `Negotiator` là chính sách kết nối. Nó dò bằng `server/discover` qua client mới và xác định giao thức từ phản hồi. Nó chỉ lùi về client cũ khi `Options.allowLegacy()` là true. `Options.strict()` không bao giờ lùi.
- `RecordingTransport` và `RecordingLegacyTransport` bọc kênh truyền của SDK và ghi mọi thông điệp JSON-RPC vào một `WireTrace`.
- `RevisionProof.prove()` chỉ dựa vào bản ghi để xác định phiên bản đã chạy. `requireModern()` ném `SilentDowngrade`, trừ khi bản ghi có `server/discover` thành công và mọi yêu cầu sau đó mang `2026-07-28` trong `_meta`. Dùng nó làm chốt chặn trong CI.
- `Exercise.tryTool()` và `tryResources()` trả về một `Outcome`: `unsupported` khi bên kia không khai báo khả năng hoặc không liệt kê công cụ (không gửi gì), `failed` khi yêu cầu đã gửi và hỏng, hoặc `ok`.
- `NegotiationException` có một lớp con cho mỗi kết quả của chính sách: `DowngradeRefused`, `NoMutualVersion`, `ModernPeer`, `PermissionDenied`, `PeerUnavailable` và `SilentDowngrade`. Bài kiểm thử xác nhận đúng kiểu, không chỉ xác nhận có lỗi.

### Nội dung trao đổi được ghi thế nào

Cả hai client của SDK nhận kênh truyền do bạn tạo và truyền vào. `McpClientTransport` mới có một phương thức `exchange()`, nên `RecordingTransport` ghi từng yêu cầu trước khi chuyển cho kênh thật, rồi ghi từng thông điệp trả về. `RecordingLegacyTransport` làm tương tự với `sendMessage()` và `connect()` của bản cũ.

Mọi thông điệp client gửi đều đi qua lớp bọc, nên danh sách phương thức đã gửi là đầy đủ. Khi bài kiểm thử xác nhận client chỉ gửi `server/discover`, `tools/list` và `tools/call`, điều đó chứng minh không có `initialize` nào. Không cần bên kia hợp tác.

## Mỗi bài kiểm thử chứng minh gì

Tên bài có dạng `Class.method`. Mỗi lớp tương ứng với lớp Python trong [`test_migration.py`](../../../../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/test_migration.py) có tên kết thúc bằng `Tests` thay vì `Test`. Ví dụ, `StdioCompatibilityTest` tương ứng với `StdioCompatibilityTests`.

<!-- markdownlint-disable MD013 -->
| Bài kiểm thử | Chứng minh gì | Quy tắc |
| --- | --- | --- |
| `StdioCompatibilityTest.discoverSuccessRunsModern` | Với bên mới, client nghiêm ngặt thỏa thuận `2026-07-28`. Client gửi đúng `server/discover`, `tools/list`, `tools/call`, không có `initialize`. `structuredContent` khớp `outputSchema`, và `requireModern()` đạt. | Client hỗ trợ cả hai giao thức **NÊN** (SHOULD) dò bằng `server/discover` trước mọi yêu cầu khác ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)) |
| `StdioCompatibilityTest.unsupportedVersionErrorRetriesWithoutFallback` | `-32022` có liệt kê `2026-07-28` khiến SDK thử lại `server/discover` một lần. Kết quả là giao thức mới, không lùi, kể cả khi cho phép giao thức cũ. Dùng kênh truyền giả lập. | Client **NÊN** (SHOULD) chọn phiên bản chung trong danh sách `supported` rồi thử lại ([quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#protocol-version-negotiation)) |
| `StdioCompatibilityTest.noMutualVersionNeverFallsBack` | `-32022` chỉ liệt kê `2099-01-01` ném `NoMutualVersion`, kể cả khi cho phép giao thức cũ. Dùng kênh giả lập. | Quy tắc phiên bản: báo lỗi cho người dùng nếu không có phiên bản tương thích; stdio: **không** lùi về `initialize` |
| `StdioCompatibilityTest.otherModernErrorsNeverFallBack` | `-32020` và `-32021` ném `ModernPeer`. Dùng kênh giả lập. | Lỗi JSON-RPC nhận ra được của giao thức mới cho biết đó là server mới ([quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#backward-compatibility-with-initialization-based-versions)) |
| `StdioCompatibilityTest.unrecognizedLegacyRepliesFallBackWhenAllowed` | `-32601`, `-32602`, `-32000` và `{}` đều lùi về `initialize` ở `2025-11-25` khi cho phép giao thức cũ. Bản ghi là `server/discover`, `initialize`, `notifications/initialized`, `tools/list`, và `requireModern()` từ chối vì là `legacy`. | Việc lùi **KHÔNG ĐƯỢC** (MUST NOT) dựa vào một mã lỗi cụ thể (stdio) |
| `StdioCompatibilityTest.silentPeerTimesOutThenFallsBackWhenAllowed` | Không trả lời trong thời gian dò 1 giây thì lùi khi được phép. Client nghiêm ngặt ném `DowngradeRefused` ("no reply to server/discover within 1s"). | Không trả lời trong thời gian hợp lý nghĩa là server cũ (stdio) |
| `StdioCompatibilityTest.deadPeerFailsWithinTheBound` | Bên im lặng hoặc ghi rác ném `PeerUnavailable` trong 7 giây, kể cả sau khi lùi. Bản ghi vẫn là `unproven`. | Kinh nghiệm: giới hạn mọi lần chờ |
| `SilentDowngradeTest.clientRequiringModernFailsLoudlyOnOldPeer` | Client nghiêm ngặt với `legacy_peer` (`-32601` và `-32000`) ném `DowngradeRefused` với thông báo "server/discover failed with -32601 (Method not found). The peer may be a 2025-11-25 server, but this client requires 2026-07-28 and won't fall back to initialize." Chỉ `server/discover` được gửi. | Client mới với server cũ: qua stdio, client **NÊN** (SHOULD) gửi `server/discover` trước để thất bại ổn định, rồi cho người dùng một lỗi có thể xử lý ([quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#compatibility-matrix)) |
| `SilentDowngradeTest.sdkPinnedModeSkipsTheProbeSoTheTraceGuardCatchesIt` | Client mới dùng trực tiếp, không dò, gửi `tools/call` đến `legacy_peer`. Bên đó chạy theo quy tắc 2025, và SDK trả dự báo mà không báo lỗi. Chỉ `requireModern()` nhận ra: "the trace shows unproven: requests were answered, but no handshake or discovery succeeded". | Vẫn **NÊN** dò (RECOMMENDED), vì một số server cũ sẽ xử lý phương thức có ở cả hai giao thức (như `tools/call`) theo nghĩa cũ (stdio) |
| `SilentDowngradeTest.legacyClientIsADeliberateChoice` | Client cũ của SDK gửi `initialize` và `notifications/initialized`, nhận `2025-11-25`. Bạn chỉ dùng 2025 khi chọn package đó. `requireModern()` vẫn từ chối bản ghi vì là `legacy`. | Kinh nghiệm: để việc hạ phiên bản là lựa chọn nhìn thấy được |
| `SilentDowngradeTest.traceGuardRejectsMixedEras` | Bản ghi có cả `server/discover` và `initialize` thành công cho kết luận `conflict`, và `requireModern()` từ chối. | Kinh nghiệm: chốt chặn bản ghi của bài |
| `PermissionTest.permissionErrorOnTheProbeNeverFallsBack` | `-32010` khi dò (`--guard-discover`) ném `PermissionDenied`, kể cả khi cho phép giao thức cũ. | Bài cố ý làm khác câu chữ của đặc tả, xem [Khi nào được lùi phiên bản](../../README.md#decide-when-to-fall-back) |
| `PermissionTest.permissionErrorOnACallFailsWithoutDowngrading` | Không có token, vẫn giữ giao thức mới và `get_forecast` là `failed` với "JSON-RPC error -32010: Permission denied: set WEATHER_TOKEN". `requireModern()` vẫn đạt. | Kinh nghiệm: sửa thông tin xác thực, không bao giờ hạ phiên bản |
| `PermissionTest.http401And403NeverTriggerDowngrade` | HTTP 401 và 403 khi dò ném `PermissionDenied`, và chỉ `server/discover` được gửi. `McpHttpStatusException` của SDK giữ yêu cầu xác thực trong `WWW-Authenticate` (`resource_metadata=` hoặc `insufficient_scope`). | Kinh nghiệm: 401 và 403 đến từ [phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), không phải phiên bản |
| `PermissionTest.httpEmpty400FallsBackOnlyWhenAllowed` | 400 rỗng khiến client nghiêm ngặt ném `DowngradeRefused`. Khi cho phép giao thức cũ, HTTP client cũ lùi ở cùng URL, và `get_forecast` chạy được dù không có thông tin xác thực nào. Vì vậy việc lùi phải bật rõ ràng. | Khi nhận `400 Bad Request`, client **NÊN** (SHOULD) xem nội dung phản hồi trước khi lùi; nếu nội dung rỗng hoặc không phải lỗi giao thức mới nhận ra được thì lùi về `initialize` ([Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#backward-compatibility)) |
| `OutputSchemaTest.structuredContentMatchesTheOutputSchema` | `structuredContent` hợp lệ là `ok` ở cả hai giao thức. | Server **PHẢI** (MUST) trả kết quả có cấu trúc đúng lược đồ ([công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#output-schema)) |
| `OutputSchemaTest.structuredContentThatBreaksTheSchemaIsRejected` | Với `--bad-output`, client mới trả nội dung sai mà không kiểm tra, nên `Exercise` kiểm tra và báo `failed` ("Invalid structured content: ..."). Client cũ tự từ chối ("Tool call result validation failed"). Nội dung sai có trong bản ghi, nghĩa là công cụ đã chạy. | Client **NÊN** (SHOULD) kiểm tra kết quả có cấu trúc theo lược đồ (công cụ) |
| `UnsupportedFeatureTest.unsupportedFeatureIsReportedNotFailed` | Ở cả hai giao thức, `resources` và công cụ `get_alerts` là `unsupported`. Sau khi kết nối, yêu cầu duy nhất được gửi là `tools/list`; không gửi `resources/list` hay `tools/call`. | Kinh nghiệm: không hỗ trợ và thất bại cần cách xử lý khác nhau, xem [Không hỗ trợ khác với thất bại](../../README.md#unsupported-isnt-failed) |
| `TraceTest.committedTracesProveOldAndNew` | Chốt chặn Java cho cùng kết luận với bản Python trên các bản ghi trong `../python/traces`: `before` là `legacy` ở `2025-11-25`, `after` qua được `requireModern()` và không có `initialize`, `fallback` là `legacy` sau phản hồi dò `-32601`. | Kinh nghiệm: kiểm tra mọi ngôn ngữ với một bản ghi |
<!-- markdownlint-enable MD013 -->
<a id="observed-sdk-behavior"></a>


## Hành vi SDK quan sát được

Các kết quả sau từ lần chạy ngày 2026-12-05 với Java SDK 2.2.0, JDK 25.0.5.1+2, Maven 3.9.11 và Python 3.13.14 trên Windows.

- **Không tự lùi phiên bản.** Client mới không bao giờ gửi `initialize`, và bạn không đổi được danh sách phiên bản của nó: phương thức `protocolVersions()` của builder chỉ dùng được trong package (`McpClient.java` L165), và danh sách mặc định là `[2026-07-28]` (L91). Client cũ luôn gửi `initialize`. Để hỗ trợ cả hai, mã của bạn phải chọn client, như `Negotiator` làm.
- **Không tự dò.** Client mới chỉ gọi `server/discover` khi bạn gọi `discover()`. Nếu không, lời gọi đến bên cũ có thể lặng lẽ thành công, như `sdkPinnedModeSkipsTheProbeSoTheTraceGuardCatchesIt` cho thấy.
- **Thiếu `resultType` được tính là `complete`.** Phản hồi 2025 không có `resultType`, và client mới vẫn chấp nhận. [README Java của bài 18](../../../18-multi-round-trip/solution/java/README.md#what-the-java-sdk-does-and-doesnt-do-here) mô tả cùng khoảng trống này.
- **Phản hồi `{}` được giải mã thành `DiscoverResult`.** SDK điền giá trị mặc định và ghi cảnh báo. `Negotiator` kiểm tra `supportedVersions` trong phản hồi thô, nên `{}` được tính là giao thức cũ.
- **Client mới không kiểm tra `outputSchema`.** `Exercise` kiểm tra `structuredContent` bằng `JsonSchemaValidator` của chính SDK (`McpJsonDefaults.getSchemaValidator()`).
- **Client cũ kiểm tra `outputSchema`** khi bạn bật `enableCallToolSchemaCaching(true)`. Khi sai, nó ném `IllegalArgumentException` ("Tool call result validation failed"). Khi bật lưu đệm, nó còn gửi `tools/list` trong `initialize()`, nên bản ghi khi lùi kết thúc bằng `tools/list`.
- **`-32022` được thử lại một lần** với phiên bản đầu tiên của client có trong danh sách `supported` của lỗi. Nếu không có, client ném `McpException`. `-32021` đến dưới dạng `McpMissingClientCapabilityException`, một lớp con của `McpException`.
- **Lỗi HTTP giữ đủ chi tiết.** `McpHttpStatusException` có `statusCode()`, `headers()` và `body()`, nên bạn đọc được yêu cầu trong `WWW-Authenticate` và bắt đầu luồng xác thực.
- **Kênh stdio mới bỏ các dòng không phải JSON-RPC**, nên bên ghi rác trông như bên im lặng: bước dò kết thúc bằng `McpTimeoutException`.
- **Lùi phiên bản qua stdio sẽ khởi động lại bên kia.** Hai client không dùng chung kênh truyền, nên client cũ khởi động tiến trình mới. Qua HTTP, nó dùng lại URL.

## Dự kiến không hỗ trợ

Đây là những thứ Java SDK 2.2.0 không có. Bộ kiểm thử coi chúng là dự kiến, không phải lỗi:

- **Chế độ tự động hỗ trợ cả hai giao thức.** `mode="auto"` của Python và `versionNegotiation: { mode: 'auto' }` của TypeScript không có bản tương đương trong Java. Bằng chứng nằm trong [Hành vi SDK quan sát được](#observed-sdk-behavior). Vì vậy `test_sdk_auto_mode_downgrades_on_a_bare_401` của Python không có bài tương ứng: không có chế độ tự động để hạ phiên bản.
- **Chọn phiên bản giao thức trên client mới.**
- **Kiểm tra lược đồ đầu ra trên client mới.** `Exercise` làm việc này.
- **Từ chối khi thiếu `resultType`.** Kết quả đã giải mã không cho biết trường có bị thiếu không, nên chốt chặn bản ghi là cách kiểm tra duy nhất.
- **Phần mở rộng, gồm cả Tasks.** Xem [thẻ](../../cards/java.md#tier-and-extensions).

## SDK chính thức, không phải LangChain4j

Bộ kiểm thử dùng `io.modelcontextprotocol.sdk:mcp`, Java SDK chính thức trong [danh sách SDK](https://modelcontextprotocol.io/docs/sdk). LangChain4j không phải MCP SDK chính thức, và ví dụ LangChain4j không chứng minh tuân thủ 2026-07-28. Spring AI 2.1.0 xây trên SDK chính thức, nhưng vẫn dùng giao thức cũ trừ khi bạn đặt `protocol: MODERN`. Xem [thẻ](../../cards/java.md#choose-the-library).

## Chưa kiểm chứng (UNVERIFIED)

- **CI cho ví dụ.** Thư mục đã đăng ký trong `.github/samples.json`, và `python .github/scripts/samples_ci.py --run` đạt trên máy (19 bài). Nó chưa chạy trong GitHub Actions. Tác vụ Maven cần Python trên máy chạy để khởi động các bên giả lập.
- **macOS và Linux.** Mới chạy trên Windows. Các bên giả lập và thời gian chờ không phụ thuộc hệ điều hành, nhưng dòng nhật ký có thể khác.
- **Spring AI `protocol: MODERN`.** Bộ kiểm thử dùng SDK trực tiếp.
- **`-32022`, `-32020` và `-32021` từ một bên thật.** Không bên giả lập cố định nào gửi chúng, nên các bài này dùng kênh truyền giả lập.
- **HTTP 5xx, 405, 3xx và hết thời gian chờ HTTP.** `Negotiator` coi là sự cố (`PeerUnavailable`), nhưng không bên giả lập nào gửi chúng nên không có bài kiểm thử.
- **Dòng rác trong bản ghi.** Kênh stdio mới bỏ dòng đó trước khi `RecordingTransport` thấy, nên bản ghi không hiện được.
- **`modern_peer.py`.** Nó cần Python SDK. Bộ kiểm thử dùng `auth_error_peer.py` chỉ cần thư viện chuẩn, kèm token, làm bên mới, nên bạn không phải cài gì cho Python.
- **Các kiểm tra khác của Python.** `RegistrationTests` kiểm tra việc đăng ký `x-mcp-header` của server Python, và `test_fresh_captures_match_the_committed_traces` thu lại bản ghi bằng Python SDK. Bộ kiểm thử này chỉ có client nên không có cả hai.
