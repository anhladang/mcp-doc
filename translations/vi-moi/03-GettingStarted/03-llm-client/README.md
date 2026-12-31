# Tạo client có LLM

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** cơ bản. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập và tạo dịch vụ. **Chuẩn bị:** học xong [bài tạo client](../02-client/README.md). Một số ví dụ cần dịch vụ mô hình bên ngoài và thông tin xác thực.

**Lộ trình:** [Bài trước: Tạo client](../02-client/README.md) |
[Bài tiếp theo: VS Code](../04-vscode/README.md).

> [!NOTE]
> Các ví dụ client Java kết nối qua Streamable HTTP tại `http://127.0.0.1:8080/mcp`. Server máy tính bằng Java thỏa thuận MCP `2026-07-28` qua discovery theo giao thức mới và không tự chuyển về giao thức cũ.

Đến giờ, bạn đã có một server và một client gọi thẳng đến server đó. Trong bài này, bạn thêm mô hình ngôn ngữ lớn (LLM) vào client. Mô hình hiểu yêu cầu bằng ngôn ngữ tự nhiên và đề xuất một công cụ MCP, sau đó client gửi lời gọi đó đến server.

Hãy xem lại lời gọi công cụ trước khi cho phép thao tác gây thay đổi. Lời giải Python, TypeScript, .NET, Java và Rust đều hỏi ý kiến bạn trước khi chạy. Trong bài tập, chỉ dùng công cụ đáng tin cậy và không gây hại. Không phải đoạn mã minh họa nào dưới đây cũng có bước hỏi ý kiến này, vì vậy hãy dùng lời giải hoàn chỉnh trong liên kết thay vì sao chép một đoạn thiếu bước kiểm tra.

Prompt, định nghĩa công cụ và, trong một số ví dụ, cả kết quả công cụ được gửi đến nhà cung cấp mô hình. Đừng dùng dữ liệu nhạy cảm, và hãy xem điều khoản cùng chi phí của họ.

## Tổng quan

Học cách client giới thiệu công cụ của server cho mô hình và xử lý lời gọi công cụ mà mô hình đề xuất.

## Mục tiêu bài học

Học xong bài này, bạn có thể:

- Tạo client có LLM.
- Tương tác mượt mà với MCP server thông qua LLM.
- Mang lại trải nghiệm tốt hơn cho người dùng ở phía client.

## Cách làm

Client tương tác với server như sau:

1. Kết nối đến server, liệt kê công cụ và lược đồ đầu vào của chúng.
1. Gửi yêu cầu của người dùng cùng định nghĩa công cụ đến mô hình.
1. Nếu mô hình đề xuất gọi công cụ, gửi lời gọi đó đến server.
1. Xem kết quả server trả về.

## Bài tập: tạo client có LLM

Trong bài tập này, chúng ta sẽ thêm LLM vào client. Chọn một ngôn ngữ và theo hướng dẫn lời giải trong liên kết để biết gói phụ thuộc, lệnh, kết quả mong đợi và cách xử lý sự cố. Các đoạn mã minh họa từng bước, không phải đoạn nào cũng là chương trình độc lập.

### Cấu hình nhà cung cấp mô hình

Ví dụ TypeScript, .NET và Rust dùng Microsoft Foundry. [Ví dụ Python](./solution/python/README.md) dùng một nhà cung cấp tương thích với OpenAI, còn ví dụ Java bên dưới dùng MiniMax. Chỉ cần cấu hình nhà cung cấp mà ngôn ngữ của bạn yêu cầu.

Với TypeScript, .NET hoặc Rust, tạo một tài nguyên Microsoft Foundry, triển khai một mô hình đang được hỗ trợ như `gpt-5.1`, rồi đặt các biến môi trường sau:

```bash
export AZURE_OPENAI_ENDPOINT="https://<resource-name>.openai.azure.com"
export AZURE_OPENAI_API_KEY="<api-key>"
export AZURE_OPENAI_DEPLOYMENT="gpt-5.1"
```

