# Sử dụng MCP server trong chế độ Agent của GitHub Copilot

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ cơ bản.** Dự kiến 45–90 phút, chưa tính thời gian thiết lập.

**Chuẩn bị.** Hoàn thành bài [Tạo client](../02-client/README.md). Bạn cần một MCP server trên máy, Visual Studio Code, tiện ích GitHub Copilot, Node.js 26.14.0 LTS và bản sao đầy đủ của kho mã.

[Bài trước · Client tích hợp LLM](../03-llm-client/README.md) | [Bài tiếp theo · Kênh truyền stdio](../05-stdio-server/README.md)

Visual Studio Code kết hợp với GitHub Copilot đóng vai trò ứng dụng chủ (host) trong MCP. Host tạo một MCP client riêng cho mỗi server mà nó kết nối. Nhờ vậy, bạn có thể dùng công cụ của server ngay trong trình soạn thảo. Chẳng hạn, với GitHub MCP server, bạn có thể dùng lời nhắc để thao tác trên GitHub mà không cần gõ từng lệnh trong terminal.

## Tổng quan

Bài này hướng dẫn bạn kết nối một MCP server với phiên làm việc của Copilot trong Visual Studio Code.

## Mục tiêu bài học

- Kết nối và sử dụng MCP server trong Visual Studio Code.
- Gọi các tính năng như công cụ thông qua GitHub Copilot.
- Cấu hình VS Code để tìm và quản lý MCP server.

## Cách sử dụng

Hãy dùng giao diện VS Code để thêm server vào phiên Copilot. Trước khi khởi chạy, kiểm tra lệnh khởi động và các quyền mà server yêu cầu.

### Hình minh họa từ phiên bản cũ

Các ảnh dưới đây giúp bạn hình dung cách chọn công cụ và xem trạng thái server. Khi thực hành, hãy làm theo hướng dẫn bên dưới dành cho phiên Copilot hiện hành.

![Menu chọn chế độ trò chuyện trên giao diện cũ đang chọn Agent.](../../../../images/03-GettingStarted/chat-mode-agent.png)

![Menu công cụ cũ liệt kê các công cụ của hai server fetch và memory.](../../../../images/03-GettingStarted/agent-mode-select-tools.png)

![Danh sách server trên giao diện cũ cho thấy fetch và memory đều đã dừng.](../../../../images/03-GettingStarted/mcp-list-servers.png)

## Các bước chính

1. Khai báo vị trí và cách khởi chạy MCP server trong cấu hình.
2. Khởi động server hoặc kết nối với server đang chạy để tìm hiểu các tính năng mà nó cung cấp.
3. Dùng những tính năng đó qua giao diện GitHub Copilot Chat.

## Thực hành kết nối server

Bạn sẽ cấu hình Visual Studio Code để GitHub Copilot Chat có thể gọi công cụ trên MCP server của mình.

### 1. Biên dịch server

Mở thư mục gốc của kho mã này trong VS Code. Bài tập dùng [server TypeScript đầu tiên](../01-first-server/solution/typescript/README.md). Hãy biên dịch server trong thư mục dự án của nó bằng các lệnh sau.

```bash
cd 03-GettingStarted/01-first-server/solution/typescript
npm install
npm run build
```

### 2. Thêm server vào Copilot

1. Trong phiên trò chuyện của VS Code, chọn **Copilot** làm đích của phiên (session target).
2. Mở **Command Palette**, chạy **MCP: Add Server** rồi chọn **Command (stdio)**.
3. Nhập `node`, tiếp theo là đường dẫn tuyệt đối đến tệp `01-first-server/solution/typescript/build/index.js` vừa biên dịch trong kho mã của bạn. Nếu đường dẫn chứa khoảng trắng, hãy đặt nó trong dấu nháy kép.
4. Đặt tên server là `hello-mcp` rồi chọn **Global** > **Copilot Global**. Khi được hỏi có tin cậy server hay không, hãy xem kỹ thông tin trước khi đồng ý.

Cách trên dùng cấu hình riêng của Copilot. Định dạng cũ dùng mục `servers` trong `.vscode/mcp.json` do trình soạn thảo quản lý và thuộc môi trường chạy **Local** đã được khuyến cáo ngừng dùng. Một số mục tương thích có thể được chuyển tiếp cho Copilot. Khi thiết lập lần đầu, hãy dùng cách mới ở trên. Xem [tài liệu cấu hình](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) để biết cách chia sẻ trong workspace và các giới hạn tương thích.

### 3. Gọi công cụ

1. Yêu cầu Copilot dùng công cụ cộng của server `hello-mcp` để tính 22 cộng 1.
2. Nếu được hỏi, hãy kiểm tra và phê duyệt lời gọi. Mở chi tiết để xác nhận Copilot đã gọi đúng công cụ `add` và nhận kết quả 23.

Nếu server không khởi động, hãy kiểm tra đường dẫn tuyệt đối, xác nhận lệnh `node` có trong PATH và chạy **MCP: List Servers** để xem đầu ra của server. Xem thêm [hướng dẫn khắc phục sự cố MCP](https://code.visualstudio.com/docs/agents/run/manage-mcp-servers).

<a id="assignment"></a>

## Bài tập

Thêm server vào Copilot, gọi công cụ `add` rồi kiểm tra kết quả. Khi không còn cần đến server, hãy tắt nó.

## Lời giải

[Xem cách cấu hình và kiểm tra](./solution/README.md)

## Những điểm cần nhớ

- VS Code với GitHub Copilot là host. Mỗi server được kết nối có một MCP client riêng.
- Bạn tương tác với server qua GitHub Copilot Chat.
- Cấu hình gốc của Copilot khác với định dạng cũ do trình soạn thảo quản lý. Không đưa khóa API vào tệp cấu hình dùng chung.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Vì sao cần xem cả lời gọi công cụ lẫn câu trả lời trong khung chat? Chi tiết lời gọi cho biết Copilot thực sự đã dùng công cụ MCP nào và công cụ đó trả về gì.

## Ví dụ máy tính theo ngôn ngữ

- [Java](../samples/java/calculator/README.md)
- [.NET](../samples/csharp/README.md)
- [JavaScript](../samples/javascript/README.md)
- [TypeScript](../samples/typescript/README.md)
- [Python](../samples/python/README.md)

## Tài liệu đọc thêm

- [Tài liệu Visual Studio](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)

## Học tiếp

[Tạo server dùng stdio](../05-stdio-server/README.md)
