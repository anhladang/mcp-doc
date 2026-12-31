# Tạo client

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** cơ bản. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập.
**Chuẩn bị:** học xong [bài xây dựng server đầu tiên](../01-first-server/README.md).

**Lộ trình:** [Bài trước: Server đầu tiên](../01-first-server/README.md) |
[Bài tiếp theo: Client có LLM](../03-llm-client/README.md).

Client là ứng dụng hoặc script giao tiếp trực tiếp với MCP server để dùng tài nguyên, công cụ và prompt. Inspector cho bạn một giao diện đồ họa để thao tác bằng tay. Còn khi tự viết client, bạn có thể tương tác với server bằng mã, đưa tính năng MCP vào quy trình riêng, tự động hóa công việc và xây dựng giải pháp theo nhu cầu.

## Tổng quan

Bài này giới thiệu khái niệm client trong hệ sinh thái MCP. Bạn sẽ học cách tự viết client và kết nối nó với một MCP server.

## Mục tiêu bài học

Học xong bài này, bạn có thể:

- Hiểu client làm được gì.
- Tự viết client.
- Kết nối client với MCP server và kiểm tra xem server có hoạt động đúng không.

## Viết client gồm những gì?

Bạn cần làm những việc sau:

- **Import đúng thư viện.** Vẫn là thư viện đã dùng ở bài trước, chỉ khác các thành phần.
- **Khởi tạo client.** Tạo một đối tượng client và kết nối nó với kênh truyền đã chọn.
- **Quyết định cần liệt kê gì.** MCP server có tài nguyên, công cụ và prompt. Bạn chọn loại nào cần lấy danh sách.
- **Tích hợp client vào ứng dụng chủ (host).** Khi đã biết server có những tính năng gì, bạn nối chúng vào ứng dụng, để khi người dùng nhập prompt hoặc lệnh thì tính năng tương ứng của server được gọi.

Đó là bức tranh chung. Giờ hãy xem một ví dụ.

### Yêu cầu nào được gửi trước?

Trong `2026-07-28`, không có bước bắt tay `initialize` và không có lời gọi đầu tiên bắt buộc. Mỗi yêu cầu mang phiên bản giao thức và khả năng của client trong `_meta`, nên cả hai yêu cầu sau đều có thể gửi đầu tiên:

| Yêu cầu đầu tiên | Khi nào client chọn cách này | Server trả về gì |
| --- | --- | --- |
| `server/discover` | Client muốn biết các phiên bản được hỗ trợ và tính năng của server trước khi làm việc khác. | `supportedVersions`, các tính năng và thông tin server. |
| `tools/list` (hoặc yêu cầu thông thường khác) | Client đã biết phiên bản mình muốn dùng. | Kết quả bình thường, hoặc `-32022` kèm các phiên bản được hỗ trợ nếu sai phiên bản. |

Server PHẢI (MUST) triển khai `server/discover`, còn client CÓ THỂ (MAY) gọi. Một số ví dụ dưới đây gọi discovery trước. Đó là lựa chọn của các client này, không phải quy tắc của giao thức. Bước `first-request-without-discovery` trong [bản ghi trao đổi của bài 3.17](../../../../03-GettingStarted/17-stateless-core/wire-transcript.json) chứng minh thứ tự còn lại cũng hoạt động với server thật.

Muốn luyện thêm về mã trên máy và quyền của tiến trình, thử [bài tra cứu mã Python qua stdio](./solution/python/code-lookup/README.md). Bài này dùng một kho mã tạm, không cần mô hình hay tài khoản đám mây.

### Một client mẫu

Hãy xem client mẫu sau:

### TypeScript

Client hoàn chỉnh này chạy từ `solution/typescript` sau khi chạy `npm ci` và `npm run build`:

