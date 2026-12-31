# Thiết lập các MCP host phổ biến

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** cơ bản, tự chọn. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập. **Chuẩn bị:** học xong [bài server đầu tiên](../01-first-server/README.md).

**Lộ trình tự chọn:** đi từ [bài server đầu tiên](../01-first-server/README.md), sau đó quay lại [lộ trình học](../README.md#your-learning-path).

> [!NOTE]
> Các ví dụ HTTP trong bài dùng kênh truyền **Streamable HTTP**, phục vụ tại endpoint `/mcp` của server (ví dụ `http://localhost:8080/mcp`). Kênh HTTP+SSE cũ (endpoint `/sse`) bị khuyến cáo ngừng dùng từ đặc tả MCP `2025-03-26`, chỉ dùng cho server cũ chưa chuyển đổi. Các ví dụ `localhost` chỉ chạy trên máy. Server từ xa cần HTTPS cùng cơ chế xác thực và phân quyền phù hợp.

Bài này hướng dẫn cấu hình và dùng MCP server với các ứng dụng AI phổ biến. Mỗi host có cách cấu hình riêng. Hãy xem tài liệu của host để biết nó có hỗ trợ phiên bản giao thức và tính năng của server không.

## Bạn sẽ học được gì

Phân biệt host với các MCP client của nó, chọn kết nối trên máy hoặc qua HTTP, và xem xét các quyền server cần trước khi kết nối.

## MCP host là gì?

**MCP host** là ứng dụng AI tạo ra một MCP client cho mỗi server mà nó kết nối. Host là giao diện bạn sử dụng. Các client trao đổi thông điệp với server, còn server cung cấp công cụ và dữ liệu.

```mermaid
flowchart LR
    User[👤 User] --> Host[🖥️ MCP Host]
    Host --> C1[MCP Client A] --> S1[MCP Server A]
    Host --> C2[MCP Client B] --> S2[MCP Server B]
    Host --> C3[MCP Client C] --> S3[MCP Server C]
    
    subgraph "Popular Hosts"
        H1[Claude Desktop]
        H2[VS Code]
        H3[Cursor]
        H4[Cline]
        H5[Windsurf]
    end
```

## Chuẩn bị

- Một MCP server để kết nối (xem [bài 3.1 – Server đầu tiên](../01-first-server/README.md))
- Ứng dụng host đã cài trên máy
- Biết cơ bản về tệp cấu hình JSON

---

## 1. Claude Desktop

**Claude Desktop** là ứng dụng máy tính chính thức của Anthropic, có sẵn hỗ trợ MCP.

### Cài Claude Desktop

1. Tải Claude Desktop từ [claude.ai/download](https://claude.ai/download)
2. Cài đặt và đăng nhập bằng tài khoản Anthropic

### Cấu hình Claude Desktop

Claude Desktop dùng một tệp JSON để khai báo MCP server. Đường dẫn và tên server dưới đây chỉ là ví dụ, hãy thay bằng lệnh của server bạn đã cài. Xem kỹ từng lệnh trước khi chạy.

**Vị trí tệp cấu hình:**
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

**Cấu hình mẫu:**

```json
{
  "mcpServers": {
    "calculator": {
      "command": "python",
      "args": ["-m", "mcp_calculator_server"],
      "env": {
        "PYTHONPATH": "/path/to/your/server"
      }
    },
    "weather": {
      "command": "node",
      "args": ["/path/to/weather-server/build/index.js"]
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    }
  }
}
```

### Các tùy chọn cấu hình

| Trường | Mô tả | Ví dụ |
|-------|-------------|---------|
| `command` | Chương trình cần chạy | `"python"`, `"node"`, `"npx"` |
| `args` | Đối số dòng lệnh | `["-m", "my_server"]` |
| `env` | Biến môi trường | `{"API_KEY": "xxx"}` |
| `cwd` | Thư mục làm việc | `"/path/to/server"` |

> **Server từ xa:** `claude_desktop_config.json` dùng để khởi chạy server trên máy (stdio). Để kết nối Claude Desktop đến server Streamable HTTP từ xa, mở **Settings → Connectors → Add custom connector** rồi nhập URL `https://.../mcp` của server. Xem [Kết nối đến MCP server từ xa](https://modelcontextprotocol.io/docs/develop/connect-remote-servers).

### Kiểm tra thiết lập

1. Lưu tệp cấu hình
2. Khởi động lại hẳn Claude Desktop (thoát rồi mở lại)
3. Mở cuộc trò chuyện mới
4. Tìm biểu tượng 🔌 cho biết server đã kết nối
5. Thử yêu cầu Claude dùng một công cụ của bạn

### Xử lý sự cố với Claude Desktop

**Không thấy server:**
- Kiểm tra cú pháp tệp cấu hình bằng công cụ kiểm tra JSON
- Kiểm tra đường dẫn lệnh
- Xem nhật ký Claude Desktop: Help → Show Logs

**Server dừng đột ngột khi khởi động:**
- Thử chạy server bằng tay trong terminal trước
- Kiểm tra biến môi trường
- Kiểm tra đã cài đủ gói phụ thuộc

---

## 2. VS Code với GitHub Copilot

VS Code hỗ trợ MCP qua tiện ích GitHub Copilot Chat.

### Chuẩn bị cho VS Code

1. Đã cài VS Code 1.99 trở lên
2. Đã cài tiện ích GitHub Copilot
3. Đã cài tiện ích GitHub Copilot Chat

### Cấu hình VS Code

Với phiên Copilot mới, theo [bài VS Code](../04-vscode/README.md) và dùng cấu hình gốc của Copilot. Các ví dụ dưới đây dùng định dạng cũ do trình soạn thảo quản lý, dành cho chế độ Local đã bị khuyến cáo ngừng dùng. Các mục cũ đủ điều kiện có thể được chuyển tiếp cho Copilot. Xem [tài liệu cấu hình](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) để biết các định dạng và giới hạn.

**Cấu hình workspace kiểu cũ** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "my-calculator": {
      "type": "stdio",
      "command": "python",
      "args": ["-m", "mcp_calculator_server"]
    },
    "my-remote-server": {
      "type": "http",
      "url": "http://localhost:8080/mcp"
    }
  }
}
```

Dùng `"type": "http"` cho server Streamable HTTP. Chỉ dùng `"type": "sse"` cho server vẫn dùng kênh HTTP+SSE cũ.

**Cấu hình người dùng kiểu cũ:** các mục do trình soạn thảo quản lý dùng cùng định dạng `servers`, ví dụ:

```json
{
  "servers": {
    "memory": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    }
  }
}
```

Xem [Dùng MCP server trong VS Code](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) để biết mọi tùy chọn.

### Dùng MCP trong VS Code

1. Mở phiên chat và chọn **Copilot** làm đích của phiên.
2. Chọn **Configure Tools** trong ô nhập chat để xem, bật hoặc tắt các công cụ MCP
3. Gọi công cụ bằng ngôn ngữ tự nhiên: "Tính 25 * 48 bằng công cụ calculator"

### Xử lý sự cố với VS Code

**MCP server không tải được:**
- Xem nhật ký lỗi trong Output → "MCP"
- Tải lại cửa sổ: Ctrl+Shift+P → "Developer: Reload Window"
- Kiểm tra server có tự chạy được không

---

## 3. Cursor

**Cursor** là trình soạn thảo mã lấy AI làm trọng tâm, có sẵn hỗ trợ MCP.

### Cài Cursor

1. Tải Cursor từ [cursor.com](https://cursor.com)
2. Cài đặt và đăng nhập

### Cấu hình Cursor

Cursor dùng định dạng cấu hình tương tự Claude Desktop.

**Vị trí tệp cấu hình:**
- **macOS**: `~/.cursor/mcp.json`
- **Windows**: `%USERPROFILE%\.cursor\mcp.json`
- **Linux**: `~/.cursor/mcp.json`

**Cấu hình mẫu:**

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/allowed/directory"]
    },
    "github": {
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer ${env:GITHUB_PAT}"
      }
    }
  }
}
```