Khi gọi API, dùng tên bản triển khai (deployment). Tên này có thể khác tên mô hình. Trước khi chọn mô hình, hãy xem [lịch ngừng hỗ trợ mô hình của Microsoft Foundry](https://learn.microsoft.com/azure/foundry/openai/concepts/model-retirement-schedule).

GitHub Models đã ngừng hoạt động từ ngày 30 tháng 7 năm 2026.

### -1- Kết nối đến server

Trước hết, tạo client:

#### TypeScript

Dùng [lời giải TypeScript chạy được](solution/typescript/README.md) với Node.js 26.14.0. Lời giải dùng `@modelcontextprotocol/client@2.4.0` và cố định discovery theo giao thức mới:

```typescript
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "example-client", version: "1.0.0" }, {
  versionNegotiation: { mode: { pin: "2026-07-28" } },
});
await client.connect(new StdioClientTransport({ command: process.execPath, args: ["build/index.js"] }));
```

#### Python

Theo [hướng dẫn lời giải Python](./solution/python/README.md) để cài gói phụ thuộc, cấu hình nhà cung cấp và chạy client hoàn chỉnh.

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

Trong đoạn mã trên, chúng ta đã:

- Import các thư viện MCP cần thiết
- Tạo một client

#### .NET

Theo [hướng dẫn lời giải .NET](./solution/dotnet/README.md) để build server và client trước khi chạy ví dụ.

```csharp
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;
using OpenAI;
using OpenAI.Chat;
using System.ClientModel;
using System.Text.Json;

var endpoint = Environment.GetEnvironmentVariable("AZURE_OPENAI_ENDPOINT");
var apiKey = Environment.GetEnvironmentVariable("AZURE_OPENAI_API_KEY");
var deployment = Environment.GetEnvironmentVariable("AZURE_OPENAI_DEPLOYMENT") ?? "gpt-5.1";
if (string.IsNullOrWhiteSpace(endpoint) || string.IsNullOrWhiteSpace(apiKey))
{
    Console.WriteLine("Please set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY.");
    return;
}

var client = new ChatClient(
    model: deployment,
    credential: new ApiKeyCredential(apiKey),
    options: new OpenAIClientOptions
    {
        Endpoint = new Uri($"{endpoint.TrimEnd('/')}/openai/v1/")
    });

var clientTransport = new StdioClientTransport(new()
{
    Name = "Demo Server",
    Command = Environment.GetEnvironmentVariable("DOTNET_HOST_PATH") ?? "dotnet",
    Arguments = [Path.GetFullPath(Path.Combine(AppContext.BaseDirectory,
        "../../../../../../02-client/solution/server/bin/Debug/net10.0/server.dll"))],
    InheritEnvironmentVariables = false,
    EnvironmentVariables = new Dictionary<string, string?>
    {
        ["DOTNET_ROOT"] = Environment.GetEnvironmentVariable("DOTNET_ROOT")
    },
});

await using var mcpClient = await McpClient.CreateAsync(clientTransport,
    new McpClientOptions { ProtocolVersion = "2026-07-28" });
```

#### Java

Khởi động server máy tính như mô tả trong [hướng dẫn lời giải Java](./solution/java/README.md).

Trước tiên, thêm các gói phụ thuộc LangChain4j vào tệp `pom.xml` để tích hợp MCP và dùng API MiniMax tương thích với OpenAI:

```xml
<properties>
    <java.version>25</java.version>
    <langchain4j.version>1.24.1</langchain4j.version>
</properties>

<!-- The LangChain4j BOM pins every LangChain4j module to the matching release -->
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>dev.langchain4j</groupId>
            <artifactId>langchain4j-bom</artifactId>
            <version>${langchain4j.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <!-- LangChain4j MCP Integration (the BOM selects the matching version) -->
    <dependency>
        <groupId>dev.langchain4j</groupId>
        <artifactId>langchain4j-mcp</artifactId>
    </dependency>

    <!-- OpenAI Official API Client (the BOM selects the matching version) -->
    <dependency>
        <groupId>dev.langchain4j</groupId>
        <artifactId>langchain4j-open-ai-official</artifactId>
    </dependency>

    <!-- Spring Boot Starter (optional, for production apps) -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-actuator</artifactId>
    </dependency>
</dependencies>
```

Đặt API key của MiniMax và, nếu muốn, endpoint cùng mô hình. Mô hình mặc định là `MiniMax-M3.1-Flash`. Dùng `MiniMax-M3` nếu muốn mô hình hiện hành còn lại. Giá trị `MINIMAX_MODEL_ID` cũ hoặc tùy chỉnh mà bạn đặt sẽ được chuyển đi nguyên trạng, có dùng được hay không tùy vào endpoint. Nếu không đặt `OPENAI_BASE_URL`, `MINIMAX_REGION` nhận giá trị `global_en` và `cn_zh`.

```bash
export OPENAI_API_KEY=your_minimax_api_key_here
export OPENAI_BASE_URL=https://api.minimax.io/v1
export MINIMAX_MODEL_ID=MiniMax-M3.1-Flash
```

Nếu muốn chọn endpoint theo khu vực, bỏ `OPENAI_BASE_URL`:

```bash
unset OPENAI_BASE_URL
export MINIMAX_REGION=cn_zh
```

Sau đó tạo lớp client Java:

```java
import dev.langchain4j.mcp.McpToolProvider;
import dev.langchain4j.mcp.client.DefaultMcpClient;
import dev.langchain4j.mcp.client.McpClient;
import dev.langchain4j.mcp.client.transport.McpTransport;
import dev.langchain4j.mcp.client.transport.http.StreamableHttpMcpTransport;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.openaiofficial.OpenAiOfficialChatModel;
import dev.langchain4j.service.AiServices;
import dev.langchain4j.service.tool.ToolProvider;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;

public class LangChain4jClient {

    private static final String DEFAULT_BASE_URL = "https://api.minimax.io/v1";
    private static final String DEFAULT_MODEL_ID = "MiniMax-M3.1-Flash";
    private static final Map<String, String> REGIONAL_BASE_URLS = Map.of(
            "global_en", "https://api.minimax.io/v1",
            "cn_zh", "https://api.minimaxi.com/v1");

    public static void main(String[] args) throws Exception {
        ChatModel model = OpenAiOfficialChatModel.builder()
                .baseUrl(resolveBaseUrl())
                .apiKey(requireEnv("OPENAI_API_KEY"))
                .timeout(Duration.ofSeconds(60))
                .modelName(resolveModelName())
                .build();

        // Create MCP transport for connecting to server
        McpTransport transport = StreamableHttpMcpTransport.builder()
                .url("http://127.0.0.1:8080/mcp")
                .timeout(Duration.ofSeconds(60))
                .build();

        // Create MCP client
        McpClient mcpClient = new DefaultMcpClient.Builder()
                .protocolVersion("2026-07-28")
                .subscribeToToolListChanges(false)
                .transport(transport)
                .build();
    }

    private static String resolveBaseUrl() {
        String baseUrl = System.getenv("OPENAI_BASE_URL");
        if (baseUrl != null && !baseUrl.isBlank()) {
            return baseUrl;
        }

        String region = System.getenv("MINIMAX_REGION");
        if (region == null || region.isBlank()) {
            return DEFAULT_BASE_URL;
        }

        String regionalBaseUrl = REGIONAL_BASE_URLS.get(region);
        if (regionalBaseUrl == null) {
            throw new IllegalArgumentException("Unsupported MINIMAX_REGION value: " + region
                    + ". Supported values: " + new TreeSet<>(REGIONAL_BASE_URLS.keySet()));
        }
        return regionalBaseUrl;
    }

    private static String resolveModelName() {
        String modelId = System.getenv("MINIMAX_MODEL_ID");
        if (modelId == null || modelId.isBlank()) {
            return DEFAULT_MODEL_ID;
        }
        // Preserve explicit legacy and custom model IDs.
        return modelId;
    }

    private static String requireEnv(String name) {
        String value = System.getenv(name);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException(name + " environment variable is not set");
        }
        return value;
    }
}
```

Trong đoạn mã trên, chúng ta đã:

- **Thêm gói phụ thuộc LangChain4j**: cần cho tích hợp MCP và API MiniMax tương thích với OpenAI
- **Import các thư viện LangChain4j**: để tích hợp MCP và dùng mô hình chat kiểu OpenAI
- **Tạo một `ChatModel`**: cấu hình dùng MiniMax với API key, endpoint và ID mô hình được hỗ trợ
- **Thiết lập kênh truyền HTTP**: kết nối đến MCP server tại `http://127.0.0.1:8080/mcp` bằng Streamable HTTP
- **Tạo MCP client**: phụ trách giao tiếp với server
- **Dùng hỗ trợ MCP có sẵn của LangChain4j**: giúp tích hợp LLM với MCP server đơn giản hơn

#### Rust

[Lời giải Rust](./solution/rust/README.md) có sẵn trong kho mã khởi động [server Rust của bài đầu tiên](../01-first-server/solution/rust/README.md) dưới dạng tiến trình con. Dự án đã có các gói phụ thuộc sau:

```toml
[dependencies]
async-openai = { version = "0.29.0", features = ["byot"] }
rmcp = { version = "3.12.1", features = ["client", "transport-child-process"] }
serde_json = "1.0.141"
tokio = { version = "1.46.1", features = ["rt-multi-thread"] }
```

> [!NOTE]
> Không có thư viện Rust chính thức cho OpenAI. Tuy nhiên, `async-openai` là một [thư viện do cộng đồng duy trì](https://docs.rs/async-openai/latest/async_openai/) và được dùng phổ biến.

Mở tệp `src/main.rs` và thay nội dung bằng đoạn mã sau:

```rust
use async_openai::{Client, config::OpenAIConfig};
use rmcp::{
    RmcpError,
    model::{CallToolRequestParams, ClientConfig, ListToolsResult, ProtocolVersion},
    service::{ClientLifecycleMode, ClientServiceExt, RoleClient, RunningService},
    transport::{ConfigureCommandExt, TokioChildProcess},
};
use serde_json::{Value, json};
use std::error::Error;
use tokio::process::Command;

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    // Initial message
    let mut messages = vec![json!({"role": "user", "content": "What is the sum of 3 and 2?"})];

    // Setup OpenAI client
    let endpoint = std::env::var("AZURE_OPENAI_ENDPOINT")?;
    let api_key = std::env::var("AZURE_OPENAI_API_KEY")?;
    let openai_client = Client::with_config(
        OpenAIConfig::new()
            .with_api_base(format!("{}/openai/v1", endpoint.trim_end_matches('/')))
            .with_api_key(api_key),
    );

    // Setup MCP client (point to 01-first-server/solution/rust)
    let server_dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent() // solution
        .and_then(|p| p.parent()) // 03-llm-client
        .and_then(|p| p.parent()) // 03-GettingStarted
        .map(|p| p.join("01-first-server/solution/rust"))
        .expect("Failed to resolve server directory path");

    let mcp_client = ClientConfig::default()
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

    // TODO: Get MCP tool listing 

    // TODO: LLM conversation with tool calls

    Ok(())
}
```

Đoạn mã này tạo một ứng dụng Rust kết nối đến MCP server và một mô hình triển khai trên Microsoft Foundry.

> [!IMPORTANT]
> Đặt `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_API_KEY` và `AZURE_OPENAI_DEPLOYMENT` trước khi chạy ứng dụng.

Bước tiếp theo, hãy liệt kê tính năng trên server.

### -2- Liệt kê tính năng của server

Giờ chúng ta kết nối đến server và hỏi xem nó có những tính năng gì:

#### TypeScript

Lấy lược đồ đầy đủ của công cụ. Đừng chỉ gửi phần `properties` cho mô hình:

```typescript
const toolsResult = await client.listTools();
const tools = toolsResult.tools.map(tool => ({
  type: "function" as const,
  function: { name: tool.name, description: tool.description, parameters: tool.inputSchema },
}));
```

#### Python

```python
resources = await client.list_resources()
print([str(resource.uri) for resource in resources.resources])
tools = await client.list_tools()
for tool in tools.tools:
    print(tool.name, tool.input_schema)
```

Phần vừa thêm:

- Liệt kê và in tài nguyên cùng công cụ. Với công cụ, chúng ta lấy thêm `input_schema` (tức `inputSchema` trong giao thức MCP) để dùng ở bước sau.

#### .NET

```csharp
async Task<List<ChatTool>> GetMcpTools()
{
    Console.WriteLine("Listing tools");
    var tools = await mcpClient.ListToolsAsync();

    List<ChatTool> toolDefinitions = [];

    foreach (var tool in tools)
    {
        Console.WriteLine($"Connected to server with tools: {tool.Name}");
        Console.WriteLine($"Tool description: {tool.Description}");
        Console.WriteLine($"Tool parameters: {tool.JsonSchema}");

        // TODO: convert tool definition from MCP tool to LLm tool     
    }

    return toolDefinitions;
}
```

Trong đoạn mã trên, chúng ta đã:

- Liệt kê các công cụ có trên MCP server
- Với mỗi công cụ, lấy tên, mô tả và lược đồ. Lược đồ sẽ được dùng ngay sau đây để gọi công cụ.

#### Java

Đoạn mã minh họa này không hỏi ý kiến người dùng. [Lời giải Java](./solution/java/README.md) bọc thêm một lớp bắt buộc phê duyệt trước khi chạy công cụ do mô hình đề xuất.

```java
// Create a tool provider that automatically discovers MCP tools
ToolProvider toolProvider = McpToolProvider.builder()
        .mcpClients(List.of(mcpClient))
        .build();

// The MCP tool provider automatically handles:
// - Listing available tools from the MCP server
// - Converting MCP tool schemas to LangChain4j format
// - Managing tool execution and responses
```

Trong đoạn mã trên, chúng ta đã:

- Tạo một `McpToolProvider` tự động tìm và đăng ký mọi công cụ từ MCP server
- Thành phần này tự chuyển đổi giữa lược đồ công cụ MCP và định dạng công cụ của LangChain4j
- Nhờ vậy, bạn không phải tự liệt kê và chuyển đổi công cụ

#### Rust

Dùng phương thức `list_tools` để lấy công cụ từ MCP server. Trong hàm `main`, sau khi thiết lập MCP client, thêm đoạn mã sau:

```rust
// Get MCP tool listing 
let tools = mcp_client.list_tools(Default::default()).await?;
```

### -3- Chuyển tính năng của server thành công cụ cho LLM

Sau khi liệt kê, bước tiếp theo là chuyển các tính năng này sang định dạng mà LLM hiểu, để cung cấp chúng cho LLM dưới dạng công cụ.

#### TypeScript

Truyền toàn bộ `inputSchema` của MCP vào `parameters` của hàm phía mô hình. Giữ nguyên `type`, `properties`, `required` và mọi ràng buộc lồng bên trong:

```typescript
import type { Tool } from "@modelcontextprotocol/client";

function openAiToolAdapter(tool: Tool) {
  return {
    type: "function" as const,
    function: { name: tool.name, description: tool.description, parameters: tool.inputSchema },
  };
}
```

#### Python

1. Trước tiên, tạo hàm chuyển đổi sau

    ```python
    def convert_to_llm_tool(tool):
        return {
            "type": "function",
            "function": {
                "name": tool.name,
                "description": tool.description or tool.name,
                "parameters": tool.input_schema,
            },
        }
    ```

    Hàm `convert_to_llm_tool` ở trên nhận một công cụ MCP và chuyển nó sang định dạng LLM hiểu được.

2. Tiếp theo, sửa mã client để dùng hàm này:

    ```python
    functions = [convert_to_llm_tool(tool) for tool in tools.tools]
    ```

    Ở đây, chúng ta gọi `convert_to_llm_tool` để chuyển từng công cụ MCP thành thứ có thể đưa cho LLM ở bước sau.

#### .NET

1. Thêm mã để chuyển công cụ MCP sang dạng LLM hiểu được

```csharp
ChatTool ConvertFrom(string name, string description, JsonElement jsonElement)
{ 
    return ChatTool.CreateFunctionTool(
        functionName: name,
        functionDescription: description,
        functionParameters: BinaryData.FromString(jsonElement.GetRawText()));
}
```

Trong đoạn mã trên, chúng ta đã:

- Tạo hàm `ConvertFrom` nhận tên, mô tả và lược đồ đầu vào.
- Tạo một `ChatTool` của OpenAI từ JSON Schema của công cụ MCP.

2. Giờ sửa mã đã có để dùng hàm trên:

    ```csharp
    async Task<List<ChatTool>> GetMcpTools()
    {
        Console.WriteLine("Listing tools");
        var tools = await mcpClient.ListToolsAsync();

        List<ChatTool> toolDefinitions = [];

        foreach (var tool in tools)
        {
            Console.WriteLine($"Connected to server with tools: {tool.Name}");
            Console.WriteLine($"Tool description: {tool.Description}");
            Console.WriteLine($"Tool parameters: {tool.JsonSchema}");

            var def = ConvertFrom(tool.Name, tool.Description, tool.JsonSchema);
            Console.WriteLine($"Tool definition: {def}");
            toolDefinitions.Add(def);
        }

        return toolDefinitions;
    }
    ```

Trong đoạn mã trên, chúng ta đã:

- Sửa hàm để chuyển công cụ MCP thành công cụ cho LLM. Phần mã được thêm là:

   ```csharp
   var def = ConvertFrom(tool.Name, tool.Description, tool.JsonSchema);
   Console.WriteLine($"Tool definition: {def}");
   toolDefinitions.Add(def);
   ```

Truyền toàn bộ `Tool.JsonSchema` vào `ConvertFrom`, gồm cả `type`, `properties` và `required`. Nếu chỉ truyền `properties`, các ràng buộc kiểm tra sẽ bị mất. Mô hình giả lập trên máy dùng cho kiểm thử có xác minh lược đồ đầy đủ này.

#### Java

```java
// Create a Bot interface for natural language interaction
public interface Bot {
    String chat(String prompt);
}

// Configure the AI service with LLM and MCP tools
Bot bot = AiServices.builder(Bot.class)
        .chatModel(model)
        .toolProvider(toolProvider)
        .build();
```

Trong đoạn mã trên, chúng ta đã:

- Định nghĩa giao diện `Bot` đơn giản để trò chuyện bằng ngôn ngữ tự nhiên
- Dùng `AiServices` của LangChain4j để tự động gắn LLM với nguồn công cụ MCP
- Để framework tự lo việc chuyển đổi lược đồ và gọi hàm ở phía sau
- Nhờ đó không phải tự chuyển đổi công cụ: LangChain4j xử lý toàn bộ việc đưa công cụ MCP về dạng tương thích với LLM

#### Rust

Để chuyển danh sách công cụ MCP sang định dạng LLM hiểu được, thêm một hàm hỗ trợ. Đặt đoạn mã sau vào tệp `main.rs`, bên dưới hàm `main`. Hàm này sẽ được gọi khi gửi yêu cầu đến LLM:

```rust
fn format_tools(tools: &ListToolsResult) -> Result<Vec<Value>, Box<dyn Error>> {
    let tools_json = serde_json::to_value(tools)?;
    let tools_array = tools_json["tools"]
        .as_array()
        .ok_or("Missing MCP tools list")?;

    let formatted_tools = tools_array
        .iter()
        .map(|tool| {
            json!({
                "type": "function",
                "function": {
                    "name": tool["name"],
                    "description": tool["description"],
                    "parameters": tool["inputSchema"]
                }
            })
        })
        .collect();

    Ok(formatted_tools)
}
```

Giờ đã sẵn sàng xử lý yêu cầu của người dùng, đó là bước tiếp theo.

### -4- Xử lý yêu cầu của người dùng

Phần mã này xử lý yêu cầu do người dùng nhập.

#### TypeScript

[Lời giải TypeScript](./solution/typescript/README.md) kiểm tra các đối số do mô hình đưa ra và hỏi ý kiến bạn. Đoạn mã minh họa sau gọi công cụ tự động, đừng dùng nó với công cụ gây thay đổi. Chạy `npm test` để thử với mô hình giả lập trên máy. Gọi Azure OpenAI thật cần thông tin xác thực và không nằm trong phạm vi bài kiểm thử đó.

```typescript
import { Client, type Tool } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import type { Transport } from "@modelcontextprotocol/client";
import OpenAI from "openai";
import { z } from "zod"; // Import zod for schema validation

class MyClient {
    private openai: OpenAI;
    private client: Client;
    constructor(){
      const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
      const apiKey = process.env.AZURE_OPENAI_API_KEY;
      if (!endpoint || !apiKey) {
        throw new Error("AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY are required");
      }

        this.openai = new OpenAI({
        baseURL: `${endpoint.replace(/\/$/, "")}/openai/v1/`,
        apiKey,
        });



        this.client = new Client(
            {
                name: "example-client",
                version: "1.0.0"
            },
            {
              capabilities: {},
              versionNegotiation: { mode: { pin: "2026-07-28" } }
            }
            );    
    }

    async connectToServer(transport: Transport) {
        await this.client.connect(transport);
        console.error("MCPClient started on stdin/stdout");
        try {
          await this.run();
        } finally {
          // Close the connection so the process can exit
          await this.client.close();
        }
    }

    openAiToolAdapter(tool: Tool) {
          return {
            type: "function" as const, // Explicitly set type to "function"
            function: {
              name: tool.name,
              description: tool.description,
              parameters: tool.inputSchema,
            },
          };
    }

    async callTools(
        tool_calls: OpenAI.Chat.Completions.ChatCompletionMessageToolCall[]
      ) {
        for (const tool_call of tool_calls) {
          if (tool_call.type !== "function") {
            throw new Error(`Unsupported tool call type: ${tool_call.type}`);
          }
          const toolName = tool_call.function.name;
          const args = tool_call.function.arguments;

          console.log(`Calling tool ${toolName} with args ${JSON.stringify(args)}`);


          // 2. Call the server's tool 
          const toolResult = await this.client.callTool({
            name: toolName,
            arguments: z.record(z.string(), z.unknown()).parse(JSON.parse(args)),
          });

          console.log("Tool result: ", toolResult);

          // 3. Do something with the result
          // TODO  

         }
    }

    async run() {
        console.log("Asking server for available tools");
        const toolsResult = await this.client.listTools();
        const tools = toolsResult.tools.map((tool) => {
            return this.openAiToolAdapter({
              name: tool.name,
              description: tool.description,
              inputSchema: tool.inputSchema,
            });
        });

        const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
            {
                role: "user",
                content: "What is the sum of 2 and 3?",
            },
        ];

        console.log("Querying LLM: ", messages[0].content);
        let response = this.openai.chat.completions.create({
          model: process.env.AZURE_OPENAI_DEPLOYMENT ?? "gpt-5.1",
          max_completion_tokens: 1000,
            messages,
            tools: tools,
        });    

        // 1. Go through the LLM response, for each choice, check if it has tool calls
        for (const choice of (await response).choices) {
          const message = choice.message;
          if (message.tool_calls) {
              console.log("Making tool call")
              await this.callTools(message.tool_calls);
          }
        }
    }

}

let client = new MyClient();
 const transport = new StdioClientTransport({
            command: "node",
            args: ["./build/index.js"]
        });

await client.connectToServer(transport);
```

#### Python

1. Thêm các import cần để gọi LLM

    ```python
    import json
    import os
    from openai import AsyncOpenAI
    ```

2. Tiếp theo, thêm hàm gọi LLM. Đoạn mã minh họa này tự động chạy các lời gọi, còn [lời giải Python](./solution/python/README.md) bắt buộc phải có phê duyệt. Ví dụ dùng mô hình `gpt-5.1` đang được hỗ trợ. Khi chọn mô hình cho ứng dụng của mình, hãy xem [lịch ngừng hỗ trợ mô hình của Microsoft Foundry](https://learn.microsoft.com/azure/foundry/openai/concepts/model-retirement-schedule).

    ```python
    async def answer(client: Client, provider: AsyncOpenAI, model: str, prompt: str) -> str:
        """Return tool results to the model before requesting its final answer."""
        tools = (await client.list_tools()).tools
        definitions = [
            {"type": "function", "function": {
                "name": tool.name,
                "description": tool.description or tool.name,
                "parameters": tool.input_schema,
            }}
            for tool in tools
        ]
        allowed = {tool.name for tool in tools}
        messages = [{"role": "user", "content": prompt}]
        response = await provider.chat.completions.create(model=model, messages=messages, tools=definitions)
        message = response.choices[0].message
        messages.append(message.model_dump(exclude_none=True))
        for call in message.tool_calls or []:
            if call.type != "function" or call.function.name not in allowed:
                raise ValueError("Provider requested an unadvertised tool")
            arguments = json.loads(call.function.arguments)
            if not isinstance(arguments, dict):
                raise ValueError("Tool arguments must be a JSON object")
            result = await client.call_tool(call.function.name, arguments)
            messages.append({
                "role": "tool",
                "tool_call_id": call.id,
                "content": result.model_dump_json(by_alias=True, exclude_none=True),
            })
        if message.tool_calls:
            response = await provider.chat.completions.create(model=model, messages=messages)
            message = response.choices[0].message
        if not message.content:
            raise RuntimeError("The provider returned no final answer")
        return message.content
    ```

    Trong đoạn mã trên, chúng ta đã:

    - Truyền cho LLM các hàm đã tìm thấy trên MCP server và chuyển đổi.
    - Gọi LLM cùng các hàm đó.
    - Xem kết quả để biết cần gọi hàm nào, nếu có.
    - Cuối cùng, truyền danh sách hàm cần gọi.

3. Bước cuối, sửa mã chính:

    ```python
    # Inside the connected Client block; configure these values in .env.
    async with AsyncOpenAI(
        base_url=os.environ["OPENAI_BASE_URL"], api_key=os.environ["OPENAI_API_KEY"],
    ) as provider:
        print(await answer(client, provider, os.environ["OPENAI_MODEL"], "Add 2 to 20"))
    ```

    Vậy là xong bước cuối. Trong đoạn mã trên, chúng ta:

    - Gọi công cụ MCP qua `call_tool`, dùng hàm mà LLM cho rằng nên gọi dựa trên prompt.
    - In kết quả của lời gọi công cụ đến MCP server.

#### .NET

Các đoạn mã minh họa sau chạy công cụ được đề xuất mà không hỏi ý kiến. Dùng [lời giải .NET](./solution/dotnet/README.md) để xem và phê duyệt tên công cụ cùng đối số trước khi chạy.

1. Mã gửi prompt đến LLM:

    ```csharp
    var tools = await GetMcpTools();

    for (int i = 0; i < tools.Count; i++)
    {
        var tool = tools[i];
        Console.WriteLine($"MCP Tools def: {i}: {tool}");
    }

    // 0. Define the chat history and the user message
    var userMessage = "add 2 and 4";

    chatHistory.Add(new UserChatMessage(userMessage));


    // 2. Define options, including the tools
    var options = new ChatCompletionOptions
    {
        Tools = { tools[0] }
    };

    // 3. Call the model  

    ChatCompletion response = await client.CompleteChatAsync(chatHistory, options);
    var content = response.Content.FirstOrDefault()?.Text;

    ```

    Trong đoạn mã trên, chúng ta đã:

    - Lấy công cụ từ MCP server bằng `var tools = await GetMcpTools()`.
    - Định nghĩa prompt của người dùng `userMessage`.
    - Tạo đối tượng tùy chọn chỉ định mô hình và công cụ.
    - Gửi yêu cầu đến LLM.

2. Bước cuối, xem LLM có cho rằng cần gọi hàm không:

    ```csharp
    // 4. Check if the response contains a function call
    for (int i = 0; i < response.ToolCalls.Count; i++)
    {
        var call = response.ToolCalls[i];
        Console.WriteLine($"Tool call {i}: {call.FunctionName} with arguments {call.FunctionArguments}");
        //Tool call 0: add with arguments {"a":2,"b":4}

        var dict = JsonSerializer.Deserialize<Dictionary<string, object>>(call.FunctionArguments);
        var result = await mcpClient.CallToolAsync(
            call.FunctionName,
            dict!,
            cancellationToken: CancellationToken.None
        );

        var textBlock = result.Content.OfType<TextContentBlock>().FirstOrDefault();
        if (textBlock != null)
        {
            Console.WriteLine(textBlock.Text);
        }

    }
    ```

    Trong đoạn mã trên, chúng ta đã:

    - Lặp qua danh sách lời gọi hàm.
    - Với mỗi lời gọi, tách tên và đối số rồi gọi công cụ trên MCP server bằng MCP client. Cuối cùng in kết quả.

Mã đầy đủ:

```csharp
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;
using OpenAI;
using OpenAI.Chat;
using System.ClientModel;
using System.Text.Json;

var endpoint = Environment.GetEnvironmentVariable("AZURE_OPENAI_ENDPOINT");
var apiKey = Environment.GetEnvironmentVariable("AZURE_OPENAI_API_KEY");
var deployment = Environment.GetEnvironmentVariable("AZURE_OPENAI_DEPLOYMENT") ?? "gpt-5.1";
if (string.IsNullOrWhiteSpace(endpoint) || string.IsNullOrWhiteSpace(apiKey))
{
    Console.WriteLine("Please set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY.");
    return;
}

var client = new ChatClient(
    model: deployment,
    credential: new ApiKeyCredential(apiKey),
    options: new OpenAIClientOptions
    {
        Endpoint = new Uri($"{endpoint.TrimEnd('/')}/openai/v1/")
    });
var chatHistory = new List<ChatMessage>
{
    new SystemChatMessage("You are a helpful assistant that knows about AI")
};

var clientTransport = new StdioClientTransport(new()
{
    Name = "Demo Server",
    Command = Environment.GetEnvironmentVariable("DOTNET_HOST_PATH") ?? "dotnet",
    Arguments = [Path.GetFullPath(Path.Combine(AppContext.BaseDirectory,
        "../../../../../../02-client/solution/server/bin/Debug/net10.0/server.dll"))],
    InheritEnvironmentVariables = false,
    EnvironmentVariables = new Dictionary<string, string?>
    {
        ["DOTNET_ROOT"] = Environment.GetEnvironmentVariable("DOTNET_ROOT")
    },
});

Console.WriteLine("Setting up stdio transport");

await using var mcpClient = await McpClient.CreateAsync(clientTransport,
    new McpClientOptions { ProtocolVersion = "2026-07-28" });

ChatTool ConvertFrom(string name, string description, JsonElement jsonElement)
{ 
    return ChatTool.CreateFunctionTool(
        functionName: name,
        functionDescription: description,
        functionParameters: BinaryData.FromString(jsonElement.GetRawText()));
}

async Task<List<ChatTool>> GetMcpTools()
{
    Console.WriteLine("Listing tools");
    var tools = await mcpClient.ListToolsAsync();

    List<ChatTool> toolDefinitions = [];

    foreach (var tool in tools)
    {
        Console.WriteLine($"Connected to server with tools: {tool.Name}");
        Console.WriteLine($"Tool description: {tool.Description}");
        Console.WriteLine($"Tool parameters: {tool.JsonSchema}");

        var def = ConvertFrom(tool.Name, tool.Description, tool.JsonSchema);
        Console.WriteLine($"Tool definition: {def}");
        toolDefinitions.Add(def);
    }

    return toolDefinitions;
}

// 1. List tools on mcp server

var tools = await GetMcpTools();
for (int i = 0; i < tools.Count; i++)
{
    var tool = tools[i];
    Console.WriteLine($"MCP Tools def: {i}: {tool}");
}

// 2. Define the chat history and the user message
var userMessage = "add 2 and 4";

chatHistory.Add(new UserChatMessage(userMessage));

// 3. Define options, including the tools
var options = new ChatCompletionOptions
{
    Tools = { tools[0] }
};

// 4. Call the model  

ChatCompletion response = await client.CompleteChatAsync(chatHistory, options);
var content = response.Content.FirstOrDefault()?.Text;

// 5. Check if the response contains a function call
for (int i = 0; i < response.ToolCalls.Count; i++)
{
    var call = response.ToolCalls[i];
    Console.WriteLine($"Tool call {i}: {call.FunctionName} with arguments {call.FunctionArguments}");
    //Tool call 0: add with arguments {"a":2,"b":4}

    var dict = JsonSerializer.Deserialize<Dictionary<string, object>>(call.FunctionArguments);
    var result = await mcpClient.CallToolAsync(
        call.FunctionName,
        dict!,
        cancellationToken: CancellationToken.None
    );

    var textBlock = result.Content.OfType<TextContentBlock>().FirstOrDefault();
    if (textBlock != null)
    {
        Console.WriteLine(textBlock.Text);
    }

}

// 6. Print the generic response
Console.WriteLine($"Assistant response: {content}");
```

#### Java

```java
try {
    // Execute natural language requests that automatically use MCP tools
    String response = bot.chat("Calculate the sum of 24.5 and 17.3 using the calculator service");
    System.out.println(response);

    response = bot.chat("What's the square root of 144?");
    System.out.println(response);

    response = bot.chat("Show me the help for the calculator service");
    System.out.println(response);
} finally {
    mcpClient.close();
}
```

Trong đoạn mã trên, chúng ta đã:

- Dùng prompt bằng ngôn ngữ tự nhiên để tương tác với công cụ của MCP server
- Để LangChain4j tự động lo các việc:
  - Chuyển prompt của người dùng thành lời gọi công cụ khi cần
  - Gọi đúng công cụ MCP theo quyết định của LLM
  - Quản lý luồng hội thoại giữa LLM và MCP server
- Phương thức `bot.chat()` trả về câu trả lời bằng ngôn ngữ tự nhiên, có thể chứa kết quả chạy công cụ MCP
- Cách này cho trải nghiệm liền mạch: người dùng không cần biết phần MCP bên dưới

Client hoàn chỉnh, gồm cả giao diện `Bot`, có trong [hướng dẫn lời giải Java](./solution/java/README.md).

#### Rust

Phần lớn công việc nằm ở đây. Chúng ta gọi LLM với prompt ban đầu, xem phản hồi có yêu cầu gọi công cụ không. Nếu có, gọi các công cụ đó rồi tiếp tục hội thoại với LLM, cho đến khi không còn lời gọi nào và có câu trả lời cuối cùng.

Đoạn mã minh họa sau chạy công cụ được đề xuất mà không hỏi ý kiến. Dùng [lời giải Rust](./solution/rust/README.md) để xem và phê duyệt tên công cụ cùng đối số trước khi chạy.

Vì sẽ gọi LLM nhiều lần, hãy viết một hàm riêng cho việc này. Thêm hàm sau vào tệp `main.rs`:

```rust
async fn call_llm(
    client: &Client<OpenAIConfig>,
    messages: &[Value],
    tools: &ListToolsResult,
) -> Result<Value, Box<dyn Error>> {
    let model = std::env::var("AZURE_OPENAI_DEPLOYMENT").unwrap_or_else(|_| "gpt-5.1".to_string());
    let response = client
        .chat()
        .create_byot(json!({
            "messages": messages,
            "model": model,
            "tools": format_tools(tools)?,
        }))
        .await?;
    Ok(response)
}
```

Hàm này nhận LLM client, danh sách thông điệp (gồm prompt của người dùng) và công cụ từ MCP server, gửi yêu cầu đến LLM rồi trả về phản hồi.

Phản hồi của LLM chứa một mảng `choices`. Chúng ta cần xem trong đó có `tool_calls` không. Nếu có, nghĩa là LLM yêu cầu gọi một công cụ cụ thể với các đối số kèm theo. Thêm đoạn mã sau vào cuối tệp `main.rs` để định nghĩa hàm xử lý phản hồi:

```rust
async fn process_llm_response(
    llm_response: &Value,
    mcp_client: &RunningService<RoleClient, ClientConfig>,
    openai_client: &Client<OpenAIConfig>,
    mcp_tools: &ListToolsResult,
    messages: &mut Vec<Value>,
) -> Result<(), Box<dyn Error>> {
    let Some(message) = llm_response
        .get("choices")
        .and_then(|c| c.as_array())
        .and_then(|choices| choices.first())
        .and_then(|choice| choice.get("message"))
    else {
        return Err("Model response is missing choices[0].message".into());
    };

    // Print content if available
    if let Some(content) = message.get("content").and_then(|c| c.as_str()) {
        println!("🤖 {}", content);
    }

    // Handle tool calls
    if let Some(tool_calls) = message.get("tool_calls").and_then(|tc| tc.as_array()) {
        messages.push(message.clone()); // Add assistant message

        // Execute each tool call
        for tool_call in tool_calls {
            let (tool_id, name, args) = extract_tool_call_info(tool_call)?;
            println!("⚡ Calling tool: {}", name);

            let result =
                mcp_client
                    .call_tool(CallToolRequestParams::new(name).with_arguments(
                        serde_json::from_str::<serde_json::Map<String, Value>>(&args)?,
                    ))
                    .await?;

            // Add tool result to messages
            messages.push(json!({
                "role": "tool",
                "tool_call_id": tool_id,
                "content": serde_json::to_string_pretty(&result)?
            }));
        }

        // Continue conversation with tool results
        let response = call_llm(openai_client, messages, mcp_tools).await?;
        Box::pin(process_llm_response(
            &response,
            mcp_client,
            openai_client,
            mcp_tools,
            messages,
        ))
        .await?;
    }
    Ok(())
}
```

Nếu có `tool_calls`, hàm này tách thông tin công cụ, gửi yêu cầu đến MCP server và thêm kết quả vào danh sách thông điệp. Sau đó nó tiếp tục hội thoại với LLM, với danh sách đã được bổ sung phản hồi của trợ lý và kết quả công cụ.

Để tách thông tin lời gọi công cụ mà LLM trả về, thêm một hàm hỗ trợ nữa vào cuối tệp `main.rs`:

```rust
fn extract_tool_call_info(tool_call: &Value) -> Result<(String, String, String), Box<dyn Error>> {
    let tool_id = tool_call
        .get("id")
        .and_then(|id| id.as_str())
        .filter(|value| !value.is_empty())
        .ok_or("Missing tool call id")?
        .to_string();
    let function = tool_call.get("function").ok_or("Missing function")?;
    let name = function
        .get("name")
        .and_then(|n| n.as_str())
        .filter(|value| !value.is_empty())
        .ok_or("Missing tool name")?
        .to_string();
    let args = function
        .get("arguments")
        .and_then(|a| a.as_str())
        .ok_or("Missing tool arguments")?
        .to_string();
    Ok((tool_id, name, args))
}
```

Khi đã có đủ các phần, chúng ta có thể xử lý prompt ban đầu và gọi LLM. Sửa hàm `main` để có thêm đoạn mã sau:

```rust
// LLM conversation with tool calls
let response = call_llm(&openai_client, &messages, &tools).await?;
process_llm_response(
    &response,
    &mcp_client,
    &openai_client,
    &tools,
    &mut messages,
)
.await?;
mcp_client.cancel().await?;
```

Đoạn này gửi cho LLM prompt ban đầu hỏi tổng của hai số, rồi xử lý phản hồi để gọi công cụ khi cần.

Tuyệt vời, bạn đã làm được!

## Bài tập về nhà

Lấy mã trong bài tập và thêm vài công cụ cho server. Sau đó tạo một client có LLM như trong bài, rồi thử nhiều prompt khác nhau để chắc chắn mọi công cụ đều được gọi khi cần. Với cách xây dựng này, người dùng chỉ cần viết prompt thay vì nhớ lệnh chính xác, và không cần biết phía sau có MCP server nào được gọi.

## Lời giải

[Lời giải](./solution/README.md)

## Những điểm cần nhớ

- Thêm LLM vào client giúp người dùng tương tác với MCP server dễ dàng hơn.
- Bạn cần chuyển phản hồi của MCP server sang dạng LLM hiểu được.

## Tự kiểm tra

Mô hình có trực tiếp chạy công cụ MCP không? Không. Client nhận lựa chọn công cụ của mô hình rồi gọi server. Một số client gửi kết quả lại cho mô hình, còn ví dụ TypeScript và .NET thì in kết quả ra.

## Ví dụ

- [Máy tính bằng Java](../samples/java/calculator/README.md)
- [Máy tính bằng .NET](../samples/csharp/)
- [Máy tính bằng JavaScript](../samples/javascript/README.md)
- [Máy tính bằng TypeScript](../samples/typescript/README.md)
- [Máy tính bằng Python](../samples/python/)
- [Máy tính bằng Rust](../samples/rust/)

## Tài liệu tham khảo

## Học tiếp

- Bài tiếp theo: [Dùng server trong Visual Studio Code](../04-vscode/README.md)
