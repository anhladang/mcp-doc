# Tăng cường bảo mật MCP với Azure Content Safety

Bài học này dựa trên [đặc tả MCP 2026-07-28][mcp-spec]. Trước khi thêm bước kiểm tra nội dung, hãy áp dụng [các yêu cầu phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [thực hành bảo mật tốt nhất](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices) hiện hành. Lọc nội dung chỉ là một lớp phòng vệ. Nó không chứng minh thao tác được phép thực hiện hay kết quả công cụ an toàn.

[mcp-spec]: https://modelcontextprotocol.io/specification/2026-07-28/

**Trình độ:** khái niệm từ cơ bản đến trung cấp. **Thời gian dự kiến:** 20 phút, chưa tính thiết lập.

**Chuẩn bị:** Học [bài Bảo mật](./README.md) trước. **Jailbreak** là nỗ lực khiến hệ thống AI bỏ qua các biện pháp an toàn của nó. Kiểm tra nội dung là xem văn bản có rủi ro hay không, không quyết định bên gọi có quyền hay không. Phần khái niệm này không cần tài khoản Azure hay triển khai gì.

## Mục tiêu bài học

Đọc xong bài này, bạn có thể:

- Mô tả việc kiểm tra nội dung giúp phát hiện văn bản rủi ro như thế nào.
- Giải thích vì sao kết quả kiểm tra đạt không thay thế được việc phân quyền.

Về JWT và MRTR, xem [thuật ngữ nâng cao](./README.md#terms-for-the-advanced-references).

> **Rủi ro OWASP MCP liên quan:** [MCP06 – Lái luồng xử lý chệch khỏi ý định ban đầu](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp06-prompt-injection/)

Azure Content Safety có một số công cụ mạnh giúp hệ thống MCP an toàn hơn. Muốn thực hành, xem Camp 3: I/O Security trong [MCP Security Summit Workshop (Sherpa)](https://azure-samples.github.io/sherpa/).

## Prompt Shields

AI Prompt Shields của Microsoft giúp phát hiện prompt injection trực tiếp và gián tiếp nhờ:

1. **Phát hiện nâng cao:** dùng học máy để nhận ra chỉ dẫn độc hại nằm trong nội dung.
2. **Spotlighting (làm nổi nội dung):** biến đổi văn bản đầu vào để hệ thống AI phân biệt chỉ dẫn hợp lệ với dữ liệu bên ngoài.
3. **Dấu phân cách và đánh dấu dữ liệu:** đánh dấu ranh giới giữa dữ liệu đáng tin và không đáng tin.
4. **Tích hợp an toàn nội dung:** phối hợp với Azure AI Content Safety để phát hiện jailbreak và nội dung gây hại.
5. **Cập nhật liên tục:** Microsoft thường xuyên cập nhật cơ chế bảo vệ trước các mối đe dọa mới.

## Dùng Azure Content Safety với MCP

Ứng dụng có thể kết hợp nhiều biện pháp:
- Quét đầu vào trước khi xử lý
- Kiểm tra đầu ra trước khi trả về
- Dùng danh sách chặn cho các mẫu nội dung gây hại đã biết
- Tận dụng các mô hình an toàn nội dung được Azure cập nhật liên tục

## Giữ đúng ranh giới của yêu cầu và ranh giới tin cậy

Kiểm tra quyền độc lập cho từng yêu cầu. Trước khi chuyển yêu cầu đi xử lý, kiểm tra các trường `_meta` bắt buộc và các header HTTP `MCP-Protocol-Version`, `Mcp-Method` cùng `Mcp-Name` khi áp dụng. MCP không có bước bắt tay hay phiên ở tầng giao thức. Hãy dùng `server/discover`, đối số công cụ rõ ràng và mã tham chiếu trạng thái gắn với principal, như mô tả trong [danh sách kiểm tra của module](./README.md#secure-the-current-request-model).

Coi tài liệu lấy về và kết quả công cụ là dữ liệu không đáng tin cậy, kể cả khi bộ phân loại đã cho qua. Giới hạn quyền của công cụ, giới hạn phạm vi truy cập hệ thống tệp và yêu cầu chấp thuận với hành động nhạy cảm. Bộ phát hiện có thể bỏ sót injection, nên không bao giờ được dùng nó để cấp quyền mới hay thay cho việc kiểm tra JWT và scope. Mỗi lần gửi lại trong MRTR đều cần kiểm tra lại quyền và nội dung.

## Tự kiểm tra

Một bên gọi có quyền yêu cầu tóm tắt một tài liệu được lấy về. Dịch vụ kiểm tra nội dung không gắn cờ tài liệu này, nhưng bên trong có chỉ dẫn gửi các tệp khác đi nơi khác. Trợ lý có nên gửi không?

**Trả lời:** Không. Bộ phát hiện có thể bỏ sót tấn công, và kết quả đạt không cấp quyền gửi tệp. Hãy coi tài liệu là không đáng tin cậy, kiểm tra quyền riêng cho hành động được đề xuất và xin chấp thuận khi cần.

## Tài liệu về Azure Content Safety

Để tìm hiểu thêm về cách dùng Azure Content Safety với MCP server, xem các tài liệu chính thức:

1. [Tài liệu Azure AI Content Safety](https://learn.microsoft.com/azure/ai-services/content-safety/) – tài liệu chính thức của Azure Content Safety.
2. [Tài liệu Prompt Shield](https://learn.microsoft.com/azure/ai-services/content-safety/concepts/jailbreak-detection) – cách ngăn tấn công prompt injection.
3. [Tham chiếu API Content Safety](https://learn.microsoft.com/rest/api/contentsafety/operation-groups) – chi tiết API để triển khai Content Safety.
4. [Bắt đầu nhanh: Azure Content Safety với C#](https://learn.microsoft.com/azure/ai-services/content-safety/quickstart-text?pivots=programming-language-csharp) – hướng dẫn triển khai nhanh bằng C#.
5. [Thư viện client Content Safety](https://learn.microsoft.com/azure/ai-services/content-safety/quickstart-text) – thư viện cho nhiều ngôn ngữ lập trình.
6. [Phát hiện jailbreak](https://learn.microsoft.com/azure/ai-services/content-safety/concepts/jailbreak-detection) – hướng dẫn riêng về phát hiện và ngăn chặn jailbreak.
7. [Thực hành bảo mật Azure AI](https://learn.microsoft.com/azure/security/fundamentals/ai-security-best-practices) – hướng dẫn bảo vệ nhiều lớp, gồm lọc nội dung và Prompt Shields.

Để đi sâu hơn vào triển khai, xem [hướng dẫn triển khai Azure Content Safety](./azure-content-safety-implementation.md).

## Điều cần nhớ

Kiểm tra nội dung giúp phát hiện văn bản rủi ro, nhưng không biến nội dung không đáng tin cậy thành chỉ dẫn được phép thực hiện.

## Học tiếp

- Bài trước: [Bảo mật](./README.md)
- Tự chọn tiếp theo: [Mẫu triển khai Azure Content Safety](./azure-content-safety-implementation.md)
- Quay lại: [Tổng quan module Bảo mật](./README.md)
- Tiếp tục lộ trình chính: [Xác thực đơn giản](../03-GettingStarted/11-simple-auth/README.md)