Mục `github` dùng MCP server từ xa chính thức của GitHub ([github/github-mcp-server](https://github.com/github/github-mcp-server)). Gói npm cũ `@modelcontextprotocol/server-github` đã được lưu trữ và không còn được duy trì. `${env:GITHUB_PAT}` đọc personal access token của GitHub từ biến môi trường, nên token không nằm trong tệp.

### Dùng MCP trong Cursor

1. Mở chat AI của Cursor (Ctrl+L / Cmd+L)
2. Công cụ MCP tự xuất hiện trong gợi ý
3. Yêu cầu AI thực hiện công việc bằng các server đã kết nối

---

## 4. Cline

**Cline** là tác nhân lập trình mã nguồn mở, có dạng tiện ích VS Code, plugin JetBrains và công cụ dòng lệnh. Tất cả dùng chung phần hỗ trợ MCP. Các mục dưới đây dùng bản dòng lệnh.

### Cài Cline

```bash
npm install -g cline
```

### Cấu hình Cline

Trước tiên, đăng nhập hoặc cấu hình nhà cung cấp mô hình:

```bash
cline auth
```

Thêm MCP server bằng trình hướng dẫn tương tác. Với server stdio, mọi thứ sau `--` là lệnh và đối số. Với server từ xa, cần kênh truyền và URL:

```bash
# stdio server started by Cline
cline mcp install calculator -- python /path/to/server.py

# remote Streamable HTTP server
cline mcp install my-remote-server --transport http http://localhost:8080/mcp

# open the MCP settings wizard
cline mcp
```

Trình hướng dẫn cần một terminal tương tác (TTY).

### Dùng Cline

```bash
# Start an interactive session
cline -i

# Single task
cline "Calculate the square root of 144 using the calculator"
```

Xem `cline --help` và [cline.bot](https://cline.bot) để biết mọi tùy chọn.

---

## 5. Windsurf

**Windsurf** là một trình soạn thảo mã khác có AI và hỗ trợ MCP.

### Cấu hình Windsurf

Windsurf nay là một phần của Devin Desktop và cách thiết lập MCP đã thay đổi. MCP server được khai báo trong tệp `mcp_config.json`, theo từng dự án (đưa vào kho mã) hoặc theo người dùng. Vị trí và định dạng tệp có trong [tài liệu MCP](https://docs.windsurf.com/windsurf/cascade/mcp). Ứng dụng hỗ trợ các kênh stdio, Streamable HTTP và SSE.

---

## So sánh các loại kênh truyền

Xem tài liệu hiện hành của host để biết kênh truyền và phiên bản giao thức được hỗ trợ. MCP có hai kênh truyền tiêu chuẩn:

- **stdio** (luồng vào và ra tiêu chuẩn) kết nối host với tiến trình trên máy do nó khởi động.
- **Streamable HTTP** kết nối được đến server trên máy hoặc từ xa (endpoint thường là `/mcp`).

Kênh HTTP+SSE cũ (`/sse`) đã bị khuyến cáo ngừng dùng. Một số host vẫn chấp nhận cho server cũ, nhưng server mới nên dùng Streamable HTTP.

---

## Các sự cố thường gặp

### Server không khởi động

1. **Thử chạy server bằng tay trước:**
   ```bash
   # For Python
   python -m your_server_module
   
   # For Node.js
   node /path/to/server/index.js
   ```

2. **Kiểm tra đường dẫn lệnh:**
   - Dùng đường dẫn tuyệt đối khi có thể
   - Kiểm tra chương trình có nằm trong PATH không

3. **Kiểm tra gói phụ thuộc:**
   ```bash
   # Python
   pip list | grep mcp
   
   # Node.js
   npm list @modelcontextprotocol/server @modelcontextprotocol/client @modelcontextprotocol/core
   ```

### Server kết nối được nhưng công cụ không hoạt động

1. **Xem nhật ký server** – hầu hết host có tùy chọn ghi nhật ký
2. **Kiểm tra công cụ đã đăng ký chưa** – dùng MCP Inspector để thử
3. **Kiểm tra quyền** – một số công cụ cần truy cập tệp hoặc mạng

### Biến môi trường không được truyền

- Một số host lọc bớt biến môi trường
- Khai báo rõ trong trường cấu hình `env`
- Đừng để dữ liệu nhạy cảm trong tệp cấu hình (dùng hệ thống quản lý bí mật)

---

## Thực hành bảo mật tốt

1. **Không bao giờ commit API key** trong tệp cấu hình
2. **Dùng biến môi trường** cho dữ liệu nhạy cảm
3. **Giới hạn quyền của server** ở mức cần thiết
4. **Xem mã của server** trước khi cho nó truy cập hệ thống của bạn
5. **Dùng danh sách cho phép** với hệ thống tệp và mạng

## Tự kiểm tra

Vì sao cần xem xét server trước khi thêm vào host? Vì công cụ của server có thể truy cập tệp hoặc mạng bằng quyền được cấp trên máy bạn.

## Tóm tắt

MCP host kết nối đến mỗi server qua một client. Hãy chọn kênh truyền mà cả hai bên hỗ trợ và xem xét quyền của server trước khi kết nối.

---

## Học tiếp

Quay lại [lộ trình học](../README.md#your-learning-path). Nội dung liên quan: [MCP Inspector](../13-mcp-inspector/README.md), [server đầu tiên](../01-first-server/README.md) và [các chủ đề nâng cao](../../05-AdvancedTopics/README.md).

---

## Tài liệu tham khảo

- [Tài liệu MCP của Claude Desktop](https://docs.anthropic.com/en/docs/claude-desktop/mcp)
- [Dùng MCP server trong VS Code](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)
- [Đặc tả MCP – Kênh truyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/)
- [Tài liệu MCP của Cursor](https://cursor.com/docs/context/mcp)
- [Danh mục MCP server chính thức](https://github.com/modelcontextprotocol/servers)
