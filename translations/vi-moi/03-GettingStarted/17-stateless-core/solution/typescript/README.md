# Lõi không lưu trạng thái với TypeScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Tìm hiểu cách thỏa thuận theo giao thức mới, siêu dữ liệu trong từng lời gọi, mã tham chiếu tường minh và định tuyến luân phiên. Đọc [bài học và cảnh báo về danh tính chỉ dùng trên máy](../../README.md) trước khi chạy chế độ HTTP.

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

Client thử một server STDIO thật, tự thỏa thuận nhưng chỉ chấp nhận giao thức mới. Kết quả mong đợi: discovery, tên hai công cụ và một kết quả chứa `guide`.

Với HTTP, giữ server này chạy:

```powershell
npm start -- --http
```

Trong terminal khác:

```powershell
npm run client -- --url http://127.0.0.1:8017/mcp
```

Kết quả phải có `guide`. Bài kiểm thử xác nhận bản sao trả lời khác với bản sao đã tạo giỏ. Dừng server bằng Ctrl+C.

## Kiểm chứng

```powershell
npm test
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/list node build\server.js
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/call --tool-name create_basket node build\server.js
```

Kết quả mong đợi: năm bài của `test_protocol.py` đạt, một bài của `test_transcript.py` dùng chung đạt và hai công cụ được liệt kê. Bộ kiểm thử tự khởi động và dừng server. Nguồn API và giới hạn của bằng chứng nằm trong [bài học](../../README.md#inspector-and-source-provenance).

## Vì sao server bọc thêm kênh stdio

Đặc tả nói server **PHẢI** (MUST) trả `UnsupportedProtocolVersionError` (`-32022`) cho yêu cầu có phiên bản giao thức mà nó không triển khai, và chấp nhận hay từ chối từng yêu cầu một cách độc lập ([Thỏa thuận phiên bản giao thức](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)). `serveStdio` của SDK 2.4.0 chỉ kiểm tra phiên bản khi kết nối vừa mở. Sau yêu cầu đầu tiên theo giao thức mới, nó cho các yêu cầu sau đi qua mà không kiểm tra.

Vì vậy, `server.ts` truyền cho `serveStdio` một kênh truyền nhỏ tên `VersionCheckedStdio`. Kênh này trả `-32022` cho mọi yêu cầu khai phiên bản không được hỗ trợ và chuyển tiếp phần còn lại. Nếu thiếu nó, bước `unsupported-version` trong bản ghi trao đổi dùng chung sẽ thất bại. Phần xử lý HTTP đã kiểm tra mọi yêu cầu nên không cần lớp bọc. Chi tiết có trong [thẻ chuyển đổi TypeScript](../../../20-migrate-legacy-peer/cards/typescript.md#known-issue-sdk-240-stdio-checks-the-version-only-while-opening).
