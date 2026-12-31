# Chạy các tình huống minh họa

Ứng dụng trên máy này thực hành việc tra cứu tài liệu hỗ trợ khách hàng, lấy ca huấn luyện y tế và tính toán tài chính qua MCP Python SDK chính thức. Mọi dữ liệu đều là bịa. Nó không gọi mô hình, không gửi phiếu hỗ trợ, không truy cập hồ sơ sức khỏe điện tử (EHR), không ra quyết định tài chính và không dùng dịch vụ bên ngoài.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là bài tập trên máy của [Bài học từ những người dùng sớm](../../README.md). Dành 10–15 phút để chạy và xem, chưa tính cài Python và tải các gói.

Bài chính giải thích stdio, JSON-RPC, lược đồ và các thuật ngữ MCP khác. Trong Python, decorator đăng ký một hàm với server, còn mô hình Pydantic mô tả và kiểm tra dữ liệu có cấu trúc.

## Mục tiêu bài học

- Chạy client và nhận ra kết quả của ba công cụ giả lập.
- Giải thích vì sao prompt lấy về không tự bắt buộc có người xem xét.

## Yêu cầu

- Python 3.10 trở lên; bản dùng làm chuẩn là CPython `3.13.17`.
- `mcp==2.3.0`, cố định trong `requirements.txt`.
- `pytest==9.2.0` để kiểm thử, cố định trong `requirements-test.txt`.

Phiên bản SDK và phiên bản giao thức là hai thứ khác nhau.

## Cài đặt và chạy

Mở terminal ở thư mục gốc của kho mã, rồi chuyển đến thư mục ví dụ:

```powershell
cd 07-LessonsfromEarlyAdoption\samples\python
```

Trong PowerShell trên Windows:

```powershell
python -m venv .venv
$env:PYTHONUNBUFFERED = "1"
.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt
.\.venv\Scripts\python.exe client.py
.\.venv\Scripts\python.exe -m pytest tests -q
```

Trên macOS hoặc Linux, chuyển đến `07-LessonsfromEarlyAdoption/samples/python`, dùng `python3` để tạo môi trường, chạy `export PYTHONUNBUFFERED=1` và thay `.\.venv\Scripts\python.exe` bằng `./.venv/bin/python`. Không cần thông tin xác thực. Client tự mở và đóng tiến trình con stdio; nó không để lại dịch vụ mạng nào đang lắng nghe.

Khi chạy thành công, client in JSON có các giá trị sau, cùng một số trường khác:

| Trường | Giá trị mong đợi |
| --- | --- |
| `protocol_version` | `"2026-07-28"` |
| `support.article_id` | `"KB-DEMO-001"` |
| `healthcare.case_id` | `"DEMO-001"` |
| `healthcare.synthetic` | `true` |
| `finance.expected_loss_usd` | `"12.00"` |
| `catalog.external_systems` | `[]` |

Lệnh kiểm thử phải kết thúc với số bài đạt lớn hơn 0 và không có bài nào thất bại. Trong một lần chạy, client gọi ba công cụ, đọc tài nguyên và lấy prompt xem xét; nó không gọi mô hình.

Chỉ chạy trực tiếp `server.py` khi gắn một MCP client stdio. Nó chờ JSON-RPC trên stdin, không phải ứng dụng terminal tương tác. Không bao giờ in thông tin chẩn đoán ra stdout vì luồng đó mang thông điệp giao thức.

## Xử lý sự cố

- **Không tìm thấy Python:** Cài Python và mở lại terminal; kiểm tra bằng `python --version` (hoặc `python3 --version` trên macOS/Linux).
- **Không cài được gói:** Kiểm tra mạng và gói có sẵn không, rồi chạy lại lệnh cài trong thư mục ví dụ. Các tệp requirements cố định gói trực tiếp, không cố định mọi gói gián tiếp.
- **Không tìm thấy module:** Chạy cả lệnh cài và lệnh client bằng Python của môi trường ảo, không dùng Python của hệ thống.
- **Server có vẻ đang chờ:** Dừng `server.py` chạy trực tiếp bằng Ctrl+C và chạy `client.py`. Server chờ thông điệp giao thức trên stdin, không phải lệnh gõ tay.
- **`server/discover` hết thời gian chờ:** Xác nhận `PYTHONUNBUFFERED=1` đã đặt trong terminal rồi thử lại client. Chưa rõ cách này có tác dụng không: SDK không chuyển biến đó cho tiến trình con của server, và đã có lần hết thời gian chờ dù đã đặt. Nếu vẫn lỗi, ghi lại toàn bộ lỗi, phiên bản Python và phiên bản các gói đã cài. Gói gián tiếp không cố định có thể khác nhau giữa các lần cài.
- **Kiểm thử lỗi hoặc kết quả khác:** Kiểm tra phiên bản Python và SDK đã cài, rồi đọc lỗi được báo.

