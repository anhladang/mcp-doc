# Server stdio với TypeScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bạn sẽ chạy một MCP server trên máy. Host khởi chạy server dưới dạng tiến trình con và trao đổi các yêu cầu, phản hồi JSON-RPC có cấu trúc qua luồng vào và ra tiêu chuẩn (stdio).

## Bạn sẽ học được gì?

Tìm và gọi công cụ qua stdio.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng Node.js 26.14.0 LTS và SDK dạng mô-đun 2.4.0. Ví dụ này đi kèm [bài học về stdio](../../README.md).

## Thiết lập và chạy

Chạy lệnh sau trong thư mục ví dụ.

```sh
npm ci
npm run build
npm run inspector
```

Trong Inspector, chọn chế độ giao thức hiện đại (modern). Nếu chỉ muốn kiểm tra qua dòng lệnh, dùng lệnh dưới đây.

```sh
npx @modelcontextprotocol/inspector@2.18.0 --cli node build/index.js --protocol-era modern --method tools/list
```

Danh sách cần có `add`, `multiply`, `get_greeting` và `get_server_info`. Ví dụ, khi gọi `add` với `a` bằng `2` và `b` bằng `3`, bạn sẽ nhận được `2 + 3 = 5`.

Nếu kho gói chưa có Inspector 2.18.0, hãy làm theo [hướng dẫn biên dịch từ mã nguồn](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md#build-the-official-cli) để dùng bản chỉ có CLI.

Hãy gọi thử `add(a,b)`, `multiply(a,b)`, `get_greeting(name)` và `get_server_info()`.

`serveStdio(createServer)` xử lý bước khám phá tính năng và thông tin kèm theo từng yêu cầu. SDK thêm trường `resultType` và các trường về bộ nhớ đệm để cho biết kết quả đã đầy đủ chưa và có thể dùng lại thế nào. Bên gọi không cần khởi tạo phiên MCP. Khi khởi động, server ghi thông tin chẩn đoán vào stderr và giữ stdout cho thông điệp MCP.

Lệnh `npm start` chờ thông điệp JSON-RPC mà không mở cổng HTTP. Thông thường host tự khởi động tiến trình này. Hãy chọn host hỗ trợ discovery theo `2026-07-28` và chỉ định rõ phiên bản đó, vì phiên bản mặc định của SDK có thể khác.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu Inspector không khởi động được server, hãy kiểm tra xem `npm ci` và `npm run build` đã thành công trong thư mục này chưa rồi thử lại.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

`npm start` có mở cổng HTTP không? Không. Server chờ thông điệp qua stdio.

## Tóm tắt

Host khởi chạy server dưới dạng tiến trình con để trao đổi thông điệp qua stdio.

## Học tiếp

[Streamable HTTP](../../../06-http-streaming/README.md)
