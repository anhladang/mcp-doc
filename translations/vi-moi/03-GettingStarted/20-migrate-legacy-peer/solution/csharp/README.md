# Chuyển đổi một bên dùng giao thức tháng 11 với C# SDK

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng C# SDK chính thức `ModelContextProtocol` 2.4.1 để giao tiếp với cùng các bên MCP cũ và mới cố định như [lời giải Python](../python/README.md), rồi dựa vào nội dung trao đổi để chứng minh phiên bản nào đã chạy. Đọc [bài học tổng quan](../../README.md) và [thẻ C#](../../cards/csharp.md) trước.

Bài tự kiểm tra trả lời cho C# những câu hỏi mà bộ kiểm thử Python trả lời cho Python:

- Client có dùng được 2026-07-28 mà không cần bắt tay `initialize` không?
- Nó có chỉ lùi về 2025-11-25 khi bạn cho phép không?
- Việc hạ phiên bản ngầm có báo lỗi rõ ràng không?
- “Không hỗ trợ” và “thất bại” có được phân biệt không?

## Chuẩn bị

- **.NET SDK 10.0.404.** Dự án nhắm đến `net10.0`.
- **Python 3.10 trở lên** trong `PATH` với tên `python`. CI dùng 3.13.17. Các bên giả lập chỉ dùng thư viện chuẩn của Python nên không cần cài gì bằng pip. Để dùng trình thông dịch khác, đặt biến môi trường `PYTHON`, ví dụ `$env:PYTHON = "py"`.

Gói NuGet duy nhất là `ModelContextProtocol` 2.4.1. Sau `dotnet restore`, bài tự kiểm tra không cần mạng: mọi bên chạy trên máy bạn, và bên HTTP lắng nghe trên `127.0.0.1`.

## Có gì trong thư mục này

| Tệp | Vai trò |
| --- | --- |
| `MigrationLab.csproj` | Ứng dụng console. Coi cảnh báo là lỗi. |
| `Program.cs` | Điểm vào. Chạy bài tự kiểm tra. `--trace-dir <folder>` còn ghi một bản ghi JSON Lines cho mỗi kịch bản. |
| `SelfTest.cs` | Bảy kiểm tra. In `PASS` hoặc `FAIL` cho từng cái và thoát với mã 1 nếu có cái nào thất bại. |
| `LabPolicy.cs` | Các quy tắc của bài đặt trên SDK: `ProveRevision`, chốt chặn `RequireModern`, `RefusePermissionDowngrade`, `ConnectAsync`, `TryToolAsync`, `TryResourcesAsync` và một bộ kiểm tra `outputSchema` nhỏ. |
| `Wire.cs` | Các bộ ghi và phần khởi động các bên giả lập. |

Các bên giả lập không được sao chép. Bài tự kiểm tra khởi động các bên cố định trong [`../python`](../python/README.md) bằng `python`, nên mọi ngôn ngữ giao tiếp với cùng dữ liệu:

| Bên giả lập | Dùng làm |
| --- | --- |
| `auth_error_peer.py` | Bên mới: server 2026-07-28 nghiêm ngặt. Có `WEATHER_TOKEN=let-me-in` thì `get_forecast` chạy được. Không có thì lời gọi thất bại với `-32010`. `--guard-discover` từ chối cả bước dò. |
| `legacy_peer.py` | Server 2025-11-25 cố định. `--discover-error` chọn cách nó trả lời `server/discover`. |
| `broken_peer.py` | Bên đã hỏng, không bao giờ trả lời (`--mode silent`) hoặc ghi dữ liệu không phải JSON (`--mode garbage`). |
| `http_peer.py` | Server Streamable HTTP 2025-11-25 cố định, trả lời `server/discover` bằng 400, 401 hoặc 403. |

## Chạy

Từ thư mục gốc của kho mã:

```powershell
cd 03-GettingStarted\20-migrate-legacy-peer\solution\csharp
dotnet restore
dotnet build --no-restore
dotnet run --no-build
```

Kết quả mong đợi. Dòng đầu hiện đường dẫn đầy đủ trên máy bạn, và thời gian có thể khác:

```text
Peers: ...\03-GettingStarted\20-migrate-legacy-peer\solution\python (Python: python)
PASS 1 modern peer, no initialize: modern 2026-07-28; sent server/discover, tools/list, tools/call; structuredContent matches outputSchema
PASS 2 old peer falls back: method-not-found (-32601), invalid-params (-32602), implementation-defined (-32000) -> 2025-11-25, call works, trace guard flags it; empty-result fails loudly (JsonException, no initialize)
PASS 3 pinned client refuses downgrade: McpException before initialize; sent server/discover; proof unproven
PASS 4 silent and dead peers are bounded: silent discover -> cancelled, 2025-11-25 in 0.5s; pinned refuses in 0.5s (McpException); dead silent fails in 1.5s (TimeoutException, unproven); dead garbage fails in 1.5s (TimeoutException, unproven)
PASS 5 auth never selects an era: HTTP 401 -> HttpRequestException, no initialize; HTTP 403 -> HttpRequestException, no initialize; HTTP 400 -> 2025-11-25 (pinned refuses); stdio -32010 -> SDK sends initialize, peer answers -32022 (UnsupportedProtocolVersionException); lab wrapper stops it before initialize (PermissionDeniedException) but lets -32601 fall back; pinned SDK sends no initialize but reports a version mismatch, so the trace classifies -32010
PASS 6 unsupported is not failed: resources unsupported, get_alerts unsupported (no request sent); get_forecast without token failed (-32010), still 2026-07-28
PASS 7 output schema negative case: legacy_peer.py (2025-11-25): SDK accepted it, helper failed it; auth_error_peer.py (2026-07-28): SDK accepted it, helper failed it -> $.temperature_c: expected number; 'conditions' is missing
PASS Migration lab self-test: 7 checks in 9.6s, protocol 2026-07-28, ModelContextProtocol 2.4.1.
```

Mỗi lần chạy mất khoảng 10 giây, chủ yếu để khởi động các tiến trình Python. Mọi lần chờ đều có giới hạn: bên im lặng có thời gian chờ dò 0.5 giây, bên đã hỏng thất bại trong 6 giây, và mỗi kịch bản có hạn 30 giây.

Để giữ bản ghi trao đổi, truyền một thư mục:

```powershell
dotnet run --no-build -- --trace-dir traces
```

Mỗi tệp chứa một đối tượng JSON cho mỗi thông điệp, gồm `seq`, `dir` (`client->server` hoặc `server->client`), mã trạng thái HTTP với kịch bản HTTP, và `message` JSON-RPC. Bản ghi của C# không được commit, vì mỗi lần chạy đều kiểm tra cùng các điều đó. Xóa thư mục khi xong.

## Nội dung trao đổi được ghi thế nào

SDK không tự ghi nội dung trao đổi, nên bài ghi ở lớp bên dưới client:

- **stdio.** `RecordingClientTransport` bọc `StdioClientTransport`. Nó ghi mọi `JsonRpcMessage` client gửi và mọi thông điệp SDK đọc về.
- **HTTP.** `RecordingHandler`, một `DelegatingHandler` trên `HttpClient` mà `HttpClientTransport` dùng, ghi nội dung từng yêu cầu cùng mã trạng thái và nội dung phản hồi.

Sau đó `ProveRevision` chỉ dựa vào các thông điệp để xác định giao thức. `initialize` thành công chứng minh giao thức cũ. `server/discover` thành công, theo sau chỉ là các yêu cầu mang `io.modelcontextprotocol/protocolVersion` trong `_meta`, chứng minh giao thức mới. Các trường hợp khác là chưa chứng minh được.

Bản ghi theo giao thức mới, đã rút gọn. Không có `initialize`, và mỗi yêu cầu mang phiên bản:

```text
client->server {"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28",...}},"id":1}
server->client {"result":{"resultType":"complete","supportedVersions":["2026-07-28"],"capabilities":{"tools":{}},...},"id":1}
client->server {"method":"tools/list","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28",...}},"id":2}
client->server {"method":"tools/call","params":{"name":"get_forecast",...,"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28",...}},"id":3}
server->client {"result":{"resultType":"complete",...,"structuredContent":{"city":"Seattle","temperature_c":21.5,"conditions":"sunny"},"isError":false},"id":3}
```

Bản ghi khi lùi phiên bản với `legacy_peer.py --discover-error method-not-found`:

```text
client->server {"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28",...}},"id":1}
server->client {"error":{"code":-32601,"message":"Method not found"},"id":1}
client->server {"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{...}},"id":2}
server->client {"result":{"protocolVersion":"2025-11-25","capabilities":{"tools":{}},"serverInfo":{"name":"legacy-weather","version":"1.4.0"}},"id":2}
```

## Mỗi kiểm tra chứng minh gì

Từ khóa **in đậm** lấy từ đặc tả. Phần ghi *kinh nghiệm* là lựa chọn kỹ thuật của bài, không phải yêu cầu của đặc tả.