```typescript
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const transport = new StdioClientTransport({
  command: "node",
  args: ["./build/index.js"]
});

const client = new Client(
  {
    name: "example-client",
    version: "1.0.0"
  },
  { versionNegotiation: { mode: { pin: "2026-07-28" } } }
);

await client.connect(transport);

// List prompts
const prompts = await client.listPrompts();

// Get a prompt
const prompt = await client.getPrompt({
  name: "review-code",
  arguments: {
    code: "console.log(\"hello\");"
  }
});

console.log("Prompt: ", prompt.messages[0].content);

// List resources
const resources = await client.listResources();
for(let resource in resources.resources) {
  console.log("Resource: ", resource);
}

// List resource templates
const templates = await client.listResourceTemplates();
for(let template of templates.resourceTemplates) {
  console.log("Resource template: ", template.name);
}

// Read a resource
const resource = await client.readResource({
  uri: "greeting://hello"
});
const content = resource.contents[0];
console.log("Resource: ", "text" in content ? content.text : content.blob);

// Call a tool
const result = await client.callTool({
  name: "add",
  arguments: {
    a: 1,
    b: 8
  }
});

console.log("Tool result: ", result);

await client.close();
```

Vòng lặp `for...in` trong client này in ra chỉ số của tài nguyên, không phải tên. Nếu server không liệt kê tài nguyên cụ thể nào thì không có chỉ số nào được in. Các mẫu tài nguyên được liệt kê riêng.

## Bài tập: viết client

Chúng ta sẽ đi chậm và giải thích từng đoạn mã. Bạn có thể vừa đọc vừa viết theo. Chọn một ngôn ngữ. Các đoạn mã dưới đây nối tiếp nhau. Với Python, đặt phần liệt kê và phần gọi tính năng bên trong khối `async with` đang kết nối, trước khi khối này kết thúc. Lời giải trong liên kết có đủ các tệp hoàn chỉnh.

### -1- Import thư viện

Import thư viện client và kênh truyền. Với **stdio**, client khởi chạy server trên máy và trao đổi thông điệp qua luồng vào và ra tiêu chuẩn của server. Nếu server chạy riêng, xem [Streamable HTTP](../06-http-streaming/README.md). Kênh truyền HTTP+SSE cũ đã bị khuyến cáo ngừng dùng, đừng dùng cho dự án mới.

#### TypeScript

```typescript
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
```

#### Python

```python
from mcp import Client, StdioServerParameters
```

#### .NET

```csharp
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;
```

#### Java

Với Java, bạn sẽ tạo client kết nối đến MCP server ở bài trước. Dùng lại cấu trúc dự án Spring Boot trong [bài MCP server đầu tiên](../01-first-server/solution/java), tạo lớp Java `SDKClient` trong thư mục `src/main/java/com/microsoft/mcp/sample/client/` và thêm các import sau:

```java
import java.util.Map;
import io.modelcontextprotocol.modern.client.McpClient;
import io.modelcontextprotocol.modern.client.transport.HttpClientMcpTransport;
import io.modelcontextprotocol.modern.client.transport.McpClientTransport;
import io.modelcontextprotocol.modern.McpSchema.CallToolResult;
import io.modelcontextprotocol.modern.McpSchema.ListToolsResult;
```

#### Rust

Thêm các gói phụ thuộc sau vào tệp `Cargo.toml`.

```toml
[package]
name = "calculator-client"
version = "0.1.0"
edition = "2024"

[dependencies]
rmcp = { version = "3.12.1", features = ["client", "transport-child-process"] }
serde_json = "1.0.141"
tokio = { version = "1.46.1", features = ["rt-multi-thread"] }
```

Sau đó import các thư viện cần thiết trong mã client.

```rust
use rmcp::{
    RmcpError,
    model::{CallToolRequestParams, ClientConfig, ProtocolVersion},
    service::{ClientLifecycleMode, ClientServiceExt},
    transport::{ConfigureCommandExt, TokioChildProcess},
};
use tokio::process::Command;
```

Tiếp theo là khởi tạo.

### -2- Khởi tạo client và kênh truyền

Chúng ta cần tạo một đối tượng kênh truyền và một đối tượng client:

#### TypeScript

Chỉ định rõ phiên bản. `connect()` thực hiện `server/discover`. Nếu server không hỗ trợ phiên bản này, kết nối sẽ báo lỗi chứ không lặng lẽ hạ xuống bản cũ.

```typescript
const transport = new StdioClientTransport({
  command: "node",
  args: ["./build/index.js"]
});

const client = new Client(
  {
    name: "example-client",
    version: "1.0.0"
  },
  { versionNegotiation: { mode: { pin: "2026-07-28" } } }
);

await client.connect(transport);
```

