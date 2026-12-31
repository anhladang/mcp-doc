# Bài 3: Xây dựng và gỡ lỗi server thời tiết

Cung cấp một công cụ thời tiết có kiểu, một tài nguyên và một prompt bằng MCP SDK **2.3.0**, rồi xem chúng hoạt động qua stdio và Streamable HTTP.
Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
**Trình độ:** trung cấp. **Thời gian:** 45–90 phút, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây.

## Mục tiêu bài học

- Khai báo ràng buộc đầu vào và đầu ra có cấu trúc của công cụ.
- Phân biệt lỗi khi chạy công cụ với lỗi giao thức JSON-RPC.
- Cung cấp tài nguyên và prompt cùng với công cụ.
- Gỡ lỗi server giao thức hiện hành mà không cần bắt tay kiểu cũ.
- Kết nối host tương thích trên máy mà không giả định có tệp Toolkit tạo sẵn.

## Chuẩn bị

Học xong [bài 2](../lab2/README.md). Dùng CPython **3.13.17**, debugpy **1.8.22** (tự chọn), và Inspector **2.18.0** (tự chọn) với Node.js **26.14.0 LTS**. Mọi lệnh cài đặt/chạy nằm trong [README của ví dụ thời tiết](code/weather_mcp/README.md).

## Xem mã server

**Công cụ** (tool) của MCP chạy một thao tác, **tài nguyên** (resource) cung cấp dữ liệu xác định bằng URI, và **prompt** là mẫu thông điệp dùng lại được. Lược đồ mô tả các trường và ràng buộc mà client có thể xem trước khi gọi công cụ.

Mở [src/server.py](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/code/weather_mcp/src/server.py). `MCPServer` là lớp server mức cao trong SDK 2.x, thay cho tên `FastMCP` của 1.x. Hàm `get_weather` nhận một địa điểm không rỗng, có giới hạn độ dài, và trả về mô hình Pydantic `Weather`. SDK tạo cả lược đồ đầu vào lẫn đầu ra và sinh `structuredContent`.

Công cụ trả dữ liệu dạy học cố định thay vì dự báo ngẫu nhiên. Trường `source` cho biết kết quả không phải thời tiết thật. Địa điểm rỗng hoặc chỉ có khoảng trắng sẽ ném lỗi; lỗi không được trả như một chuỗi thành công.

Tài nguyên `weather://guide` ghi rõ giới hạn này. Prompt `weather_report` yêu cầu mô hình nói rõ điều đó. Hãy liệt kê và gọi cả ba loại khả năng bằng Inspector; đừng nhầm mẫu prompt với lệnh tự động chạy công cụ.

## Chạy và kết nối

Làm theo [thiết lập ví dụ](code/weather_mcp/README.md#install-and-run). Điểm khởi chạy hỗ trợ `stdio`, `http` và tên thay thế `streamable-http`. HTTP lắng nghe ở `http://127.0.0.1:3001/mcp`, có kiểm tra Host/Origin rõ ràng, phản hồi JSON và yêu cầu không lưu trạng thái.

Trong Toolkit Agent Builder hỗ trợ giao thức hiện hành, thêm endpoint này làm MCP server Streamable HTTP tùy chỉnh và chọn một bản triển khai mô hình có sẵn. Hỏi: `What does the Seattle weather fixture say, and is it a live forecast?` Kiểm tra câu trả lời có nói rõ dữ liệu là giả lập.

Nếu không có bản triển khai được phê duyệt, bỏ qua Agent Builder và dùng Inspector hoặc kiểm thử tự động bên dưới. Ví dụ không có cấu hình tự khởi chạy Agent Builder.

## Gỡ lỗi và kiểm chứng

Dùng [thiết lập Inspector từ mã nguồn và các lệnh CLI](../inspector/README.md). Tìm hiểu server, liệt kê công cụ/tài nguyên/prompt, gọi `get_weather`, đọc `weather://guide` và lấy `weather_report` với đối số địa điểm. Xem nội dung có cấu trúc của công cụ và gợi ý lưu đệm nếu có. CLI của Inspector có thể bỏ `resultType: "complete"` của khung phản hồi gốc. Với Seattle, kết quả mong đợi là `temperature_c` 21, `condition` `Sunny` và `source` cho biết đây là dữ liệu dạy học. Thành phố nào cũng cho cùng giá trị này, nên đây không phải dự báo.

[Hướng dẫn gỡ lỗi của ví dụ](code/weather_mcp/README.md#debug-and-test) chỉ khởi động debugpy trên loopback. Đặt breakpoint trong `get_weather`, gắn VS Code và gọi từ client. Tiến trình gỡ lỗi khởi động không chứng minh host có giao diện đã kết nối.

Từ môi trường kiểm chứng ở gốc module, chạy:

```powershell
& $python -m pytest -q tests\test_protocol.py tests\test_tools.py
```

Đây là đường đi thật của SDK, không chỉ gọi hàm Python. Các bài kiểm thử gồm siêu dữ liệu và header định tuyến hiện hành, tài nguyên/prompt, đầu vào không hợp lệ, lỗi thiếu tài nguyên `-32602`, và các yêu cầu HTTP độc lập không cần khởi tạo hay mã phiên.

## Kiểm tra và xử lý sự cố

Vì sao cung cấp cả công cụ lẫn tài nguyên? Công cụ trả một quan sát có cấu trúc cho một địa điểm; tài nguyên giải thích cách hiểu quan sát đó. Prompt là mẫu và không tự gọi công cụ. Địa điểm rỗng là lỗi, không phải dự báo.

Nếu cổng HTTP đang bận hoặc Inspector không kết nối được, dừng server kia và kiểm tra URL cùng kênh truyền theo [phần xử lý sự cố của ví dụ](code/weather_mcp/README.md#troubleshooting).

Bạn đã tìm hiểu cả ba loại khả năng và giới hạn của chúng. Quay lại [bài trước: bài 2](../lab2/README.md), hoặc học tiếp [Bài 4: Tự động hóa quy trình phát triển](../lab4/README.md).
