# Ví dụ: host cơ bản

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Một host tham khảo chạy trên máy, kết nối đến các MCP server hiện hành và hiển thị giao diện công cụ trong iframe sandbox có nguồn riêng. Đây không phải ranh giới bảo mật đủ mức vận hành thực tế cho ứng dụng bất kỳ không đáng tin cậy.

Bạn cũng có thể dùng host này để thử MCP Apps khi phát triển trên máy.

## Bạn sẽ học được gì

Kết nối host với server ứng dụng trên máy và xem nó hiển thị giao diện công cụ ra sao.

## Chuẩn bị

Dùng Node.js 26.14.0 LTS, một trình duyệt và một bản sao đầy đủ của kho mã. Xem [bài MCP Apps](../../../README.md) trước.

## Các tệp chính

- [`index.html`](../../../../../../../03-GettingStarted/15-mcp-apps/ext-apps/examples/basic-host/index.html) / [`src/index.tsx`](../../../../../../../03-GettingStarted/15-mcp-apps/ext-apps/examples/basic-host/src/index.tsx) – host viết bằng React, để chọn công cụ, nhập tham số và quản lý iframe.
- [`sandbox.html`](../../../../../../../03-GettingStarted/15-mcp-apps/ext-apps/examples/basic-host/sandbox.html) / [`src/sandbox.ts`](../../../../../../../03-GettingStarted/15-mcp-apps/ext-apps/examples/basic-host/src/sandbox.ts) – iframe ngoài làm trung gian, kiểm tra và chuyển tiếp thông điệp hai chiều.
- [`src/implementation.ts`](../../../../../../../03-GettingStarted/15-mcp-apps/ext-apps/examples/basic-host/src/implementation.ts) – kết nối server, gọi công cụ và thiết lập AppBridge.

## Bắt đầu

Chạy `npm test` để kiểm tra hồi quy phần giao diện màu sắc bằng Vitest 4, và `npm run build` để kiểm tra kiểu và đóng gói cả hai trang của host. Trước tiên, build và khởi động [server ứng dụng](../../../code/typescript/README.md). Sau đó, từ thư mục này, khởi động host:

```bash
npm ci
npm run start
# Open http://127.0.0.1:8080
```

Mặc định, host kết nối đến `http://127.0.0.1:3001/mcp` bằng discovery cố định ở `2026-07-28`, không dùng SSE và không chuyển về giao thức cũ. Cổng 8080 và 8081 phải còn trống. Các server chỉ lắng nghe trên `127.0.0.1` và từ chối Host, Origin không có trong danh sách. Để dùng endpoint MCP khác, đặt mảng JSON trong `SERVERS`:

```bash
SERVERS='["http://127.0.0.1:1234/mcp"]' npm run start
```

Trong trình duyệt, chọn server và công cụ `get-time` rồi nhấn **Call Tool**. Xem thời gian trả về và giao diện hiển thị. Thời gian thay đổi theo từng lần.

## Kiến trúc

Ví dụ dùng hai lớp iframe để cách ly giao diện:

```text
Host (port 8080)
  └── Outer iframe (port 8081) - sandbox proxy
        └── Inner iframe (srcdoc) - untrusted tool UI
```

**Vì sao cần hai iframe?**

- Iframe ngoài chạy ở nguồn riêng (cổng 8081), ngăn truy cập trực tiếp vào host.
- Iframe trong nhận HTML qua `srcdoc` và bị giới hạn bằng các thuộc tính sandbox.
- Thông điệp đi qua iframe ngoài, nơi kiểm tra rồi chuyển tiếp.

Tách nguồn và giới hạn sandbox giúp giảm khả năng truy cập DOM của host. Trước khi tin nội dung ứng dụng bên ngoài, hãy xem xét việc kiểm tra thông điệp, CSP, các tên miền tài nguyên được phép, phân quyền và cấu hình triển khai.

## Xử lý sự cố

Nếu host không kết nối được, kiểm tra server ứng dụng có chạy tại `http://127.0.0.1:3001/mcp` không và cổng 8080, 8081 có trống không. Nếu giao diện không hiện, xem kết quả công cụ và build lại giao diện của server ứng dụng.

## Tự kiểm tra

Giới hạn của iframe có thay thế việc xem xét bảo mật của ứng dụng không? Không. Cần xem xét cả việc kiểm tra thông điệp, quyền và thiết lập triển khai.

## Tóm tắt

Host kết nối đến MCP server và hiển thị tài nguyên ứng dụng được liên kết.

## Học tiếp

Quay lại [bài MCP Apps](../../../README.md).