#### Python

```python
from mcp.types import DiscoverResult
import asyncio
from pathlib import Path
import sys
from mcp import Client, StdioServerParameters

async def main() -> None:
    parameters = StdioServerParameters(
        command=sys.executable, args=[str(Path(__file__).with_name("server.py"))],
    )
    async with Client(parameters, mode="2026-07-28") as client:
        discovery = DiscoverResult.model_validate(await client.session.send_discover("2026-07-28"))
        client.session.adopt(discovery)
        print(discovery.supported_versions)

if __name__ == "__main__":
    asyncio.run(main())
```

Trong ví dụ này, `StdioServerParameters` xác định tiến trình server. Hàm `main` kết nối client, gửi yêu cầu discovery, kiểm tra phản hồi và ghi nhận các tính năng server công bố. Chương trình chạy `main` bằng `asyncio.run`.

#### .NET

```csharp
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;

var builder = Host.CreateApplicationBuilder(args);

builder.Configuration
    .AddEnvironmentVariables()
    .AddUserSecrets<Program>();

var clientTransport = new StdioClientTransport(new()
{
    Name = "Demo Server",
    Command = Environment.GetEnvironmentVariable("DOTNET_HOST_PATH") ?? "dotnet",
    Arguments = [Path.GetFullPath(Path.Combine(AppContext.BaseDirectory,
        "../../../../server/bin/Debug/net10.0/server.dll"))],
    InheritEnvironmentVariables = false,
    EnvironmentVariables = new Dictionary<string, string?>
    {
        ["DOTNET_ROOT"] = Environment.GetEnvironmentVariable("DOTNET_ROOT")
    },
});

await using var mcpClient = await McpClient.CreateAsync(clientTransport,
    new McpClientOptions { ProtocolVersion = "2026-07-28" });
```

Trong đoạn mã trên, chúng ta đã:

- Import các thư viện cần thiết.
- Tạo kênh truyền stdio và client `mcpClient`. Client này sẽ được dùng để liệt kê và gọi các tính năng của MCP server.

Đối số trỏ đến tệp DLL của server đã biên dịch. Hãy build [dự án server](./solution/server/README.md) đi kèm trước khi chạy client.

#### Java

```java
public class SDKClient {
    
    public static void main(String[] args) {
        var transport = HttpClientMcpTransport.builder("http://127.0.0.1:8080/mcp").build();
        new SDKClient(transport).run();
    }
    
    private final McpClientTransport transport;

    public SDKClient(McpClientTransport transport) {
        this.transport = transport;
    }

    public void run() {
        var client = McpClient.sync(this.transport).build();
        System.out.println("Server = " + client.discover());
        
        // Your client logic goes here
    }
}
```

Trong đoạn mã trên, chúng ta đã:

- Tạo hàm main thiết lập kênh truyền Streamable HTTP trỏ đến `http://localhost:8080`. Kênh này giao tiếp với endpoint MCP mặc định của server là `/mcp`.
- Tạo lớp client nhận kênh truyền qua tham số của constructor.
- Tạo client đồng bộ từ package `io.modelcontextprotocol.modern` của SDK chính thức và thực hiện discovery với `2026-07-28`.
- Dùng `HttpClientMcpTransport` cho Streamable HTTP theo từng yêu cầu, không có bước khởi tạo cũ hay phiên ở tầng giao thức.

#### Rust

Client Rust có sẵn trong kho mã khởi động server từ `03-GettingStarted/01-first-server/solution/rust`. Client dùng discovery và chỉ chấp nhận phiên bản `2026-07-28`.

```rust
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let server_dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../../01-first-server/solution/rust");

    let client = ClientConfig::default()
        .with_protocol_version(ProtocolVersion::V_2026_07_28)
        .serve_with_lifecycle(
            TokioChildProcess::new(Command::new("cargo").configure(|cmd| {
                cmd.args(["run", "--quiet", "--locked"])
                    .current_dir(server_dir);
            }))
            .map_err(RmcpError::transport_creation::<TokioChildProcess>)?,
            ClientLifecycleMode::Discover {
                preferred_versions: vec![ProtocolVersion::V_2026_07_28],
            },
        )
        .await?;

    // Discovery has completed; later requests carry their own protocol context.

    // TODO: List tools

    // TODO: Call add tool with arguments = {"a": 3, "b": 2}

    client.cancel().await?;
    Ok(())
}
```

