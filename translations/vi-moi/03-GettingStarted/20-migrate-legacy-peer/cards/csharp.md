# Thẻ chuyển đổi C#

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng thẻ này để chuyển một bên MCP viết bằng C# từ phiên bản 2025-11-25 sang 2026-07-28 với C# SDK chính thức 2.4.1. Nội dung gồm bản vá 2.4.0 lên 2.4.1, HTTP không lưu trạng thái, client ưu tiên discovery, các API bị khuyến cáo ngừng dùng và vị trí của phần mở rộng Tasks.

## Chọn thư viện

- **SDK chính thức.** Dùng C# SDK 2.4.1 trên .NET SDK 10.0.404 (runtime 10.0.15), nhắm đến `net10.0`. C# thuộc hạng 1 trong [danh sách SDK](https://modelcontextprotocol.io/docs/sdk).
  - `ModelContextProtocol` 2.4.1: hosting, dependency injection và stdio.
  - `ModelContextProtocol.AspNetCore` 2.4.1: server Streamable HTTP (`WithHttpTransport` và `MapMcp`).
  - `ModelContextProtocol.Core` 2.4.1 được kéo theo qua cả hai gói.
- **Một gói, cả hai phiên bản giao thức.** Khác với Java, không có gói riêng cho giao thức mới. Bạn chọn phiên bản bằng `ProtocolVersion` trong tùy chọn của server và client.

## Từ 2.4.0 lên 2.4.1

