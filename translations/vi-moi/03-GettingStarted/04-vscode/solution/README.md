# Ví dụ cấu hình MCP trong VS Code

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bạn sẽ cấu hình server chạy trên máy để dùng với Copilot trong VS Code, sau đó đối chiếu với định dạng cũ do trình soạn thảo quản lý.

## Bạn sẽ học được gì?

Thêm server dùng stdio và kiểm tra kết quả gọi công cụ.

<a id="prerequisites"></a>

## Chuẩn bị

Bạn cần VS Code có Copilot và [server TypeScript đầu tiên](../../01-first-server/solution/typescript/README.md) đã biên dịch từ bản sao đầy đủ của kho mã.

## Cấu hình Copilot hiện hành

Biên dịch [server TypeScript đầu tiên](../../01-first-server/solution/typescript/README.md). Trong phiên Copilot, chạy **MCP: Add Server**, chọn **Command (stdio)** rồi nhập `node` kèm đường dẫn tuyệt đối đến tệp `build/index.js` đã biên dịch.

Đặt tên server là `hello-mcp` và chọn **Global** > **Copilot Global**. Yêu cầu Copilot gọi công cụ `add` rồi kiểm tra kết quả thực thi. Xem [bài học](../README.md) để biết từng bước cụ thể.

## Ví dụ về cấu hình cũ

Ví dụ dưới đây dành cho môi trường **Local** cũ do trình soạn thảo quản lý. MCP đã khuyến cáo ngừng dùng cách cấu hình này. Một số mục tương thích có thể chuyển tiếp cho Copilot, riêng hộp thoại yêu cầu nhập dữ liệu của Local trong ví dụ .NET thì không. Hãy xem [tài liệu cấu hình](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) trước khi dùng lại.

### Tệp mcp.json do trình soạn thảo quản lý

Nếu cần thử định dạng cũ, hãy sao chép [mcp.json](../../../../../03-GettingStarted/04-vscode/solution/mcp.json) vào thư mục `.vscode` của workspace đang mở trong VS Code.

Sửa mục khai báo server cho đúng vị trí tệp và lệnh khởi động, bao gồm cả đối số. Hãy dùng đường dẫn tuyệt đối hoặc biến `${workspaceFolder}`. Đường dẫn tương đối như `build/index.js` chỉ hoạt động khi bạn mở đúng thư mục của server làm workspace.

Cấu hình sau giả định workspace là thư mục gốc của kho mã. Hãy biên dịch server TypeScript trong [01-first-server](../../01-first-server/solution/typescript/) trước.

```bash
cd 03-GettingStarted/01-first-server/solution/typescript
npm install
npm run build
```

<details>

<summary>Node.js</summary>

```json
{
    "servers": {
        "hello-mcp": {
            "type": "stdio",
            "command": "node",
            "args": [
                "${workspaceFolder}/03-GettingStarted/01-first-server/solution/typescript/build/index.js"
            ]
        }
    }
}
```

</details>

<details>

<summary>.NET</summary>

Bạn có thể được yêu cầu nhập đường dẫn đến thư mục gốc của kho Git. Dùng lệnh `git rev-parse --show-toplevel` để lấy đường dẫn này.

```jsonc
{
  "inputs": [
    {
      "type": "promptString",
      "id": "repository-root",
      "description": "The absolute path to the repository root"
    }
  ],
  "servers": {
    "calculator-mcp-dotnet": {
      "type": "stdio",
      "command": "dotnet",
      "args": [
        "run",
        "--project",
        "${input:repository-root}/03-GettingStarted/02-client/solution/server/server.csproj"
      ]
    }
  }
}
```

</details>

Mục Node.js tương đương với việc chạy `node <repository-root>/03-GettingStarted/01-first-server/solution/typescript/build/index.js`. Trong mục .NET, bạn cũng có thể thay `${input:repository-root}` bằng `${workspaceFolder}` nếu đã mở thư mục gốc của kho mã làm workspace.

Hãy điều chỉnh mục tương ứng cho đúng môi trường chạy và vị trí server của bạn.

## Kích hoạt công cụ trên giao diện cũ

Khi đã có `mcp.json` trong `.vscode`, hãy nhấn biểu tượng **Play**. Quan sát biểu tượng công cụ ngay phía trên ô nhập trong GitHub Copilot. Số công cụ khả dụng sẽ tăng lên.

## Gọi thử công cụ trên giao diện cũ

Nhập một yêu cầu phù hợp với mô tả của công cụ. Ví dụ, để gọi `add`, hãy thử nhập “add 3 to 20”. Phía trên ô nhập sẽ xuất hiện yêu cầu phê duyệt như hình.

![Giao diện chat cũ yêu cầu cho phép chạy công cụ add.](../../../../../03-GettingStarted/04-vscode/assets/vscode-agent.png)

Chọn chạy công cụ. Với yêu cầu trên, bạn sẽ nhận được kết quả 23.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu Copilot không khởi động được server, kiểm tra xem server đã được biên dịch chưa và đường dẫn tuyệt đối trong cấu hình có trỏ đến `build/index.js` không.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Biến `${workspaceFolder}` trong cấu hình cũ trỏ tới đâu? Đó là thư mục bạn đã mở trong VS Code. Khi dùng biến này, hãy viết phần còn lại của đường dẫn server tính từ thư mục đó.

## Tóm tắt

Copilot hiện hành và cơ chế đăng ký server cũ của VS Code dùng hai định dạng cấu hình khác nhau.

## Học tiếp

[Kênh truyền stdio](../../05-stdio-server/README.md)
