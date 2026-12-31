# Trả về nội dung MCP đa phương thức

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17** và `mcp` **2.3.0**, cố định trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md), rồi chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate).
Nội dung đa phương thức kết hợp nhiều dạng như văn bản, hình ảnh và âm thanh. Kiểu MIME cho biết định dạng nội dung, như `image/png`. Tấn công giả mạo yêu cầu phía server (SSRF) khiến server truy cập một địa chỉ mạng ngoài ý muốn. PCM (pulse-code modulation) biểu diễn âm thanh bằng chuỗi mẫu số.

## Mục tiêu bài học

- Phân biệt việc vận chuyển hình ảnh/âm thanh với việc mô hình phân tích hoặc tạo ra chúng.
- Trả nhiều khối nội dung có kiểu từ một công cụ.
- Giữ kiểu MIME, kiểm tra kích thước và nguồn gốc dữ liệu.
- Thiết kế văn bản thay thế dễ tiếp cận cho kết quả không phải văn bản.

## Chạy ví dụ

Công cụ `media_preview` trong [advanced_server.py](../../../../05-AdvancedTopics/samples/advanced_server.py) trả một `CallToolResult` thật gồm văn bản, một ảnh PNG mã hóa base64 và một tệp WAV PCM ngắn. SDK ghi `mimeType` và trường bắt buộc `resultType: "complete"`.

Nội dung này được ghi rõ là **giả lập**: ảnh một điểm ảnh và 0.1 giây im lặng. Nó không chứng minh khả năng hiểu ảnh, nhận dạng giọng nói hay tạo nội dung từ nhà cung cấp thật. Văn bản đi kèm mô tả đúng những gì được trả về.

Từ `05-AdvancedTopics`, chạy:

```powershell
python -m pytest tests\test_advanced.py -q
```

Client SDK chính thức gọi công cụ; bài kiểm thử giải mã ảnh và WAV nhận được, kiểm tra chữ ký PNG và đọc số khung âm thanh. Để tự khám phá server, cấu hình MCP host khởi chạy `samples\advanced_server.py` bằng cùng môi trường Python. Kết quả mong đợi là tổng kết đạt/không đạt của pytest. Bài đạt xác nhận dữ liệu của ví dụ, không có nghĩa là mô hình hiểu chúng. Nếu không import được `mcp`, kích hoạt môi trường theo [phần thiết lập của module](../README.md#run-and-validate).

## Ranh giới của phân tích và tạo nội dung

Khối nội dung MCP vận chuyển dữ liệu có kiểu. Việc phân tích ảnh, chép lời hay tổng hợp vẫn do nhà cung cấp thực hiện. Hãy dùng bản triển khai đã cấu hình có hỗ trợ dạng nội dung đó và API đã được ghi trong tài liệu. Đừng giả định mọi mô hình chat hay Responses đều hỗ trợ âm thanh hoặc tạo ảnh.

[Bài gọi trực tiếp nhà cung cấp](../mcp-sampling/README.md) minh họa cách tách thông tin xác thực và truyền nhà cung cấp vào, với một công cụ tạo văn bản đã kiểm thử. Hãy áp dụng các ranh giới đó khi thêm nhà cung cấp nội dung đa phương tiện: kiểm thử đúng dạng yêu cầu, khả năng của mô hình/bản triển khai, việc chuyển đổi phản hồi và đường xử lý lỗi. Ví dụ trên máy không phân tích hay tạo ảnh, âm thanh thật; việc đó cần nhà cung cấp đã cấu hình.

## Bảo mật và tính dễ dùng

Chỉ cho phép các kiểu MIME được hỗ trợ, và giải mã/kiểm tra dữ liệu trước khi xử lý. Đặt giới hạn cho kích thước mã hóa, kích thước ảnh sau giải mã, độ dài âm thanh và chi phí nhà cung cấp. Đừng nạp đường dẫn tùy ý hay theo URL do mô hình đưa ra khi chưa kiểm tra quyền và chống SSRF. Quét hoặc cô lập các bộ giải mã không đáng tin theo yêu cầu của hệ thống bạn.

Coi văn bản nhúng và lời nói đã chép là đầu vào không đáng tin cậy. Chúng có thể chứa chỉ dẫn, nhưng chỉ dẫn đó không đứng trên chính sách ứng dụng. Không ghi nội dung nhạy cảm vào nhật ký, và xin đồng ý trước khi gửi cho nhà cung cấp bên ngoài. Trả văn bản thay thế có ý nghĩa, giữ thông tin nguồn và thời điểm khi có thể.

## Bài tập

Thay ảnh giả lập bằng một tệp trên máy nằm trong danh sách cho phép. Thêm giới hạn kích thước và bài kiểm thử cho dữ liệu, kiểu MIME không hợp lệ. Sau đó thiết kế công cụ chép lời dùng nhà cung cấp thật, nêu rõ yêu cầu lưu giữ dữ liệu và phê duyệt; đừng ghi là đã kiểm chứng cho đến khi bạn chạy API thật.

## Tự kiểm tra và tóm tắt

Nhận được khối nội dung PNG có nghĩa là mô hình đã hiểu ảnh không? Không. MCP vận chuyển nội dung có kiểu; một mô hình hoặc nhà cung cấp khác thực hiện phân tích. Ví dụ có một điểm ảnh giả lập, một đoạn im lặng và văn bản mô tả chúng.

## Học tiếp

**Bài trước:** [tích hợp](../mcp-integration/README.md) ·
**Bài tiếp theo:** [ngữ cảnh tường minh](../mcp-root-contexts/README.md).
Để ôn lại phân quyền, xem [bài OAuth ở giai đoạn 3](../mcp-oauth2-demo/README.md).
