# Streamable HTTP với Model Context Protocol (MCP)

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** cơ bản. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập.
**Chuẩn bị:** học xong [bài kênh truyền stdio](../05-stdio-server/README.md) và biết cơ bản về HTTP.

**Lộ trình:** [Bài trước: Kênh truyền stdio](../05-stdio-server/README.md) |
[Bài tiếp theo: MCP Inspector](../13-mcp-inspector/README.md).

Bài này giới thiệu cách truyền dữ liệu theo luồng (streaming) bằng Streamable HTTP. Các ví dụ chạy trên máy dùng HTTP qua loopback. Khi triển khai từ xa, cần HTTPS cùng biện pháp phân quyền và kiểm soát mạng phù hợp. Bạn sẽ tìm hiểu về các kênh truyền, thông báo tiến độ và cách chuyển từ kênh HTTP+SSE cũ.

## Bạn sẽ học được gì

- Chọn stdio hay Streamable HTTP cho một hệ thống.
- Giải thích thông báo tiến độ gắn với từng yêu cầu.
- Chạy một ví dụ HTTP trên máy và biết cần thêm biện pháp nào khi triển khai từ xa.

> [!NOTE]
> Các lời giải trong kho mã dùng **đặc tả MCP `2026-07-28`**. Yêu cầu Streamable HTTP hiện nay là các lệnh POST độc lập, có header `MCP-Protocol-Version`, `Mcp-Method` và thêm `Mcp-Name` khi cần. Xem [Những thay đổi của MCP: đặc tả 2026-07-28](../../01-CoreConcepts/mcp-2026-07-28.md) trước khi dùng các ví dụ này cho dự án mới.

## Kênh truyền và streaming trong MCP

Phần này giới thiệu các kênh truyền của MCP và vai trò của chúng trong việc truyền dữ liệu theo thời gian thực giữa client và server.

### Kênh truyền là gì?

Kênh truyền quy định cách client và server trao đổi dữ liệu. MCP có nhiều loại cho các môi trường khác nhau:

- **stdio**: luồng vào và ra tiêu chuẩn, hợp với công cụ chạy trên máy và dòng lệnh. Đơn giản nhưng không hợp với web hay đám mây.
- **HTTP+SSE**: kênh truyền từ xa kiểu cũ, bị khuyến cáo ngừng dùng từ MCP `2025-03-26` và được thay bằng Streamable HTTP. Đừng dùng cho dự án mới.
- **Streamable HTTP**: kênh truyền hiện đại dựa trên HTTP, hỗ trợ thông báo và mở rộng tốt hơn. Được khuyến nghị cho phần lớn hệ thống vận hành thực tế và trên đám mây.

### Bảng so sánh

Bảng sau cho thấy khác biệt giữa các kênh truyền:

| Kênh truyền | Trạng thái | Thông báo | Trường hợp dùng |
|---|---|---|---|
| stdio | Hiện hành | Có | Tiến trình con trên máy |
| HTTP+SSE | Bị khuyến cáo ngừng dùng | Có | Hệ thống từ xa kiểu cũ |
| Streamable HTTP | Hiện hành | Có | Server từ xa và trên đám mây |

> **Mẹo:** Lựa chọn kênh truyền ảnh hưởng đến hiệu năng, khả năng mở rộng và trải nghiệm người dùng. **Streamable HTTP** được khuyến nghị cho ứng dụng hiện đại, cần mở rộng và chạy trên đám mây.

Hai kênh truyền tiêu chuẩn là stdio và Streamable HTTP. HTTP+SSE chỉ còn trong các ví dụ cũ.

## Streaming: khái niệm và lý do sử dụng

**Streaming** là kỹ thuật gửi và nhận dữ liệu thành từng phần nhỏ hoặc từng sự kiện, thay vì đợi toàn bộ phản hồi sẵn sàng. Kỹ thuật này đặc biệt hữu ích cho:

- Tệp hoặc tập dữ liệu lớn.
- Cập nhật theo thời gian thực (như chat, thanh tiến độ).
- Tác vụ tính toán lâu mà bạn muốn người dùng biết tình hình.

Những ý chính về streaming:

- Dữ liệu đến dần dần, không phải cùng một lúc.
- Client xử lý được dữ liệu ngay khi nhận.
- Người dùng cảm thấy phải chờ ít hơn và có trải nghiệm tốt hơn.

### Vì sao dùng streaming?

