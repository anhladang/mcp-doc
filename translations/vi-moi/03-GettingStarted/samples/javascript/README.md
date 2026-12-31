# Ví dụ máy tính bằng JavaScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Máy tính này dùng SDK tách gói 2.4.0 và stdio theo giao thức mới, mỗi yêu cầu độc lập. Thông báo khởi động ghi ra stderr, còn stdout dành riêng cho thông điệp JSON-RPC của MCP. Dùng Node.js 26.14.0 LTS.

Ví dụ tự chọn này đi kèm bài [server đầu tiên](../../01-first-server/README.md). Nó cung cấp công cụ tính toán cho MCP client trên máy, không cần dịch vụ AI hay API key.

## Bạn sẽ học được gì

Chạy và kiểm thử một máy tính cung cấp công cụ tính toán qua stdio.

## Chuẩn bị

Xem lại bài server đầu tiên ở trên và dùng Node.js 26.14.0 LTS. Stdio là luồng vào và ra tiêu chuẩn; server nhận yêu cầu từ client trên máy qua các luồng này.

Đây là phần triển khai trong [`index.js`](../../../../../03-GettingStarted/samples/javascript/index.js):

```javascript
// index.js - Sample MCP Calculator Server implementation in JavaScript
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

function createServer() {
const server = new McpServer({
  name: "Calculator MCP Server",
  version: "1.0.0"
});

// Define calculator tools for each operation
server.registerTool(
  "add",
  { inputSchema: z.object({
    a: z.number(),
    b: z.number()
  }) },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a + b) }]
  })
);

server.registerTool(
  "subtract",
  { inputSchema: z.object({
    a: z.number(),
    b: z.number()
  }) },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a - b) }]
  })
);

server.registerTool(
  "multiply",
  { inputSchema: z.object({
    a: z.number(),
    b: z.number()
  }) },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a * b) }]
  })
);

server.registerTool(
  "divide",
  { inputSchema: z.object({
    a: z.number(),
    b: z.number()
  }) },
  async ({ a, b }) => {
    if (b === 0) {
      return {
        content: [{ type: "text", text: "Error: Cannot divide by zero" }],
        isError: true
      };
    }
    return {
      content: [{ type: "text", text: String(a / b) }]
    };
  }
);

return server;
}

serveStdio(createServer, { legacy: "reject", onerror: console.error });
console.error("Calculator MCP Server started");
```

## Cài đặt

Từ `03-GettingStarted/samples/javascript`, chạy:

```bash
npm install
```

## Chạy

```bash
npm start
```

Server chờ thông điệp MCP trên luồng vào tiêu chuẩn, không phải web server. Nhấn Ctrl+C để dừng. MCP host tương thích phải khởi động nó dưới dạng tiến trình con.

## Kiểm thử

Chạy kiểm thử nhanh qua stdio. Bài này khởi động server, liệt kê và gọi mọi công cụ, rồi kiểm tra chia cho 0:

```bash
npm test
```

Bài kiểm thử kiểm tra discovery, bốn phép tính và lỗi chia cho 0. Nếu thiếu gói phụ thuộc, chạy lại bước cài đặt trong thư mục này. Nếu server không khởi động, kiểm tra đang dùng Node.js 26.14.0.

## Tự kiểm tra

Vì sao `npm start` không mở trang web? Server này chờ thông điệp MCP từ client qua stdio.

## Tóm tắt

Máy tính cung cấp công cụ tính toán cho client stdio trên máy.

## Học tiếp

Tiếp tục với [client đầu tiên](../../02-client/README.md).