### -3- Liệt kê tính năng của server

Client giờ đã kết nối được khi chạy, nhưng chưa liệt kê tính năng nào. Hãy thêm phần đó:

#### TypeScript

Xem các tính năng server công bố:

```typescript
const tools = await client.listTools();
const resources = await client.listResources();
const templates = await client.listResourceTemplates();
const prompts = await client.listPrompts();
```

#### Python

```python
# Inside the connected Client block:
resources = await client.list_resources()
print([str(resource.uri) for resource in resources.resources])
tools = await client.list_tools()
print([tool.name for tool in tools.tools])
templates = await client.list_resource_templates()
print([template.uri_template for template in templates.resource_templates])
```

Ở đây chúng ta liệt kê tài nguyên bằng `list_resources()`, liệt kê công cụ bằng `list_tools` rồi in ra.

#### .NET

```csharp
Console.WriteLine("Listing tools");
var tools = await mcpClient.ListToolsAsync();
foreach (var tool in tools)
{
    Console.WriteLine($"Connected to server with tools: {tool.Name}");
}
```

Ví dụ trên liệt kê các công cụ trên server rồi in tên từng công cụ.

#### Java

```java
// List and demonstrate tools
ListToolsResult toolsList = client.tools().list();
System.out.println("Available Tools = " + toolsList);
```

Trong đoạn mã trên, chúng ta đã:

- Gọi `client.tools().list()` để lấy danh sách công cụ của server.
- Nhận về `ListToolsResult` chứa thông tin của mọi công cụ, gồm tên, mô tả và lược đồ đầu vào.

Giao thức không còn định nghĩa `ping`. Khi cần kiểm tra phiên bản hay tính năng được hỗ trợ, hãy gọi `server/discover`.

Vậy là đã lấy được mọi tính năng. Khi nào thì dùng chúng? Client này khá đơn giản: chúng ta phải tự viết lời gọi mỗi khi cần. Bài sau sẽ tạo một client nâng cao hơn, có mô hình ngôn ngữ lớn (LLM) riêng. Còn bây giờ, hãy xem cách gọi tính năng trên server:

#### Rust

Trong hàm `main`, sau khi client kết nối, đọc thông tin server và liệt kê một số tính năng. Không có bước bắt tay `initialize`. Mỗi yêu cầu tự mang siêu dữ liệu giao thức.

```rust
let server_info = client.peer_info();
println!("Server info: {:?}", server_info);

// List tools
let tools = client.list_tools(Default::default()).await?;
println!("Available tools: {:?}", tools);
```

### -4- Gọi tính năng

Để gọi một tính năng, cần chỉ định đúng đối số, và trong một số trường hợp là cả tên của thứ muốn gọi.

#### TypeScript

Đọc lời chào, lấy prompt review mã và gọi phép cộng:

```typescript
const resource = await client.readResource({ uri: "greeting://Ada" });
const prompt = await client.getPrompt({ name: "review-code", arguments: { code: "const x = 1;" } });
const result = await client.callTool({ name: "add", arguments: { a: 1, b: 8 } });
console.log(resource.contents, prompt.messages, result.content);
await client.close();
```

#### Python

```python
from mcp.types import TextResourceContents

resource = await client.read_resource("greeting://World")
for content in resource.contents:
    if isinstance(content, TextResourceContents):
        print(content.text)
result = await client.call_tool("add", {"a": 1, "b": 7})
if result.is_error:
    raise RuntimeError(str(result.content))
print(result.structured_content)
```

Trong đoạn mã trên, chúng ta đã:

- Đọc tài nguyên `greeting` bằng `read_resource`.
- Gọi công cụ `add` bằng `call_tool`.

#### .NET

1. Thêm mã gọi công cụ:

  ```csharp
  var result = await mcpClient.CallToolAsync(
      "add",
      new Dictionary<string, object?>() { ["a"] = 1, ["b"] = 3  },
      cancellationToken:CancellationToken.None);
  ```

