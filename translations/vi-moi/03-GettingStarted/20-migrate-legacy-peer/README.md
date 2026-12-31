# Chuyển đổi một bên dùng giao thức tháng 11 và chứng minh giao thức nào đã chạy

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Nâng cấp SDK không cho bạn biết kết nối đang dùng giao thức nào. Client viết cho 2026-07-28 vẫn có thể nói chuyện bằng 2025-11-25 với server cũ mà không có lỗi gì. Trong bài này, bạn dò thử các bên cũ và mới, chỉ lùi về phiên bản tháng 11 khi đã cho phép, và ghi lại nội dung trao đổi để chứng minh phiên bản nào đã chạy.

Hãy hình dung một cuộc điện thoại, bạn mở đầu bằng câu: “Bạn có nói được phương ngữ mới không?” Nếu họ trả lời bằng phương ngữ đó, bạn nói tiếp. Nếu họ nói “Có, nhưng chỉ các phiên bản này”, bạn chọn một phiên bản và vẫn dùng phương ngữ mới. Nếu họ không hiểu hoặc im lặng, bạn chuyển sang phương ngữ cũ, nhưng chỉ khi được phép. Còn nếu họ nói “Bạn không được phép gọi số này”, bạn không đổi phương ngữ mà phải đi xin phép.

## Mục tiêu bài học

- So sánh nội dung trao đổi của kết nối 2025-11-25 và 2026-07-28.
- Dò bằng `server/discover` và xử lý mọi kết quả mà đặc tả nêu.
- Khiến client bắt buộc dùng 2026-07-28 báo lỗi rõ ràng thay vì hạ phiên bản.
- Không để lỗi quyền lọt vào logic lùi phiên bản.
- Báo tính năng không được hỗ trợ khác với tính năng bị lỗi.
- Biết những gì cần đổi khi chuyển đổi Python, TypeScript, C#, Java và Rust, và kiểm tra từng ngôn ngữ với cùng một bản ghi trao đổi.

## Chuẩn bị

Học xong [yêu cầu không lưu trạng thái và mã tham chiếu tường minh](../17-stateless-core/README.md) trước. Bài đó giới thiệu `server/discover`, `_meta` trong từng yêu cầu và bản ghi trao đổi dùng chung mà bài này dùng lại.

| Ngôn ngữ | Môi trường chạy | SDK cố định | Hướng dẫn |
| --- | --- | --- | --- |
| Python | Python 3.13.17 | `mcp==2.3.0` | [Lời giải Python](solution/python/README.md) |
| TypeScript | Node.js 26.14.0 | `@modelcontextprotocol/client` 2.4.0 | [Lời giải TypeScript](solution/typescript/README.md) |
| C# | .NET SDK 10.0.404 | `ModelContextProtocol` 2.4.1 | [Lời giải C#](solution/csharp/README.md) |
| Rust | Rust 1.100.1 | `rmcp` 3.12.1 | [Lời giải Rust](solution/rust/README.md) |
| Java | Temurin JDK 25.0.5.1+2, Maven 3.9.11 | `io.modelcontextprotocol.sdk:mcp` 2.2.0 | [Lời giải Java](solution/java/README.md) |

Bài này chạy ngoại tuyến. Mọi bên đều là tiến trình trên máy, không cần tài nguyên đám mây hay thông tin xác thực. Python là hướng chính, và các bên giả lập cố định bằng Python trong [`solution/python`](solution/python) phục vụ mọi ngôn ngữ. Lời giải TypeScript, C#, Rust và Java dùng SDK của mình để giao tiếp với chính các bên đó và tự ghi bản trao đổi. Java SDK 2.2.0 không tự lùi phiên bản, nên trong lời giải Java việc hạ phiên bản là lựa chọn tường minh. Mỗi ngôn ngữ còn có một [thẻ chuyển đổi](#language-deltas). Go chỉ có ghi chú tham khảo.

## Những thay đổi giữa hai phiên bản

