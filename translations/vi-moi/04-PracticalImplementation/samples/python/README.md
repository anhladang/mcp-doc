# Thực hành xây dựng MCP server và client bằng Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython `3.13.17`, SDK chính thức `mcp` `2.3.0` và pytest `9.2.0`. Đây là một trong các ví dụ của [bài ứng dụng thực tế](../../README.md). Hãy dành 60–120 phút cho bài học, chưa tính thời gian thiết lập và tải xuống. Bạn cần biết cách chạy chương trình Python và hiểu vai trò của công cụ và tài nguyên.

Bạn sẽ chạy client, theo dõi một lời gọi công cụ và phân biệt mẫu prompt với phản hồi của mô hình. SDK cung cấp thư viện để xây dựng ứng dụng MCP. Một mẫu URI như `greeting://{name}` mô tả cả nhóm tài nguyên có địa chỉ cùng cấu trúc.

Tệp [server.py](../../../../../04-PracticalImplementation/samples/python/server.py) cung cấp các tính năng sau.

| Loại | Tên hoặc URI | Mục đích |
| --- | --- | --- |
| Công cụ | `completion` | Trả về phản hồi mô phỏng từ `demo-model` |
| Công cụ | `add` | Cộng hai số nguyên |
| Tài nguyên | `models://` | Mô tả mô hình dùng để minh họa trên máy |
| Mẫu URI tài nguyên | `greeting://{name}` | Tạo lời chào theo tên |
| Prompt | `review_code` | Tạo yêu cầu rà soát mã |

Ví dụ không gọi nhà cung cấp mô hình. Thông thường, mô hình xử lý văn bản theo đơn vị token và tham số temperature ảnh hưởng đến độ đa dạng của câu trả lời. Trong ví dụ này, hai tham số chỉ minh họa cách truyền đầu vào, không làm thay đổi kết quả mô phỏng hay phản ánh mức sử dụng mô hình thật.

<a id="install-and-run"></a>

## Cài đặt và chạy

Từ thư mục ví dụ, dùng đúng phiên bản Python đã nêu để chạy các lệnh sau.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-test.txt
$env:PYTHONUNBUFFERED = "1"
python client.py
```

Tệp [client.py](../../../../../04-PracticalImplementation/samples/python/client.py) tự khởi chạy và đóng tiến trình con của server bằng cùng trình thông dịch Python. Bạn không cần mở terminal khác để chạy server. Client in ra JSON gồm phiên bản giao thức phát hiện được, tên các công cụ, tổng `12`, phản hồi mô phỏng, mô tả mô hình, lời chào và prompt rà soát mã. Hãy tìm `"sum": "12"` và `"greeting": "Hello, MCP Explorer!"` trong kết quả.

Nếu máy chặn việc kích hoạt môi trường ảo, chạy trực tiếp `.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt` rồi chạy `.\.venv\Scripts\python.exe client.py`. Dùng chính trình thông dịch này cho các bước kiểm thử bên dưới. Nếu gặp lỗi import, hãy kiểm tra xem các gói đã được cài vào đúng môi trường chạy client chưa.

**Giới hạn trên Windows.** Khi kiểm thử với Python `3.13.14` và `mcp` `2.3.0`, bước discovery đã hết thời gian chờ. Thiết lập trên tắt bộ đệm đầu ra của client, nhưng SDK không truyền `PYTHONUNBUFFERED` cho tiến trình con chạy server. Muốn tắt bộ đệm của tiến trình đó, hãy đặt `env={"PYTHONUNBUFFERED": "1"}` trong `StdioServerParameters` hoặc thêm `-u` trước đường dẫn tập lệnh server trong danh sách đối số Python. Chưa có xác nhận rằng hai cách này khắc phục được lỗi hết thời gian chờ khi phân trang.

Nếu dùng một client stdio khác, hãy cấu hình để client khởi động server bằng `python server.py`. Khi chạy lệnh trực tiếp, server sẽ chờ thông điệp MCP qua luồng vào và ra tiêu chuẩn (stdio). Nhật ký phải đi vào luồng lỗi chuẩn (stderr) vì stdout chỉ dành cho thông điệp giao thức. Ví dụ không nhận kết nối từ xa và không triển khai OAuth, cơ chế cấp quyền truy cập dịch vụ.

## Cách client tìm hiểu khả năng của server

Client đặt `mode="2026-07-28"` để tránh tự động chuyển sang phiên bản cũ. Trong SDK `2.3.0`, việc chọn phiên bản đồng thời tạo sẵn một kết quả discovery trên máy. Nếu chỉ gọi `session.discover()`, bạn có thể nhận lại kết quả đó mà client chưa hề hỏi server.

Để kiểm tra server thật, client gửi yêu cầu bằng `session.send_discover`, kiểm tra tính hợp lệ của phản hồi và phiên bản server hỗ trợ rồi mới dùng kết quả. Các yêu cầu tiếp theo mang theo phiên bản giao thức và siêu dữ liệu nhận diện client. Quy trình này không có bước trao đổi `initialize` và `notifications/initialized`.

## Chạy kiểm thử

```powershell
python -m pytest -q tests
```

Năm ca kiểm thử khởi chạy server thật bằng SDK, thử từng tính năng, kiểm tra việc từ chối mô hình không được hỗ trợ và đối số sai định dạng, chạy cả hai client trong tài liệu, rồi xác minh siêu dữ liệu kết quả và lỗi phiên bản qua thông điệp stdio gốc.

Bộ kiểm thử còn chạy [server và client phân trang](../../pagination/README.md), kiểm tra việc đọc hết các trang, xử lý con trỏ cũ hoặc không hợp lệ và truy cập tài nguyên không tồn tại.

## Kiểm tra bằng Inspector

Làm theo [hướng dẫn thiết lập Inspector CLI](../../README.md#inspector-cli-setup) rồi chạy lệnh sau.

```powershell
node $env:INSPECTOR_CLI python server.py `
  --method tools/list --protocol-era modern --connect-timeout 15000
node $env:INSPECTOR_CLI python server.py `
  --method tools/call --tool-name completion --protocol-era modern `
  --tool-arg model=demo-model prompt=Hello
```

Giữ môi trường ảo ở trạng thái kích hoạt để Inspector dùng đúng trình thông dịch và SDK đã cài.

## Tự kiểm tra và học tiếp

Tìm công cụ `add` trong [server.py](../../../../../04-PracticalImplementation/samples/python/server.py) và lời gọi tương ứng trong [client.py](../../../../../04-PracticalImplementation/samples/python/client.py). Vì sao `review_code` chưa phải là kết quả rà soát mã? Thao tác này chỉ trả về mẫu prompt mà chưa gọi mô hình.

Client đã khám phá tính năng của server và sử dụng công cụ, tài nguyên cùng mẫu prompt. Phản hồi sinh văn bản là dữ liệu mô phỏng. Quay lại [bài tập chính](../../README.md#exercise) hoặc thử [phân trang](../../pagination/README.md).
