# Nội dung bài 3.14 đã chuyển đi đâu: hỏi người dùng hoặc hỏi mô hình

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Các ví dụ độc lập về tóm tắt blog và mô tả sản phẩm đã bị gỡ. Sampling bị khuyến cáo ngừng dùng theo SEP-2577, kể cả khi nội dung của nó đi qua yêu cầu nhiều lượt (MRTR). Dự án mới nên gọi trực tiếp API của nhà cung cấp mô hình. Xem [danh sách tính năng bị khuyến cáo ngừng dùng](https://modelcontextprotocol.io/specification/2026-07-28/deprecated) và [nhật ký thay đổi của phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/changelog).

## Dùng gì thay thế

Chọn dòng đúng với việc bạn muốn làm:

| Bạn muốn… | Xem | Lý do |
| --- | --- | --- |
| **Hỏi người dùng** một giá trị còn thiếu, không nhạy cảm | [3.18 Yêu cầu nhiều lượt](../18-multi-round-trip/README.md) | Server trả về kết quả `input_required` kèm yêu cầu elicitation, client gửi lại cùng câu trả lời của người dùng. Có ví dụ chạy được bằng Python, TypeScript và C#. |
| **Hỏi mô hình** để sinh văn bản từ server | [5.6 Gọi trực tiếp mô hình](../../05-AdvancedTopics/mcp-sampling/README.md) | Server tự quản lý cấu hình nhà cung cấp, giới hạn chi phí và thông tin xác thực. Bài này cũng thay cho phần so sánh gọi LLM trực tiếp đã bị xóa. |
| **Hỏi mô hình** từ client hoặc host | [3.3 Client có LLM](../03-llm-client/README.md) | Client giữ thông tin xác thực, tự chọn mô hình và phê duyệt công cụ. Có ví dụ bằng Python, TypeScript, C#, Java và Rust. |
| **Cung cấp ngữ cảnh cho server**, chẳng hạn cần dùng tài liệu nào | [3.17 Lõi không lưu trạng thái](../17-stateless-core/README.md) và [5.4 Ngữ cảnh tường minh](../../05-AdvancedTopics/mcp-root-contexts/README.md) | Dùng đối số nằm trong danh sách cho phép, URI tài nguyên và mã tham chiếu gắn với bên gọi thay cho Roots. |

Coi trạng thái tiếp nối là chuỗi không cần hiểu nội dung và gửi lại nguyên vẹn. Kiểm tra tính toàn vẹn và thời hạn của trạng thái không thay thế việc phân quyền bên gọi, cũng không ngăn ghi trùng. Hãy phân quyền ở mỗi lần gửi lại, và với thao tác ghi, dùng cơ chế chống lặp bền vững gắn với bên gọi. [Bộ kiểm thử Python dùng chung](../tests/python/README.md#protocol-and-security-checks) vẫn kiểm tra việc sửa đổi, hết hạn, ràng buộc với yêu cầu và bên gọi, cùng việc phát lại, bằng một ví dụ kiểm thử chỉ dùng elicitation.

Trang này được giữ lại để các liên kết cũ vẫn dùng được. Không còn bài tập hay ví dụ Sampling nào ở đây.

## Học tiếp

Tiếp tục với [MCP Apps](../15-mcp-apps/README.md) hoặc quay lại [lộ trình học](../README.md#your-learning-path).