## Đọc mã triển khai

[server.py](../../../../../07-LessonsfromEarlyAdoption/samples/python/server.py) đăng ký công cụ, một tài nguyên và một prompt bằng decorator của `MCPServer`. Mô hình Pydantic tạo lược đồ đầu ra có cấu trúc. Kiểu `Literal` của Python giới hạn đầu vào hỗ trợ và y tế ở các giá trị cụ thể; lược đồ chuỗi thập phân giới hạn đầu vào tài chính. Server trả lỗi công cụ rõ ràng khi đầu vào không hợp lệ. Chú thích công cụ mô tả hành vi, không cấp hay áp dụng quyền.

[client.py](../../../../../07-LessonsfromEarlyAdoption/samples/python/client.py) dùng `sys.executable` của chính môi trường cho tiến trình con. Trong SDK này, chỉ cố định chế độ client sẽ cho ra kết quả discovery tổng hợp, nên client chủ động gửi `server/discover`, kiểm tra các phiên bản trả về và dùng kết quả thật. Không chấp nhận discovery lưu đệm làm bằng chứng.

[tests/test_scenarios.py](../../../../../07-LessonsfromEarlyAdoption/samples/python/tests/test_scenarios.py) kiểm tra cả hai chủ đề hỗ trợ, ca y tế, mọi thành phần được công bố, các ngưỡng tính tổn thất và làm tròn, đối số không hợp lệ, `-32602` khi thiếu tài nguyên, client trong tài liệu, siêu dữ liệu kết quả gốc của giao thức mới và `-32022` khi phiên bản không được hỗ trợ.

## Nguồn tham chiếu và giới hạn

Cách đăng ký theo mã nguồn chính thức tại `modelcontextprotocol/python-sdk@2118f14f8a19bc158d8a1cf90af58d85d187f849`:

- [Ví dụ về công cụ và tài nguyên](https://github.com/modelcontextprotocol/python-sdk/blob/2118f14f8a19bc158d8a1cf90af58d85d187f849/docs_src/index/tutorial001.py).
- [Ví dụ về prompt](https://github.com/modelcontextprotocol/python-sdk/blob/2118f14f8a19bc158d8a1cf90af58d85d187f849/docs_src/prompts/tutorial001.py).
- [Mã client](https://github.com/modelcontextprotocol/python-sdk/blob/2118f14f8a19bc158d8a1cf90af58d85d187f849/src/mcp/client/client.py).
- [Mã discovery và áp dụng kết quả](https://github.com/modelcontextprotocol/python-sdk/blob/2118f14f8a19bc158d8a1cf90af58d85d187f849/src/mcp/client/session.py).

Dữ liệu và phép tính theo từng lĩnh vực là ví dụ dạy học tự viết, không sao chép từ hệ thống khách hàng hay mô hình y tế/tài chính nào. Chỉ stdio trên máy đã được kiểm thử. HTTP, xác thực, triển khai, định tuyến mô hình, tuân thủ quy định, server bên ngoài và việc chạy ngoài Windows chưa được kiểm thử. Khả năng tương thích ngược của SDK không bị tắt và cũng không được kiểm thử ở đây.

## Tóm tắt và bước tiếp theo

Quay lại [ba tình huống](../../README.md#three-illustrative-scenarios) và so mô tả của chúng với kết quả. Ví dụ lấy dữ liệu giả lập và một prompt xem xét; nó không bắt buộc phê duyệt hay gọi mô hình. Sau đó làm phần kiểm tra kiến thức trong bài chính.
