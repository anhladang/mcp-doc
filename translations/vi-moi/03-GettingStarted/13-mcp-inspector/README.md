# Gỡ lỗi bằng MCP Inspector

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** cơ bản. **Thời gian dự kiến:** 30–45 phút, chưa tính thiết lập.
**Chuẩn bị:** học xong [bài server đầu tiên](../01-first-server/README.md) và [Streamable HTTP](../06-http-streaming/README.md).

**Lộ trình:** [Bài trước: Streamable HTTP](../06-http-streaming/README.md) |
[Bài tiếp theo: Bảo mật MCP](../../02-Security/README.md).

> [!NOTE]
> Các ví dụ qua mạng trong bài dùng kênh **Streamable HTTP** (`--transport http`) và endpoint `/mcp` của server. Kênh HTTP+SSE cũ (endpoint `/sse`) bị khuyến cáo ngừng dùng từ đặc tả MCP `2025-03-26`. Chỉ dùng `--transport sse` để thử server cũ chưa chuyển đổi.

**MCP Inspector** là công cụ gỡ lỗi thiết yếu, cho phép bạn thử và tìm lỗi MCP server mà không cần một ứng dụng AI đầy đủ. Có thể coi nó là “Postman dành cho MCP”: một giao diện trực quan để gửi yêu cầu, xem phản hồi và hiểu cách server hoạt động.

## Bạn sẽ học được gì

Kết nối Inspector đến server, xem công cụ và phản hồi, và dùng chi tiết lỗi để tìm nguyên nhân.

## Vì sao dùng MCP Inspector?

Khi xây dựng MCP server, bạn thường gặp những câu hỏi sau:

- **"Server có đang chạy không?"** – Inspector hiển thị trạng thái kết nối
- **"Công cụ đã đăng ký đúng chưa?"** – Inspector liệt kê mọi công cụ
- **"Phản hồi có định dạng thế nào?"** – Inspector hiển thị toàn bộ JSON
- **"Vì sao công cụ này không chạy?"** – Inspector hiển thị thông báo lỗi chi tiết

## Chuẩn bị

- Node.js 26.14.0 LTS (dùng cho các lệnh kiểm tra)
- npm (có sẵn cùng Node.js)
- Một MCP server để thử (xem [bài 3.1 – Server đầu tiên](../01-first-server/README.md))
<a id="installation"></a>


## Cài đặt