- Người dùng nhận phản hồi ngay, không phải đợi đến cuối
- Làm được ứng dụng thời gian thực và giao diện phản hồi nhanh
- Dùng tài nguyên mạng và tính toán hiệu quả hơn

### Ví dụ: MCP hiện hành và HTTP streaming thông thường

Ví dụ Python dùng MCP hiện hành. Phần so sánh ngắn bằng Java WebFlux bên dưới là HTTP thông thường, **không phải MCP**: endpoint GET của nó không có discovery, công cụ hay siêu dữ liệu yêu cầu. Để xem bản MCP hoàn chỉnh bằng Java, dùng [hướng dẫn server và client](solution/java/README.md), có báo tiến độ khi gọi công cụ `calculate`.

#### Python

**Server (Python, dùng ứng dụng HTTP chính thức của MCP):**

```python
"""Stateless MCP Streamable HTTP with request-scoped progress."""

import asyncio

from mcp.server import MCPServer
from mcp.server.mcpserver import Context
from mcp.server.transport_security import TransportSecuritySettings

mcp = MCPServer("File processing")
security = TransportSecuritySettings(
    enable_dns_rebinding_protection=True,
    allowed_hosts=["127.0.0.1:*", "localhost:*"],
    allowed_origins=["http://127.0.0.1:*", "http://localhost:*"],
)


@mcp.tool()
async def process_files(message: str, ctx: Context) -> dict[str, object]:
    """Simulate processing three files and stream increasing progress."""
    files = [f"file_{index}.txt" for index in range(1, 4)]
    for completed, name in enumerate(files, 1):
        await asyncio.sleep(0.05)
        await ctx.report_progress(completed, total=len(files), message=f"Processed {name}")
    return {"files": files, "message": message}


app = mcp.streamable_http_app(
    stateless_http=True, transport_security=security, host="127.0.0.1",
)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)
```

**Client (Python, dùng MCP client chính thức):**

```python
"""Consume MCP progress on the POST response, without a legacy GET stream."""

import asyncio

from mcp import Client
from mcp.types import DiscoverResult


async def show_progress(progress: float, total: float | None, message: str | None) -> None:
    print(f"{progress}/{total}: {message}")


async def main() -> None:
    async with Client("http://127.0.0.1:8000/mcp", mode="2026-07-28") as client:
        discovery = DiscoverResult.model_validate(await client.session.send_discover("2026-07-28"))
        client.session.adopt(discovery)
        result = await client.call_tool(
            "process_files", {"message": "hello"}, progress_callback=show_progress,
        )
        if result.is_error:
            raise RuntimeError(str(result.content))
        print(result.structured_content)


if __name__ == "__main__":
    asyncio.run(main())
```

Server gửi ba thông báo tiến độ rồi mới trả về một kết quả công cụ hoàn chỉnh. SDK quản lý luồng phản hồi của POST và chuyển tiến độ đến đúng callback của lời gọi. Không cần gói `requests` hay FastAPI.

#### Java

**Server (Java, dùng Spring Boot và Server-Sent Events):**

```java
@RestController
public class CalculatorController {

    @GetMapping(value = "/calculate", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<String>> calculate(@RequestParam double a,
                                                   @RequestParam double b,
                                                   @RequestParam String op) {
        
        double result;
        switch (op) {
            case "add": result = a + b; break;
            case "sub": result = a - b; break;
            case "mul": result = a * b; break;
            case "div": result = b != 0 ? a / b : Double.NaN; break;
            default: result = Double.NaN;
        }

        return Flux.<ServerSentEvent<String>>just(
                    ServerSentEvent.<String>builder()
                        .event("info")
                        .data("Calculating: " + a + " " + op + " " + b)
                        .build(),
                    ServerSentEvent.<String>builder()
                        .event("result")
                        .data(String.valueOf(result))
                        .build()
                )
                .delayElements(Duration.ofSeconds(1));
    }
}
```

**Client (Java, dùng Spring WebFlux WebClient):**

```java
@SpringBootApplication
public class CalculatorClientApplication implements CommandLineRunner {

    private final WebClient client = WebClient.builder()
            .baseUrl("http://localhost:8080")
            .build();

    @Override
    public void run(String... args) {
        client.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/calculate")
                        .queryParam("a", 7)
                        .queryParam("b", 5)
                        .queryParam("op", "mul")
                        .build())
                .accept(MediaType.TEXT_EVENT_STREAM)
                .retrieve()
                .bodyToFlux(String.class)
                .doOnNext(System.out::println)
                .blockLast();
    }
}
```

