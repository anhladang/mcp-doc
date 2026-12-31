# Thực hành với phần mở rộng Tasks bằng Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đọc [tổng quan bài học](../../README.md) trước. Bạn sẽ bật phần mở rộng `io.modelcontextprotocol/tasks`, lưu mã tham chiếu tác vụ (task handle), khởi động lại server rồi dùng chính mã đó để kiểm tra định kỳ cho đến khi có kết quả.

<a id="prerequisites-and-setup"></a>

## Chuẩn bị và cài đặt

Dùng Python 3.13.17 và chạy các lệnh sau trong thư mục này.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` để kích hoạt môi trường ảo. Chỉ MCP SDK được cố định ở phiên bản 2.3.0. SQLite có sẵn trong Python.

## Các tệp trong thư mục

| Tệp | Chức năng |
| --- | --- |
| `server.py` | Server tạo báo cáo. `TasksExtension` xử lý các thông điệp theo quy định của Tasks và lưu tác vụ vào SQLite. |
| `client.py` | Định nghĩa các mô hình dữ liệu của Tasks, `TaskClient`, `TasksClientExtension` và ví dụ khởi động lại server stdio khi tác vụ đang chạy. |
| `wire_trace.py` | Chạy server qua Streamable HTTP trong bộ nhớ với hai bên gọi mô phỏng và ghi lại thông điệp trao đổi. |
| `fixtures/wire-trace-2026-07-28.json` | Bản ghi trao đổi đã lưu trong kho mã. |
| `test_tasks.py` | 21 ca kiểm thử tương ứng với 21 hành vi trong [bài học](../../README.md#verify-the-behavior). |

## Chạy ví dụ

```powershell
python -W error client.py
```

Client khởi chạy `server.py` ba lần qua stdio. Các tiến trình server dùng chung một tệp SQLite nên tiến trình thứ ba có thể tiếp tục tác vụ do tiến trình thứ hai tạo ra. Hãy so sánh báo cáo JSON mà client in ra với [kết quả mong đợi](../../README.md#run-the-lab).

Khi thoát, client xóa thư mục lưu trạng thái (`.task-state`). Nếu muốn giữ lại `tasks.db` và `handle.json` để xem, hãy chạy `python -W error client.py --keep-state`.

## Kiểm tra bản ghi trao đổi

```powershell
python -W error wire_trace.py --check
```

Kết quả cần có một dòng bắt đầu bằng `Checked 8 exchanges` và kết thúc bằng `every request sent 2026-07-28.`. Bước này cũng xác nhận mỗi yêu cầu `tasks/*` đều gửi ID của tác vụ trong header `Mcp-Name`.

Bản ghi có cả tên và phiên bản client của SDK. Sau khi nâng cấp SDK, hãy tạo lại bản ghi bằng `python -W error wire_trace.py` và xem kỹ các thay đổi trước khi commit.

<a id="verify"></a>

## Kiểm tra kết quả

```powershell
python -W error -m unittest -v test_tasks
```

Cả 21 ca kiểm thử đều phải đạt. Phần lớn chạy với server Streamable HTTP trong bộ nhớ và đồng hồ mô phỏng nên không phải chờ thời gian thực hay mở cổng mạng. Ca khởi động lại đóng cả server và client rồi mở cặp mới với cùng tệp SQLite. Một ca khác chạy `client.py` dưới dạng tiến trình con để kiểm tra ví dụ trong tài liệu.

Bạn cũng có thể chạy cùng bộ kiểm thử bằng pytest.

```powershell
python -m pytest -q -p no:cacheprovider
```

Kết quả mong đợi là `21 passed, 6 subtests passed`.
