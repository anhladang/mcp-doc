# Giám sát và khả năng quan sát

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). Bắt đầu với dữ liệu đo mà [server.py](../../../../11-MCPServerHandsOnLabs/solution/server.py) và [retail.py](../../../../11-MCPServerHandsOnLabs/solution/retail.py) đã ghi sẵn. Dành 45–90 phút, chưa tính thiết lập và tạo tài nguyên. Học xong [kiểm thử](../08-Testing/README.md); bài đám mây tự chọn còn cần một tài nguyên Azure Monitor được phê duyệt và một exporter cấu hình riêng.

## Mục tiêu bài học

- Lập kế hoạch tích hợp Application Insights.
- Thiết kế nhật ký có cấu trúc, chú trọng quyền riêng tư.
- Thu thập số liệu hiệu năng có ý nghĩa.
- Cấu hình cảnh báo có thể hành động được.
- Xây dựng dashboard vận hành.
- Lập sổ tay xử lý sự cố.

## Quan sát phần đã có trên máy

Lớp bọc thao tác công cụ đo thời gian bằng đồng hồ đơn điệu (chỉ tăng, không bị chỉnh lùi), rồi ghi tên công cụ ổn định cùng thời lượng ra stderr. Lỗi đã lường trước được ghi theo loại lỗi; bộ chuyển đổi cơ sở dữ liệu/nhà cung cấp che chi tiết riêng tư khỏi lỗi mà công cụ trả ra. Tiến trình không bao giờ in thông tin chẩn đoán vào kênh stdout của MCP.

`tool_finished` nghĩa là thao tác đã kết thúc, **không** có nghĩa là thành công. Hãy đối chiếu với `tool_failed` và kết quả công cụ; đừng lấy số sự kiện kết thúc làm số lần thành công. Exporter trong hệ thống thật nên ghi nhãn kết quả rõ ràng, thuộc một tập giá trị giới hạn, và mã liên kết yêu cầu trong cùng một sự kiện/span.

Công cụ báo cáo còn ghi số dòng đã làm sạch (`sales_summary row_count=N`) ra stderr qua cùng bộ ghi nhật ký vận hành. Nó không gửi thông báo nhật ký của giao thức, vì khả năng logging của MCP đã bị khuyến cáo ngừng dùng trong 2026-07-28. Yêu cầu có khóa siêu dữ liệu `io.modelcontextprotocol/logLevel` vẫn không nhận thông báo nào, và không có gì làm đổi nhật ký vận hành hay tạo trạng thái ghi nhật ký lâu dài.