[Phiên bản 2.4.1](https://github.com/modelcontextprotocol/csharp-sdk/releases/tag/v2.4.1) phát hành ngày 2026-12-04. Đây là bản vá về tuần tự hóa, không thay đổi giao thức. [Phần so sánh](https://github.com/modelcontextprotocol/csharp-sdk/compare/v2.4.0...v2.4.1) không đụng đến mã discovery hay thỏa thuận của client. Ba thay đổi:

- **Nội dung có chú thích ([#2039](https://github.com/modelcontextprotocol/csharp-sdk/pull/2039)).** Trong 2.4.0, nội dung có `annotations` và liên kết tài nguyên có `icons` không tuần tự hóa được. Client nhận `-32603` "An error occurred." Bản 2.4.1 đã sửa.
- **Thuộc tính null ([#2067](https://github.com/modelcontextprotocol/csharp-sdk/pull/2067)).** Tùy chọn tuần tự hóa mặc định nay ghi cả các thuộc tính `null` do người dùng định nghĩa, trong `structuredContent` và trong đối số công cụ mà client gửi. Kiểu dữ liệu của giao thức vẫn bỏ qua thành viên null. Server Tasks nay luôn ghi `ttlMs` (`null` nghĩa là không giới hạn), và client Tasks 2.4.0 không đọc được `"ttlMs": null`. Hãy nâng cấp client Tasks trước, hoặc đặt `DefaultTimeToLive` hữu hạn cho kho.
- **Dữ liệu media của sampling ([#2034](https://github.com/modelcontextprotocol/csharp-sdk/pull/2034)).** Dữ liệu hình ảnh và âm thanh không còn bị mã hóa base64 hai lần.

Không thay đổi nào ảnh hưởng đến các lời gọi trong ví dụ của bài. Mọi ví dụ C# đều build với `0 Warning(s)`, `0 Error(s)` và đạt bộ kiểm thử trên cả hai phiên bản. Các kiểm tra giao ước trong [`SdkContractSmoke.cs`](../../../../../03-GettingStarted/tests/dotnet/SdkContractSmoke.cs) chứng minh hai phần sửa. Trên 2.4.0, chúng thất bại đúng lý do:

```text
FAIL contract nullable structured output: ...$.note: required property missing in {"id":"a1"}
FAIL contract annotated content: McpProtocolException: Request failed (remote): An error occurred.
```

## Server: HTTP không lưu trạng thái là mặc định

`HttpServerTransportOptions.SessionMode` mặc định là `HttpServerSessionMode.Stateless` từ 2026-07-28 (SEP-2567). `Stateless` là thuộc tính tiện dụng đặt trên `SessionMode`: `Stateless = true` chọn `HttpServerSessionMode.Stateless`. Các ví dụ đặt rõ giá trị này để thể hiện ý định:

```csharp
builder.Services.AddMcpServer(o => o.ProtocolVersion = "2026-07-28")
    .WithHttpTransport(o => o.Stateless = true)
    .WithTools<BasketTools>();
// ...
app.MapMcp("/mcp");
```

| `SessionMode` | Yêu cầu 2026-07-28 | Client dùng `initialize` |
| --- | --- | --- |
| `Stateless` (mặc định) | Phục vụ theo từng yêu cầu. Không có `Mcp-Session-Id`; GET, DELETE và `/sse` bị tắt. | Không có phiên, mỗi yêu cầu độc lập. |
| `Stateful` | Từ chối bằng `-32022`, nên client hỗ trợ cả hai sẽ hạ phiên bản. | Có phiên. |
| `StatefulForInitializeClients` | Phục vụ theo từng yêu cầu trên cùng endpoint. | Có phiên. Dùng để chuyển đổi client dần dần. |

Chế độ không lưu trạng thái không gửi được yêu cầu từ server đến client. Hãy dùng yêu cầu nhiều lượt (`input_required`), xem [bài 18](../../18-multi-round-trip/README.md). Các tùy chọn chỉ có nghĩa khi có phiên, như `IdleTimeout`, `MaxIdleSessionCount` và `EventStreamStore`, bị đánh dấu lỗi thời bằng `MCP9006`.

`McpServerOptions.ProtocolVersion` quyết định server chấp nhận gì:

- `null`: cả năm phiên bản. Client dùng `initialize` nhận phiên bản họ yêu cầu, hoặc `2025-11-25`. Client dùng discovery nhận `2026-07-28`.
- `"2026-07-28"`: server từ chối `initialize`.
- Giá trị cũ hơn: server từ chối siêu dữ liệu từng yêu cầu của 2026-07-28.

## Client: discovery trước, lùi phiên bản sau

`McpClientOptions.ProtocolVersion` điều khiển việc thỏa thuận:

- **`null` (mặc định).** Client ưu tiên 2026-07-28 và dò bằng `server/discover`. Nếu dò lỗi hoặc hết thời gian chờ, nó lùi về bắt tay `initialize` và hạ xuống phiên bản server cung cấp.
- **`"2026-07-28"`.** Đây vừa là phiên bản yêu cầu vừa là tối thiểu. Client không bao giờ lùi mà ném `McpException`. Mọi yêu cầu mang `io.modelcontextprotocol/protocolVersion` trong `_meta`.
- **Phiên bản cũ hơn, như `"2025-11-25"`.** Client bỏ qua bước dò và dùng `initialize`.

Bước dò chờ trong `DiscoverProbeTimeout`, mặc định 5 giây. Tiến trình stdio con khởi động lần đầu, như `dotnet` nạp DLL trên máy build đang bận, có thể không kịp. Khi đó client đã cố định ném lỗi "The server does not support the requested protocol version '2026-07-28'", còn client không cố định lặng lẽ lùi về `initialize`. Hãy tăng thời gian chờ cho bên khởi động chậm:

```csharp
await using var client = await McpClient.CreateAsync(transport, new()
{
    ProtocolVersion = "2026-07-28",
    DiscoverProbeTimeout = TimeSpan.FromSeconds(30),
});
```

Điều này đã xảy ra khi kiểm chứng 2.4.1. Khi chạy nhiều bộ kiểm thử cùng lúc, các bài client SDK qua stdio của bài 17 và 18 thất bại với lỗi đó. Khi chạy riêng, cả hai bộ đều đạt hai lần liền.

## API ngừng dùng có cảnh báo khi biên dịch

Roots, sampling và logging dùng chung mã chẩn đoán `MCP9005`. Mỗi thông báo có dạng "The *feature* feature is deprecated as of specification version 2026-07-28 and may be removed in a future version. See SEP-2577 for more information." Các thành phần bị ảnh hưởng:

- Roots: `McpClientHandlers.RootsHandler` và `McpServer.RequestRootsAsync`.
- Sampling: `McpClientHandlers.SamplingHandler`, cả hai dạng của `McpServer.SampleAsync`, `McpServer.AsSamplingChatClient` và `McpServerOptions.MaxSamplingOutputTokens`.
- Logging: `McpServer.AsClientLoggerProvider`.

Hãy coi mỗi cảnh báo là một việc cần chuyển đổi. Chuyển yêu cầu từ server đến client sang yêu cầu nhiều lượt thay vì tắt cảnh báo. Nếu buộc phải giữ lời gọi cho bên cũ, chỉ tắt `MCP9005` quanh đúng lời gọi đó. Các API lỗi thời khác cần chú ý: `MCP9004` (SSE cũ), `MCP9006` (tùy chọn HTTP chỉ dành cho phiên) và `MCP9007` (`AuthorizationRedirectDelegate`, hãy dùng `AuthorizationCallbackHandler`). Xem [danh sách mã chẩn đoán](https://github.com/modelcontextprotocol/csharp-sdk/blob/main/docs/list-of-diagnostics.md#obsolete-apis). Các ví dụ C# trong kho mã build không có cảnh báo, nghĩa là không ví dụ nào gọi các API này.

## Tasks là gói riêng

Phần mở rộng Tasks được phát hành trong [`ModelContextProtocol.Extensions.Tasks` 2.4.1](https://www.nuget.org/packages/ModelContextProtocol.Extensions.Tasks/2.4.1). Gói này phụ thuộc đúng `ModelContextProtocol [2.4.1]`, nên hãy nâng cấp cả hai cùng lúc. Nó không bị đánh dấu là thử nghiệm.

- Server: `WithTasks(store)` khai báo `io.modelcontextprotocol/tasks` và phục vụ `tasks/get`, `tasks/update`, `tasks/cancel`.
- Client: `CallToolAsTaskAsync`, `GetTaskAsync`, `CancelTaskAsync` và `CallToolWithPollingAsync`.

Có hai khoảng trống bạn phải tự xử lý:

- `InMemoryMcpTaskStore` không gắn tác vụ với bên gọi.
- Hàm xử lý `tasks/cancel` xác nhận yêu cầu ngay cả khi kho từ chối. Muốn từ chối hủy, kho phải ném lỗi.

[Ví dụ Tasks bằng C#](../../../05-AdvancedTopics/mcp-tasks/solution/csharp/README.md) minh họa việc khai báo hỗ trợ, hỏi định kỳ, hủy và một kho gắn mỗi tác vụ với bên gọi.

## Chạy thử

Dùng .NET SDK 10.0.404 và Python 3.13.17. Các bài kiểm thử Python chỉ dùng thư viện chuẩn. Mỗi khối lệnh bắt đầu từ thư mục gốc của kho mã.

Lõi không lưu trạng thái ([bài 17](../../17-stateless-core/solution/dotnet/README.md)):

```powershell
cd 03-GettingStarted\17-stateless-core\solution\dotnet
dotnet restore
dotnet build --no-restore
python -W error ..\..\test_protocol.py -- dotnet bin\Debug\net10.0\Stateless.dll
python -W error ..\..\test_transcript.py -- dotnet bin\Debug\net10.0\Stateless.dll
```

Yêu cầu nhiều lượt ([bài 18](../../18-multi-round-trip/solution/dotnet/README.md)):

```powershell
cd 03-GettingStarted\18-multi-round-trip\solution\dotnet
dotnet restore
dotnet build --no-restore
python -W error ..\..\test_protocol.py -- dotnet bin\Debug\net10.0\MultiRoundTrip.dll
```

Kiểm thử nhanh module 03 và kiểm tra giao ước SDK: build bảy dự án nêu trong [hướng dẫn kiểm thử .NET](../../tests/dotnet/README.md), rồi chạy:

```powershell
dotnet run --project 03-GettingStarted/tests/dotnet/SmokeTests.csproj
```

Tasks:

```powershell
cd 05-AdvancedTopics\mcp-tasks\solution\csharp
dotnet run -- --self-test
```

Kết quả mong đợi trên 2.4.1:

- **Build:** `0 Warning(s)` và `0 Error(s)` cho từng dự án.
- **Kiểm thử giao thức bài 17:** `Ran 5 tests` và `OK`.
- **Kiểm thử bản ghi bài 17:** `Ran 1 test` và `OK`. Bài này phát lại đủ chín bước của bản ghi dùng chung, từ `first-request-without-discovery` đến `missing-envelope`.
- **Kiểm thử giao thức bài 18:** `Ran 5 tests` và `OK`.
- **Kiểm thử nhanh:** ba dòng `PASS contract` (cố định giao thức, kết quả có cấu trúc cho phép null và nội dung có chú thích), rồi `PASS Module 03: calculator units and five MCP servers, protocol 2026-07-28.`
- **Tasks:** năm kiểm tra `PASS`, rồi `PASS Tasks self-test: 5 checks, protocol 2026-07-28, ModelContextProtocol.Extensions.Tasks 2.4.1.`

Các kiểm tra này bao gồm discovery, siêu dữ liệu từng yêu cầu và lỗi phiên bản, gợi ý lưu đệm, mã tham chiếu gắn với bên gọi, yêu cầu nhiều lượt và phần mở rộng Tasks. Chúng không bao gồm `subscriptions/listen` hay phân quyền.

## Chạy bài tập với bên cũ

[Bài tự kiểm tra chuyển đổi C#](../solution/csharp/README.md) dùng SDK 2.4.1 giao tiếp với các bên giả lập Python cố định trong [`solution/python`](../solution/python/README.md). Nó ghi nội dung trao đổi và chứng minh phiên bản nào đã chạy. Bạn cần Python 3.10 trở lên trong `PATH`.

```powershell
cd 03-GettingStarted\20-migrate-legacy-peer\solution\csharp
dotnet restore
dotnet build --no-restore
dotnet run --no-build
```

Kết quả mong đợi: bảy kiểm tra `PASS`, rồi `PASS Migration lab self-test: 7 checks in ...s, protocol 2026-07-28, ModelContextProtocol 2.4.1.`

Lần chạy xác nhận hành vi client nêu trên và cho thấy thêm vài chi tiết:

- **Mọi lỗi JSON-RPC khi dò đều khiến client lùi,** gồm `-32601`, `-32602`, `-32000` và lỗi quyền `-32010`. Qua stdio, client không cố định gửi `initialize` sau `-32010`. Lớp bọc `ConnectAsync` của bài chặn `initialize` đó trước khi nó được gửi đi.
- **HTTP 401 và 403 không khiến client lùi.** Chúng hiện ra dưới dạng `HttpRequestException`, và chỉ `server/discover` được gửi. HTTP 400 rỗng thì khiến client lùi.
- **Hết thời gian dò thì gửi `notifications/cancelled`,** rồi `initialize`.
- **Client đã cố định vẫn dò,** rồi ném `McpException` trước `initialize`. Sau `-32010`, thông báo vẫn nói server "appears to require the initialize handshake", nên hãy đọc bản ghi để biết nguyên nhân thật.
- **Kết quả discover rỗng `{}` ném `JsonException`** thay vì khiến client lùi.
- **Client không kiểm tra `structuredContent` theo `outputSchema`.** Bạn phải tự kiểm tra.