**Ghi chú về ví dụ Java:**

- Dùng mô hình reactive của Spring Boot với `Flux` để truyền theo luồng
- `ServerSentEvent` cho phép truyền sự kiện có cấu trúc và có loại
- `WebClient` với `bodyToFlux()` để nhận dữ liệu theo luồng
- `delayElements()` mô phỏng thời gian xử lý giữa các sự kiện
- Sự kiện có thể có loại (`info`, `result`) để client dễ xử lý

### So sánh streaming truyền thống và streaming trong MCP

| Tiêu chí | HTTP streaming truyền thống | Streaming trong MCP (thông báo) |
|------------------------|-------------------------------|-------------------------------------|
| Phản hồi chính | Chia thành từng phần | Một phản hồi duy nhất ở cuối |
| Cập nhật tiến độ | Gửi dưới dạng phần dữ liệu | Gửi dưới dạng thông báo |
| Yêu cầu với client | Phải tự xử lý luồng | Callback tiến độ của SDK cho từng lời gọi |
| Trường hợp dùng | Tệp lớn, luồng token của AI | Tiến độ gắn với từng yêu cầu |

### Khuyến nghị

Hãy chọn giữa endpoint HTTP thông thường (như `/calculate` trong phần Java) và MCP tùy theo cách client giao tiếp. Endpoint thông thường có thể hợp với luồng dữ liệu đơn giản. Thông báo tiến độ của MCP hợp với công cụ chạy lâu, vì báo được tình trạng mà vẫn tách riêng kết quả cuối cùng.

## Streaming trong MCP

Trong MCP, phản hồi cuối cùng của công cụ vẫn là một kết quả JSON-RPC hoàn chỉnh. Trong khi yêu cầu đang chạy, luồng phản hồi của nó có thể mang các thông điệp `notifications/progress`, được ghép với yêu cầu qua progress token.

### Cách hoạt động

Kết quả chính vẫn gửi trong một phản hồi. Trong lúc xử lý, server có thể gửi thông báo dưới dạng thông điệp riêng để client cập nhật theo thời gian thực. Client phải biết xử lý và hiển thị các thông báo này.
<a id="exercise-consume-request-scoped-progress"></a>


### Bài tập: nhận tiến độ của một yêu cầu

Khởi động [server Python trên máy](./solution/python/README.md). Client này dùng công cụ `process_files` có sẵn trong kho mã, không giả định rằng một dịch vụ bên ngoài đã hỗ trợ đặc tả hiện hành. Không có dữ liệu nào rời khỏi loopback.

Với CPython 3.13.17 và một môi trường ảo đã kích hoạt, cài SDK:

```sh
python -m pip install "mcp==2.3.0"
```

Lưu đoạn sau thành `progress_client.py` rồi chạy `python progress_client.py`:

```python
"""Consume MCP progress on the POST response, without a legacy GET stream."""

import asyncio

from mcp import Client
from mcp.types import DiscoverResult


async def show_progress(progress: float, total: float | None, message: str | None) -> None:
    print(f"{progress}/{total}: {message}")


async def main() -> None:
    async with Client("http://127.0.0.1:8000/mcp", mode="2026-07-28") as client:
        discovery = DiscoverResult.model_validate(await client.session.send_discover("2026-07-28"))
        client.session.adopt(discovery)
        result = await client.call_tool(
            "process_files", {"message": "hello"}, progress_callback=show_progress,
        )
        if result.is_error:
            raise RuntimeError(str(result.content))
        print(result.structured_content)


if __name__ == "__main__":
    asyncio.run(main())
```

Bạn sẽ thấy ba lần cập nhật tiến độ tăng dần, sau đó là kết quả xử lý tệp hoàn chỉnh. Script kiểm tra `is_error` vì công cụ có thể thất bại dù HTTP thành công. Tiến độ thuộc về phản hồi của chính lệnh POST này. Không cần phiên ở tầng giao thức, luồng GET riêng hay định danh phiên.

## Thông báo là gì?

Trong MCP, thông báo (notification) nghĩa là gì?

Thông báo là một thông điệp JSON-RPC không có `id` và không nhận phản hồi. MCP dùng thông báo cho tiến độ, việc hủy và các sự kiện một chiều khác.