Chạy bài kiểm thử nội dung trao đổi để quan sát hành vi đó. Bài này thu stderr của server và kiểm tra stdout chỉ có JSON-RPC:

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_stdio.py
```

Đây là tín hiệu vận hành, không phải kho sự kiện bền vững đạt chuẩn kiểm toán hay bằng chứng độc lập về phân quyền. Không bao giờ đưa giá trị SQL, prompt gốc, vector, token, DSN, dữ liệu khách hàng hay kết quả công cụ nhạy cảm vào dữ liệu đo.

## Bài tập riêng: thêm Application Insights

**Exporter** gửi dữ liệu đo từ ứng dụng đến dịch vụ quan sát. Application Insights là dịch vụ Azure dùng cho bài tự chọn này. **Histogram** gom số đo vào các khoảng để thấy chúng phân bố thế nào.

Với môi trường Azure được phê duyệt, làm theo [hướng dẫn Azure Monitor OpenTelemetry cho Python](https://learn.microsoft.com/azure/azure-monitor/app/opentelemetry-enable?tabs=python) hiện hành. Chọn và cố định một bản phân phối Azure Monitor tương thích trong một thay đổi gói riêng được xem xét, rồi cấu hình nó một lần khi tiến trình khởi động. Ứng dụng trên máy này không cài exporter đám mây và không giả vờ đã gửi dữ liệu đo.

1. Xác định tài nguyên Application Insights được phê duyệt và chính sách lưu giữ/truy cập. Cung cấp cấu hình exporter qua thiết lập tiến trình được bảo vệ.
1. Gắn span cha/con cho lúc vào/ra công cụ, lấy kết nối, chạy SQL và gọi nhà cung cấp. Đừng ghi câu lệnh cơ sở dữ liệu hay phần thân yêu cầu có giá trị nhạy cảm.
1. Ánh xạ sự kiện kết quả/thời lượng trên máy sang bộ đếm và histogram, với nhãn công cụ/trạng thái có giới hạn. Đừng đưa ID cửa hàng/khách hàng/sản phẩm vào nhãn số liệu.
1. Kiểm chứng việc truyền ngữ cảnh khi có yêu cầu đồng thời và khi hủy; không ngữ cảnh người dùng hay tenant nào được dính lại trên kết nối/tác vụ dùng lại.
1. Tạo các trường hợp giả lập: thành công, cửa hàng bị từ chối, hết thời gian chờ và lỗi nhà cung cấp. Xác nhận việc nhận dữ liệu, che thông tin, lấy mẫu và xả dữ liệu/tắt tiến trình.

Trong bài này bạn phải tự cài và cấu hình exporter, rồi xác nhận Application Insights nhận được sự kiện. Làm theo API hiện hành của SDK/exporter đã cài, đừng sao chép mã đo phỏng đoán.

## Chọn số liệu trả lời được câu hỏi vận hành

| Câu hỏi | Tín hiệu | Kiểm tra trước khi cảnh báo |
| --- | --- | --- |
| Người dùng có nhận được báo cáo không? | Số lời gọi theo công cụ/kết quả và tỷ lệ lỗi | Số yêu cầu tối thiểu và dữ liệu đo bị thiếu |
| Cơ sở dữ liệu có quá tải không? | Thời gian chờ kết nối và thời lượng lệnh | Số bản sao, số kết nối tối đa của nhóm và giới hạn kết nối của cơ sở dữ liệu |
| Tìm kiếm có chậm đi không? | Độ trễ/lỗi 429 của nhà cung cấp và thời lượng truy vấn | Hạn mức, số lượng vector và kế hoạch dùng chỉ mục |
| Có ai đang dò ranh giới không? | Sự kiện từ chối cửa hàng/token/origin | Mối liên hệ và cảnh báo nhầm, không để lộ bí mật |
| Bản phát hành có làm tệ đi không? | So độ trễ/lỗi theo phiên bản | Tỷ lệ loại yêu cầu, khung thời gian và cỡ mẫu tương đương |

Dashboard nên hiện số yêu cầu, lỗi, các phân vị độ trễ, thời gian chờ cơ sở dữ liệu, việc nhà cung cấp giới hạn tần suất và phiên bản triển khai. Phân biệt không có hoạt động với không có dữ liệu đo. Dùng mốc đã đo và mục tiêu chất lượng dịch vụ, đừng chép ngưỡng phần trăm/độ trễ tự nghĩ ra từ ví dụ.

## Lập sổ tay xử lý dùng được

Với mỗi cảnh báo, ghi dịch vụ bị ảnh hưởng, mức nghiêm trọng, người chịu trách nhiệm, truy vấn để khoanh vùng, cách giảm thiểu an toàn, đường báo lên cấp trên và cách kiểm chứng đã khôi phục.

Khi lỗi công cụ tăng, so kết quả công cụ với lỗi kết nối/nhà cung cấp. Khi phản hồi chậm, tách thời gian lấy kết nối, thời gian cơ sở dữ liệu, thời gian tạo embedding và thời gian ở host/gateway. Khi nghi ngờ việc cô lập, giới hạn truy cập theo quy trình được duyệt và giữ bằng chứng đã làm sạch; không bao giờ tắt RLS để khôi phục dịch vụ.

Lỗi exporter không được trông giống như hệ thống khỏe mà không có hoạt động. Giám sát riêng lỗi xuất/xả dữ liệu, và định chính sách đệm/bỏ dữ liệu có giới hạn. Thông tin xác thực cho kiểm tra và giám sát phải có quyền tối thiểu và thời hạn lưu hạn chế.

## Bài tập

Thu một báo cáo thành công trên máy, một cửa hàng bị từ chối và một lỗi phụ thuộc mà không ghi đối số riêng tư. Phác thảo dashboard và quy tắc cảnh báo từ các trường sự kiện đó. Với bài đám mây, quan sát cùng các trường hợp giả lập trong tài nguyên dự kiến.

Tự kiểm tra: `tool_finished` gồm cả thao tác thành công lẫn thất bại. Tự nó không dùng làm bộ đếm thành công được.

## Bạn đã học được gì

Dữ liệu đo có ích khi giữ được ranh giới yêu cầu, quyền riêng tư và ý nghĩa của kết quả. [Bài trước: triển khai](../10-Deployment/README.md) |
[Bài tiếp theo: thực hành tốt nhất](../12-Best-Practices/README.md).
