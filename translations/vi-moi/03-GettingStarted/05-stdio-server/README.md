# MCP server dùng kênh truyền stdio

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** cơ bản. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập.
**Chuẩn bị:** học xong [bài server đầu tiên](../01-first-server/README.md).

**Lộ trình:** [Bài trước: VS Code](../04-vscode/README.md) |
[Bài tiếp theo: Streamable HTTP](../06-http-streaming/README.md).

Dùng **stdio** khi client tự khởi chạy một tiến trình server trên cùng máy. Dùng **Streamable HTTP** cho server chạy riêng ở nơi khác, kèm xác thực và các biện pháp bảo mật HTTP. Không kênh nào luôn an toàn hơn hay nhanh hơn. Hãy chọn theo ranh giới triển khai của bạn.

Kênh truyền stdio mang thông điệp MCP qua luồng vào và ra tiêu chuẩn của tiến trình con. Kênh truyền HTTP+SSE cũ đã bị khuyến cáo ngừng dùng, nhưng điều đó không áp dụng cho phản hồi SSE bên trong Streamable HTTP hiện nay.

## Tổng quan

Bài này hướng dẫn cách xây dựng và sử dụng MCP server qua stdio.

## Mục tiêu bài học

Học xong bài này, bạn có thể:

- Xây dựng MCP server dùng stdio.
- Gỡ lỗi MCP server bằng Inspector.
- Dùng MCP server trong Visual Studio Code.
- Biết khi nào chọn stdio (tiến trình trên máy do client quản lý) và khi nào chọn HTTP (server chạy ở nơi khác).


## Kênh truyền stdio hoạt động thế nào

stdio là một trong hai kênh truyền tiêu chuẩn của đặc tả MCP `2026-07-28`. Cách hoạt động:

- **Giao tiếp đơn giản**: server đọc thông điệp JSON-RPC từ luồng vào tiêu chuẩn (`stdin`) và gửi thông điệp ra luồng ra tiêu chuẩn (`stdout`).
- **Dựa trên tiến trình**: client khởi chạy MCP server dưới dạng tiến trình con.
- **Định dạng thông điệp**: mỗi thông điệp là một yêu cầu, thông báo hoặc phản hồi JSON-RPC, phân cách bằng ký tự xuống dòng.
- **Ghi nhật ký**: server CÓ THỂ (MAY) ghi chuỗi UTF-8 ra luồng lỗi tiêu chuẩn (`stderr`) để làm nhật ký.

### Yêu cầu chính:
- Thông điệp PHẢI (MUST) phân cách bằng ký tự xuống dòng và KHÔNG ĐƯỢC (MUST NOT) chứa ký tự xuống dòng bên trong
- Server KHÔNG ĐƯỢC (MUST NOT) ghi ra `stdout` bất cứ thứ gì không phải thông điệp MCP hợp lệ
- Client KHÔNG ĐƯỢC (MUST NOT) ghi vào `stdin` của server bất cứ thứ gì không phải thông điệp MCP hợp lệ

### TypeScript