Inspector 2.17.0 bị ảnh hưởng bởi một [cảnh báo bảo mật từ dự án gốc](https://github.com/modelcontextprotocol/inspector/security/advisories/GHSA-2mr9-588x-f57x). Hãy dùng bản đã vá 2.18.0.

Các lệnh sau cần npm registry của bạn có Inspector 2.18.0. Nếu registry không tìm thấy phiên bản này, dùng [hướng dẫn build từ mã nguồn](../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md#build-the-official-cli) để có bản chỉ chạy dòng lệnh, đừng thay bằng phiên bản cũ hơn.

### Cách 1: Chạy bằng npx (khuyến nghị khi thử nhanh)

```bash
npx @modelcontextprotocol/inspector@2.18.0
```

### Cách 2: Cài toàn cục

```bash
npm install -g @modelcontextprotocol/inspector@2.18.0
mcp-inspector
```

### Cách 3: Thêm vào dự án

```bash
cd your-mcp-server-project
npm install --save-dev @modelcontextprotocol/inspector@2.18.0
```

Thêm vào `package.json`:
```json
{
  "scripts": {
    "inspector": "mcp-inspector"
  }
}
```

---

## Kết nối đến server

Trong giao diện, chọn giao thức **modern**. Lệnh CLI phải có `--protocol-era modern`, vì mặc định với server chỉ định trực tiếp có thể là giao thức cũ. Bản build từ mã nguồn nói trên chỉ có CLI, không có giao diện web.

Để có ví dụ hoàn chỉnh trên máy, theo [hướng dẫn server TypeScript đầu tiên](../01-first-server/solution/typescript/README.md): cài, build rồi dùng lệnh Inspector CLI ở đó để liệt kê công cụ `add`. Các lệnh dưới đây dùng đường dẫn mẫu, hãy thay bằng đường dẫn server của bạn.

### Server stdio (tiến trình trên máy)

Với server giao tiếp qua luồng vào và ra tiêu chuẩn:

Inspector khởi động server với môi trường tối giản, nên biến của shell không tự được chuyển sang. Chỉ dùng `-e` cho giá trị không nhạy cảm. Với server cần thông tin xác thực, dùng cơ chế an toàn phù hợp với môi trường của bạn thay vì đặt bí mật trong đối số.

```bash
# Python server
npx @modelcontextprotocol/inspector@2.18.0 python -m your_server_module

# Node.js server
npx @modelcontextprotocol/inspector@2.18.0 node ./build/index.js

# With a non-sensitive environment variable for the server (-e is repeatable)
npx @modelcontextprotocol/inspector@2.18.0 -e LOG_LEVEL=info python server.py
```

Đối số lệnh có thể hiện trong danh sách tiến trình và lịch sử shell. Đừng đặt thông tin xác thực thật trên dòng lệnh.

### Server Streamable HTTP (qua mạng)

Với server chạy dưới dạng dịch vụ HTTP:

1. Khởi động server trước:
   ```bash
   python server.py  # Streamable HTTP endpoint at http://localhost:8080/mcp
   ```

2. Mở Inspector và kết nối:
   ```bash
   # Streamable HTTP server
   npx @modelcontextprotocol/inspector@2.18.0 --transport http --server-url http://localhost:8080/mcp

   # Legacy HTTP+SSE server (only exposes /sse)
   npx @modelcontextprotocol/inspector@2.18.0 --transport sse --server-url http://localhost:8080/sse
   ```

---

## Tổng quan giao diện Inspector

Sơ đồ sau minh họa ý tưởng về một phiên Inspector, không phải ảnh chính xác của giao diện hiện nay:

```
┌─────────────────────────────────────────────────────────────┐
│  MCP Inspector                              [Connected ✅]   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   🔧 Tools  │  │ 📄 Resources│  │ 💬 Prompts  │         │
│  │    (3)      │  │    (2)      │  │    (1)      │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  📋 Message Log (example ordering)                    │ │
│  │  ─────────────────────────────────────────────────── │ │
│  │  → server/discover                                    │ │
│  │  ← supported versions and capabilities                │ │
│  │  → tools/list                                         │ │
│  │  ← tools (3 tools)                                    │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Kiểm thử công cụ

### Liệt kê công cụ

Lược đồ đầu vào mô tả các tham số mà công cụ nhận.

1. Nhấn thẻ **Tools**
2. Inspector tự gọi `tools/list`
3. Bạn sẽ thấy mọi công cụ đã đăng ký, kèm:
   - Tên công cụ
   - Mô tả
   - Lược đồ đầu vào (tham số)

### Gọi công cụ

1. Chọn một công cụ trong danh sách
2. Điền các tham số bắt buộc
3. Nhấn **Run Tool**
4. Xem phản hồi trong khung kết quả

**Ví dụ: thử công cụ máy tính**

Đây là kết quả minh họa, nội dung chính xác tùy vào server.

```
Tool: add
Parameters:
  a: 25
  b: 17

Response:
{
  "content": [
    {
      "type": "text",
      "text": "42"
    }
  ]
}
```

### Gỡ lỗi công cụ

Khi công cụ thất bại, Inspector hiển thị lỗi. Dưới đây là một lỗi giao thức minh họa. Một số trường hợp thất bại lại trả về kết quả công cụ có `isError: true`.

```
Error Response:
{
  "error": {
    "code": -32602,
    "message": "Invalid params: 'b' is required"
  }
}
```

Các mã lỗi thường gặp:
| Mã | Ý nghĩa |
|------|---------|
| -32700 | Lỗi phân tích (JSON không hợp lệ) |
| -32600 | Yêu cầu không hợp lệ |
| -32601 | Không tìm thấy phương thức |
| -32602 | Tham số không hợp lệ |
| -32603 | Lỗi nội bộ |

---

## Kiểm thử tài nguyên

### Liệt kê tài nguyên

URI định danh một tài nguyên. Kiểu MIME mô tả loại nội dung mà nó trả về, ví dụ `application/json`.

1. Nhấn thẻ **Resources**
2. Inspector gọi `resources/list`
3. Bạn sẽ thấy:
   - URI của tài nguyên
   - Tên và mô tả
   - Kiểu MIME

### Đọc tài nguyên

1. Chọn một tài nguyên
2. Nhấn **Read Resource**
3. Xem nội dung trả về

**Kết quả minh họa:** tài nguyên và nội dung trên server của bạn sẽ khác.

```
Resource: file:///config/settings.json
Content-Type: application/json

{
  "config": {
    "debug": true,
    "maxConnections": 10
  }
}
```

---

## Kiểm thử prompt

### Liệt kê prompt

1. Nhấn thẻ **Prompts**
2. Inspector gọi `prompts/list`
3. Xem các mẫu prompt có sẵn

### Lấy một prompt

1. Chọn một prompt
2. Điền các đối số bắt buộc
3. Nhấn **Get Prompt**
4. Xem các thông điệp prompt đã được điền

---

## Phân tích nhật ký thông điệp

Nhật ký hiển thị các thông điệp MCP. Phiên bản `2026-07-28` không có bước bắt tay `initialize`, và không yêu cầu nào bắt buộc phải gửi đầu tiên. Mọi server PHẢI (MUST) triển khai `server/discover`. Client CÓ THỂ (MAY) gọi nó, hoặc CÓ THỂ (MAY) gửi một yêu cầu thông thường trước, vì mỗi yêu cầu tự mang phiên bản và khả năng của client trong `_meta`.

Hai bản ghi dưới đây là **ví dụ về hai thứ tự hợp lệ**, không phải quy tắc mà Inspector hay client khác phải theo. Chúng được rút gọn, bỏ bớt siêu dữ liệu bắt buộc và nội dung cho dễ đọc. Với yêu cầu thô, dùng [ví dụ HTTP thủ công](../08-testing/README.md#manual-testing) đầy đủ.

**Ví dụ A: client này gọi discovery trước.**

```
14:32:01 → {"jsonrpc":"2.0","id":1,"method":"server/discover",...}
14:32:01 ← {"jsonrpc":"2.0","id":1,"result":{"resultType":"complete","supportedVersions":["2026-07-28"],...}}
14:32:02 → {"jsonrpc":"2.0","id":2,"method":"tools/list",...}
14:32:02 ← {"jsonrpc":"2.0","id":2,"result":{"resultType":"complete","tools":[...],...}}
14:32:05 → {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"add",...}}
14:32:05 ← {"jsonrpc":"2.0","id":3,"result":{"resultType":"complete","content":[...]}}
```

**Ví dụ B: client này bỏ qua discovery.** `tools/list` là yêu cầu đầu tiên theo giao thức mới, và nó thành công:

```text
14:40:10 → {"jsonrpc":"2.0","id":1,"method":"tools/list","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}
14:40:10 ← {"jsonrpc":"2.0","id":1,"result":{"resultType":"complete","tools":[...]}}
```

Bước `first-request-without-discovery` trong [bản ghi trao đổi dùng chung của bài 3.17](../../../../03-GettingStarted/17-stateless-core/wire-transcript.json) kiểm tra Ví dụ B với server thật. Chạy bằng `python 03-GettingStarted/17-stateless-core/test_transcript.py -- python 03-GettingStarted/17-stateless-core/solution/python/server.py`.

### Cần chú ý điều gì

- **Cặp yêu cầu/phản hồi**: mỗi `→` cần có một `←` tương ứng
- **Thông báo lỗi**: tìm `"error"` trong phản hồi
- **Thời gian**: khoảng cách lớn có thể là dấu hiệu của vấn đề hiệu năng
- **Phiên bản giao thức**: `_meta` của mỗi yêu cầu khai báo một phiên bản trong `supportedVersions` của server. Phiên bản không được hỗ trợ trả lỗi `-32022`

---

## Tích hợp với VS Code

Bạn có thể chạy Inspector trực tiếp từ VS Code:

### Dùng launch.json

Mở [ví dụ server TypeScript đầu tiên](../01-first-server/solution/typescript/README.md) đã build làm workspace trong VS Code. Các cấu hình sau dùng `build/index.js` của ví dụ, nên hãy build trước.

Đầu tiên, tạo một `MCP_INSPECTOR_API_TOKEN` ngẫu nhiên mới trong môi trường dùng để mở VS Code. Ví dụ, trong shell có Node.js:

```sh
export MCP_INSPECTOR_API_TOKEN="$(node -e 'console.log(require("crypto").randomBytes(32).toString("hex"))')"
```

Mở VS Code từ môi trường đó để task và cấu hình khởi chạy dùng cùng giá trị. Đừng chia sẻ token.

Thêm vào `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug with MCP Inspector",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "npx",
      "runtimeArgs": [
        "@modelcontextprotocol/inspector@2.18.0",
        "node",
        "${workspaceFolder}/build/index.js"
      ],
      "console": "integratedTerminal"
    },
    {
      "name": "Open MCP Inspector",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:6274/?MCP_INSPECTOR_API_TOKEN=${env:MCP_INSPECTOR_API_TOKEN}",
      "preLaunchTask": "Start MCP Inspector"
    }
  ]
}
```

### Dùng task

Thêm vào `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Start MCP Inspector",
      "type": "shell",
      "command": "npx @modelcontextprotocol/inspector@2.18.0 node ${workspaceFolder}/build/index.js",
      "options": {
        "env": {
          "MCP_INSPECTOR_API_TOKEN": "${env:MCP_INSPECTOR_API_TOKEN}",
          "MCP_AUTO_OPEN_ENABLED": "false"
        }
      },
      "isBackground": true,
      "problemMatcher": {
        "pattern": {
          "regexp": "^$"
        },
        "background": {
          "activeOnStart": true,
          "beginsPattern": "Starting MCP inspector",
          "endsPattern": "is up and running"
        }
      }
    }
  ]
}
```

Task và trình duyệt dùng chung token từ môi trường. Task tắt việc Inspector tự mở trình duyệt, và `endsPattern` chờ thông báo sẵn sàng của dịch vụ web. Giữ kín token và URL trên máy.

---

## Các tình huống gỡ lỗi thường gặp

### Tình huống 1: Không kết nối được server

**Dấu hiệu:** Inspector hiện "Disconnected" hoặc đứng ở "Connecting..."

**Cần kiểm tra:**
1. ✅ Lệnh chạy server có đúng không?
2. ✅ Đã cài đủ gói phụ thuộc chưa?
3. ✅ Đường dẫn server là tuyệt đối, hay tương đối so với thư mục hiện tại?
4. ✅ Đã đặt các biến môi trường bắt buộc chưa?

**Các bước gỡ lỗi:**
```bash
# Test server manually first
python -c "import your_server_module; print('OK')"

