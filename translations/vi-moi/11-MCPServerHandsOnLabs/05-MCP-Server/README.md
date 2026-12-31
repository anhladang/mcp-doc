# Triển khai MCP server

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). [Mã nguồn dùng chung](../../../../11-MCPServerHandsOnLabs/solution/server.py) dùng lớp mức cao `MCPServer` của SDK chính thức. Dành 45–90 phút, chưa tính thiết lập. Học xong [bài 04](../04-Database/README.md) và cấu hình tài khoản cơ sở dữ liệu bị giới hạn để chạy client thật. Kiểm thử giao thức ngoại tuyến chỉ cần [thiết lập trên máy](../solution/README.md#run-without-external-services).

## Mục tiêu bài học

- Xây dựng MCP server có tổ chức bằng SDK chính thức hiện hành.
- Tích hợp kết nối dùng chung và xử lý lỗi rõ ràng.
- Tạo công cụ xem lược đồ và chạy truy vấn.
- Giới hạn ngữ cảnh RLS trong một thao tác.
- Thêm kiểm tra sức khỏe và khả năng quan sát.
- Kiểm thử trên máy và kết nối host VS Code tương thích.

## Đọc nơi lắp ghép ứng dụng

[Hàm tạo server](../../../../11-MCPServerHandsOnLabs/solution/server.py) nhận một `Repository`, một `Embedder` và một `Principal` đáng tin. Nó đăng ký năm công cụ theo thứ tự ổn định. Hàm `main` khi chạy thật tạo các phụ thuộc đó trong vòng đời của SDK; kiểm thử thay các ranh giới bên ngoài nhưng vẫn dùng bộ định tuyến SDK thật.

Hai dòng import chính, lấy từ mã nguồn đã kiểm thử:

```python
from mcp import types
from mcp.server.mcpserver import Context, MCPServer
```

`Context` có phạm vi theo yêu cầu. Nó cung cấp siêu dữ liệu giao thức hiện hành và các câu trả lời MRTR. Đó không phải nơi giữ lựa chọn người dùng/cửa hàng cho lời gọi sau, và các hàm gửi thông báo nhật ký của nó đã bị khuyến cáo ngừng dùng trong 2026-07-28; hãy ghi nhật ký ra stderr qua module `logging` của Python.

`dependencies` trong [retail.py](../../../../11-MCPServerHandsOnLabs/solution/retail.py) mở và đóng nhóm kết nối asyncpg, thông tin xác thực Entra và HTTP client. Khi khởi động, nó từ chối role superuser và `BYPASSRLS`. Làm theo [bài 04](../04-Database/README.md) để bảo đảm role cũng không phải chủ sở hữu và chỉ có quyền dự kiến.

## Discovery trước khi gọi công cụ

Chạy [client.py](../../../../11-MCPServerHandsOnLabs/solution/client.py), không dùng trình tự khởi tạo kiểu cũ. Nó dùng `Client(..., mode="2026-07-28")` và gửi rõ `client.session.send_discover("2026-07-28")` trước `client.call_tool`. Nó kiểm tra phản hồi bằng `types.DiscoverResult.model_validate`, dùng kết quả đó và kiểm tra `client.session.protocol_version` là `2026-07-28`. Trong SDK 2.3.0, chế độ cố định nạp sẵn discovery tổng hợp: chỉ gọi `client.session.discover()` có thể trả bộ nhớ đệm đó mà không liên hệ server. Gửi yêu cầu rõ ràng mới xác nhận server thật sự hỗ trợ.

SDK dựng siêu dữ liệu dành riêng cho từng yêu cầu và chuyển trường snake_case của Python sang tên của giao thức. Phản hồi thành công có `resultType: "complete"`; phản hồi MRTR có `resultType: "input_required"`. Phiên bản không hỗ trợ thất bại với `-32022`, như bài kiểm thử nội dung trao đổi cho thấy.

Đừng thêm tùy chọn khởi tạo kết nối/phiên. Đối số cửa hàng và ngày thuộc về từng yêu cầu. Ứng dụng cố ý dùng stdio cho bài tập trên máy; Streamable HTTP từ xa cần [ranh giới phân quyền](../02-Security/README.md#design-a-remote-http-authorization-boundary) riêng.

## Chạy ứng dụng

Hoàn thành [thiết lập](../solution/README.md) và tạo cơ sở dữ liệu trước. Từ `solution`, với các giá trị môi trường đáng tin đã cung cấp:

```powershell
.\.venv\Scripts\python.exe client.py
```

Lệnh này khởi chạy server làm tiến trình con, gửi discovery và yêu cầu báo cáo Seattle cho khoảng `[2026-01-01, 2027-01-01)`. Với dữ liệu giả lập ban đầu, báo cáo có Rain jacket, hai chiếc, doanh thu `"160.00"`. Khi có lỗi, client thất bại thay vì in một kết quả "thành công" rỗng.

Để host khác khởi chạy tiến trình, cấu hình nó chạy `server.py` bằng cùng môi trường ảo. Đừng in biểu ngữ hay thông tin chẩn đoán ra stdout; kênh stdio dùng riêng stdout. Nhật ký dùng stderr.

## Xem sức khỏe và lỗi

`health(store_id)` kiểm tra quyền với cửa hàng và kiểm tra cơ sở dữ liệu bằng cùng đường đi trong phạm vi giao dịch như các công cụ dữ liệu. Nó không phải endpoint quản trị công khai không xác thực. `schema(store_id)` trả siêu dữ liệu bảng/cột mà role bị giới hạn thấy được, không trả nội dung bản ghi khách hàng.

Chạy kiểm thử giao thức ngoại tuyến trước khi kết nối dịch vụ bên ngoài:

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_protocol.py tests\test_stdio.py
```

Các bài kiểm thử chạy mọi công cụ qua định tuyến SDK chính thức và kiểm tra riêng giao thức stdio gốc. Chúng không chứng nhận cơ sở dữ liệu thật đã sẵn sàng.

## Bài tập

Theo dõi decorator, lược đồ, bước kiểm tra đối số, kiểm tra danh tính, lời gọi repository và kết quả đã tuần tự hóa của `sales_summary`. Từ `solution`, chạy bài kiểm thử yêu cầu không hợp lệ có sẵn:

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_protocol.py -k invalid_or_unauthorized
```

Xem trường hợp khoảng ngày của nó và xác nhận bài kiểm thử khẳng định không có lời gọi nào đến phụ thuộc. So lỗi công cụ với lỗi giao thức khi phiên bản không được hỗ trợ.

Tự kiểm tra: khoảng ngày không hợp lệ là lỗi công cụ; phiên bản giao thức không hỗ trợ bị từ chối ở ranh giới giao thức với `-32022`.

## Bạn đã học được gì

SDK lo cơ chế giao thức; mã ứng dụng lo thao tác có giới hạn và phân quyền. [Bài trước: thiết kế cơ sở dữ liệu](../04-Database/README.md) |
[Bài tiếp theo: phát triển công cụ](../06-Tools/README.md).
