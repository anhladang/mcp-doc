
# 📘 Lời giải: thêm công cụ căn bậc hai cho MCP server máy tính

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Hãy làm xong [bài tập Foundry Toolkit](../README.md) trước. Đoạn mã Python dưới đây mở rộng server máy tính. Nó chỉ thành ứng dụng hoàn chỉnh khi bạn thêm khối khởi động.

## Bạn sẽ học được gì

Đăng ký công cụ căn bậc hai và xử lý đầu vào âm.

## Chuẩn bị

Dùng Python 3.13.17 và môi trường mô tả trong [hướng dẫn thiết lập máy tính Python](../../samples/python/README.md).

## Tổng quan
Trong bài này, bạn bổ sung cho MCP server máy tính một công cụ tính căn bậc hai. Nhờ đó, tác nhân AI xử lý được các câu hỏi nâng cao hơn bằng ngôn ngữ tự nhiên, như "Căn bậc hai của 16 là bao nhiêu?" hay "Tính √49".

## 🛠️ Viết công cụ căn bậc hai
Để thêm chức năng này, định nghĩa một hàm công cụ mới trong tệp server.py:

```python
"""
Sample MCP Calculator Server implementation in Python.

This module demonstrates how to create a simple MCP server with calculator tools
that can perform basic arithmetic operations (add, subtract, multiply, divide).
"""

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
import math

server = MCPServer("calculator")

@server.tool()
def add(a: float, b: float) -> float:
    """Add two numbers together and return the result."""
    return a + b

@server.tool()
def subtract(a: float, b: float) -> float:
    """Subtract b from a and return the result."""
    return a - b

@server.tool()
def multiply(a: float, b: float) -> float:
    """Multiply two numbers together and return the result."""
    return a * b

@server.tool()
def divide(a: float, b: float) -> float:
    """
    Divide a by b and return the result.

    Raises:
        ToolError: If b is zero
    """
    if b == 0:
        raise ToolError("Cannot divide by zero")
    return a / b

@server.tool()
def sqrt(a: float) -> float:
    """
    Return the square root of a.

    Raises:
        ToolError: If a is negative.
    """
    if a < 0:
        raise ToolError("Cannot compute the square root of a negative number.")
    return math.sqrt(a)
```

Để chạy ví dụ dưới dạng server stdio, lưu mã thành `server.py` và thêm:

```python
if __name__ == "__main__":
    server.run()
```

Theo [hướng dẫn thiết lập máy tính Python](../../samples/python/README.md) để tạo môi trường ảo và cài SDK đúng phiên bản. Chạy `python server.py` từ thư mục chứa tệp. Server chờ MCP client trên luồng vào tiêu chuẩn, không mở trang web nào.

## 🔍 Cách hoạt động

- **Import mô-đun `math`**: để làm các phép toán ngoài bốn phép cơ bản, Python có sẵn mô-đun `math` với nhiều hàm và hằng số. Sau `import math`, bạn dùng được các hàm như `math.sqrt()` để tính căn bậc hai.
- **Định nghĩa hàm**: decorator `@server.tool()` đăng ký hàm `sqrt` thành công cụ mà tác nhân AI dùng được.
- **Tham số đầu vào**: hàm nhận một đối số `a` kiểu `float`.
- **Xử lý lỗi**: nếu `a` âm, hàm báo lỗi `ToolError` thay vì gọi `math.sqrt()` với giá trị không hợp lệ. Xem kết quả công cụ trong client để biết lỗi được hiển thị thế nào.
- **Giá trị trả về**: với đầu vào không âm, hàm trả về căn bậc hai của `a` bằng `math.sqrt()` có sẵn của Python.

## 🔄 Khởi động lại server
Sau khi thêm công cụ `sqrt`, cần khởi động lại MCP server để tác nhân nhận ra và dùng được chức năng mới.

## 💬 Prompt mẫu để thử công cụ mới
Bạn có thể thử các câu sau:

- "Căn bậc hai của 25 là bao nhiêu?"
- "Tính căn bậc hai của 81."
- "Tìm căn bậc hai của 0."
- "Căn bậc hai của 2.25 là bao nhiêu?"

Tác nhân có thể chọn gọi `sqrt`. Xem chi tiết lời gọi công cụ để kiểm tra. Ví dụ, `sqrt(25)` trả về `5.0`, còn đầu vào âm gây lỗi `ToolError`.

## Xử lý sự cố

Nếu client không thấy `sqrt`, lưu thay đổi, khởi động lại server và kiểm tra client có chạy đúng `server.py` vừa sửa không.

## Tự kiểm tra

Điều gì xảy ra nếu `sqrt` nhận số âm? Nó báo lỗi `ToolError` thay vì trả về một con số.

## ✅ Tóm tắt
Qua bài này, bạn đã:

- Thêm công cụ `sqrt` cho MCP server máy tính.
- Giúp tác nhân AI tính căn bậc hai từ yêu cầu bằng ngôn ngữ tự nhiên.
- Luyện cách thêm công cụ và khởi động lại server để đưa chức năng mới vào sử dụng.

Hãy thử thêm các công cụ toán học khác, như lũy thừa hay logarit, để mở rộng khả năng của tác nhân!

## Học tiếp

Quay lại [bài Foundry Toolkit](../README.md).
