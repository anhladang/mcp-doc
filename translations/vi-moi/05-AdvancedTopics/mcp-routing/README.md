# Định tuyến yêu cầu công cụ MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17** và `mcp` **2.3.0** theo [requirements](../../../../05-AdvancedTopics/requirements.txt) của module.

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate).
Định tuyến là chọn nơi xử lý yêu cầu. Kiểm soát tải (backpressure) làm chậm hoặc từ chối việc mới khi dịch vụ đầy tải. Thao tác lặp an toàn (idempotent) có thể chạy lại mà không gây thêm tác dụng.

## Mục tiêu bài học

- Triển khai định tuyến theo nội dung đến các dịch vụ đã biết.
- Phân biệt định tuyến của ứng dụng với định tuyến theo phương thức/tên của HTTP.
- Lập kế hoạch cân bằng tải với thời hạn, kiểm tra sức khỏe và kiểm soát tải.
- Kiểm tra quyền trước khi chọn backend.

## Chạy ví dụ

[Server nâng cao](../../../../05-AdvancedTopics/samples/advanced_server.py) cung cấp công cụ `route_query` qua MCP SDK chính thức. Tập giá trị chủ đề của nó chọn một trong hai backend đã biết là `weather` hoặc `security`, rồi trả văn bản cùng định danh nguồn. Đích không được hỗ trợ sẽ bị lược đồ từ chối.

Từ `05-AdvancedTopics`:

```powershell
python samples\advanced_client.py
python -m pytest tests\test_advanced.py -q
```

Client in kết quả discovery và các tài liệu mẫu, không gọi `route_query`. Bài kiểm thử gọi công cụ đó với `security` và kiểm tra `source` của kết quả là `security`; nó còn kiểm tra URL tùy ý bị từ chối. Kết quả mong đợi là tổng kết đạt/không đạt của pytest. Nếu không import được `mcp`, kích hoạt môi trường theo [phần thiết lập của module](../README.md#run-and-validate).

[Cầu nối Foundry](../../../../05-AdvancedTopics/mcp-foundry-agent-integration/foundry_bridge.py) cho thấy mô hình chọn công cụ này, với danh sách cho phép rõ ràng và bước phê duyệt trước khi host gọi. Mô hình không thể đưa URL đích tùy ý hay thay đổi công cụ nào được phép.

## Các lớp định tuyến

| Lớp | Trách nhiệm |
| --- | --- |
| Kênh HTTP của MCP | Khớp `Mcp-Method`/`Mcp-Name` với thao tác |
| Chính sách ứng dụng | Kiểm tra danh tính, quyền, đầu vào và đích |
| Bộ định tuyến nội dung | Chọn backend phù hợp với chủ đề |
| Bộ cân bằng tải | Chọn bản sao khỏe trong backend được phép |
| Client của nhà cung cấp | Giới hạn yêu cầu; dùng thông tin xác thực riêng của dịch vụ |

Header định tuyến không khẳng định danh tính. Đừng dùng header do mô hình tạo để vượt chính sách. Tên chủ đề hay tài liệu chọn ngữ cảnh, không cấp đặc quyền.

## Mở rộng việc định tuyến an toàn

Dùng quy tắc định tuyến rõ ràng trước khi đưa vào bộ phân loại bằng mô hình. Đo lỗi, độ trễ và chi phí của bộ phân loại trên các câu hỏi đã gán nhãn. Nếu nó không chắc chắn, hãy trả lời rõ là không hỗ trợ, hoặc hỏi lại qua [yêu cầu nhiều lượt (MRTR)](../mcp-protocol-features/README.md), trong đó server hỏi thêm và client gửi lại kèm câu trả lời. Đừng lặng lẽ gửi dữ liệu nhạy cảm đến nhà cung cấp khác.

Trong một backend được phép, cân bằng tải dựa trên độ dài hàng đợi, độ trễ và sức khỏe đo được. Giới hạn số yêu cầu đồng thời và số lần thử lại; lời gọi công cụ có tác dụng phụ bên ngoài phải lặp an toàn trước khi chuyển sang bản dự phòng. Bộ ngắt mạch phải báo dịch vụ không dùng được, không trả kết quả bịa.

MCP không còn phiên giao thức để giữ client gắn với một server. Đặt trạng thái cần cho nhiều lời gọi trong kho dùng chung có phân quyền và truyền [mã tham chiếu do server cấp](../mcp-root-contexts/README.md). Discovery và danh mục công cụ không được thay đổi theo kết nối.

## Bài tập

Thêm chủ đề thứ ba vào danh sách cho phép, rồi kiểm thử đường đi của nó và việc từ chối URL tùy ý. Thiết kế backend hai bản sao, nêu thời hạn, giới hạn đồng thời, chính sách sức khỏe và quy tắc thử lại. Ví dụ trên máy không đo tải hay chuyển dự phòng phân tán; hãy thử trên bản triển khai của bạn trước khi dựa vào chúng.

## Tự kiểm tra và tóm tắt

Trong ví dụ này, mô hình có chọn được URL backend tùy ý không? Không. Công cụ chỉ nhận hai chủ đề `weather` và `security`. Định tuyến chọn đích sau khi kiểm tra chính sách; bản thân lựa chọn đó không phải phân quyền.

## Học tiếp

**Bài trước:** [ngữ cảnh tường minh](../mcp-root-contexts/README.md) ·
**Bài tiếp theo:** [gọi mô hình trực tiếp](../mcp-sampling/README.md).