| Kiểm tra | Chứng minh gì | Quy tắc |
| --- | --- | --- |
| 1. Bên mới, không có `initialize` | Khi để `ProtocolVersion` là `null`, client thỏa thuận 2026-07-28 với `auth_error_peer.py`. Nội dung trao đổi đúng là `server/discover`, `tools/list`, `tools/call`. Mọi yêu cầu mang phiên bản trong `_meta`. `structuredContent` khớp `outputSchema`, và `RequireModern` đạt. | Client hỗ trợ cả hai giao thức **NÊN** (SHOULD) dò bằng `server/discover` trước mọi yêu cầu khác ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)). |
| 2. Bên cũ khiến client lùi | `-32601`, `-32602` và `-32000` khi dò đều dẫn đến `initialize`. `NegotiatedProtocolVersion` là `2025-11-25`, `get_forecast` vẫn chạy, `ProveRevision` báo giao thức cũ và `RequireModern` ném `SilentDowngradeException`. Kết quả discover rỗng `{}` ném `JsonException` và không gửi `initialize`. | Việc lùi **KHÔNG ĐƯỢC** (MUST NOT) dựa vào một mã lỗi cụ thể ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)). |
| 3. Client đã cố định từ chối hạ phiên bản | Với `ProtocolVersion = "2026-07-28"`, client ném `McpException` ("does not support the requested protocol version '2026-07-28'") sau bước dò và trước `initialize`. Nội dung trao đổi chỉ có `server/discover`, và kết luận là chưa chứng minh được. | Client chỉ dùng giao thức mới **NÊN** (SHOULD) dò trước để thất bại ổn định và cho người dùng một lỗi có thể xử lý ([quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#backward-compatibility-with-initialization-based-versions)). |
| 4. Bên im lặng và bên hỏng đều có giới hạn chờ | Bên bỏ qua bước dò nhận `notifications/cancelled` sau `DiscoverProbeTimeout` 0.5 giây, rồi `initialize`, và kết thúc ở 2025-11-25. Khi đã cố định, cùng bên đó thất bại với `McpException`. Bên hỏng, im lặng hoặc ghi rác, thất bại với `TimeoutException` trong 6 giây, và bản ghi vẫn là chưa chứng minh được. | Server cũ trả lỗi tùy cách triển khai (thường là `-32601` hoặc `-32602`) hoặc không trả lời ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)). Giới hạn 6 giây là *kinh nghiệm*. |
| 5. Lỗi xác thực không bao giờ quyết định giao thức | Qua HTTP, 401 và 403 khi dò ném `HttpRequestException`, và chỉ `server/discover` được gửi. 400 rỗng khiến client lùi về 2025-11-25, còn client đã cố định thì từ chối. Qua stdio, SDK đáp lại lỗi dò `-32010` bằng cách gửi `initialize`. `LabPolicy.ConnectAsync` chặn `initialize` đó trước khi gửi đi, và vẫn cho phép lùi với bên trả `-32601`. | Client hỗ trợ cả hai **CÓ THỂ** (MAY) thử yêu cầu theo giao thức mới trước, và khi nhận `400 Bad Request` thì **NÊN** (SHOULD) xem nội dung ([Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#backward-compatibility)). 401 và 403 đến từ [phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), không phải phiên bản. Từ chối lùi sau `-32010` là *kinh nghiệm*: bài cố ý làm khác câu chữ của đặc tả. |
| 6. Không hỗ trợ khác với thất bại | Với bên cũ, `resources` không được hỗ trợ vì `ServerCapabilities.Resources` là `null`, và không gửi `resources/list`. `get_alerts` không được hỗ trợ vì `tools/list` không có nó, và không gửi `tools/call`. Gọi `get_forecast` không có token thì thất bại với `-32010`, và client giữ nguyên 2026-07-28, không gửi `initialize`. | *Kinh nghiệm.* Không hỗ trợ thì chọn hướng khác. Thất bại thì điều tra. |
| 7. Trường hợp sai lược đồ đầu ra | Với `--bad-output`, cả hai bên trả `"temperature_c": "warm"` và thiếu `conditions`. `CallToolAsync` trả kết quả đó mà không báo lỗi ở cả hai giao thức. `TryToolAsync` đối chiếu với `outputSchema` và báo `failed`. | Server **PHẢI** (MUST) trả kết quả có cấu trúc đúng lược đồ, và client **NÊN** (SHOULD) kiểm tra ([công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)). |

Mỗi kiểm tra thất bại đúng lý do. Khi tắt phần kiểm tra quyền trong `RefusePermissionDowngrade` và phần kiểm tra lược đồ, kiểm tra 5 và 7 thất bại và chương trình thoát với mã 1:

```text
FAIL 5 auth never selects an era: InvalidOperationException: 401: not classified as permission
FAIL 7 output schema negative case: InvalidOperationException: legacy_peer.py: Outcome { Status = ok, ... }
FAIL Migration lab self-test: 5 auth never selects an era, 7 output schema negative case
```

## SDK 2.4.1 làm gì

Các hành vi sau lấy từ những lần chạy trên và từ [`McpClientImpl.cs` ở v2.4.1](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/src/ModelContextProtocol.Core/Client/McpClientImpl.cs). Bài tự kiểm tra xác nhận từng hành vi, nên nếu SDK thay đổi chúng thì lần chạy sẽ thất bại.

- **Mọi lỗi JSON-RPC khi dò đều khiến client lùi,** trừ `-32020`, `-32021` và `-32022` ([L380-L392](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/src/ModelContextProtocol.Core/Client/McpClientImpl.cs#L380-L392)). Trong đó có `-32010`. SDK không coi lỗi quyền là đặc biệt, vì vậy bài bọc thêm `ConnectAsync`.
- **HTTP 400 và 404 khiến client lùi. Các mã khác thì không** ([L393-L408](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/src/ModelContextProtocol.Core/Client/McpClientImpl.cs#L393-L408)). 401 hoặc 403 hiện ra dưới dạng `HttpRequestException`, nên qua HTTP, SDK vốn đã không suy ra giao thức từ lỗi quyền.
- **Hết thời gian dò thì lùi** ([L409-L414](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/src/ModelContextProtocol.Core/Client/McpClientImpl.cs#L409-L414)). Client còn gửi `notifications/cancelled` cho bước dò.
- **Client đã cố định vẫn dò,** rồi ném `McpException` trước `initialize` ([L437-L449](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/src/ModelContextProtocol.Core/Client/McpClientImpl.cs#L437-L449)). Thông báo nói server "appears to require the initialize handshake", ngay cả khi bước dò bị từ chối bằng `-32010`. Hãy đọc bản ghi để tìm nguyên nhân thật.
- **Kết quả discover rỗng không phải tín hiệu để lùi.** `{}` ném `JsonException` vì thiếu các thành viên bắt buộc của `DiscoverResult`. Bảng stdio của bài học coi kết quả không phải `DiscoverResult` là giao thức cũ, và bản Python lùi phiên bản. Client C# thì báo lỗi rõ ràng.
- **Client không kiểm tra `structuredContent`.** `CallToolAsync` trả nội dung sai `outputSchema` mà không báo lỗi. Hãy tự kiểm tra như `TryToolAsync`.
- **Bộ đọc stdio bỏ các dòng không phải JSON** ([`StreamClientSessionTransport.cs` L166](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/src/ModelContextProtocol.Core/Client/StreamClientSessionTransport.cs#L166)). Bên ghi rác trông giống bên im lặng, và bộ ghi không thấy các dòng đó vì nó nằm trên bộ phân tích.

`SchemaCheck` trong `LabPolicy.cs` chỉ xử lý các từ khóa mà lược đồ của bài dùng: `type`, `enum`, `required`, `properties`, `items` và lược đồ `false`. Trong hệ thống thật, hãy dùng bộ kiểm tra JSON Schema 2020-12 đầy đủ.

## Chưa kiểm chứng (UNVERIFIED)

Các trường hợp sau chưa được chạy thử, nên README này không khẳng định gì ngoài những gì mã nguồn SDK cho thấy:

- **`-32022` có hoặc không có phiên bản chung.** Các bên giả lập cố định chỉ hỗ trợ một phiên bản mới, nên không kích hoạt được nhánh thử lại của SDK ([L335-L365](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/src/ModelContextProtocol.Core/Client/McpClientImpl.cs#L335-L365)).
- **`-32020` và `-32021` khi dò.** Không bên giả lập nào gửi chúng. Mã nguồn ném lại cả hai mà không lùi ([L366-L379](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/src/ModelContextProtocol.Core/Client/McpClientImpl.cs#L366-L379)).
- **HTTP 404, 405, 5xx, chuyển hướng và hết thời gian chờ HTTP.** `http_peer.py` chỉ trả 400, 401 và 403.
- **Linux và macOS.** Bài tự kiểm tra mới đạt trên Windows. CI chạy nó trên `ubuntu-24.04`, nhưng kết quả cho dự án này chưa được quan sát.
- **Khởi động lần đầu.** Các bên có trả lời được đặt `DiscoverProbeTimeout` 10 giây, theo gợi ý trong [thẻ C#](../../cards/csharp.md). Bài tự kiểm tra chưa được đo trên máy build đang tải nặng.
- **OAuth và `subscriptions/listen`.** Bài không bao gồm cả hai.

Quay lại [bài học tổng quan](../../README.md).
