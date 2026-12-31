# Triển khai Azure Content Safety với MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28][mcp-spec]. Hãy áp dụng [các yêu cầu phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [thực hành bảo mật chính thức](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices) hiện hành. Bài mô tả một mẫu tích hợp, không phải mã Azure SDK chạy được. Ví dụ phân quyền chạy trên máy đi kèm không triển khai tài nguyên Azure nào.

[mcp-spec]: https://modelcontextprotocol.io/specification/2026-07-28/

**Trình độ:** tài liệu thiết kế trung cấp. **Thời gian dự kiến:** 20 phút, chưa tính thiết lập.

**Chuẩn bị:** Đọc [các khái niệm về Azure Content Safety](./azure-content-safety.md) và học xong [bài Bảo mật](./README.md). **Middleware** là đoạn mã chạy trong quá trình xử lý yêu cầu. **Bộ phân loại (classifier)** phân tích nội dung để tìm rủi ro. Kết quả của bộ phân loại không cấp quyền. Xem [thuật ngữ nâng cao](./README.md#terms-for-the-advanced-references) để hiểu các thuật ngữ OAuth. Trang này chỉ ra cần đặt các bước kiểm tra ở đâu, không phải bản triển khai Azure SDK chạy được. Để thiết lập dịch vụ, dùng hướng dẫn bắt đầu nhanh của Azure trong phần liên kết.

## Mục tiêu bài học

Đọc xong tài liệu này, bạn có thể:

- Đặt bước kiểm tra nội dung và phân quyền vào đúng chỗ trong luồng xử lý yêu cầu.
- Mô tả cần làm gì khi một bước kiểm tra bắt buộc bị quá thời gian chờ.

> **Rủi ro OWASP MCP liên quan:** [MCP06 – Lái luồng xử lý chệch khỏi ý định ban đầu](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp06-prompt-injection/)

Nên tích hợp Azure Content Safety để tăng khả năng chống prompt injection, tool poisoning và các lỗ hổng đặc thù khác của AI. Hướng dẫn này tương ứng với Camp 3: I/O Security của [MCP Security Summit Workshop (Sherpa)](https://azure-samples.github.io/sherpa/).

## Tích hợp với MCP server

Để tích hợp Azure Content Safety, thêm bộ lọc an toàn nội dung dưới dạng middleware trong chuỗi xử lý yêu cầu:

1. Khởi tạo bộ lọc khi server khởi động.
2. Xác thực từng yêu cầu, kiểm tra scope và đối số, kiểm tra `Host`, `Origin`, các trường `_meta` dành riêng và các header HTTP lặp lại chúng.
3. Kiểm tra nội dung không đáng tin cậy trước khi chạy công cụ. Quyền thực hiện thao tác phải độc lập với quyết định của bộ phân loại.
4. Kiểm tra nội dung đầu ra trước khi trả về, kể cả nội dung lấy từ các công cụ phía sau. Giữ nguyên cấu trúc `resultType` của giao thức.
5. Ghi lại các sự kiện an toàn đã được che thông tin nhạy cảm và cảnh báo khi vi phạm chính sách. Không ghi token, dữ liệu cá nhân hay nội dung nhạy cảm thô.
6. Khi bước kiểm tra thất bại, dừng hành động được bảo vệ và trả lỗi rõ ràng. Không bao giờ tiếp tục như thể đã kiểm tra đạt.

MCP `2026-07-28` không có bước bắt tay khởi tạo hay phiên ở tầng giao thức. Hãy dùng `server/discover` và đối số rõ ràng hoặc mã tham chiếu gắn với principal. Với MRTR, kiểm tra lại quyền và nội dung ở mỗi lần gửi lại, và xác minh `requestState` đã được bảo vệ trước khi dùng. Xem [danh sách kiểm tra về mô hình yêu cầu](./README.md#secure-the-current-request-model).

Kiểm tra nội dung giúp nhận ra văn bản không an toàn hoặc có ý đồ tấn công, nhưng không bảo đảm phát hiện được tool poisoning, rò rỉ dữ liệu hay nội dung gây hại. Hãy dùng thêm các lớp phòng vệ riêng: kiểm tra tính toàn vẹn của công cụ, kiểm soát truy cập và xử lý đầu ra.

## Thử một tình huống thất bại

Giả sử chính sách của bạn yêu cầu kiểm tra nội dung trước khi một công cụ hành động, và dịch vụ kiểm tra bị quá thời gian chờ. Hãy dừng hành động đó và trả lỗi rõ ràng, đừng coi quá thời gian chờ là đạt. Chỉ thử lại sau khi yêu cầu mới được cấp quyền và bước kiểm tra thành công.

## Thực hành tốt khi tích hợp Azure Content Safety

1. **Danh sách chặn riêng:** tạo danh sách chặn dành cho các mẫu tấn công injection vào MCP.
2. **Chỉnh mức nghiêm trọng:** đặt ngưỡng phù hợp với tình huống sử dụng và mức chấp nhận rủi ro của bạn.
3. **Bao phủ đầy đủ:** kiểm tra mọi đầu vào và đầu ra.
4. **Lưu đệm:** khóa của kết quả kiểm tra cần gồm nội dung, phiên bản chính sách/mô hình và ranh giới tenant. Tôn trọng `ttlMs`/`cacheScope` của kết quả MCP. Không dùng lại nội dung đã lưu đệm hay quyết định phân quyền của principal khác.
5. **Khi dịch vụ lỗi:** với thao tác bắt buộc phải kiểm tra, từ chối thực hiện khi dịch vụ quá thời gian chờ hoặc không khả dụng, và trả lỗi rõ ràng.
6. **Phản hồi cho người dùng:** thông báo rõ khi nội dung bị chặn vì lý do an toàn.
7. **Cải thiện liên tục:** cập nhật danh sách chặn và các mẫu theo mối đe dọa mới.

Bộ phân loại không ngăn được mọi cuộc tấn công prompt injection. Hãy coi nội dung đã được cho qua là không đáng tin cậy, áp dụng đặc quyền tối thiểu, giới hạn phạm vi hệ thống tệp sau khi phân giải symlink và vẫn cần con người chấp thuận hành động nhạy cảm.

## Tài liệu tham khảo

### Hướng dẫn bảo mật MCP của OWASP
- [OWASP MCP Azure Security Guide](https://microsoft.github.io/mcp-azure-security-guide/) – OWASP MCP Top 10 kèm cách triển khai trên Azure
- [MCP06 – Prompt Injection](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp06-prompt-injection/) – các cách giảm thiểu prompt injection chi tiết
- [MCP Security Summit Workshop](https://azure-samples.github.io/sherpa/) – Camp 3: I/O Security có phần thực hành về an toàn nội dung

### Tài liệu Azure
- [Tổng quan Azure Content Safety](https://learn.microsoft.com/azure/ai-services/content-safety/)
- [Tài liệu Prompt Shields](https://learn.microsoft.com/azure/ai-services/content-safety/concepts/jailbreak-detection)
- [Bắt đầu nhanh với Azure AI Content Safety](https://learn.microsoft.com/azure/ai-services/content-safety/quickstart-text)

## Điều cần nhớ

Kiểm tra nội dung như một lớp riêng và dừng hành động được bảo vệ khi bước kiểm tra bắt buộc thất bại. Vẫn phải phân quyền cho yêu cầu và giới hạn quyền dùng công cụ.

## Học tiếp

- Bài trước: [Khái niệm về Azure Content Safety](./azure-content-safety.md)
- Quay lại: [Bài Bảo mật](./README.md)
- Tiếp tục lộ trình chính: [Xác thực đơn giản](../03-GettingStarted/11-simple-auth/README.md)
