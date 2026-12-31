# MCP client với Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Bạn sẽ học được gì?

Bạn sẽ chạy một client tự khởi động server trên máy, tìm hiểu tính năng của server, đọc một tài nguyên và gọi một công cụ.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng CPython **3.13.17** và **mcp==2.3.0**.

## Thiết lập và chạy

Chạy các lệnh sau trong thư mục ví dụ.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python client.py
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` để kích hoạt môi trường ảo.

Client dùng `sys.executable` để khởi chạy `server.py` bằng chính trình thông dịch Python đang chạy client. Hai tiến trình trao đổi thông điệp qua luồng vào và ra tiêu chuẩn (stdio).

Sau bước khám phá tính năng (discovery), client liệt kê công cụ và tài nguyên, đọc `greeting://World` rồi gọi `add(1, 7)`. Kết quả là `{"result": 8}`.

## Vì sao phải gửi yêu cầu discovery riêng?

`Client(..., mode="2026-07-28")` cố định phiên bản giao thức để tránh tự động chuyển về bước bắt tay cũ. Tuy nhiên, ở chế độ này, SDK lưu sẵn một kết quả discovery do chính nó tạo ra trên máy. Vì vậy, `session.discover()` có thể trả kết quả mà chưa hề liên hệ với server.

Để lấy thông tin thực tế, client gọi `send_discover("2026-07-28")`, kiểm tra `DiscoverResult` rồi dùng kết quả nhận được cho các yêu cầu sau.

SDK trả về đối tượng có kiểu dữ liệu cụ thể. Để lấy danh sách bên trong, hãy đọc các thuộc tính `.tools`, `.resources` và `.resource_templates`.

Từ thư mục gốc của kho mã, chạy [bộ kiểm thử Python dùng chung](../../../tests/python/README.md). Bộ kiểm thử này còn chạy client từ một thư mục khác.

Bạn có thể thử thêm [bài tra cứu mã qua stdio](./code-lookup/README.md) để phân biệt việc chọn thư mục, quyền của tiến trình và dữ liệu có thể được gửi đến mô hình.

Ví dụ dựa trên [tài liệu chính thức về kênh truyền của client](https://py.sdk.modelcontextprotocol.io/client/transports/).

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu không import được `mcp`, hãy kích hoạt đúng môi trường đã cài các gói phụ thuộc. Nếu discovery thất bại, hãy đọc thông báo lỗi và kiểm tra xem thư mục lời giải có đủ tệp client và server không.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Vì sao client chủ động gửi yêu cầu discovery? Khi cố định phiên bản, SDK có thể chỉ trả về kết quả tự tạo trong bộ nhớ đệm.

## Tóm tắt

Client khởi động server, truy vấn các tính năng thực tế rồi gọi công cụ.

## Học tiếp

[Tích hợp LLM vào client](../../../03-llm-client/README.md)
