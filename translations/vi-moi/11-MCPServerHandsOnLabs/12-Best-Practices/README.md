# Thực hành tốt nhất và tối ưu

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). Hoàn thành [lời giải dùng chung](../solution/README.md) trước bài tổng kết. Dành 45–90 phút, chưa tính thiết lập và tạo tài nguyên. Xem lại các bài trước. Các việc về truy xuất thật, cơ sở dữ liệu, đóng gói và đám mây cần những phụ thuộc tự chọn tương ứng.

## Mục tiêu bài học

- Áp dụng tối ưu hiệu năng dựa trên số đo.
- Gia cố ranh giới ứng dụng, danh tính, mạng và cơ sở dữ liệu.
- Thiết kế các mẫu triển khai mở rộng được.
- Lập quy trình giám sát, bảo trì và khôi phục.
- Kiểm soát chi phí mà không che giấu lỗi.
- Đóng góp cải tiến làm lại được cho cộng đồng MCP.

## Tối ưu dựa trên bằng chứng

Giữ nguyên ranh giới truy vấn có tên và ranh giới tenant khi tinh chỉnh. Bắt đầu với kế hoạch truy vấn, thời gian chờ kết nối và độ trễ nhà cung cấp trên tập dữ liệu biết trước. Khi so chỉ mục, bộ nhớ đệm hay thay đổi cách xếp hạng, giữ kết quả chính xác và cô lập tenant.

Đừng tắt quét tuần tự trên toàn hệ thống, đặt thiết lập máy chủ đặc quyền trên kết nối thường, hay tăng số kết nối chỉ dựa vào số CPU. Hãy tính mọi bản sao, tiến trình nạp dữ liệu, tác vụ bảo trì và hạn mức phía sau. Hết thời gian chờ và hủy phải rollback và trả kết nối.

Lưu đệm tạo thêm một ranh giới dữ liệu mới. Tạo khóa kết quả theo tenant, danh tính/phiên bản chính sách liên quan đến quyền, đối số truy vấn và phiên bản mô hình/tập dữ liệu nếu có. Giới hạn kích thước và thời gian sống. Thu hồi quyền và cập nhật dữ liệu cần làm mất hiệu lực bộ nhớ đệm. Ứng dụng dạy học cố ý không có bộ nhớ đệm kết quả/embedding dùng chung cho cả tiến trình, nên không có bộ nhớ đệm ẩn nào làm lộ kết quả của cửa hàng này cho cửa hàng khác.

## Giữ nguyên mô hình bảo mật

Xem lại [bài bảo mật](../02-Security/README.md) trước khi công khai endpoint mạng nào. Danh sách kiểm tra cho hệ thống thật gồm siêu dữ liệu OAuth/PKCE/chỉ định tài nguyên hiện hành, kiểm tra chính xác issuer trong phản hồi, kiểm tra audience, không chuyển tiếp token, bảo vệ Host/Origin/DNS, quyền tối thiểu, SQL có tham số, khóa an toàn theo tenant và kiểm thử RLS thật cho trường hợp bị từ chối.

Không đối số mô hình/công cụ nào cấp quyền với cửa hàng. Mã tiếp nối phải tường minh, gắn với bên gọi, có phạm vi, có thời hạn và thu hồi được, và quyền được kiểm tra lại mỗi lần dùng. Không bao giờ biến requestState, discovery, một thiết lập cơ sở dữ liệu hay một kết nối lâu dài thành thông tin xác thực danh tính.

Tách danh tính chạy, nạp dữ liệu, chuyển đổi lược đồ, sao lưu và triển khai. Thay thông tin xác thực theo quy trình vận hành được duyệt và xác minh thông tin xác thực/mã tham chiếu cũ không còn dùng được. Đừng thay thông tin xác thực thật hay làm yếu thiết lập bảo mật trong lệnh kiểm thử mặc định của một bài hướng dẫn.

