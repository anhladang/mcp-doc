# Thu thập thông tin qua nhiều lượt với TypeScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Tìm hiểu các hàm hỗ trợ elicitation có kiểu, trạng thái có chữ ký, câu trả lời rõ ràng của người dùng và lần gửi lại với ID mới. Đọc phần [ranh giới về danh tính và phát lại](../../README.md#protect-continuation-state).

## Chuẩn bị và thiết lập

Dùng Node.js 26.14.0 và Python 3.13.17 để chạy bộ kiểm thử chỉ dùng thư viện chuẩn. Trong thư mục này:

```powershell
npm ci
npm run build
```

Các gói client/server/core cố định ở 2.4.0, Node adapter ở 2.1.2, Zod ở 4.6.7 và TypeScript ở 6.0.3. Phiên bản SDK tách gói tối thiểu là 2.0.0, ví dụ dùng bản mới hơn theo mục tiêu của kho mã.

Phần ghi đè `cross-spawn` cố định ở commit phát hành 7.1.1 của dự án gốc là `f408280b07671b1c24d22c7282259016da80403a`, theo quy ước của kho mã về bản đã vá cho gói khởi chạy tiến trình trên Windows. npm kiểm tra tính toàn vẹn theo lockfile, không cần bỏ qua TLS.

## Chạy

```powershell
npm run client
```

Bạn sẽ thấy `input_required: original request has ended`. Gõ `brief` khi được hỏi. Mảng nội dung `complete:` chứa `brief note about MCP`. Thử lại với `decline` hoặc `cancel`, sẽ nhận kết quả lỗi và không có ghi chú.

Với HTTP, giữ server này chạy:

```powershell
npm start -- --http
```

Trong terminal khác:

```powershell
npm run client -- --url http://127.0.0.1:8018/mcp
```

Cách tương tác giống như trên. Dừng server bằng Ctrl+C.

## Kiểm chứng

```powershell
npm test
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/list node build\server.js
```

Kết quả mong đợi: năm bài kiểm thử đạt và công cụ `preview_note`. Bộ kiểm thử tự khởi động và dừng server. Inspector kiểm tra discovery, còn bài kiểm thử dùng client SDK chạy trọn các lượt. Xem [nguồn API và bằng chứng](../../README.md#source-provenance).
