# Thực hành áp dụng chính sách tại gateway bằng TypeScript

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bản chuyển từ [môi trường mô phỏng Python](../python/README.md) dùng TypeScript SDK 2.4.0 dạng mô-đun (`@modelcontextprotocol/client` và `@modelcontextprotocol/server`). Bản này chỉ có bộ kiểm thử, không kèm tập lệnh chạy minh họa từng bước. Hãy đọc [tổng quan bài học](../../README.md) trước.

<a id="prerequisites-and-setup"></a>

## Chuẩn bị và cài đặt

Dùng Node.js 26.14.0. Trong thư mục này, chạy lệnh sau.

```powershell
npm ci
```

Lệnh `npm ci` cài đúng các phiên bản trong `package-lock.json`. Các gói SDK được cố định ở phiên bản 2.4.0. Bài tập còn dùng `jose` để ký và kiểm tra token thử nghiệm, cùng `zod` để mô tả lược đồ đầu vào của công cụ.

<a id="verify"></a>

## Kiểm tra kết quả

```powershell
npm test
npm run build
```

Kết quả mong đợi là `tests 27`, `pass 27` và `fail 0`. Lệnh `npm run build` kiểm tra kiểu ở chế độ strict cho cả mã nguồn lẫn mã kiểm thử rồi ghi kết quả vào `dist/`.

Bộ kiểm thử chạy ngoại tuyến. Chỉ gateway lắng nghe tại một cổng loopback do hệ điều hành chọn. Gateway gọi MCP server và dịch vụ mô phỏng nhà cung cấp ngay trong tiến trình nên hai thành phần này không cần mở cổng riêng.

| Nhóm kiểm thử | Tiêu chí |
| --- | --- |
| "routing headers must match the body" | `Mcp-Method`, `Mcp-Name` và phiên bản giao thức khớp với thân yêu cầu. `tools/list` không có `Mcp-Name` vẫn hợp lệ. |
| "Mcp-Param-Region mirrors the annotated region argument" | Client của SDK đưa giá trị `Region` vào header. Hệ thống từ chối chú thích không hợp lệ hoặc giá trị header khác với thân yêu cầu. |
| "authorization comes from the token, never from headers" | Danh tính chỉ được xác định từ token. Phân biệt sai bên cấp, sai đối tượng nhận hoặc hết hạn (401) với thiếu quyền (403). |
| "step-up authorization" | Yêu cầu bổ sung quyền, xin chấp thuận, hợp nhất tập quyền, thử lại một lần, xử lý từ chối, giới hạn số lần thử và kiểm tra `iss` theo RFC 9207. |
| "W3C trace context crosses the MCP hop" | Giữ trace ID, tạo span ID mới, giữ `tracestate` và loại bỏ dữ liệu nhạy cảm trong baggage. |
| "a dropped response is retried without a second side effect" | Khi thử lại với request ID mới nhưng cùng khóa thao tác, hệ thống chỉ đặt chỗ một lần. |

Xem [bảng đối chiếu tiêu chí và tên từng ca kiểm thử](../../README.md#verify-the-behavior) trong bài học.

## Các tệp trong thư mục

| Tệp | Nội dung |
| --- | --- |
| `src/gateway.ts` | Gateway thực thi chính sách, hàm `startStack()` và cơ chế mô phỏng mất phản hồi. |
| `src/mcpParams.ts` | Quét chú thích `x-mcp-header`, mã hóa `Mcp-Param-*` và đối chiếu header với thân yêu cầu. |
| `src/server.ts` | `McpServer` cung cấp `get_forecast` và `book_slot`, kho `BookingStore` ngăn đặt chỗ trùng khi thử lại cùng thao tác và dịch vụ mô phỏng `ProviderStub`. |
| `src/client.ts` | `HostClient` đồng bộ header, giới hạn số lần xin thêm quyền, truyền ngữ cảnh truy vết và thử lại an toàn. |
| `src/tokens.ts` | Bên cấp token thử nghiệm xử lý token HS256, phân cấp quyền, lấy sự chấp thuận và đổi mã có kiểm tra `iss`. |
| `src/tracing.ts` | Phân tích `traceparent` theo W3C, lọc dữ liệu đi kèm (baggage) và ghi nhật ký các đoạn truy vết (span) trong bộ nhớ. |
| `test/gateway.test.ts` | 27 ca kiểm thử `node:test` chạy qua `tsx`. |

## Khác biệt so với bản Python

- Khi gặp chú thích `x-mcp-header` không hợp lệ, TypeScript SDK 2.4.0 ghi cảnh báo nhưng vẫn đăng ký công cụ. Python phát sinh ngoại lệ `InvalidSignature`. Vì vậy, gateway dùng kết quả quét chú thích riêng của `src/mcpParams.ts`.
- SDK không cung cấp API công khai cho các bước kiểm tra header định tuyến, nên `src/gateway.ts` tự kiểm tra `Mcp-Method`, `Mcp-Name` và phiên bản giao thức.
- Chỉ bộ kiểm thử Python kiểm tra URI của `resources/read`, việc từ chối `Origin` và GET, cùng trường hợp đặt chỗ hai lần do dùng khóa mới. Gateway TypeScript cũng từ chối yêu cầu có `Origin` và phương thức khác POST, nhưng các ca kiểm thử TypeScript chưa chạy qua hai nhánh này.
