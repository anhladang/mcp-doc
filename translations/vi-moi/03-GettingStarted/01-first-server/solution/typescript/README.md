# Chạy MCP server đầu tiên với TypeScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Bạn sẽ học được gì?

Bạn sẽ khởi chạy server rồi kiểm tra công cụ, tài nguyên và mẫu prompt mà server cung cấp.

<a id="prerequisites"></a>

## Chuẩn bị

Cài [Node.js](https://nodejs.org/) 26.14.0 LTS, bao gồm `npm` và `npx`. Hãy dùng phiên bản LTS còn được hỗ trợ.

Ví dụ đi kèm [bài xây dựng server đầu tiên](../../README.md) cung cấp một công cụ cộng hai số, một tài nguyên lời chào và một prompt rà soát mã. Hãy chạy các lệnh dưới đây từ thư mục ví dụ.

## Các khái niệm

Công cụ thực hiện thao tác, tài nguyên cung cấp dữ liệu, còn prompt là mẫu thông điệp có thể dùng lại. Stdio truyền thông điệp MCP qua luồng vào và luồng ra tiêu chuẩn của một tiến trình.

## 1. Cài các gói phụ thuộc

```bash
npm ci
```

## 2. Biên dịch ví dụ

```bash
npm run build
```

Lệnh trên biên dịch `src/index.ts` thành `build/index.js`.

## 3. Chạy ví dụ

```bash
npm start
```

Server dùng stdio nên trong lúc chờ yêu cầu của client trên stdin, terminal sẽ không hiển thị gì. Nhấn `Ctrl+C` để dừng server.

## 4. Kiểm thử

Bạn có thể dừng server ở bước 3 vì Inspector tự khởi chạy một tiến trình server riêng. Chạy lệnh sau để mở giao diện kiểm thử trên web.

```bash
npm run inspector
```

Khi kết nối thành công, hãy thử cả ba tính năng.

- Mở danh sách công cụ rồi gọi `add` với đối số 2 và 4. Kết quả cần chứa số 6.
- Mở phần tài nguyên và mẫu tài nguyên. Chọn `greeting` rồi nhập tên. Lời chào trả về cần có tên bạn vừa nhập.
- Mở phần prompt, chọn `review-code` rồi nhập một đoạn mã. Bạn sẽ nhận được một prompt yêu cầu rà soát đoạn mã đó.

### Kiểm thử bằng dòng lệnh

Inspector là một ứng dụng Node.js. Bạn cũng có thể dùng chế độ CLI để liệt kê công cụ.

```bash
npx @modelcontextprotocol/inspector@2.18.0 --cli node ./build/index.js --protocol-era modern --method tools/list
```

Danh sách cần có `add` với hai đầu vào kiểu số `a` và `b`. Các kết quả minh họa dưới đây có thể kèm thêm siêu dữ liệu khi bạn chạy thử.

```text
{
  "tools": [
    {
      "name": "add",
      "inputSchema": {
        "type": "object",
        "properties": {
          "a": {
            "type": "number"
          },
          "b": {
            "type": "number"
          }
        },
        "required": [
          "a",
          "b"
        ],
        "$schema": "https://json-schema.org/draft/2020-12/schema"
      }
    }
  ]
}
```

Gọi công cụ bằng lệnh sau.

```bash
npx @modelcontextprotocol/inspector@2.18.0 --cli node ./build/index.js --protocol-era modern --method tools/call --tool-name add --tool-arg a=1 b=2
```

Phần văn bản trả về cần chứa `3`, như trong ví dụ dưới đây.

```text
{
  "content": [
    {
      "type": "text",
      "text": "3"
    }
  ]
}
```

Đọc tài nguyên lời chào bằng lệnh sau.

```bash
npx @modelcontextprotocol/inspector@2.18.0 --cli node ./build/index.js --protocol-era modern --method resources/read --uri greeting://Alice
```

Kết quả cần có lời chào tương tự ví dụ dưới đây.

```text
{
  "contents": [
    {
      "uri": "greeting://Alice",
      "text": "Hello, Alice!"
    }
  ]
}
```

> [!TIP]
> Tìm hiểu thêm về [MCP Inspector](https://github.com/modelcontextprotocol/inspector).

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu kho npm của bạn chưa có Inspector 2.18.0, hãy làm theo [hướng dẫn biên dịch từ mã nguồn](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md#build-the-official-cli) để tạo CLI. Bản CLI này hoạt động riêng với giao diện web.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Có cần để server ở bước 3 chạy khi dùng Inspector không? Không. Inspector tự khởi động một server mới.

## Tóm tắt

Server cung cấp một công cụ, một mẫu tài nguyên và một prompt qua stdio.

## Học tiếp

[Xây dựng MCP client đầu tiên](../../../02-client/README.md)