MCP `2026-07-28` không có bước bắt tay khởi tạo hay `notifications/initialized`. SDK gửi siêu dữ liệu riêng cho từng thao tác.

Một thông báo dạng JSON trông như sau:

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/progress",
  "params": {
    "progressToken": "request-42",
    "progress": 1,
    "total": 3,
    "message": "Processed file 1"
  }
}
```

Client đưa progress token trong siêu dữ liệu của yêu cầu ban đầu. Hãy dùng callback tiến độ của SDK thay vì tự tạo token. Tiến độ không phải một kênh riêng: nó thuộc về yêu cầu đang chạy. Để chẩn đoán, dùng stderr với stdio hoặc công cụ quan sát có cấu trúc như OpenTelemetry, không dùng tính năng Logging của giao thức vốn đã bị khuyến cáo ngừng dùng.

## Triển khai thông báo trong MCP

Để dùng thông báo, cần thiết lập ở cả server và client. Nhờ đó, ứng dụng có thể phản hồi ngay cho người dùng trong lúc thao tác dài đang chạy.

### Phía server: gửi thông báo

Trong MCP, công cụ bạn định nghĩa có thể gửi thông báo khi đang xử lý yêu cầu. Server dùng đối tượng ngữ cảnh (thường là `ctx`) để gửi thông điệp đến client.

#### Python

```python
from mcp.server.mcpserver import Context

@mcp.tool()
async def process_files(message: str, ctx: Context) -> dict[str, object]:
    """Simulate processing three files and stream increasing progress."""
    files = [f"file_{index}.txt" for index in range(1, 4)]
    for completed, name in enumerate(files, 1):
        await asyncio.sleep(0.05)
        await ctx.report_progress(completed, total=len(files), message=f"Processed {name}")
    return {"files": files, "message": message}
```

Công cụ `process_files` báo tiến độ trong lúc xử lý tệp. `ctx.report_progress(...)` gửi `notifications/progress`, không dùng callback ghi nhật ký đã bị khuyến cáo ngừng dùng.

Để nhận tiến độ, giữ chế độ streaming cho phản hồi HTTP và truyền `progress_callback` khi gọi công cụ. Server trong kho mã chạy như sau:

```python
# app was built with stateless_http=True and Host/Origin checks.
import uvicorn
uvicorn.run(app, host="127.0.0.1", port=8000)
```

#### .NET

```csharp
using System.ComponentModel;
using ModelContextProtocol;
using ModelContextProtocol.Server;

[McpServerToolType]
public sealed class FileTools
{
    [McpServerTool, Description("A tool that sends progress notifications")]
    public static async Task<string> ProcessFiles(
        string message,
        IProgress<ProgressNotificationValue> progress,
        CancellationToken cancellationToken)
    {
        for (int i = 1; i <= 3; i++)
        {
            progress.Report(new ProgressNotificationValue
            {
                Progress = i,
                Total = 3,
                Message = $"Processing file {i}/3..."
            });
            await Task.Delay(500, cancellationToken);
        }

        return $"Done: {message}";
    }
}
```

Trong ví dụ .NET này, công cụ `ProcessFiles` được đánh dấu bằng thuộc tính `[McpServerTool]` và gửi ba thông báo tiến độ khi xử lý từng tệp. SDK tự truyền tham số `IProgress<ProgressNotificationValue>` (tham số này không xuất hiện trong lược đồ đầu vào), và mỗi lời gọi `progress.Report(...)` gửi một thông điệp `notifications/progress` đến client.

Để bật thông báo trong MCP server .NET, hãy dùng kênh Streamable HTTP từ gói `ModelContextProtocol.AspNetCore`:

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Configuration["AllowedHosts"] = "localhost;127.0.0.1;[::1]";
builder.WebHost.UseUrls("http://127.0.0.1:5000");

builder.Services
    .AddMcpServer()
    .WithHttpTransport(options => options.Stateless = true)
    .WithTools<FileTools>();

var app = builder.Build();
app.Use(async (context, next) =>
{
    var origin = context.Request.Headers.Origin;
    if (origin.Count > 0 &&
        (origin.Count != 1 || !string.Equals(origin[0],
            $"{context.Request.Scheme}://{context.Request.Host}", StringComparison.OrdinalIgnoreCase)))
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return;
    }
    await next(context);
});
app.MapMcp("/mcp");
app.Run();
```

### Phía client: nhận thông báo

Client phải có hàm xử lý để nhận và hiển thị thông báo ngay khi chúng đến.