[Ví dụ TypeScript](#typescript-stdio-server-example) dùng hàm khởi chạy mới thay cho kết nối kiểu cũ có bước bắt tay.

### Python

[Bài thực hành Python](#step-1-create-a-basic-stdio-server) tạo một `MCPServer` (trong SDK 1.x tên là `FastMCP`), đăng ký công cụ bằng decorator và khởi động kênh stdio bằng `server.run(transport="stdio")`.

### .NET

Đoạn mã này cấu hình kênh truyền. Ví dụ đầy đủ ở phần dưới có thêm lớp `Tools`.

```csharp
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ModelContextProtocol.Server;

var builder = Host.CreateApplicationBuilder(args);

builder.Services
    .AddMcpServer()
    .WithStdioServerTransport()
    .WithTools<Tools>();

// The console logger writes to stdout by default; stdout carries the JSON-RPC
// messages, so send all log output to stderr instead
builder.Logging.AddConsole(options => options.LogToStandardErrorThreshold = LogLevel.Trace);

var app = builder.Build();
await app.RunAsync();
```

Khác với server dùng kênh HTTP+SSE cũ, server stdio:

- Không cần web server hay endpoint HTTP
- Được client khởi chạy dưới dạng tiến trình con
- Giao tiếp qua luồng stdin/stdout
- Dễ viết và dễ gỡ lỗi hơn

## Bài tập: tạo server stdio

Khi tạo server, cần nhớ hai điều:

- Client khởi chạy server dưới dạng tiến trình con và giao tiếp qua stdin/stdout, nên không cần web server hay endpoint HTTP.
- stdout chỉ dành cho thông điệp JSON-RPC, nên mọi nhật ký phải ghi ra stderr.

## Thực hành: tạo một MCP server stdio đơn giản

Trong phần này, bạn tạo một server stdio chạy trên máy, có các công cụ để MCP client gọi.

### Chuẩn bị

- Python 3.10 trở lên
- MCP Python SDK: `pip install "mcp[cli]>=2.3.0,<3"`
- Hiểu biết cơ bản về lập trình bất đồng bộ

## Khác gì so với cách dùng SSE đã bị khuyến cáo ngừng dùng

Ở đây, “cách cũ” là kênh truyền HTTP+SSE, không phải định dạng phản hồi SSE mà Streamable HTTP sử dụng.

**Kênh truyền stdio (chuẩn hiện hành):**

- Mô hình tiến trình con đơn giản: client khởi chạy server
- Giao tiếp qua stdin/stdout bằng thông điệp JSON-RPC
- Không cần thiết lập HTTP server
- Tiến trình server trên máy không mở cổng mạng
- Dễ phát triển và gỡ lỗi hơn

**Kênh truyền HTTP+SSE** (bị khuyến cáo ngừng dùng từ [MCP 2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#backwards-compatibility)):

- Cần HTTP server có endpoint SSE
- Thiết lập phức tạp hơn vì cần hạ tầng web server
- Có thêm vấn đề bảo mật cho endpoint HTTP
- Nay được thay bằng Streamable HTTP trong các tình huống qua web

### Các bước tạo server stdio

Để tạo server stdio, chúng ta cần:

1. **Import các thư viện cần thiết**: thành phần MCP server và kênh truyền stdio
2. **Tạo đối tượng server**: định nghĩa server và tính năng của nó
3. **Định nghĩa công cụ**: thêm chức năng muốn cung cấp
4. **Thiết lập kênh truyền**: cấu hình giao tiếp stdio
5. **Chạy server**: khởi động và xử lý thông điệp

Hãy làm từng bước:
<a id="step-1-create-a-basic-stdio-server"></a>


### Bước 1: Tạo server stdio cơ bản

```python
import logging

from mcp.server import MCPServer

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create the server
server = MCPServer("example-stdio-server")

@server.tool()
def get_greeting(name: str) -> str:
    """Generate a personalized greeting"""
    return f"Hello, {name}! Welcome to MCP stdio server."

if __name__ == "__main__":
    # Run the server over the stdio transport
    server.run(transport="stdio")
```

### Bước 2: Thêm công cụ

Thêm các hàm sau vào `server.py`, đặt trước khối `if __name__ == "__main__"`. Nếu đặt sau, server sẽ khởi động trước khi chúng được đăng ký.

```python
@server.tool()
def calculate_sum(a: int, b: int) -> int:
    """Calculate the sum of two numbers"""
    return a + b

@server.tool()
def calculate_product(a: int, b: int) -> int:
    """Calculate the product of two numbers"""
    return a * b

@server.tool()
def get_server_info() -> dict:
    """Get information about this MCP server"""
    return {
        "server_name": "example-stdio-server",
        "version": "1.0.0",
        "transport": "stdio",
        "capabilities": ["tools"]
    }
```

### Bước 3: Chạy server

Lưu mã thành `server.py` rồi chạy từ dòng lệnh:

```bash
python server.py
```

Server khởi động và chờ đầu vào từ stdin. Nó giao tiếp bằng thông điệp JSON-RPC qua kênh stdio.

### Bước 4: Kiểm thử bằng Inspector

Bạn có thể kiểm thử server bằng MCP Inspector:

1. Khởi động Inspector: `npx @modelcontextprotocol/inspector@2.18.0 python server.py`
2. Chọn giao thức **modern** và kết nối đến server
3. Thử các công cụ bạn vừa tạo

## Gỡ lỗi server stdio

### Dùng MCP Inspector

MCP Inspector rất hữu ích để gỡ lỗi và kiểm thử MCP server. Cách dùng với server stdio:

1. **Chạy Inspector**:
   ```bash
   npx @modelcontextprotocol/inspector@2.18.0 python server.py
   ```

2. **Chọn chế độ giao thức modern và kết nối**, rồi kiểm thử server:
   - Xem các tính năng của server
   - Thử công cụ với nhiều tham số khác nhau
   - Theo dõi thông điệp JSON-RPC
   - Gỡ lỗi kết nối

Nếu npm registry của bạn không có Inspector 2.18.0, xem [cách build CLI từ mã nguồn](../13-mcp-inspector/README.md#installation).

### Dùng VS Code

Inspector tự khởi chạy tiến trình server riêng. Nếu bạn chạy gỡ lỗi từ VS Code, đó là một tiến trình khác, nên điểm dừng (breakpoint) ở đó sẽ không bắt được server của Inspector. Hãy dùng nhật ký stderr, hoặc gắn trình gỡ lỗi vào tiến trình do client khởi chạy.

### Mẹo gỡ lỗi

- Ghi nhật ký ra `stderr`, không bao giờ ghi ra `stdout` vì luồng này dành cho thông điệp MCP
- Bảo đảm mọi thông điệp JSON-RPC phân cách bằng ký tự xuống dòng
- Thử với công cụ đơn giản trước khi thêm chức năng phức tạp
- Dùng Inspector để kiểm tra định dạng thông điệp

<!-- markdownlint-disable-next-line MD033 -->
<a id="consuming-your-stdio-server-in-vs-code"></a>

## Kết nối server stdio với Claude Desktop

Khi đã có server stdio, bạn có thể kết nối nó với Claude Desktop như một host riêng, nếu MCP client của ứng dụng hỗ trợ phiên bản giao thức của server. Với VS Code có Copilot, hãy theo [bài VS Code](../04-vscode/README.md).

### Cấu hình

1. **Thêm một mục MCP server** vào `%APPDATA%\Claude\claude_desktop_config.json` (Windows) hoặc `~/Library/Application Support/Claude/claude_desktop_config.json` (Mac). Tạo tệp nếu chưa có và giữ nguyên các mục sẵn có. Thay đường dẫn mẫu bằng đường dẫn tuyệt đối đến server của bạn:

   ```json
   {
     "mcpServers": {
       "example-stdio-server": {
         "command": "python",
         "args": ["path/to/your/server.py"]
       }
     }
   }
   ```

   Đặt `command` là chương trình Python trong môi trường đã cài các gói phụ thuộc của server. Với đường dẫn Windows trong JSON, viết dấu gạch chéo ngược thành `\\`.

2. **Khởi động lại Claude**: đóng rồi mở lại để nạp cấu hình mới.

3. **Kiểm tra kết nối**: bắt đầu trò chuyện với Claude và thử dùng công cụ của server:
   - "Bạn chào tôi bằng công cụ greeting được không?"
   - "Tính tổng của 15 và 27"
   - "Thông tin server là gì?"
<a id="typescript-stdio-server-example"></a>


### Ví dụ server stdio bằng TypeScript

[Lời giải TypeScript](solution/typescript/README.md) có sẵn trong kho mã triển khai bốn công cụ này. Tệp khởi đầu đầy đủ:

```typescript
#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

function createServer(): McpServer {
  const server = new McpServer({ name: "example-stdio-server", version: "1.0.0" });
  const numbers = z.object({
    a: z.number().describe("First number"),
    b: z.number().describe("Second number"),
  });
  server.registerTool("add", { description: "Add two numbers", inputSchema: numbers },
    async ({ a, b }) => ({ content: [{ type: "text", text: `${a} + ${b} = ${a + b}` }] }));
  server.registerTool("multiply", { description: "Multiply two numbers", inputSchema: numbers },
    async ({ a, b }) => ({ content: [{ type: "text", text: `${a} * ${b} = ${a * b}` }] }));
  server.registerTool("get_greeting", {
    description: "Generate a personalized greeting",
    inputSchema: z.object({ name: z.string() }),
  }, async ({ name }) => ({
    content: [{ type: "text", text: `Hello, ${name}! Welcome to the MCP stdio server.` }],
  }));
  server.registerTool("get_server_info", { description: "Get information about this server" }, async () => ({
    content: [{ type: "text", text: JSON.stringify({
      server_name: "example-stdio-server",
      version: "1.0.0",
      transport: "stdio",
      protocol: "2026-07-28",
    }) }],
  }));
  return server;
}

serveStdio(createServer, { legacy: "reject", onerror: console.error });
console.error("MCP server serving modern stdio (2026-07-28)");
```

### Ví dụ server stdio bằng .NET

```csharp
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ModelContextProtocol.Server;
using System.ComponentModel;

var builder = Host.CreateApplicationBuilder(args);

builder.Logging.AddConsole(options => options.LogToStandardErrorThreshold = LogLevel.Trace);

builder.Services
    .AddMcpServer()
    .WithStdioServerTransport()
    .WithTools<Tools>();

var app = builder.Build();
await app.RunAsync();

[McpServerToolType]
public class Tools
{
    [McpServerTool, Description("Get a personalized greeting")]
    public string GetGreeting(string name)
    {
        return $"Hello, {name}! Welcome to MCP stdio server.";
    }

    [McpServerTool, Description("Calculate the sum of two numbers")]
    public int CalculateSum(int a, int b)
    {
        return a + b;
    }
}
```

## Tóm tắt

Trong bài này, bạn đã học cách:

- Xây dựng MCP server trên máy bằng **kênh truyền stdio** hiện hành
- Phân biệt kênh HTTP+SSE đã bị khuyến cáo ngừng dùng với stdio và Streamable HTTP
- Tạo công cụ để MCP client gọi
- Gỡ lỗi server bằng MCP Inspector
- Tích hợp server stdio với VS Code và Claude

Với tiến trình con chạy trên máy, stdio không cần mở cổng HTTP. Nó không thay thế việc phân quyền, thiết kế công cụ an toàn hay kênh truyền HTTP hiện đại khi triển khai từ xa.


## Bài tập: kiểm thử server stdio

Đã viết xong server, giờ kiểm thử để chắc chắn nó hoạt động đúng.

### Chuẩn bị

1. Có Node.js và npm để chạy Inspector 2.18.0.
2. Lưu mã server thành `server.py`.

### Kiểm thử bằng Inspector

1. **Khởi động Inspector cùng server**:
   ```bash
   npx @modelcontextprotocol/inspector@2.18.0 python server.py
   ```

2. **Mở giao diện web**, chọn chế độ giao thức modern và kết nối.

3. **Thử các công cụ**:
   - Gọi `get_greeting` với nhiều tên khác nhau
   - Gọi `calculate_sum` với nhiều cặp số
   - Gọi `get_server_info` để xem siêu dữ liệu của server

4. **Theo dõi trao đổi**: Inspector hiển thị các thông điệp JSON-RPC qua lại giữa client và server.

### Kết quả mong đợi

Khi server khởi động đúng, bạn sẽ thấy:
- Các tính năng của server được liệt kê trong Inspector
- Các công cụ sẵn sàng để thử
- Thông điệp JSON-RPC trao đổi thành công
- Phản hồi của công cụ hiển thị trong giao diện

### Lỗi thường gặp và cách xử lý

**Server không khởi động:**
- Kiểm tra đã cài đủ gói phụ thuộc: `pip install "mcp[cli]>=2.3.0,<3"`
- Kiểm tra cú pháp và thụt lề Python
- Tìm thông báo lỗi trong console

**Không thấy công cụ:**
- Kiểm tra đã có decorator `@server.tool()`
- Kiểm tra các hàm công cụ được định nghĩa trước `main()`
- Kiểm tra cấu hình server

**Lỗi kết nối:**
- Kiểm tra server có dùng đúng kênh stdio không
- Kiểm tra có tiến trình nào khác gây cản trở không
- Kiểm tra cú pháp lệnh Inspector

## Bài tập về nhà

Thêm một công cụ chạy trên máy vào server và thử với nhiều đầu vào. Nếu muốn gọi API bên ngoài, đừng gửi dữ liệu nhạy cảm và hãy coi phản hồi là không đáng tin cậy.
## Lời giải

[Lời giải](./solution/README.md): một cách làm với mã chạy được.

## Những điểm cần nhớ

- stdio là kênh truyền được khuyến nghị cho MCP server chạy trên máy.
- stdio cho phép MCP server và client giao tiếp liền mạch qua luồng vào và ra tiêu chuẩn.
- Cả Inspector và Visual Studio Code đều dùng trực tiếp được server stdio, nên việc gỡ lỗi và tích hợp khá đơn giản.

## Tự kiểm tra

Server stdio nên ghi nhật ký chẩn đoán ở đâu? Ghi ra stderr, vì stdout mang thông điệp MCP đến client.

## Ví dụ

- [Máy tính bằng Java](../samples/java/calculator/README.md)
- [Máy tính bằng .NET](../samples/csharp/)
- [Máy tính bằng JavaScript](../samples/javascript/README.md)
- [Máy tính bằng TypeScript](../samples/typescript/README.md)
- [Máy tính bằng Python](../samples/python/)

## Học tiếp

Bạn đã biết cách xây dựng MCP server với stdio. Các chủ đề tiếp theo:

- **Bài tiếp theo**: [HTTP streaming với MCP (Streamable HTTP)](../06-http-streaming/README.md) – kênh truyền còn lại, dành cho server từ xa
- **Nâng cao**: [Thực hành bảo mật MCP tốt nhất](../../02-Security/README.md) – bảo vệ MCP server của bạn
- **Vận hành**: [Chiến lược triển khai](../09-deployment/README.md) – đưa server vào sử dụng thực tế

## Tài liệu tham khảo

- [SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
- [Đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/) – đặc tả hiện hành
- [Tài liệu MCP SDK](https://github.com/modelcontextprotocol) – tài liệu SDK cho mọi ngôn ngữ
- [Ví dụ của cộng đồng](../../06-CommunityContributions/README.md) – thêm ví dụ server từ cộng đồng
