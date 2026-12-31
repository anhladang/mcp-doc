# Thực hành áp dụng chính sách tại gateway bằng Python

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đọc [tổng quan bài học](../../README.md) trước. Bạn sẽ chạy gateway thực thi chính sách, MCP server và dịch vụ mô phỏng nhà cung cấp trên địa chỉ loopback. Hãy quan sát cách client của host đưa thông tin từ yêu cầu vào header, xin thêm quyền, truyền ngữ cảnh truy vết và thử lại an toàn khi mất phản hồi của thao tác ghi.

<a id="prerequisites-and-setup"></a>

## Chuẩn bị và cài đặt

Dùng Python 3.13.17. Trong thư mục này, chạy các lệnh sau.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` để kích hoạt môi trường ảo. Chỉ MCP SDK được cố định ở phiên bản 2.3.0. Bài này còn dùng các gói được cài cùng SDK gồm `mcp-types`, `httpx2`, `uvicorn`, `starlette`, `pydantic`, `pyjwt` và `opentelemetry-api`.

## Chạy ví dụ

```powershell
python -W error client.py
```

Client khởi chạy dịch vụ mô phỏng, MCP server và gateway trên các cổng loopback còn trống. Sau khi chạy hết kịch bản, client in năm dòng JSON. Hãy so sánh với [kết quả mong đợi](../../README.md#run-the-lab).

Muốn giữ các thành phần hoạt động để tự gửi yêu cầu, chạy `python gateway.py --port 8765`. Chương trình in URL gateway và định danh bên cấp token của bài tập, sau đó chạy đến khi bạn nhấn Ctrl+C. Mở terminal thứ hai trong cùng thư mục để tạo token thử nghiệm dành cho gateway này.

```powershell
python -c "import tokens; print(tokens.mint('alice', ['forecast:read'], audience='http://127.0.0.1:8765/mcp'))"
```

Gửi token qua `Authorization: Bearer <token>` kèm các header định tuyến nêu trong bài. Gateway từ chối mọi yêu cầu có header `Origin`, vì vậy hãy dùng client ngoài trình duyệt, chẳng hạn `curl`.

## Các tệp trong thư mục

| Tệp | Nội dung |
| --- | --- |
| `gateway.py` | Gateway thực thi chính sách, hàm hỗ trợ `running_stack()` và cơ chế mô phỏng mất phản hồi. |
| `server.py` | `MCPServer` cung cấp `get_forecast` và `book_slot`, kho `BookingStore` ngăn đặt chỗ trùng khi thử lại cùng thao tác và dịch vụ mô phỏng `ProviderStub`. |
| `client.py` | `HostClient` đồng bộ header, giới hạn số lần xin thêm quyền, truyền ngữ cảnh truy vết và thử lại an toàn. |
| `tokens.py` | Bên cấp token thử nghiệm xử lý token HS256, phân cấp quyền, lấy sự chấp thuận và đổi mã có kiểm tra `iss`. |
| `tracing.py` | Phân tích `traceparent` theo W3C, lọc dữ liệu đi kèm (baggage) và ghi nhật ký các đoạn truy vết (span) trong bộ nhớ. |
| `test_gateway.py` | 44 ca kiểm thử chia theo tiêu chí. |

<a id="verify"></a>

## Kiểm tra kết quả

```powershell
python -W error -m unittest -v test_gateway
```

Cả 44 ca đều phải đạt. Chúng chạy ngoại tuyến và chỉ lắng nghe tại `127.0.0.1` trên các cổng tạm thời. Bạn cũng có thể chạy cùng bộ kiểm thử bằng `python -m pytest -q`.

| Lớp kiểm thử | Tiêu chí |
| --- | --- |
| `RoutingHeaderTests` | `Mcp-Method`, `Mcp-Name` và phiên bản giao thức khớp với thân yêu cầu. `tools/list` không có `Mcp-Name` vẫn hợp lệ. |
| `McpParamTests` | Kiểm tra chú thích `Region` hợp lệ, các chú thích sai và trường hợp header khác thân yêu cầu. |
| `AuthorizationTests` | Phân biệt lỗi bên cấp, đối tượng nhận, thời hạn hoặc chữ ký (401) với thiếu quyền (403). Không dùng header định tuyến để cấp quyền. |
| `StepUpTests` | Yêu cầu bổ sung quyền, xin chấp thuận, hợp nhất tập quyền, thử lại một lần, xử lý từ chối, giới hạn số lần thử và kiểm tra `iss` theo RFC 9207. |
| `TraceTests` | Giữ cùng trace ID và liên kết cha đến tận nhà cung cấp, giữ `tracestate` và loại bỏ dữ liệu nhạy cảm trong baggage. |
| `DroppedResponseTests` | Khi thử lại với request ID mới nhưng cùng khóa thao tác, hệ thống chỉ đặt chỗ một lần. |
| `DemoTests` | Kết quả `client.py` in ra khớp với bài học. |