1. Để in kết quả, dùng đoạn mã sau:

  ```csharp
  Console.WriteLine("Result: " + ((TextContentBlock)result.Content[0]).Text);
  // Result: Sum 4
  ```

#### Java

```java
// Call various calculator tools
CallToolResult resultAdd = client.tool("add").arguments(Map.of("a", 5.0, "b", 3.0)).call();
System.out.println("Add Result = " + resultAdd);

CallToolResult resultSubtract = client.tool("subtract").arguments(Map.of("a", 10.0, "b", 4.0)).call();
System.out.println("Subtract Result = " + resultSubtract);

CallToolResult resultMultiply = client.tool("multiply").arguments(Map.of("a", 6.0, "b", 7.0)).call();
System.out.println("Multiply Result = " + resultMultiply);

CallToolResult resultDivide = client.tool("divide").arguments(Map.of("a", 20.0, "b", 4.0)).call();
System.out.println("Divide Result = " + resultDivide);

CallToolResult resultHelp = client.tool("help").arguments(Map.of()).call();
System.out.println("Help = " + resultHelp);
```

Trong đoạn mã trên, chúng ta đã:

- Gọi các công cụ máy tính bằng cú pháp nối chuỗi `client.tool(...).arguments(...).call()` của SDK mới.
- Mỗi lời gọi chỉ định tên công cụ và một `Map` chứa các đối số công cụ cần.
- Các công cụ trên server chờ đúng tên tham số (như "a", "b" cho phép toán).
- Kết quả trả về là đối tượng `CallToolResult` chứa phản hồi của server.

#### Rust

```rust
// Call add tool with arguments = {"a": 3, "b": 2}
let a = 3;
let b = 2;
let tool_result = client
    .call_tool(
        CallToolRequestParams::new("add").with_arguments(
            serde_json::json!({ "a": a, "b": b })
                .as_object()
                .cloned()
                .unwrap_or_default(),
        ),
    )
    .await?;
println!("Result of {:?} + {:?}: {:?}", a, b, tool_result);
```

### -5- Chạy client

Để chạy client, gõ lệnh sau trong terminal:

#### TypeScript

Từ `solution/typescript`, chạy:

```sh
npm ci
npm run build
npm run client
```

Client tự khởi động server `build/index.js` đi kèm, không cần mở terminal riêng cho server.

#### Python

Từ `solution/python`, làm theo [hướng dẫn thiết lập](./solution/python/README.md) rồi chạy:

```sh
python client.py
```

#### .NET

Build [dự án server](./solution/server/README.md) đi kèm rồi chạy client từ `solution/dotnet`:

```sh
dotnet run
```

#### Java

Trước tiên, bảo đảm MCP server đang chạy ở `http://localhost:8080`. Sau đó chạy client:

```bash
# Build you project
./mvnw clean compile

# Run the client
./mvnw exec:java -Dexec.mainClass="com.microsoft.mcp.sample.client.SDKClient"
```

Hoặc chạy dự án client hoàn chỉnh trong thư mục lời giải `03-GettingStarted\02-client\solution\java`:

```bash
# Navigate to the solution directory
cd 03-GettingStarted/02-client/solution/java

# Build and run the JAR
./mvnw clean package
java -jar target/calculator-client-0.0.1-SNAPSHOT.jar
```

#### Rust

Từ `solution/rust`, làm theo [hướng dẫn thiết lập Rust](./solution/rust/README.md) rồi chạy:

```bash
cargo fmt
cargo run
```

## Bài tập về nhà

Hãy áp dụng những gì đã học để tự tạo một client của riêng bạn.

Dưới đây là một server để client của bạn gọi đến. Thử thêm tính năng cho server để nó thú vị hơn.

### TypeScript

Dùng server này cho bài tập. Thêm một công cụ khác, rồi mở rộng client đã cố định phiên bản để gọi công cụ đó:

