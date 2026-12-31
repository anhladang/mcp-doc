# Bài tập: ứng dụng oẳn tù tì

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là mã khởi đầu dùng stdio, không phải bộ tệp để chép đè lên dự án khác.

## Bạn sẽ học được gì

Mở rộng cách trình bày kết quả công cụ trong một MCP App.

## Chuẩn bị

Xem [bài MCP Apps](../../README.md), dùng Node.js 26.14.0 LTS và một bản sao đầy đủ của kho mã.

## Build và chạy

Từ thư mục này:

```sh
cd my-app
npm ci
npm run build
```

Từ `my-app`, cấu hình một host hỗ trợ giao thức mới và MCP Apps để khởi động server bằng `node --import tsx main.ts`, hoặc dùng Inspector để khởi động và gọi:

```sh
npx @modelcontextprotocol/inspector@2.18.0 --cli node --import tsx main.ts \
  --protocol-era modern --method tools/call --tool-name play-rps \
  --tool-arg choice=rock
```

Kết quả báo thắng, thua hoặc hòa. Lựa chọn của server là ngẫu nhiên. Host hoặc Inspector tự khởi động server qua luồng vào và ra tiêu chuẩn (stdio), nên không cần chạy riêng `npm start` cho kết nối này.

## Mở rộng ứng dụng

Công cụ `play-rps` liên kết đến tài nguyên `ui://get-time/mcp-app.html` đã đóng gói. Mở rộng phần trình bày kết quả trong `src/mcp-app.ts` rồi build lại. Dùng [ví dụ HTTP hoàn chỉnh](../../code/typescript/README.md) nếu muốn kết nối host chạy trong trình duyệt đi kèm thay vì cấu hình host stdio trên máy.

## Xử lý sự cố

Nếu tài nguyên giao diện không tải được, build lại từ `my-app` để tạo tệp HTML. Nếu không cài được Inspector từ registry, xem [cách build từ mã nguồn](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md).

## Tự kiểm tra

Mã khởi đầu stdio này có kèm host trong trình duyệt không? Không. Dùng ví dụ HTTP ở trên cùng host của nó để thử trong trình duyệt.

## Tóm tắt

Host hiển thị tài nguyên ứng dụng liên kết với công cụ `play-rps`.

## Học tiếp

So sánh phần bạn làm với [ví dụ HTTP hoàn chỉnh](../../code/typescript/README.md).
