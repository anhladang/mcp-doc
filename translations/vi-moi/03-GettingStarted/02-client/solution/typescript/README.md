# Chạy MCP client với TypeScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Bạn sẽ học được gì?

Bạn sẽ dùng client để khởi động server trên máy, lấy một mẫu prompt, đọc tài nguyên và gọi công cụ.

<a id="prerequisites"></a>

## Chuẩn bị

Cài [Node.js](https://nodejs.org/) 26.14.0 LTS. Hãy dùng một bản LTS còn được hỗ trợ. Ví dụ này đi kèm [bài tạo client](../../README.md). Chạy các lệnh dưới đây từ thư mục ví dụ.

## 1. Cài các gói phụ thuộc

```bash
npm ci
```

## 2. Biên dịch ví dụ

```bash
npm run build
```

Lệnh trên biên dịch cả server (`src/index.ts`) và client (`src/client.ts`) vào thư mục `build/`.

## 3. Chạy client

```sh
npm run client
```

Client tự khởi động server và giao tiếp qua luồng vào và ra tiêu chuẩn (stdio). Bạn không cần mở terminal riêng cho server. Client lấy một prompt (mẫu thông điệp dùng lại được), liệt kê các mẫu URI tài nguyên, đọc tài nguyên `greeting://hello`, gọi công cụ `add` rồi thoát.

Kết quả sẽ tương tự ví dụ sau.

```text
Prompt:  {
  type: 'text',
  text: 'Please review this code:\n\nconsole.log("hello");'
}
Resource template:  greeting
Resource:  Hello, hello!
Tool result:  { content: [ { type: 'text', text: '9' } ] }
```

Kết quả công cụ có thể kèm thêm siêu dữ liệu.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client không tìm thấy server, hãy chạy lần lượt `npm ci` và `npm run build` trong thư mục này. Client sẽ tự khởi chạy `build/index.js`.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Bạn có cần mở terminal khác để chạy server không? Không. Client tự khởi động server dùng stdio.

## Tóm tắt

Client khởi động server, sử dụng prompt, tài nguyên và công cụ rồi đóng server.

## Học tiếp

[Tích hợp LLM vào client](../../../03-llm-client/README.md)