```typescript
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

function createServer(): McpServer {
const server = new McpServer({
  name: "Demo",
  version: "1.0.0"
});

// Add an addition tool
server.registerTool("add",
  { inputSchema: z.object({ a: z.number(), b: z.number() }) },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a + b) }]
  })
);

// Add a dynamic greeting resource
server.registerResource(
  "greeting",
  new ResourceTemplate("greeting://{name}", { list: undefined }),
  { mimeType: "text/plain" },
  async (uri, { name }) => ({
    contents: [{
      uri: uri.href,
      text: `Hello, ${name}!`
    }]
  })
);

server.registerPrompt(
  "review-code",
  { argsSchema: z.object({ code: z.string() }) },
  ({ code }) => ({
    messages: [{
      role: "user",
      content: {
        type: "text",
        text: `Please review this code:\n\n${code}`
      }
    }]
  })
);

return server;
}

serveStdio(createServer, { legacy: "reject", onerror: console.error });
```

### Python

```python
# server.py
from mcp.server import MCPServer

# Create an MCP server
mcp = MCPServer("Demo")


# Add an addition tool
@mcp.tool()
def add(a: int, b: int) -> int:
    """Add two numbers"""
    return a + b


# Add a dynamic greeting resource
@mcp.resource("greeting://{name}")
def get_greeting(name: str) -> str:
    """Get a personalized greeting"""
    return f"Hello, {name}!"


if __name__ == "__main__":
    mcp.run()
```

### .NET

```csharp
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ModelContextProtocol.Server;
using System.ComponentModel;

var builder = Host.CreateApplicationBuilder(args);
builder.Logging.AddConsole(consoleLogOptions =>
{
    // Configure all logs to go to stderr
    consoleLogOptions.LogToStandardErrorThreshold = LogLevel.Trace;
});

builder.Services
    .AddMcpServer()
    .WithStdioServerTransport()
    .WithToolsFromAssembly();
await builder.Build().RunAsync();

[McpServerToolType]
public static class CalculatorTool
{
    [McpServerTool, Description("Adds two numbers")]
    public static string Add(int a, int b) => $"Sum {a + b}";
}
```

