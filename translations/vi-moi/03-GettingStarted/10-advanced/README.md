# Sử dụng server nâng cao

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** nâng cao, tự chọn. **Thời gian dự kiến:** 60–120 phút, chưa tính thiết lập. **Chuẩn bị:** đã xây dựng và kiểm thử một server trong [lộ trình học chính](../README.md#your-learning-path).

**Lộ trình tự chọn:** đi từ [lộ trình học](../README.md#your-learning-path), sau đó quay lại hoặc tìm hiểu [elicitation qua MRTR](../../05-AdvancedTopics/mcp-protocol-features/README.md).

## Bạn sẽ học được gì

So sánh cách đăng ký ở mức cao với hàm xử lý ở mức thấp, và kiểm tra đối số công cụ bằng Pydantic hoặc Zod.

Các đoạn mã dưới đây minh họa từng phần. Để có hướng dẫn thiết lập và ví dụ chạy được, chọn [hướng dẫn Python hoặc TypeScript](./code/README.md).

MCP SDK có hai loại server: server thông thường và server mức thấp (low-level). Thường thì bạn dùng server thông thường để thêm tính năng. Nhưng có lúc nên dùng server mức thấp, vì:

- Kiến trúc gọn hơn. Cả hai loại đều cho phép tổ chức mã sạch sẽ, nhưng với server mức thấp thì có phần dễ hơn.
- Kiểm soát giao thức. Server mức thấp cho bạn viết trực tiếp các hàm xử lý yêu cầu có kiểu dữ liệu. Khi client cần gọi mô hình, dùng [LLM client gọi thẳng nhà cung cấp](../03-llm-client/README.md), không dùng Sampling đã bị khuyến cáo ngừng dùng. Khi cần người dùng nhập thông tin không nhạy cảm, dùng [elicitation qua MRTR](../../05-AdvancedTopics/mcp-protocol-features/README.md).

## Server thông thường và server mức thấp

Tạo MCP server theo cách thông thường:

**Python**

```python
from mcp.server import MCPServer

mcp = MCPServer("Demo")

# Add an addition tool

@mcp.tool()

def add(a: int, b: int) -> int:

    """Add two numbers"""

    return a + b
```

**TypeScript**

```typescript
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
const server = new McpServer({ name: "demo-server", version: "1.0.0" });
server.registerTool("add", { inputSchema: z.object({ a: z.number(), b: z.number() }) }, async ({ a, b }) => ({ content: [{ type: "text", text: String(a + b) }] }));
```

Điểm chính là bạn thêm từng công cụ, tài nguyên hoặc prompt mà server cần có. Cách này hoàn toàn ổn.

### Cách dùng server mức thấp

Với cách này, bạn tự xử lý các phương thức của giao thức. Với công cụ trong ví dụ, cần hai hàm xử lý:

- Liệt kê công cụ. Một hàm duy nhất phụ trách mọi yêu cầu liệt kê.
- Gọi công cụ. Tương tự, chỉ một hàm phụ trách mọi lời gọi công cụ.

Nghe có vẻ ít việc hơn, đúng không? Thay vì đăng ký từng công cụ, tôi chỉ cần bảo đảm công cụ có trong danh sách và được gọi khi có yêu cầu.

Mã sẽ trông như sau:

**Python:** trong SDK 2.x (`mcp>=2.3.0,<3`), truyền các hàm xử lý bất đồng bộ vào constructor của `Server`. Mỗi hàm nhận ngữ cảnh yêu cầu cùng tham số có kiểu và trả về đối tượng kết quả đầy đủ. Phần bài tập có [hàm liệt kê](#-3--handle-tool-listing).

[Hàm liệt kê bằng TypeScript](#-3--handle-tool-listing) cũng nằm trong bài tập đó.

Các hàm này trả về định nghĩa công cụ. Mỗi công cụ có tên và lược đồ đầu vào, riêng bài tập Python có thêm mô tả. Định nghĩa có thể đặt trong thư mục riêng, ví dụ:

```text
app
--| tools
----| add
----| substract
--| resources
----| products
----| schemas
--| prompts
----| product-description
```

Nhờ vậy, kiến trúc khá gọn gàng.

Còn gọi công cụ thì sao, cũng là một hàm cho mọi công cụ? Đúng vậy:

**Python:** xem [hàm gọi công cụ](#-4--handle-calling-a-tool) trong bài tập. Hàm này chọn công cụ theo tên, kiểm tra đối số và trả về kết quả.

[Ví dụ TypeScript](#-3--handle-tool-listing) có cả hai hàm: tìm công cụ theo tên, kiểm tra đối số rồi gọi callback.

## Cải tiến bằng cách kiểm tra dữ liệu

Hàm xử lý công cụ cũng phải kiểm tra đối số nhận được. Ví dụ Python dùng Pydantic, TypeScript dùng Zod. Ý tưởng là:

- Đưa logic tạo tính năng (công cụ, tài nguyên hoặc prompt) vào thư mục riêng.
- Thêm bước kiểm tra yêu cầu đến, ví dụ yêu cầu gọi công cụ.

### Tạo một tính năng

Mỗi loại tính năng có các trường bắt buộc khác nhau. [Bài tập tạo công cụ](#-2--creating-a-tool) định nghĩa công cụ `add` và lược đồ đầu vào. Hàm xử lý Python kiểm tra đối số bằng Pydantic. Nếu có lỗi, hàm gọi công cụ báo lại cho client.

**TypeScript**

```typescript
// tools/tool.ts
import { z } from 'zod';
import type { CallToolResult } from "@modelcontextprotocol/server";
import { MathInputSchema } from "./schema.js";

export interface Tool {
    name: string;
    inputSchema: z.core.JSONSchema.JSONSchema;
    rawSchema: typeof MathInputSchema;
    callback: (args: z.infer<typeof MathInputSchema>) => Promise<CallToolResult>;
}
```

[Hàm gọi công cụ bằng TypeScript](#-3--handle-tool-listing) kiểm tra đối số bằng lược đồ Zod của công cụ trước khi gọi callback. Nhờ vậy, phần kiểm tra và logic công cụ tách khỏi phần xử lý yêu cầu của server.

## Bài tập: tạo server mức thấp

Trong bài này, chúng ta sẽ:

1. Tạo server mức thấp xử lý việc liệt kê và gọi công cụ.
1. Xây dựng kiến trúc có thể mở rộng.
1. Thêm bước kiểm tra để lời gọi công cụ luôn hợp lệ.

### -1- Tạo kiến trúc

Trước hết cần một cấu trúc giúp mở rộng dễ dàng khi thêm tính năng:

**Python**

```text
server.py
--| tools
----| __init__.py
----| add.py
----| schema.py
client.py
```

**TypeScript**

```text
server.ts
--| tools
----| add.ts
----| schema.ts
client.ts
```

Với cấu trúc này, việc thêm công cụ vào thư mục tools rất dễ. Bạn cũng có thể làm tương tự với thư mục con cho tài nguyên và prompt.
<a id="-2--creating-a-tool"></a>


### -2- Tạo công cụ

Tiếp theo là tạo một công cụ. Đặt nó trong thư mục con *tool*:

**Python**

```python
from .schema import AddInputModel

async def add_handler(args) -> float:
    """Handler function for the add tool."""
    input_model = AddInputModel.model_validate(args)
    return float(input_model.a) + float(input_model.b)

add = {
    "name": "add",
    "description": "Adds two numbers",
    "input_schema": AddInputModel,
    "handler": add_handler
}
```

Từ điển `add` chứa tên, mô tả, lược đồ đầu vào và hàm xử lý.

Ngoài ra còn có *schema.py* định nghĩa lược đồ đầu vào của công cụ:

```python
from pydantic import BaseModel

class AddInputModel(BaseModel):

    a: float

    b: float
```

Cần viết thêm *__init__.py* để thư mục tools được coi là một mô-đun và để công khai các mô-đun bên trong:

```python
from .add import add

tools = {
  add["name"] : add
}
```

Khi có công cụ mới, bạn bổ sung vào tệp này.

**TypeScript**

```typescript
import { Tool } from "./tool.js";
import { MathInputSchema } from "./schema.js";
import { z } from "zod";

export default {
    name: "add",
    rawSchema: MathInputSchema,
    inputSchema: z.toJSONSchema(MathInputSchema, { target: "draft-7" }),
    callback: async ({ a, b }) => {
        return {
            content: [{ type: "text", text: String(a + b) }]
        };
    }
} as Tool;
```

Đối tượng này gồm các thuộc tính:

- name: tên công cụ.
- rawSchema: lược đồ Zod, dùng để kiểm tra yêu cầu gọi công cụ.
- inputSchema: JSON Schema công bố cho client khi liệt kê công cụ.
- callback: hàm được gọi khi chạy công cụ.

Tệp `schema.ts` định nghĩa lược đồ đầu vào:

```typescript
import { z } from 'zod';

export const MathInputSchema = z.object({ a: z.number(), b: z.number() });
```

Tệp `index.ts` gom các công cụ cho server:

```typescript
import addTool from "./add.js";
import subtractTool from "./subtract.js";
import type { Tool } from "./tool.js";

export const tools: Tool[] = [addTool, subtractTool];
```

Tiếp theo là xử lý việc liệt kê công cụ.
<a id="-3--handle-tool-listing"></a>


### -3- Xử lý việc liệt kê công cụ

Để liệt kê công cụ, cần một hàm xử lý yêu cầu. Thêm phần sau vào tệp server:

**Python**

```python
import sys
import mcp.types as types
from mcp.server import ServerRequestContext
from tools import tools

def convert_to_json(model_cls: type) -> dict:
    return model_cls.model_json_schema()

async def handle_list_tools(
    ctx: ServerRequestContext, params: types.PaginatedRequestParams | None
) -> types.ListToolsResult:
    """List available tools."""
    vm_tools = []
    for tool in tools.values():
        # stdio servers must keep stdout for MCP messages, so log to stderr
        print(f"Registered tool: {tool['name']}", file=sys.stderr)
        vm_tools.append(
            types.Tool(
                name=tool["name"],
                description=tool["description"],
                input_schema=convert_to_json(tool["input_schema"]),
            )
        )
    return types.ListToolsResult(tools=vm_tools)
```

Ở đây, chúng ta viết hàm `handle_list_tools` rồi truyền cho server qua `on_list_tools=handle_list_tools`. Hàm này trả về danh sách công cụ. Mỗi công cụ cần tên, mô tả và lược đồ đầu vào (`input_schema` trong Python, `inputSchema` trong nội dung trao đổi). `convert_to_json` chuyển mô hình Pydantic thành JSON Schema, xem mã trong [server.py](../../../../03-GettingStarted/10-advanced/code/python/server.py).

**TypeScript**

Dùng `setRequestHandler` với chuỗi phương thức `"tools/list"` để gắn hàm liệt kê:

```typescript
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { tools } from "./tools/index.js";
import { z } from "zod";

function createServer(): McpServer {
  const server = new McpServer({ name: "Demo", version: "1.0.0" }, { capabilities: { tools: {} } });
  server.server.setRequestHandler("tools/list", async () => ({
    tools: tools.map(tool => ({
      name: tool.name, inputSchema: {
        ...tool.inputSchema,
        type: "object" as const,
        properties: z.record(z.string(), z.json()).parse(tool.inputSchema.properties),
      },
    })),
  }));
  server.server.setRequestHandler("tools/call", async request => {
    const tool = tools.find(tool => tool.name === request.params.name);
    if (!tool) {
      return { isError: true, content: [{ type: "text", text: `Tool ${request.params.name} not found.` }] };
    }
    const parsed = tool.rawSchema.safeParse(request.params.arguments);
    if (!parsed.success) {
      return { isError: true, content: [{ type: "text", text: `Invalid arguments: ${parsed.error.message}` }] };
    }
    const input = parsed.data;
    const result = await tool.callback(input);
      return {
        content: [{
          type: "text",
          text: `Tool ${tool.name} called with arguments: ${JSON.stringify(input)}, result: ${JSON.stringify(result)}`,
        }],
      };
  });
  return server;
}

export async function start(): Promise<void> {
  serveStdio(createServer, { legacy: "reject", onerror: console.error });
  console.error("Starting modern MCP server...");
}
```

Phần liệt kê đã xong, giờ đến phần gọi công cụ.
<a id="-4--handle-calling-a-tool"></a>


### -4- Xử lý việc gọi công cụ

Để gọi công cụ, cần một hàm xử lý khác, nhận yêu cầu cho biết gọi tính năng nào với đối số gì.

**Python**

Viết hàm `handle_call_tool` và truyền cho server qua `on_call_tool=handle_call_tool`. Trong hàm này, tách tên công cụ và đối số rồi bảo đảm đối số hợp lệ với công cụ đó. Có thể kiểm tra ngay tại đây hoặc bên trong công cụ.

```python
async def handle_call_tool(
    ctx: ServerRequestContext, params: types.CallToolRequestParams
) -> types.CallToolResult:
    name = params.name
    arguments = params.arguments or {}

    # tools is a dictionary with tool names as keys
    if name not in tools:
        return types.CallToolResult(
            content=[types.TextContent(type="text", text=f"Unknown tool: {name}")],
            is_error=True,
        )

    tool = tools[name]

    try:
        result = await tool["handler"](arguments)
    except ValueError as e:
        # Report tool failures as a result with is_error set, so the client
        # (and the LLM behind it) sees the message instead of a protocol error
        return types.CallToolResult(
            content=[types.TextContent(type="text", text=f"Error calling tool {name}: {e}")],
            is_error=True,
        )

    return types.CallToolResult(
        content=[types.TextContent(type="text", text=str(result))]
    )

server = Server("example-server", on_list_tools=handle_list_tools, on_call_tool=handle_call_tool)
```

Đoạn mã hoạt động như sau:

- Tên công cụ và đối số lấy từ tham số yêu cầu `params.name` và `params.arguments`.

- Công cụ được gọi bằng `result = await tool["handler"](arguments)`. Việc kiểm tra đối số diễn ra trong hàm mà thuộc tính `handler` trỏ đến. Nếu không hợp lệ, hàm sẽ ném ngoại lệ.

Vậy là bạn đã nắm được cách liệt kê và gọi công cụ với server mức thấp.

Xem [ví dụ đầy đủ](./code/README.md).

## Bài tập về nhà

Thêm một công cụ vào thư mục tools và tệp tổng hợp của nó. Với tài nguyên hoặc prompt, thêm cả hàm xử lý và phần đăng ký tương ứng.

Dùng [các ví dụ hoàn chỉnh](./code/README.md) làm điểm xuất phát.

## Tóm tắt

Trong bài này, bạn đã thấy server mức thấp hoạt động thế nào và giúp xây dựng kiến trúc dễ mở rộng ra sao. Bạn cũng biết cách dùng thư viện kiểm tra dữ liệu để tạo lược đồ cho đầu vào.

## Tự kiểm tra

Vì sao phải kiểm tra đối số trong hàm xử lý mức thấp? Vì bên gọi có thể gửi đầu vào không hợp lệ. Hàm phải từ chối thay vì giả định đầu vào khớp với lược đồ đã công bố.

## Học tiếp

Quay lại [lộ trình học](../README.md#your-learning-path) hoặc tìm hiểu [elicitation qua MRTR](../../05-AdvancedTopics/mcp-protocol-features/README.md).