# Start the server and check for import errors; stop it with Ctrl+C
python -m your_server_module

# Verify MCP SDK is installed
pip show mcp
```

### Tình huống 2: Không thấy công cụ

**Dấu hiệu:** thẻ Tools trống

**Nguyên nhân có thể:**
1. Công cụ chưa được đăng ký khi server khởi tạo
2. Server bị dừng sau khi khởi động
3. Hàm xử lý `tools/list` trả về mảng rỗng

**Các bước gỡ lỗi:**
1. Xem phản hồi `tools/list` trong nhật ký thông điệp
2. Ghi thêm nhật ký vào mã đăng ký công cụ
3. Kiểm tra đã có decorator `@mcp.tool()` (Python)

### Tình huống 3: Công cụ trả về lỗi

**Dấu hiệu:** lời gọi công cụ trả về phản hồi lỗi

**Cách gỡ lỗi:**
1. Đọc kỹ thông báo lỗi
2. Kiểm tra kiểu tham số có khớp lược đồ không
3. Thêm try/catch với thông báo lỗi chi tiết
4. Tìm stack trace trong nhật ký server

**Ví dụ xử lý lỗi tốt hơn:**

```python
from mcp.server.mcpserver.exceptions import ToolError

@mcp.tool()
def divide(a: float, b: float) -> float:
    if b == 0:
        raise ToolError("Cannot divide by zero")
    return a / b