Xem ví dụ chính thức về cách thêm [prompt](https://github.com/modelcontextprotocol/csharp-sdk/tree/main/samples/EverythingServer.Core/Prompts) và [tài nguyên](https://github.com/modelcontextprotocol/csharp-sdk/tree/main/samples/EverythingServer.Core/Resources).

Xem thêm cách gọi [prompt và tài nguyên](https://github.com/modelcontextprotocol/csharp-sdk/tree/main/src/ModelContextProtocol.Core/Client).

### Rust

Ở [phần trước](../01-first-server), bạn đã học cách tạo một MCP server đơn giản bằng Rust. Bạn có thể phát triển tiếp từ đó, hoặc xem thêm các ví dụ server viết bằng Rust tại [MCP Server Examples](https://github.com/modelcontextprotocol/rust-sdk/tree/main/examples/servers).

## Lời giải

**Thư mục lời giải** chứa client cho từng ngôn ngữ. Một số client tự khởi chạy server trên máy, còn client Java kết nối đến server chạy riêng. Tính năng và cách thiết lập khác nhau, nên hãy theo README của ngôn ngữ bạn chọn.

### 📁 Cấu trúc lời giải

Chọn ngôn ngữ trong [mục lục lời giải](./solution/README.md). Mỗi lời giải có tệp dự án và hướng dẫn thiết lập riêng. Thư mục `solution/server` chứa thêm một server .NET.

### 🚀 Mỗi lời giải có gì

Mỗi lời giải gồm một dự án hoặc script và một README hướng dẫn thiết lập và chạy.

### 📖 Cách dùng lời giải

Theo README của ngôn ngữ đã chọn để cài gói phụ thuộc, build và chạy client. **Kết quả mẫu của TypeScript** gồm một đối tượng prompt, một mẫu lời chào, văn bản của tài nguyên và một kết quả công cụ. Ví dụ:

```text
Prompt:  { type: 'text', text: 'Please review this code:\n\nconsole.log("hello");' }
Resource template:  greeting
Resource:  Hello, hello!
Tool result:  { _meta: ..., content: [ { type: 'text', text: '9' } ] }
```

Tài liệu đầy đủ kèm hướng dẫn từng bước: **[📖 Tài liệu lời giải](./solution/README.md)**

## 🎯 Ví dụ hoàn chỉnh

Các ví dụ độc lập này minh họa những thao tác client khác nhau. Chúng không cùng tính năng và cũng không cùng kênh truyền.

### Danh sách ví dụ

| Ngôn ngữ | Tệp | Mô tả |
|----------|------|-------------|
| **Java** | [`client_example_java.java`](../../../../03-GettingStarted/02-client/client_example_java.java) | Client Java dùng Streamable HTTP |
| **C#** | [`client_example_csharp.cs`](../../../../03-GettingStarted/02-client/client_example_csharp.cs) | Client C# hoàn chỉnh dùng stdio, tự khởi động server |
| **TypeScript** | [`client_example_typescript.ts`](../../../../03-GettingStarted/02-client/client_example_typescript.ts) | Client TypeScript minh họa công cụ, một tài nguyên và một prompt |
| **Python** | [`client_example_python.py`](../../../../03-GettingStarted/02-client/client_example_python.py) | Client Python bất đồng bộ, theo con trỏ phân trang để liệt kê mọi công cụ |
| **Rust** | [`solution/rust/README.md`](./solution/rust/README.md) | Client Rust hiện hành, dùng Tokio cho thao tác bất đồng bộ |

**Phần đã được thay thế:** đoạn mã Rust trùng lặp đã bị gỡ vì dùng vòng đời giao thức cũ và trỏ đến đường dẫn server không tồn tại. Hãy dùng [lời giải Rust](./solution/rust/README.md) chạy được, vốn chọn discovery theo giao thức mới. Xem [nhật ký thay đổi của bản 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) về bước bắt tay đã bị loại bỏ.

### Bắt đầu với các ví dụ hoàn chỉnh

1. **Chọn ngôn ngữ** trong bảng trên
2. **Đọc tệp ví dụ** để hiểu toàn bộ cách triển khai
3. **Chạy ví dụ** theo [`complete_examples.md`](./complete_examples.md) hoặc hướng dẫn của lời giải Rust
4. **Sửa đổi và mở rộng** theo nhu cầu của bạn

Hướng dẫn chi tiết về cách chạy và tùy chỉnh: **[📖 Tài liệu ví dụ hoàn chỉnh](./complete_examples.md)**

### 💡 Lời giải và ví dụ hoàn chỉnh khác nhau thế nào

| **Thư mục lời giải** | **Ví dụ hoàn chỉnh** |
|--------------------|--------------------- |
| Cấu trúc dự án đầy đủ, có tệp build | Gói gọn trong một tệp |
| Chạy được ngay, đủ gói phụ thuộc | Mã tập trung vào điểm chính |
| Dự án riêng cho từng ngôn ngữ | Dùng để học và tra cứu |
| Công cụ riêng của từng ngôn ngữ | Dễ so sánh giữa các ngôn ngữ |

Cả hai đều hữu ích: dùng **thư mục lời giải** khi cần dự án trọn vẹn, dùng **ví dụ hoàn chỉnh** để học và tra cứu.

## Những điểm cần nhớ

Về client, hãy nhớ:

- Client có thể vừa tìm hiểu vừa gọi tính năng của server.
- Client có thể tự khởi động server khi chạy (như trong bài này) hoặc kết nối đến server đang chạy.
- Bên cạnh Inspector ở bài trước, client là một cách tốt để kiểm thử tính năng của server.

## Tự kiểm tra

Vì sao cần liệt kê công cụ trước khi gọi? Danh sách cho client biết có những công cụ nào và mỗi công cụ cần đầu vào gì.

## Tài liệu tham khảo

- [Xây dựng client trong MCP](https://modelcontextprotocol.io/quickstart/client)

## Ví dụ

- [Máy tính bằng Java](../samples/java/calculator/README.md)
- [Máy tính bằng .NET](../samples/csharp/)
- [Máy tính bằng JavaScript](../samples/javascript/README.md)
- [Máy tính bằng TypeScript](../samples/typescript/README.md)
- [Máy tính bằng Python](../samples/python/)
- [Máy tính bằng Rust](../samples/rust/)

## Học tiếp

- Bài tiếp theo: [Tạo client có LLM](../03-llm-client/README.md)
