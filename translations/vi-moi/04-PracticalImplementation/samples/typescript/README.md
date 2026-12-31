# Thực hành xây dựng MCP server bằng TypeScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là một trong các ví dụ của [bài ứng dụng thực tế](../../README.md). Dành khoảng 60–120 phút cho bài học, chưa kể thời gian thiết lập và tải xuống. Bạn cần biết TypeScript cơ bản và hiểu công cụ MCP là gì. Hãy dùng Node.js `26.14.0`, `@modelcontextprotocol/server` `2.4.0` và Zod `4.6.7`.

Bạn sẽ biên dịch và chạy server, thử gọi công cụ có khai báo kiểu, đọc tài nguyên và xác định phản hồi nào được mô phỏng. SDK cung cấp thư viện để xây dựng server. Mẫu URI mô tả địa chỉ có phần thay đổi theo tham số. Khi có lời gọi, server kiểm tra kiểu dữ liệu của các đối số. Chương trình cũng phát sự kiện giám sát để ghi lại những gì xảy ra.

Tệp [src/index.ts](../../../../../04-PracticalImplementation/samples/typescript/src/index.ts) minh họa cách đăng ký công cụ có khai báo kiểu, kiểm tra dữ liệu, phát sự kiện giám sát và dùng mẫu tài nguyên `test://{query}`. Vì cả phản hồi sinh văn bản của `demo-model` lẫn kết quả tìm kiếm đều được mô phỏng, bạn không cần thông tin xác thực của nhà cung cấp. Dù công cụ có các tùy chọn sinh văn bản, ví dụ chưa thực hiện việc gọi mô hình hay truyền kết quả theo luồng.

## Cài đặt, biên dịch và chạy

Trong thư mục ví dụ, chạy các lệnh sau.

```powershell
npm ci
npm run build
npm start
```

Server chờ client gửi thông điệp qua luồng vào và ra tiêu chuẩn (stdio). Hàm `serveStdio` khởi động giao tiếp theo giao thức hiện hành và từ chối cách mở kết nối cũ. Nhật ký được ghi vào luồng lỗi chuẩn (stderr) để dành riêng luồng ra chuẩn (stdout) cho thông điệp MCP.

Nhấn Ctrl+C để dừng server. Nếu muốn thử mà không cần Inspector, hãy dừng server rồi chạy bộ kiểm thử dùng chung bên dưới. Bộ kiểm thử sẽ tự khởi chạy server riêng.

## Kiểm thử cả hai bản triển khai trên Node.js

Bộ kiểm thử nằm trong [../javascript/protocol.test.mjs](../../../../../04-PracticalImplementation/samples/javascript/protocol.test.mjs). Hãy cài cả gói client mà bộ kiểm thử cần.

```powershell
Push-Location ..\javascript
npm ci
Pop-Location
npm ci
npm run build
npm test
```

Bốn ca kiểm thử khởi chạy cả hai server. Client tìm hiểu các tính năng của server qua discovery, gọi công cụ, truy cập tài nguyên rồi thử chỉ định mô hình không hợp lệ và phiên bản giao thức không được hỗ trợ. Bộ kiểm thử cũng kiểm tra siêu dữ liệu của kết quả và bộ nhớ đệm để xác định có được lưu và dùng lại kết quả hay không.

Cả bốn ca đều phải đạt. Nếu thiếu gói phụ thuộc, kiểm tra xem `npm ci` đã chạy thành công ở cả hai thư mục chưa. Nếu chưa có bản biên dịch, chạy lại `npm run build` trong thư mục này.

## Kiểm tra server đã biên dịch

Làm theo [hướng dẫn thiết lập Inspector CLI](../../README.md#inspector-cli-setup) rồi chạy lệnh sau.

```powershell
node $env:INSPECTOR_CLI node build\index.js `
  --method tools/list --protocol-era modern --connect-timeout 15000
node $env:INSPECTOR_CLI node build\index.js `
  --method tools/call --tool-name completion --protocol-era modern `
  --tool-arg model=demo-model prompt=Hello
```

Ví dụ không lắng nghe kết nối HTTP và không triển khai OAuth, cơ chế cấp quyền truy cập dịch vụ. Đừng đưa kênh giao tiếp với tiến trình con này lên mạng dưới dạng dịch vụ cho phép truy cập mà không cần xác thực.

## Tự kiểm tra và học tiếp

Tìm chỗ đăng ký công cụ `completion` có khai báo kiểu trong [src/index.ts](../../../../../04-PracticalImplementation/samples/typescript/src/index.ts). Khi không gọi mô hình thật, công cụ trả về gì?

Server đăng ký công cụ có khai báo kiểu và kiểm tra đầu vào. Kết quả sinh văn bản và nội dung tài nguyên đều được mô phỏng ngay trên máy. Quay lại [bài tập chính](../../README.md#exercise) hoặc thử [phân trang](../../pagination/README.md).
