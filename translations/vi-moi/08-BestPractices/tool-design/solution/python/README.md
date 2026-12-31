# Thiết kế công cụ bằng Python

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Xây dựng quầy đơn hàng có các công cụ mà mô hình chọn được và client kiểm tra được trước khi tin. Hãy đọc [phần tổng quan của bài](../../README.md) trước.

## Chuẩn bị và thiết lập

Dùng Python 3.13.17. Trong thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS/Linux, kích hoạt bằng `source .venv/bin/activate`. `requirements.txt` cố định MCP SDK 2.3.0, cùng phiên bản Pydantic và `jsonschema` tương ứng, để lược đồ sinh ra và các hash trong `tool_pins.json` không đổi.

## Chạy

```powershell
python -W error demo.py
python pin_tools.py --check
```

Demo kết nối đến `server.py` và `untrusted_server.py` trong cùng tiến trình rồi in báo cáo JSON. So nó với [kết quả mong đợi](../../README.md#run-the-lab). Lệnh kiểm tra việc cố định in `All 4 tool definitions match their pins.` và thoát với mã 0. Nó thoát với mã 1 nếu định nghĩa hoặc thứ tự công cụ đã đổi.

Để chạy quầy đơn hàng qua stdio, ví dụ với MCP Inspector, dùng:

```powershell
python server.py
```

Nếu bạn chủ ý đổi tên, tiêu đề, mô tả, lược đồ hoặc chú thích của công cụ, hãy xem lại định nghĩa mới rồi chạy `python pin_tools.py` để ghi lại `tool_pins.json`.

## Kiểm chứng

```powershell
python -W error -m unittest -v test_tool_design
```

Kết quả mong đợi: 37 bài đạt. Phần lớn kết nối thẳng đến server trong cùng tiến trình. Một bài khởi động `server.py` hai lần dưới dạng tiến trình con stdio để kiểm tra danh sách công cụ giống nhau sau khi khởi động lại. Bài kiểm thử mạng chặn tra DNS, kết nối socket ngoài loopback và tải URL trong khi kiểm tra các giá trị `$ref` từ xa.

Nếu đã cài `pytest`, nó chạy cùng bộ kiểm thử:

```powershell
python -m pytest -q test_tool_design.py
```