[Nhật ký thay đổi 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) bỏ bước bắt tay `initialize` và phiên (SEP-2575, SEP-2567). Bảng sau nêu những thay đổi thấy được trong nội dung trao đổi:

| | 2025-11-25 (trước) | 2026-07-28 (sau) |
| --- | --- | --- |
| Mở đầu | `initialize` rồi `notifications/initialized` | Có thể dò bằng `server/discover`, không bắt buộc |
| Phiên bản nằm ở đâu | Trong bước bắt tay, một lần cho mỗi kết nối | Trong `_meta` của mọi yêu cầu |
| Danh tính server | `serverInfo` trong kết quả `initialize` | `io.modelcontextprotocol/serverInfo` trong `_meta` của kết quả |
| Trạng thái | Một phiên cho mỗi kết nối (`Mcp-Session-Id` với HTTP) | Không có, mỗi yêu cầu độc lập ([vòng đời](https://modelcontextprotocol.io/specification/2026-07-28/basic/lifecycle)) |
| Kết quả | Đối tượng kết quả thông thường | Có `resultType`, như `"complete"` (SEP-2322). Kết quả danh sách có thêm `ttlMs` và `cacheScope` (SEP-2549) |
| Lệch phiên bản | Server chọn một phiên bản trong phản hồi | `-32022` `UnsupportedProtocolVersionError` kèm `data.supported` ([quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)) |

Với Python, thay đổi phía server khá nhỏ. `MCPServer` thay cho `FastMCP`, và cùng một tiến trình vẫn chấp nhận bước bắt tay của client cũ. Vì vậy một server duy nhất, [`modern_peer.py`](../../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/modern_peer.py), tạo ra cả bản ghi trước và sau dưới đây:

```python
from mcp.server import MCPServer

server = MCPServer("modern-weather", version="2.0.0")
```

Việc hạ phiên bản thường ẩn ở phía client. Các lớp tự ghép tay vẫn dùng 2025-11-25 trên SDK 2.3.0. `Client` mặc định có dò:

```python
# Before: always 2025-11-25, even on SDK 2.3.0
async with stdio_client(params) as (read, write):
    async with ClientSession(read, write) as session:
        await session.initialize()

# After: probes server/discover first (mode="auto")
async with Client(params) as client:
    print(client.protocol_version)  # 2026-07-28 against modern_peer.py
```

[Thẻ Python](cards/python.md) có đầy đủ phần trước và sau, kèm bảng các chế độ và bản ghi đã thu.

## Đọc nội dung trao đổi: trước, sau và khi lùi phiên bản

Đây là bản ghi có chú thích của bài, dựng từ ba bản ghi đã commit trong [`solution/python/traces`](../../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/traces/). Mỗi dòng `→` hoặc `←` là một thông điệp JSON-RPC được rút gọn, dấu `…` thay cho các trường đã lược bớt. `→` là từ client đến server, `←` là từ server đến client.

```text
# BEFORE: 2025-11-25 (before-2025-11-25.jsonl)
# [1] A handshake opens the connection. The version appears once, in params.
→ {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"migration-lab","version":"1.0.0"}}}
# [2] The server fixes the version for the whole connection.
← {"jsonrpc":"2.0","id":1,"result":{"capabilities":{…},"protocolVersion":"2025-11-25","serverInfo":{"name":"modern-weather","version":"2.0.0"}}}
# [3] The client confirms. The connection is now the session.
→ {"jsonrpc":"2.0","method":"notifications/initialized"}
# [4] Later requests carry no version, so this line alone can't prove the era.
→ {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_forecast","arguments":{"city":"Seattle"}}}
# [5] No resultType.
← {"jsonrpc":"2.0","id":3,"result":{"content":[…],"isError":false,"structuredContent":{"city":"Seattle","temperature_c":21.5,"conditions":"sunny"}}}

# AFTER: 2026-07-28 (after-2026-07-28.jsonl), same server, Client(mode="auto")
# [6] No handshake. The probe carries its own _meta.
→ {"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientInfo":{…},"io.modelcontextprotocol/clientCapabilities":{}}}}
# [7] A DiscoverResult: supportedVersions, cache hints, and serverInfo in _meta.
← {"jsonrpc":"2.0","id":1,"result":{"cacheScope":"private","capabilities":{…},"resultType":"complete","supportedVersions":["2026-07-28"],"ttlMs":0,"_meta":{"io.modelcontextprotocol/serverInfo":{…}}}}
# [8] Every request repeats the version, so every line is evidence.
→ {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_forecast","arguments":{"city":"Seattle"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28",…}}}
# [9] The same structuredContent, now with resultType.
← {"jsonrpc":"2.0","id":3,"result":{"content":[…],"isError":false,"resultType":"complete","structuredContent":{"city":"Seattle","temperature_c":21.5,"conditions":"sunny"},"_meta":{…}}}

# FALLBACK: a frozen 2025-11-25 peer, legacy allowed (fallback-legacy-peer.jsonl)
# [10] The same probe goes out.
→ {"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28",…}}}
# [11] The old server doesn't know the method.
← {"jsonrpc":"2.0","id":1,"error":{"code":-32601,"message":"Method not found"}}
# [12] The recorder writes why it fell back, then the handshake runs.
{"event":"fallback","reason":"server/discover failed with -32601 (Method not found)"}
→ {"jsonrpc":"2.0","id":2,"method":"initialize","params":{"protocolVersion":"2025-11-25",…}}
```

Tệp bản ghi còn có các mục `event` như `probe` và `negotiated`. Đó là ghi chú của client, không phải thông điệp trên kênh truyền. `prove_revision()` bỏ qua chúng và chỉ dựa vào thông điệp để xác định giao thức cũ hay mới.

> [!TIP]
> Bản ghi này để đọc. Bản được máy kiểm tra là [`wire-transcript.json`](../../../../03-GettingStarted/17-stateless-core/wire-transcript.json) trong bài lõi không lưu trạng thái. [`test_transcript.py`](../../../../03-GettingStarted/17-stateless-core/test_transcript.py) phát lại nó với server viết bằng ngôn ngữ bất kỳ, như trong phần [Kiểm tra mọi ngôn ngữ với một bản ghi](#check-every-language-against-one-transcript).
<a id="decide-when-to-fall-back"></a>


## Khi nào được lùi phiên bản

[Quy tắc tương thích ngược của stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility) nói client hỗ trợ cả hai thời kỳ **NÊN** (SHOULD) dò bằng `server/discover` trước mọi yêu cầu khác. Kết quả quyết định giao thức:

```mermaid
flowchart TD
    P["Send server/discover with _meta version 2026-07-28"] --> Q{"What came back?"}
    Q -->|DiscoverResult with a mutual version| M["Modern: use 2026-07-28"]
    Q -->|"-32022 with a supported list"| R{"Mutual modern version?"}
    R -->|Yes, first attempt| P
    R -->|No| N["Fail: no mutual version"]
    Q -->|"-32020 or -32021"| E["Fail: the modern peer refused"]
    Q -->|Permission error, HTTP 401 or 403| A["Fail: fix credentials, never downgrade"]
    Q -->|Any other error, a non-discover result, or stdio silence| L{"Legacy allowed?"}
    L -->|Yes| I["initialize at 2025-11-25"]
    L -->|No| D["Fail loudly: DowngradeRefusedError"]
    M --> T["Trace proves the revision"]
    I --> T
```

Việc lùi phiên bản **KHÔNG ĐƯỢC** (MUST NOT) dựa vào một mã lỗi cụ thể, vì server cũ trả lời yêu cầu lạ trước `initialize` bằng lỗi tùy cách triển khai (thường là `-32601` hoặc `-32602`) hoặc không trả lời ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)).

### Các kết quả với stdio

| Kết quả dò | Đặc tả quy định | `negotiate()` của bài này | SDK 2.3.0 `mode="auto"` | Bài kiểm thử |
| --- | --- | --- | --- | --- |
| (a) `DiscoverResult` | Giao thức mới. Chọn phiên bản từ `supportedVersions`. | Mới | Mới | `test_discover_success_runs_modern` |
| (b) `-32022`, có phiên bản chung | Giao thức mới. Dùng phiên bản được liệt kê, không lùi. | Thử lại một lần với phiên bản đó | Thử lại một lần | `test_unsupported_version_error_retries_without_fallback` |
| `-32022`, không có phiên bản chung | Giao thức mới. Không lùi. | `NoMutualVersionError` | Ném lỗi nếu `supported` chỉ có phiên bản mới, ngược lại thì lùi | `test_no_mutual_version_never_falls_back` |
| `-32020` hoặc `-32021` | Lỗi thuộc giao thức mới, cho biết đây là server mới | `ModernPeerError` | Lùi | `test_other_modern_errors_never_fall_back` |
| (c) `-32601`, `-32602`, lỗi khác, hoặc kết quả không phải `DiscoverResult` | Giao thức cũ. Lùi. | Chỉ lùi nếu được phép | Lùi | `test_unrecognized_legacy_replies_fall_back_when_allowed` |
| (d) Không trả lời trong thời gian chờ | Giao thức cũ. Lùi. | Chỉ lùi nếu được phép, thời gian chờ có thể tùy chỉnh | Lùi sau 10 giây | `test_silent_peer_times_out_then_falls_back_when_allowed` |
| Lỗi quyền (`-32010`, mã tự định nghĩa dùng trong bài) | Theo đúng câu chữ là “lỗi khác”, tức giao thức cũ | `PermissionDeniedError`, không bao giờ lùi | Lùi | `test_permission_error_on_the_probe_never_falls_back` |

Cột SDK lấy từ `negotiate_auto` trong `mcp/client/_probe.py` (L52-114). SDK thử lại khi `-32022` có phiên bản chung (L72-77) và gửi `initialize` với mọi lỗi JSON-RPC khác (L80-81). Thời gian chờ khi dò là `DISCOVER_TIMEOUT_SECONDS = 10.0` (`mcp/client/session.py` L68).

Dòng về lỗi quyền là điểm duy nhất bài này cố ý làm khác câu chữ của đặc tả. [Trang quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#backward-compatibility-with-initialization-based-versions) nói mọi thứ không phải lỗi giao thức mới nhận ra được đều cho biết đó là server cũ. Bài này coi lỗi quyền không chứng minh điều gì theo hướng nào và dừng lại. Client luôn được phép làm vậy: client chỉ dùng giao thức mới đằng nào cũng thất bại ở đây, và gửi `initialize` khi chưa có quyền không giải quyết được vấn đề quyền.

### Các kết quả với Streamable HTTP

Với HTTP, client hỗ trợ cả hai thời kỳ **CÓ THỂ** (MAY) thử yêu cầu theo giao thức mới trước. Khi nhận `400 Bad Request`, nó **NÊN** (SHOULD) xem phần nội dung: lỗi giao thức mới nhận ra được nghĩa là thử lại hoặc sửa yêu cầu, còn nội dung rỗng hoặc lạ nghĩa là lùi phiên bản ([Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#backward-compatibility)).

| Phản hồi | Bài này | Bài kiểm thử |
| --- | --- | --- |
| 400 với nội dung rỗng | Có thể là giao thức cũ. Chỉ lùi nếu được phép. | `test_http_empty_400_falls_back_only_when_allowed` |
| 401 hoặc 403 | `PermissionDeniedError`, kể cả khi cho phép giao thức cũ | `test_http_401_and_403_never_trigger_downgrade` |
| 5xx, 405, 3xx hoặc hết thời gian chờ | `PeerUnavailableError`. Sự cố không phải bằng chứng về giao thức. | Có trong mã chính sách, không có bên giả lập cố định |

Quy tắc HTTP nói về nội dung của `400`. Lỗi `401` hoặc `403` đến từ [phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), không phải phiên bản, nên bài này không bao giờ suy ra giao thức từ đó. Chính sách dò của TypeScript SDK cũng quyết định như vậy. `mode="auto"` của SDK 2.3.0 thì không: qua HTTP, một lỗi 401 trơn trở thành lỗi JSON-RPC và client hạ phiên bản. `test_sdk_auto_mode_downgrades_on_a_bare_401` ghi lại hành vi này để bạn thấy vì sao bài cần bọc thêm một lớp.

> [!IMPORTANT]
> Hạ phiên bản vì thiếu token sẽ che mất vấn đề thật. Client kết nối bằng 2025-11-25 rồi lỗi về sau, hoặc chạy với ít tính năng hơn, và không ai nghĩ đến việc xem thông tin xác thực. Hãy báo lỗi quyền trước khi xét đến giao thức.

## Khiến việc hạ phiên bản ngầm phải báo lỗi

Bảng tương thích của đặc tả nói client chỉ dùng giao thức mới sẽ thất bại với server cũ, và client **NÊN** (SHOULD) dò trước để thất bại một cách ổn định và cho người dùng một thông báo lỗi có thể xử lý được ([quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#backward-compatibility-with-initialization-based-versions)). Bài này thực thi điều đó hai lần:

1. **Khi kết nối.** `negotiate(allow_legacy=False)` ném `DowngradeRefusedError` khi kết quả dò là giao thức cũ.
2. **Từ bản ghi.** `require_modern(records)` ném `SilentDowngradeError`, trừ khi nội dung trao đổi cho thấy `server/discover` thành công và mọi yêu cầu sau đó mang `2026-07-28` trong `_meta`. Dùng nó làm chốt chặn trong CI.

`test_client_requiring_modern_fails_loudly_on_old_peer` kiểm tra cả hai. `test_sdk_pinned_mode_skips_the_probe_so_the_trace_guard_catches_it` cho thấy vì sao chốt thứ hai quan trọng: `Client(mode="2026-07-28")` không dò, nên bên cũ đã chạy `tools/call` trước khi SDK từ chối phản hồi. Bản ghi cho thấy lời gọi đã chạy, và `require_modern` phát hiện ra.
<a id="unsupported-isnt-failed"></a>


## Không hỗ trợ khác với thất bại

Khi bên kia không khai báo một tính năng hoặc không liệt kê một công cụ, bài này báo `unsupported` và không gửi gì. Kết quả `failed` nghĩa là yêu cầu đã gửi đi và có gì đó hỏng: lỗi JSON-RPC, `isError`, hoặc kết quả sai `outputSchema` của công cụ. Hai trường hợp cần cách xử lý khác nhau. Không hỗ trợ thì chọn hướng khác. Thất bại thì phải điều tra.

[Đặc tả về công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) nói server **PHẢI** (MUST) trả kết quả có cấu trúc đúng lược đồ đầu ra, và client **NÊN** (SHOULD) kiểm tra. SDK 2.3.0 kiểm tra trong `call_tool` (`ClientSession.validate_tool_result`, `mcp/client/session.py` L1118) và ném lỗi "Invalid structured content returned by tool" (L1154). Bài này báo trường hợp đó là `failed` ở cả hai giao thức.

| Trường hợp | Kết quả | Bài kiểm thử |
| --- | --- | --- |
| `structuredContent` khớp `outputSchema` | `ok` | `test_structured_content_matches_the_output_schema` |
| `structuredContent` sai `outputSchema` | `failed` | `test_structured_content_that_breaks_the_schema_is_rejected` |
| Bên cũ không có khả năng tài nguyên | `unsupported` | `test_unsupported_feature_is_reported_not_failed` |
<a id="language-deltas"></a>


## Khác biệt theo ngôn ngữ

SDK nào cũng còn giữ 2025-11-25 làm mặc định ở đâu đó, nên chỉ nâng cấp có thể vẫn để bạn ở phiên bản cũ. Bảng sau cho biết cần đổi gì. Chi tiết và dòng mã nguồn có trong từng thẻ.

| Ngôn ngữ | Trước (kiểu 2025-11-25) | Sau (2026-07-28) | Bẫy hạ phiên bản | Nguồn | Thẻ |
| --- | --- | --- | --- | --- | --- |
| Python | `FastMCP`; `stdio_client` + `ClientSession` + `initialize()` | `MCPServer`; `Client(target)` với `mode="auto"` hoặc `mode="2026-07-28"` | Qua HTTP, `mode="auto"` hạ phiên bản khi gặp 401 trơn. Khi cố định phiên bản thì không dò | [Chuyển sang v2](https://py.sdk.modelcontextprotocol.io/migration/) | [Python](cards/python.md) |
| TypeScript | `@modelcontextprotocol/sdk` 1.x; `server.connect(new StdioServerTransport())`; `client.connect(transport)` | Client, server và core 2.4.0 cùng `@modelcontextprotocol/node` 2.1.2; `serveStdio()` hoặc `createMcpHandler()` với `toNodeHandler()`; `versionNegotiation: { mode: 'auto' }` | `connect()` mặc định vẫn là bắt tay kiểu 2025 | [Hỗ trợ 2026-07-28](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/docs/migration/support-2026-07-28.md) | [TypeScript](cards/typescript.md) |
| C# | HTTP có trạng thái; `ProtocolVersion` để ở phiên bản cũ | `ProtocolVersion = "2026-07-28"` trong tùy chọn server và client; `WithHttpTransport(o => o.Stateless = true)` | Client không cố định sẽ lùi sau `DiscoverProbeTimeout` 5 giây, lần khởi động đầu có thể không kịp | [Bản phát hành v2.0.0](https://github.com/modelcontextprotocol/csharp-sdk/releases/tag/v2.0.0) | [C#](cards/csharp.md) |
| Java | `io.modelcontextprotocol.server` và `.client`, gồm cả server không lưu trạng thái kiểu cũ | `io.modelcontextprotocol.modern.server.McpServer` và `.modern.client.McpClient`; Spring AI `protocol=MODERN` | Không lưu trạng thái kiểu cũ không phải 2026-07-28. Spring AI vẫn dùng giao thức cũ nếu thiếu thiết lập | [Bản phát hành v2.2.0](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0) | [Java](cards/java.md) |
| Rust | `ServiceExt::serve`; `with_stateful_mode` | `serve_with_lifecycle` với `ClientLifecycleMode::Discover` hoặc `Auto`; `with_legacy_session_mode(false)` | `serve()` vẫn chạy `initialize` | [Bản phát hành rmcp-v3.0.0](https://github.com/modelcontextprotocol/rust-sdk/releases/tag/rmcp-v3.0.0) | [Rust](cards/rust.md) |

Khóa học không có phần Go và Ruby. [Ghi chú tham khảo Go và Ruby](cards/reference-go-ruby.md) nói về `StreamableHTTPOptions.Stateless` của Go 1.9.0 và bus đăng ký của Ruby 1.13.0.

> [!NOTE]
> Các dòng trong bảng lấy từ ghi chú phát hành và mã nguồn theo thẻ phiên bản của từng SDK. Bản ghi dùng chung bên dưới đã được chạy bằng mọi ngôn ngữ ngày 2026-12-04. Mỗi thẻ cho biết những đoạn mã nào khác đã được tác giả chạy.
<a id="check-every-language-against-one-transcript"></a>


### Kiểm tra mọi ngôn ngữ với một bản ghi

Server lõi không lưu trạng thái của mọi ngôn ngữ đều phát lại cùng bản ghi chín bước [`wire-transcript.json`](../../../../03-GettingStarted/17-stateless-core/wire-transcript.json) bằng [`test_transcript.py`](../../../../03-GettingStarted/17-stateless-core/test_transcript.py). Chạy từ `03-GettingStarted/17-stateless-core/solution/<language>`:

| Ngôn ngữ | Thư mục | Build | Kiểm thử bản ghi | Đã chạy ở đây |
| --- | --- | --- | --- | --- |
| Python | `python` | `python -m pip install -r requirements.txt` | `python -W error ..\..\test_transcript.py -- python -W error server.py` | Có: `Ran 1 test`, `OK` |
| TypeScript | `typescript` | `npm ci` rồi `npm run build` | `python -W error ..\..\test_transcript.py -- node build\server.js` | Có, kèm cách khắc phục cho stdio (xem bên dưới) |
| C# | `dotnet` | `dotnet restore` rồi `dotnet build --no-restore` | `python -W error ..\..\test_transcript.py -- dotnet bin\Debug\net10.0\Stateless.dll` | Có: `Ran 1 test`, `OK` |
| Java | `java` | `mvn -B -ntp clean verify` | `python -W error ..\..\test_transcript.py -- java -jar target\server.jar` | Có: `Ran 1 test`, `OK` |
| Rust | `rust` | `cargo build --locked` | `python -W error ..\..\test_transcript.py -- target\debug\server` | Có: `Ran 1 test`, `OK` |

Các lệnh dùng đường dẫn Windows. Trên macOS hoặc Linux, dùng dấu gạch chéo xuôi. CI của các ví dụ chạy cùng bản ghi cho cả năm ngôn ngữ.

Bản ghi đã phát hiện một điểm SDK làm chưa đúng. `serveStdio` của TypeScript SDK 2.4.0 ngừng kiểm tra phiên bản giao thức sau yêu cầu đầu tiên theo giao thức mới, nên phiên bản không được hỗ trợ đến được server thay vì nhận `-32022`. Lời giải TypeScript thêm bước kiểm tra từng yêu cầu, có ghi chú rõ. [Thẻ TypeScript](cards/typescript.md#known-issue-sdk-240-stdio-checks-the-version-only-while-opening) giải thích chi tiết.

[Bảng khả năng](capability-matrix.md) liệt kê, theo từng tính năng và ngôn ngữ, bài kiểm thử chứng minh, các trường hợp dự kiến không hỗ trợ và lý do một ô còn UNVERIFIED (chưa kiểm chứng).

Phần [quan sát từ xa có ghi ngày](remote-observations/README.md) (tự chọn) cho thấy vì sao sự phân biệt này quan trọng: ngày 5 tháng 12, Microsoft Learn từ chối discovery theo giao thức mới, trong khi một kết nối kiểu cũ được chọn riêng thỏa thuận được 2025-06-18. Các bản thu này không thay đổi phiên bản tháng 7 mà khóa học hướng đến. Bài thực hành thông thường vẫn chạy ngoại tuyến.

## Hạng SDK và công cụ trả lời những câu hỏi khác nhau

- **Hạng SDK.** Trong [danh sách SDK](https://modelcontextprotocol.io/docs/sdk), Rust và Ruby thuộc hạng 1, Java thuộc hạng 2. Hạng không bảo đảm có hỗ trợ phần mở rộng. [Trang về hạng SDK](https://modelcontextprotocol.io/community/sdk-tiers) nói các phần mở rộng như Tasks không bắt buộc với hạng nào.
- **Ba kiểm tra, ba câu hỏi.** Cài gói trả lời “Các phiên bản cố định có cài được không?” Một lần thành công với [Inspector 2.18.0](https://github.com/modelcontextprotocol/inspector/releases/tag/2.18.0) trả lời “Server này có trả lời client này không?” Một kịch bản [tuân thủ chính thức](https://github.com/modelcontextprotocol/conformance) đạt trả lời “Server có hành xử như kịch bản mong đợi không?” Bộ tuân thủ v0.1.16 phát hành ngày 2026-03-27, trước phiên bản 2026-07-28, nên hãy kiểm tra kịch bản có bao gồm phiên bản bạn nhắm đến không. Cả ba đều không cho biết một kết nối cụ thể đã chạy phiên bản nào. Bản ghi trao đổi thì có.

## Chạy bài thực hành

Từ [`solution/python`](solution/python/README.md), cài SDK đúng phiên bản rồi thử với một bên mới, sau đó với một bên cũ:

```powershell
python -m pip install -r requirements.txt
python -W error probe_client.py --peer modern
python -W error probe_client.py --peer legacy
python -W error probe_client.py --peer legacy --allow-legacy
```

Kết quả mong đợi:

```text
Negotiated: modern 2026-07-28 (server/discover returned a DiscoverResult)
get_forecast: ok - structured content matched the output schema {'city': 'Seattle', 'temperature_c': 21.5, 'conditions': 'sunny'}
resources/list: ok - 0 resources
Trace proves: modern 2026-07-28 (server/discover succeeded and every later request carried 2026-07-28)

DowngradeRefusedError: server/discover failed with -32601 (Method not found). The peer may be a 2025-11-25 server, but this client requires 2026-07-28 and won't fall back to initialize.
Trace proves: unproven (requests were answered, but no handshake or discovery succeeded)

Negotiated: legacy 2025-11-25 (server/discover failed with -32601 (Method not found))
get_forecast: ok - structured content matched the output schema {'city': 'Seattle', 'temperature_c': 21.5, 'conditions': 'sunny'}
resources/list: unsupported - the peer doesn't advertise the resources capability
Trace proves: legacy 2025-11-25 (initialize negotiated 2025-11-25)
```

Lệnh thứ hai cố ý thoát với mã 1. [Lời giải Python](solution/python/README.md) liệt kê các bên khác: một bên im lặng, một bên trả dữ liệu rác và một bên từ chối bằng lỗi quyền.

## Kiểm chứng

Từ `solution/python`, chạy:

```powershell
python -W error -m unittest -v test_migration
```

Kết quả mong đợi: `Ran 25 tests` và `OK`. Bộ kiểm thử không cần mạng, và các bài chờ bên im lặng dùng thời gian chờ 0.5 giây thay vì ngủ. Nó còn kiểm tra:

- Các bản ghi trước, sau và khi lùi đã commit chứng minh lần lượt 2025-11-25, 2026-07-28 và một lần lùi có chủ ý, và bản thu mới khớp với chúng (`test_committed_traces_prove_old_and_new`, `test_fresh_captures_match_the_committed_traces`).
- SDK 2.3.0 từ chối chú thích `x-mcp-header` trên tham số `float` khi đăng ký công cụ (`test_x_mcp_header_is_validated_at_registration`). [Đặc tả về công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) chỉ cho phép chú thích này trên tham số kiểu số nguyên, chuỗi và boolean.

[README của lời giải Python](solution/python/README.md#verify) đối chiếu cả 25 bài kiểm thử với điều chúng chứng minh.

## Nguồn tham chiếu

- Đặc tả 2026-07-28: [tương thích ngược của stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility), [tương thích ngược của Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#backward-compatibility), [quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning), [vòng đời](https://modelcontextprotocol.io/specification/2026-07-28/basic/lifecycle), [`server/discover`](https://modelcontextprotocol.io/specification/2026-07-28/server/discover), [công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) và [nhật ký thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog).
- `modelcontextprotocol/python-sdk@v2.3.0`: `src/mcp/client/client.py`, `src/mcp/client/_probe.py`, `src/mcp/client/session.py` và `src/mcp/server/mcpserver/tools/base.py`. [Ghi chú phát hành v2.3.0](https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.3.0) mô tả việc kiểm tra `x-mcp-header` khi đăng ký (#3620).
- Nguồn của TypeScript, C#, Java, Rust, Go và Ruby được liệt kê trong từng [thẻ](#language-deltas).
- Các bên giả lập cố định trong `solution/python` chỉ dùng thư viện chuẩn để tạo dữ liệu trao đổi, nên nâng cấp SDK không thay đổi những gì chúng gửi.

Quay lại [lộ trình học của module](../README.md#your-learning-path).