## Lập kế hoạch vận hành tin cậy

Chuyển môi trường bằng thành phẩm bất biến kèm phiên bản mã nguồn, các gói đã phân giải, bằng chứng kiểm thử đã chạy và các khoảng trống đã biết. Kiểm tra lại hành vi giao thức sau khi nâng cấp SDK: discovery, loại kết quả bắt buộc, lỗi phiên bản, MRTR và siêu dữ liệu yêu cầu là hành vi quan sát được, không phải một ô đánh dấu theo phiên bản gói.

Duy trì sổ tay sao lưu/khôi phục đã kiểm thử, kế hoạch chuyển dự phòng, thành phẩm để quay lui, người trực, chính sách lưu giữ và chính sách thử lại có giới hạn. Dự trù chi phí cho nhật ký, lưu trữ/chỉ mục cơ sở dữ liệu, embedding, mạng và công suất nhàn rỗi. Lỗi nhà cung cấp không cho phép trả embedding bịa hay báo thành công với kết quả rỗng.

Triển khai đám mây, kết nối với host và mục tiêu chất lượng dịch vụ cần kiểm tra trong môi trường tương ứng.

## Đánh giá bài tổng kết

| Việc | Bằng chứng nghiệm thu |
| --- | --- |
| Khởi chạy client chính thức | Discovery hiện hành và báo cáo có cấu trúc với tổng khớp dữ liệu ban đầu |
| Minh họa MRTR | Lượt hỏi không chạm cơ sở dữ liệu; kết quả khi chấp nhận và khi hủy |
| Từ chối cửa hàng không được phép | Không gọi repository/nhà cung cấp và có lỗi rõ ràng |
| Kiểm chứng gắn tham số/ngữ cảnh SQL | Kiểm thử giao ước ngoại tuyến và kiểm thử RLS thật với nhóm một kết nối |
| So cách truy xuất | Kết quả theo nghĩa/kết hợp được phép và tập đánh giá đã đo bằng embedding thật |
| Tinh chỉnh một truy vấn | Kế hoạch trước/sau, độ đúng như cũ, số đo độ trễ sát thực tế |
| Đóng gói ứng dụng | Nội dung image đã xem xét, chạy không dùng root, không nhúng thông tin xác thực |
| Thiết kế triển khai từ xa | Ranh giới token/Origin/tenant đã kiểm thử trước khi mở ingress |
| Tập vận hành | Kết quả khôi phục, tiêu chí quay lui, người phụ trách cảnh báo và dữ liệu đo đã che |

Hoàn thành mọi kiểm tra áp dụng được trước khi coi bài tổng kết là xong. Chỉ đạt bộ kiểm thử ngoại tuyến không chứng minh hành vi cơ sở dữ liệu/đám mây thật hay mức sẵn sàng vận hành.

## Đóng góp có trách nhiệm

Khi mở thay đổi, kèm cách tái hiện tối thiểu, phiên bản SDK/đặc tả hiện hành, lệnh kiểm thử rõ ràng và nguồn của từng ví dụ. Dùng [hướng dẫn đóng góp](../../CONTRIBUTING.md) và [chính sách bảo mật](../../SECURITY.md) của kho mã để chọn đúng kênh báo cáo.

Muốn làm thêm, hãy bổ sung một báo cáo nghiệp vụ có giới hạn hoặc đánh giá một cách truy xuất khác. Đừng mở rộng server sang SQL tùy ý chỉ để bản demo linh hoạt hơn.

## Bạn đã học được gì

Cả lộ trình kết hợp cơ chế MCP hiện hành, quyền hạn rõ ràng, mô hình cơ sở dữ liệu nhất quán, bộ chuyển đổi truy xuất thật và cách vận hành dựa trên bằng chứng.
[Bài trước: giám sát](../11-Monitoring/README.md) |
[Bài tiếp theo: module 12](../../12-tooling/README.md).
