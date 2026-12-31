# Đăng ký công cụ Python kèm lược đồ

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Chạy một server Python mức thấp, có mô tả và kiểm tra đối số của công cụ. Lược đồ mô tả tên và kiểu của các đối số.

## Bạn sẽ học được gì

Đăng ký một công cụ kèm lược đồ và gọi nó từ MCP client.

## Chuẩn bị

Dùng CPython **3.13.17** và **mcp==2.3.0**.

## Thiết lập và chạy

Từ thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python client.py
```

Trên macOS hoặc Linux, kích hoạt bằng `source .venv/bin/activate`. Client khởi chạy server stdio mức thấp và gọi `add(5, 3)`. Kết quả in ra có công cụ `add`, và nội dung trả về chứa `8.0`.

## Điểm đáng chú ý

`tools/schema.py` định nghĩa mô hình đầu vào bằng Pydantic, một thư viện kiểm tra dữ liệu của Python. `tools/add.py` ghép lược đồ với hàm xử lý. Server công bố toàn bộ `model_json_schema()` thay vì tự viết lại bằng tay và làm mất thông tin. Nó đăng ký các hàm `on_*` của SDK và trả lỗi công cụ khi đầu vào không hợp lệ.

Chạy [bộ kiểm thử Python dùng chung](../../../tests/python/README.md) từ thư mục gốc của kho mã. Bộ này kiểm tra discovery, lời gọi đúng và sai, tính ổn định của danh sách và việc chạy client từ ngoài thư mục.

Tham khảo mẫu gốc: [hướng dẫn server mức thấp chính thức](https://py.sdk.modelcontextprotocol.io/advanced/low-level-server/).

## Xử lý sự cố

Nếu Python không import được `mcp` hoặc `pydantic`, kích hoạt môi trường ảo rồi chạy lại `python -m pip install -r requirements.txt` từ thư mục này.

## Tự kiểm tra

Vì sao cần cung cấp lược đồ đầu vào đầy đủ? Lược đồ cho client biết công cụ nhận những đối số nào và hỗ trợ việc kiểm tra.

## Tóm tắt

Server kiểm tra đối số theo lược đồ rồi xử lý từng lời gọi.

## Học tiếp

Quay lại [bài server nâng cao](../../README.md).
