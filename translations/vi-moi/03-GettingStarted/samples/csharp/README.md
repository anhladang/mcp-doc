# Dịch vụ MCP máy tính cơ bản

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) với C# SDK chính thức 2.4.1.

Dịch vụ này cung cấp các phép tính cơ bản qua Model Context Protocol (MCP). Đây là ví dụ đơn giản cho người mới tìm hiểu cách triển khai MCP.

Xem thêm [C# SDK](https://github.com/modelcontextprotocol/csharp-sdk).

## Bạn sẽ học được gì

Kết nối host với một máy tính chạy trên máy và xem kết quả công cụ.

## Chuẩn bị và kiểm thử tự động

Dùng [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15). Từ bản sao đầy đủ của kho mã, theo [hướng dẫn kiểm thử .NET](../../tests/dotnet/README.md) để build ví dụ, chạy kiểm thử đơn vị cho phép tính và kiểm thử nhanh qua stdio chỉ dùng `2026-07-28`. Xem lại [bài server đầu tiên](../../01-first-server/README.md).

SDK xử lý discovery, siêu dữ liệu từng yêu cầu và cấu trúc kết quả. Bài kiểm thử nhanh gọi mọi công cụ và xác nhận chia cho 0 trả về lỗi công cụ.

## Tính năng

Dịch vụ có các khả năng sau:

1. **Các phép tính cơ bản**:
   - Cộng hai số
   - Trừ hai số
   - Nhân hai số
   - Chia hai số (có kiểm tra chia cho 0)

## Cấu hình

Với phiên Copilot mới, theo [bài VS Code](../../04-vscode/README.md) để thêm server **Command (stdio)**. Dùng `dotnet run --project` kèm đường dẫn tuyệt đối đến `03-GettingStarted/samples/csharp/src/calculator.csproj` trong bản sao của bạn. Đặt đường dẫn trong dấu ngoặc kép nếu có khoảng trắng.

Cấu hình do trình soạn thảo quản lý sau đây dành cho môi trường Local đã bị khuyến cáo ngừng dùng. Câu hỏi nhập liệu của nó không chuyển được cho Copilot. Xem [tài liệu cấu hình](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) trước khi dùng lại.

1. **Cấu hình MCP server kiểu cũ**:
   - Mở workspace trong VS Code.
   - Tạo tệp `.vscode/mcp.json` trong thư mục workspace để cấu hình MCP server. Ví dụ:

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
             "${input:repository-root}/03-GettingStarted/samples/csharp/src/calculator.csproj"
           ]
         }
       }
     }
     ```

   - Bạn sẽ được hỏi thư mục gốc của kho GitHub. Lấy bằng lệnh `git rev-parse --show-toplevel`.

## Dùng dịch vụ

Dịch vụ cung cấp các công cụ sau qua giao thức MCP:

- `add(numberA, numberB)`: cộng hai số
- `subtract(numberA, numberB)`: lấy số thứ nhất trừ số thứ hai
- `multiply(numberA, numberB)`: nhân hai số
- `divide(numberA, numberB)`: chia số thứ nhất cho số thứ hai (có kiểm tra số 0)
- `is_prime(number)`: kiểm tra số nguyên tố

## Thử với GitHub Copilot Chat trong VS Code

1. Gửi thử yêu cầu đến dịch vụ. Ví dụ, bạn có thể hỏi:
   - "Add 5 and 3"
   - "Subtract 10 from 4"
   - "Multiply 6 and 7"
   - "Divide 8 by 2"
   - "Is 37854 prime?"
2. Chọn các công cụ của server máy tính đã cấu hình trong Copilot. Xem chi tiết và kết quả lời gọi để xác nhận công cụ đã chạy.

## Phiên bản container

Cách trên phù hợp khi bạn đã cài .NET SDK và đủ các gói phụ thuộc. Nếu muốn chia sẻ hoặc chạy ở môi trường khác, bạn có thể dùng phiên bản container.

1. Khởi động Docker và kiểm tra nó đang chạy.
1. Trong terminal, vào thư mục `03-GettingStarted\samples\csharp\src`
1. Build Docker image trên máy cho dịch vụ:
   ```bash
   docker build -t mcp-calculator .
   ``` 

Đưa image lên registry là tùy chọn, cần có registry và quyền phù hợp. Ví dụ chạy trên máy không cần tải lên.

## Dùng phiên bản Docker với cấu hình kiểu cũ

Ví dụ `servers` và `envFile` sau do trình soạn thảo quản lý, không phải cấu hình gốc của Copilot. Với phiên Copilot mới, hãy thêm lệnh `docker run --rm -i mcp-calculator` bằng **MCP: Add Server**.

1. Trong tệp `.vscode/mcp.json`, thay cấu hình server bằng:
   ```json
    {
      "servers": {
        "mcp-calculator": {
          "command": "docker",
          "args": [
            "run",
            "--rm",
            "-i",
            "mcp-calculator"
          ],
          "envFile": "",
          "env": {}
        }
      }
    }
   ```
   Cờ `--rm` xóa container sau khi dừng, còn `-i` giữ luồng vào mở để nhận thông điệp MCP. Đối số cuối là image trên máy.

## Thử phiên bản Docker

Với cấu hình kiểu cũ, khởi động server bằng nút **Start** của nó. Trong phiên Copilot, dùng lệnh đã cấu hình. Sau đó yêu cầu máy tính thực hiện một phép tính và xem kết quả công cụ.

## Xử lý sự cố

Nếu server không khởi động, kiểm tra đường dẫn dự án và .NET SDK đang chọn. Với container, kiểm tra Docker đang chạy và image đã build thành công.

## Tự kiểm tra

Vì sao lệnh Docker dùng `-i`? Để giữ luồng vào tiêu chuẩn mở cho thông điệp MCP.

## Tóm tắt

Máy tính chạy trên máy cung cấp công cụ tính toán và kiểm tra số nguyên tố qua stdio.

## Học tiếp

Tiếp tục với [client đầu tiên](../../02-client/README.md).