```

### Tình huống 4: Nội dung tài nguyên bị trống

**Dấu hiệu:** tài nguyên trả về nhưng nội dung rỗng hoặc null

**Cần kiểm tra:**
1. ✅ Đường dẫn tệp hoặc URI có đúng không
2. ✅ Server có quyền đọc tài nguyên không
3. ✅ Nội dung có được trả về đúng cách không

---

## Tính năng nâng cao của Inspector

### Header tùy chỉnh (HTTP và SSE)

Các lệnh này dùng token mẫu. Tránh đặt thông tin xác thực thật trên dòng lệnh, vì tiến trình khác hoặc lịch sử shell có thể làm lộ.

```bash
# Web UI, preconfigured for an SSE server
npx @modelcontextprotocol/inspector@2.18.0 \
  --transport sse \
  --server-url http://localhost:8080/sse \
  --header "Authorization: Bearer your-token"

# CLI mode against a Streamable HTTP server
npx @modelcontextprotocol/inspector@2.18.0 --cli http://localhost:8080/mcp \
  --transport http \
  --header "Authorization: Bearer your-token" \
  --protocol-era modern \
  --method tools/list
```

### Stack trace cho lỗi của Inspector

```bash
MCP_DEBUG=1 npx @modelcontextprotocol/inspector@2.18.0 python server.py
```

`MCP_DEBUG` (hoặc `DEBUG`) khiến Inspector in toàn bộ stack trace khi gặp lỗi. Để biết server đang làm gì, xem stderr của server (Inspector hiển thị trong giao diện web) và các thông điệp trong khung lịch sử.

### Ghi lại phiên làm việc

Inspector có thể xuất nhật ký thông điệp để phân tích sau:
1. Nhấn **Export Log** trong khung thông điệp
2. Lưu tệp JSON
3. Trước khi chia sẻ, xóa thông tin xác thực, token, dữ liệu cá nhân và thông tin nhạy cảm khác khỏi nhật ký.

---

## Thực hành tốt

1. **Thử sớm và thường xuyên** – dùng Inspector trong lúc phát triển, đừng đợi đến khi có lỗi
2. **Bắt đầu đơn giản** – kiểm tra kết nối cơ bản trước khi gọi công cụ phức tạp
3. **Xem lược đồ** – nhiều lỗi đến từ tham số sai kiểu
4. **Đọc thông báo lỗi** – lỗi MCP thường mô tả khá rõ
5. **Luôn mở Inspector** – giúp phát hiện vấn đề ngay khi phát triển

---

## Tóm tắt

Inspector giúp bạn tìm hiểu và gọi tính năng của server, cũng như xem xét phản hồi. Với các ví dụ trong bài, hãy dùng chế độ giao thức modern.

## Tự kiểm tra

1. Inspector hiển thị gì khi bạn liệt kê công cụ?
2. Gọi công cụ thành công trên máy có chứng minh bản triển khai từ xa an toàn không?

Danh sách mô tả các công cụ có trên server. Một lời gọi thành công giúp kiểm tra hoạt động, nhưng không khẳng định được mức an toàn của bản triển khai từ xa.

## Học tiếp

Tiếp tục với [Bảo mật MCP](../../02-Security/README.md). Sau đó học [xác thực đơn giản](../11-simple-auth/README.md), [OAuth](../../05-AdvancedTopics/mcp-oauth2-demo/README.md) và [bảo mật với Microsoft Entra](../../05-AdvancedTopics/mcp-security-entra/README.md). Cuối cùng quay lại [kiểm thử](../08-testing/README.md) và [triển khai](../09-deployment/README.md).

---

## Tài liệu tham khảo

- [Kho mã MCP Inspector trên GitHub](https://github.com/modelcontextprotocol/inspector)
- [Đặc tả MCP – Thông điệp giao thức](https://modelcontextprotocol.io/specification/2026-07-28/)
- [Đặc tả JSON-RPC 2.0](https://www.jsonrpc.org/specification)
