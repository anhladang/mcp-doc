# Dùng MCP client TypeScript với mô hình ngôn ngữ lớn

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Bạn sẽ học được gì?

Client lấy danh sách công cụ của MCP server, chuyển các định nghĩa công cụ cho mô hình ngôn ngữ lớn (LLM) của nhà cung cấp rồi gọi công cụ mà mô hình chọn.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng [Node.js](https://nodejs.org/) 26.14.0 LTS và một mô hình đã triển khai trong Microsoft Foundry (Azure OpenAI). Hãy dùng bản Node.js LTS còn được hỗ trợ. Chạy lệnh từ thư mục này. Mỗi yêu cầu gửi đến dịch vụ có thể phát sinh phí.

## 1. Cài các gói phụ thuộc

```bash
npm ci
```

## 2. Cấu hình Microsoft Foundry

Để kiểm thử ngoại tuyến, chạy `npm test`. Lệnh này biên dịch ví dụ, mô phỏng endpoint của mô hình trên localhost rồi kiểm tra bước phê duyệt và việc từ chối khi không có đầu vào tương tác. Bài kiểm thử này chưa xác minh bản triển khai thật trên Microsoft Foundry.

Để chạy với dịch vụ thật, triển khai một mô hình còn hoạt động như `gpt-5.1` trong Microsoft Foundry rồi đặt các biến sau.

```bash
export AZURE_OPENAI_ENDPOINT="https://<resource-name>.openai.azure.com"
export AZURE_OPENAI_API_KEY="<api-key>"
export AZURE_OPENAI_DEPLOYMENT="gpt-5.1"
```

Với PowerShell, đặt các giá trị tương ứng như sau.

```powershell
$env:AZURE_OPENAI_ENDPOINT = "https://<resource-name>.openai.azure.com"
$env:AZURE_OPENAI_API_KEY = "<api-key>"
$env:AZURE_OPENAI_DEPLOYMENT = "gpt-5.1"
```

Thay các giá trị mẫu bằng thông tin của bạn. `AZURE_OPENAI_DEPLOYMENT` là tên bản triển khai, có thể khác với tên mô hình. Không commit khóa vào kho mã.

Nhà cung cấp nhận prompt và mô tả công cụ. Hãy xem chính sách xử lý dữ liệu của họ và chỉ dùng ví dụ không nhạy cảm.

## 3. Biên dịch ví dụ

```bash
npm run build
```

## 4. Chạy client

```sh
npm run client
```

Client khởi động server (`build/index.js`), giao tiếp qua luồng vào và luồng ra tiêu chuẩn (stdio) rồi thoát khi hoàn tất.

Nếu mô hình chọn công cụ, hãy kiểm tra tên và đối số rồi nhập `y` nếu đồng ý. Client sẽ không gọi công cụ nếu bạn từ chối hoặc không có đầu vào tương tác. Mô hình cũng có thể trả lời mà không chọn công cụ nào.

Kết quả có thể tương tự ví dụ sau.

```text
MCPClient started on stdin/stdout
Asking server for available tools
Querying LLM:  What is the sum of 2 and 3?
Making tool call
Approve tool call {"tool":"add","arguments":{"a":2,"b":3}}? [y/N] y
Tool result:  { content: [ { type: 'text', text: '5' } ] }
```

Client chỉ in kết quả công cụ, không gửi lại cho mô hình để tạo câu trả lời cuối cùng. Nhật ký chứa cả đối số và kết quả. Hãy dùng dữ liệu không nhạy cảm và đọc lại nhật ký trước khi chia sẻ.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client báo thiếu `AZURE_OPENAI_ENDPOINT` và `AZURE_OPENAI_API_KEY`, hãy đặt cả hai biến trong terminal đang chạy client. Nếu không tìm thấy bản triển khai, hãy đối chiếu endpoint và `AZURE_OPENAI_DEPLOYMENT` với cấu hình trên Foundry.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Kiểm thử ngoại tuyến có chứng minh bản triển khai Foundry hoạt động không? Không. Nó chỉ mô phỏng endpoint và không kiểm tra quyền truy cập đám mây.

## Tóm tắt

Mô hình chọn công cụ. MCP client thực hiện lời gọi khi được bạn phê duyệt.

## Học tiếp

[Sử dụng server trong VS Code](../../../04-vscode/README.md)