#### Python

Trong [client của bài tập](#exercise-consume-request-scoped-progress), `show_progress` xử lý tiến độ của lời gọi. Bước discovery ghi nhận các tính năng của server trước `call_tool`, còn SDK ghép các cập nhật với yêu cầu ban đầu.

#### .NET

```csharp
using ModelContextProtocol;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;

var transport = new HttpClientTransport(new()
{
    Endpoint = new Uri("http://127.0.0.1:5000/mcp")
});

await using var client = await McpClient.CreateAsync(transport,
    new McpClientOptions { ProtocolVersion = "2026-07-28" });

// Handle progress notifications as they arrive
var progress = new Progress<ProgressNotificationValue>(p =>
    Console.WriteLine($"NOTIFICATION: {p.Progress}/{p.Total} {p.Message}"));

var result = await client.CallToolAsync(
    "process_files",
    new Dictionary<string, object?> { ["message"] = "hello" },
    progress);

Console.WriteLine(result.Content.OfType<TextContentBlock>().First().Text);
```

Trong ví dụ .NET này, client truyền một `IProgress<ProgressNotificationValue>` cho `CallToolAsync`. SDK gắn progress token vào yêu cầu và chuyển các thông điệp `notifications/progress` tương ứng đến hàm xử lý đó. Lịch chạy của callback có thể ảnh hưởng đến thời điểm kết quả hiện ra. Với loại thông báo khác, bạn có thể đăng ký hàm xử lý bằng `client.RegisterNotificationHandler(...)`.

Với Streamable HTTP, giữ chế độ streaming cho phản hồi và truyền callback tiến độ trong yêu cầu. stdio cũng hỗ trợ thông báo.

## Thông báo tiến độ và tình huống sử dụng

Phần này giải thích vì sao thông báo tiến độ quan trọng và cách triển khai chúng qua Streamable HTTP, kèm một bài tập thực hành.

Thông báo tiến độ là thông điệp server gửi cho client theo thời gian thực khi một thao tác dài đang chạy. Thay vì đợi đến khi xong, client luôn biết tình trạng hiện tại. Người dùng yên tâm hơn, trải nghiệm tốt hơn và gỡ lỗi cũng dễ hơn.

**Ví dụ:**

```text

"Processing document 1/10"
"Processing document 2/10"
...
"Processing complete!"

```

### Cách triển khai thông báo tiến độ

- **Phía server:** gọi `ctx.report_progress(progress, total, message)` khi xử lý từng mục, trước khi trả kết quả cuối cùng.
- **Phía client:** viết hàm xử lý để nhận và hiển thị thông báo ngay khi đến, phân biệt thông báo với kết quả cuối cùng.

[Bài tập](#exercise-consume-request-scoped-progress) có một client Python hoàn chỉnh và liên kết đến server của nó.

## Lưu ý bảo mật

Bảo mật phải là ưu tiên hàng đầu khi triển khai server, nhất là với kênh truyền dựa trên HTTP như Streamable HTTP, vì có nhiều hướng tấn công cần phòng ngừa.

### Tổng quan

Khi mở MCP server qua HTTP, bạn cũng mở thêm bề mặt tấn công và phải cấu hình cẩn thận. Những điểm chính:

- **Kiểm tra Host và Origin**: kiểm tra host HTTP và header `Origin` nếu có, theo yêu cầu của kênh truyền, để chống DNS rebinding. Kiểm tra Origin không phải là xác thực, vì client không phải trình duyệt có thể bỏ header này.
- **Chỉ lắng nghe trên loopback**: khi phát triển trên máy, dùng địa chỉ loopback như `127.0.0.1`, không dùng giao diện mạng công khai.
- **Xác thực**: triển khai xác thực (như API key, OAuth) khi vận hành thực tế.
- **CORS**: cấu hình chính sách chia sẻ tài nguyên khác nguồn (CORS) để giới hạn truy cập.
- **HTTPS**: dùng HTTPS khi vận hành thực tế để mã hóa lưu lượng.

### Thực hành tốt

- Không bao giờ tin yêu cầu đến khi chưa kiểm tra.
- Theo dõi truy cập và lỗi, nhưng không ghi thông tin xác thực hay đầu vào nhạy cảm.
- Thường xuyên cập nhật gói phụ thuộc để vá lỗ hổng bảo mật.

### Thách thức

- Cân bằng giữa bảo mật và sự thuận tiện khi phát triển
- Bảo đảm tương thích với nhiều môi trường client

## Nâng cấp từ SSE lên Streamable HTTP

Ứng dụng đang dùng kênh HTTP+SSE cũ nên chuyển sang Streamable HTTP. Server-Sent Events (SSE) vẫn là một định dạng phản hồi bên trong Streamable HTTP.

### Vì sao nên nâng cấp?

Dùng Streamable HTTP hiện đại cho MCP server từ xa. SSE vẫn có thể mang tiến độ trong phản hồi POST, nhưng đó không phải lý do để giữ kênh HTTP+SSE riêng đã bị khuyến cáo ngừng dùng hay phiên ở tầng giao thức.

### Các bước chuyển đổi

- **Cập nhật server** sang ứng dụng HTTP không lưu trạng thái như trong lời giải.
- **Cố định client** ở `2026-07-28` và gọi discovery để biết tính năng thật của server.
- **Gắn callback tiến độ** cho từng lời gọi công cụ chạy lâu.
- **Kiểm thử nội dung trao đổi thực tế**: siêu dữ liệu yêu cầu, header định tuyến, kết quả hoàn chỉnh, lỗi phiên bản không được hỗ trợ và kiểm tra Host/Origin.

### Duy trì tương thích

Các ví dụ này từ chối giao thức cũ chứ không lặng lẽ hạ phiên bản. Hãy chuyển đổi client và server cùng lúc. Nếu hệ thống thực tế cần một endpoint tương thích riêng, hãy cô lập nó và ghi rõ kế hoạch ngừng dùng. Endpoint như vậy không nằm trong các ví dụ theo đặc tả hiện hành này.

### Thách thức

Khi chuyển đổi, cần lưu ý:

- Bảo đảm mọi client đều được cập nhật
- Xử lý khác biệt trong cách gửi thông báo

### Bài tập: tự xây dựng ứng dụng MCP có streaming

**Tình huống:** Xây dựng một MCP server và client, trong đó server xử lý một danh sách (như tệp hoặc tài liệu) và gửi thông báo cho mỗi mục đã xử lý. Client hiển thị từng thông báo ngay khi nhận.

**Các bước:**

1. Viết một công cụ trên server xử lý danh sách và gửi thông báo cho từng mục.
2. Viết client có callback tiến độ cho từng lời gọi để hiển thị cập nhật.
3. Chạy cả server và client để kiểm thử và quan sát thông báo.

[Lời giải](./solution/README.md)

## Tóm tắt

Streamable HTTP gửi các yêu cầu độc lập và có thể trả thông báo tiến độ khi yêu cầu đang chạy. Các ví dụ loopback cần thêm biện pháp bảo mật trước khi triển khai từ xa.

## Tự kiểm tra

Thông báo tiến độ của một yêu cầu đến từ đâu? Từ luồng phản hồi của chính yêu cầu đó, trước phản hồi cuối cùng.

## Đọc thêm và học tiếp

Phần này gợi ý tài liệu và bước tiếp theo để bạn xây dựng ứng dụng nâng cao hơn.

### Đọc thêm

- [Microsoft: Đọc luồng phản hồi HTTP trong .NET](https://learn.microsoft.com/dotnet/fundamentals/networking/http/httpclient#handle-an-http-response)
- [Microsoft: Server-Sent Events (SSE)](https://learn.microsoft.com/azure/application-gateway/for-containers/server-sent-events?tabs=server-sent-events-gateway-api&WT.mc_id=%3Fwt.mc_id%3DMVP_452430)
- [Microsoft: CORS trong ASP.NET Core](https://learn.microsoft.com/aspnet/core/security/cors?view=aspnetcore-8.0&WT.mc_id=%3Fwt.mc_id%3DMVP_452430)
- [Python requests: Yêu cầu dạng streaming](https://requests.readthedocs.io/en/latest/user/advanced/#streaming-requests)

### Học tiếp

- Thử xây dựng công cụ MCP nâng cao dùng streaming cho phân tích thời gian thực, chat hoặc cùng chỉnh sửa.
- Tìm hiểu cách kết hợp streaming của MCP với framework giao diện (React, Vue...) để cập nhật trực tiếp.
- Bài tiếp theo: [Gỡ lỗi bằng MCP Inspector](../13-mcp-inspector/README.md).
- Tự chọn: [Dùng Microsoft Foundry Toolkit](../07-aitk/README.md).
