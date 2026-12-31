# Thực hành xây dựng MCP server bằng JavaScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là một trong các ví dụ của [bài ứng dụng thực tế](../../README.md). Bạn cần khoảng 60–120 phút cho bài học, chưa kể thời gian thiết lập và tải xuống. Bạn nên biết JavaScript cơ bản và hiểu công cụ MCP là gì. Hãy dùng Node.js `26.14.0`, gói `@modelcontextprotocol/server` và client kiểm thử cùng phiên bản `2.4.0`, cùng với Zod `4.6.7`.

Bạn sẽ chạy server, gọi công cụ, đọc tài nguyên và xác định phản hồi nào được mô phỏng. SDK cung cấp thư viện để xây dựng server. Mẫu URI mô tả các địa chỉ có phần thay đổi theo tham số. Lược đồ giúp kiểm tra xem đối số truyền vào công cụ có đúng cấu trúc hay không. Chương trình phát sự kiện giám sát để ghi lại những gì đã diễn ra.

Tệp [index.js](../../../../../04-PracticalImplementation/samples/javascript/index.js) minh họa công cụ sinh văn bản, mẫu tài nguyên `search://{query}`, kiểm tra lược đồ và sự kiện giám sát trên máy. Với `demo-model`, chương trình mô phỏng cả phản hồi, số token lẫn độ trễ. Token là đơn vị văn bản mà mô hình xử lý. Số token ở đây không phản ánh mức sử dụng thật. Ví dụ không gọi dịch vụ AI hay tìm kiếm bên ngoài và cũng chưa minh họa cách sinh văn bản theo luồng.

<a id="install-and-run"></a>

## Cài đặt và chạy

Trong thư mục ví dụ, chạy các lệnh sau.

```powershell
npm ci
npm start
```

Server chờ client gửi thông điệp qua luồng vào và ra tiêu chuẩn (stdio). Đừng nhập lệnh shell vào đó. Nhật ký được ghi vào luồng lỗi chuẩn (stderr). Luồng ra chuẩn (stdout) chỉ dành cho thông điệp MCP.

Nhấn Ctrl+C để dừng server. Nếu muốn thử mà không cần Inspector, hãy dừng server rồi chạy bộ kiểm thử bên dưới. Bộ kiểm thử tự khởi chạy server riêng.

Ví dụ dùng `registerTool` và `registerResource` của SDK để đăng ký tính năng. Hàm `serveStdio` bắt đầu giao tiếp theo giao thức hiện hành và từ chối cách mở kết nối cũ. Chỉ liệt kê phiên bản hỗ trợ chưa quyết định được cách gửi thông điệp.

## Chạy bộ kiểm thử giao thức dùng chung

Bộ kiểm thử khởi chạy cả server JavaScript và bản TypeScript đã biên dịch.

```powershell
npm ci
Push-Location ..\typescript
npm ci
npm run build
Pop-Location
npm test
```

Qua bước discovery, client biết được server hỗ trợ những gì. Bốn ca kiểm thử dùng SDK chính thức và thông điệp stdio gốc để kiểm tra các nội dung sau.

- Tra cứu khả năng của server, liệt kê công cụ nhất quán và gọi công cụ sinh văn bản.
- Từ chối đầu vào chỉ định mô hình không hợp lệ, xử lý mẫu URI và đọc tài nguyên.
- Kiểm tra siêu dữ liệu của yêu cầu và chỉ dẫn về việc lưu, dùng lại kết quả trong bộ nhớ đệm.
- Từ chối phiên bản không hỗ trợ và xác nhận không có bước bắt tay cũ.

Cả bốn ca đều phải đạt. Nếu `npm ci` thất bại, hãy kiểm tra phiên bản Node.js và kết nối với kho gói. Nếu thiếu bản TypeScript đã biên dịch, hãy cài đặt và biên dịch lại bản đó trước khi chạy `npm test`.

## Kiểm tra bằng Inspector

Làm theo [hướng dẫn thiết lập Inspector CLI](../../README.md#inspector-cli-setup) rồi chạy lệnh trong thư mục ví dụ.

```powershell
node $env:INSPECTOR_CLI node index.js `
  --method tools/list --protocol-era modern --connect-timeout 15000
node $env:INSPECTOR_CLI node index.js `
  --method tools/call --tool-name completion --protocol-era modern `
  --tool-arg model=demo-model prompt=Hello
```

Nếu không chọn rõ chế độ hiện đại, lệnh Inspector chạy trực tiếp sẽ mặc định dùng giao thức cũ. Ví dụ chỉ tin cậy tiến trình trên máy khởi chạy server. Server không lắng nghe kết nối từ xa và không triển khai OAuth, cơ chế cấp quyền truy cập dịch vụ.

## Tự kiểm tra và học tiếp

Tìm chỗ đăng ký `completion` trong [index.js](../../../../../04-PracticalImplementation/samples/javascript/index.js). Khi không gọi mô hình thật, công cụ trả về gì?

Server thực sự kiểm tra đầu vào và cung cấp mẫu URI tài nguyên. Cả phản hồi sinh văn bản lẫn kết quả tìm kiếm đều là dữ liệu mô phỏng. Quay lại [bài tập chính](../../README.md#exercise) hoặc thử [phân trang](../../pagination/README.md).
