# Nghiên cứu tình huống: Azure AI Travel Agents

## Tổng quan

[Azure AI Travel Agents](https://github.com/Azure-Samples/azure-ai-travel-agents) là ứng dụng tham khảo nhiều tác nhân. Bộ điều phối của nó diễn giải yêu cầu du lịch và gọi các công cụ chuyên biệt qua MCP client. MCP chuẩn hóa việc gọi công cụ; bản thân nó không điều phối tác nhân hay lưu cuộc trò chuyện.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian:** 20–40 phút, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Trước tiên hãy học xong [tình huống tài liệu](./docs-mcp/README.md). Phần tìm hiểu này cần trình duyệt và mã nguồn được liên kết; chạy ứng dụng là tùy chọn.

*Bộ điều phối* (orchestrator) là mã ứng dụng phối hợp các bước. MCP client nối ứng dụng đó với server, nơi cung cấp các thao tác gọi là công cụ.

Mô tả này theo [README ở phiên bản c80ca461](https://github.com/Azure-Samples/azure-ai-travel-agents/blob/c80ca461ca69b5a074e6ff754d52ebcd89c05de2/README.md) của dự án gốc, xem ngày 3 tháng 12 năm 2026. Tính tương thích của ứng dụng bên ngoài với MCP 2026-07-28 chưa được kiểm chứng ở đây. Mô tả kiến trúc không chứng minh hỗ trợ giao thức hay sẵn sàng vận hành.

## Mục tiêu bài học

- Phân biệt việc điều phối của ứng dụng với việc truy cập công cụ qua MCP.
- Theo dõi yêu cầu của người dùng qua các dịch vụ chuyên biệt rồi trở lại giao diện.
- So sánh các framework điều phối trong khi giữ ranh giới công cụ nhất quán.
- Xác định chỗ của triển khai, danh tính, suy luận mô hình và khả năng quan sát.

## Kiến trúc

![Giao diện ứng dụng du lịch, các bộ điều phối và các MCP server công cụ chạy độc lập](https://raw.githubusercontent.com/Azure-Samples/azure-ai-travel-agents/c80ca461ca69b5a074e6ff754d52ebcd89c05de2/docs/ai-travel-agents-architecture-diagram.png)

Tài liệu của ứng dụng gốc nêu ba lựa chọn điều phối độc lập: **LangChain.js**, **LlamaIndex.TS** và **Microsoft Agent Framework**. Mỗi bộ điều phối phối hợp các tác nhân và MCP client. Các MCP server được viết độc lập bằng Python, Node.js, Java và .NET.

Trách nhiệm của các tác nhân theo tài liệu:

| Thành phần | Trách nhiệm |
|---|---|
| Hiểu câu hỏi của khách | Rút ra sở thích du lịch từ yêu cầu của người dùng. |
| Gợi ý điểm đến | Đề xuất điểm đến theo sở thích đó. |
| Lập lịch trình | Dựng lịch trình và kế hoạch chuyến đi. |
| Echo Ping | MCP server mẫu nhỏ để kiểm tra kết nối. |

Container giúp triển khai lên Azure Container Apps. README gốc còn mô tả việc đo đạc bằng OpenTelemetry và Aspire Dashboard. Bộ điều phối, nhà cung cấp mô hình và MCP server là các mối quan tâm riêng: đổi endpoint mô hình không nhất thiết phải đổi lược đồ đầu vào của công cụ.

Đừng cho rằng mọi bản triển khai đều có Azure AI Search, rằng một MCP server quản lý cuộc trò chuyện, hay rằng kiểm soát danh tính đã bật chỉ vì ứng dụng chạy trên Azure. Hãy xem biến thể và cấu hình triển khai đã chọn để biết.
<a id="follow-a-travel-request"></a>


## Theo dõi một yêu cầu du lịch

Xét yêu cầu: "Lên kế hoạch ba ngày thăm Paris, có bảo tàng và đi lại bằng phương tiện công cộng."

1. Giao diện gửi yêu cầu đến bộ điều phối đã chọn.
2. Thành phần hiểu câu hỏi rút ra điểm đến, thời lượng và sở thích. Host giữ trạng thái hội thoại nó cần.
3. Bộ điều phối dùng MCP client để gọi các công cụ điểm đến và lịch trình phù hợp. Mỗi server tự kiểm tra đối số công cụ của mình.
4. Bộ điều phối kết hợp kết quả công cụ với đầu ra của mô hình và trả kế hoạch cho giao diện.
5. Hệ thống quan sát ghi từng lời gọi để phân biệt lỗi với một gợi ý chưa đầy đủ hoặc không được hỗ trợ.

Đây là phần mô tả khái niệm dựa trên các thành phần trong tài liệu, không phải lần chạy đã ghi lại. Gợi ý du lịch không phải đặt chỗ đã xác nhận. Mọi phần mở rộng có đặt chỗ hoặc thanh toán đều cần phê duyệt rõ ràng và phân quyền ở server; chú thích công cụ là gợi ý, không phải cơ chế kiểm soát quyền.

## Tìm hiểu thực hành

Dùng [hướng dẫn thiết lập và kiến trúc](https://github.com/Azure-Samples/azure-ai-travel-agents/blob/c80ca461ca69b5a074e6ff754d52ebcd89c05de2/README.md) gốc của đúng phiên bản đã chọn thay vì sao chép script triển khai cũ.

1. Trong README được liên kết, tìm sơ đồ kiến trúc và chọn một bộ điều phối. Chỉ ra giao diện, bộ điều phối và các server công cụ trên sơ đồ.
2. Ghi lại đường đi của yêu cầu Paris từ người dùng đến dịch vụ lịch trình và quay lại. So với [phần theo dõi khái niệm ở trên](#follow-a-travel-request).
3. Tự chọn: xem bản triển khai đã chọn để theo dõi lược đồ và mã của một công cụ. Ghi lại đầu vào, đầu ra, nguồn dữ liệu và lỗi.
4. Nếu chạy trong môi trường của bạn, hãy xem phiên bản giao thức thật. Với MCP 2026-07-28, gửi yêu cầu có phiên bản `2026-07-28` trong `_meta` (ví dụ `server/discover`, rồi kiểm tra `supportedVersions`), sau đó liệt kê và gọi một công cụ chỉ đọc. Bắt tay `initialize` chạy được chỉ chứng minh tương thích kiểu cũ, không phải hỗ trợ giao thức hiện hành.
5. So cùng ranh giới công cụ đó ở một biến thể điều phối khác. Tách trạng thái riêng của framework khỏi thông điệp giao thức và nghiệp vụ.

Bản xem trước trên máy của dự án gốc dùng Docker Model Runner và một mô hình lớn; nó không thuộc bộ kiểm thử Python ngoại tuyến của module này. Triển khai Azure có thể tạo tài nguyên tính phí. Xem yêu cầu chuẩn bị, ước tính chi phí, thiết lập danh tính và hướng dẫn dọn dẹp trước khi chạy.

Nếu đường dẫn mã nguồn đã đổi, dùng README cố định ở trên thay vì cho rằng nhánh mới nhất giống hệt. Nếu mô hình trên máy hoặc container không khởi động được, xem yêu cầu và nhật ký của dự án gốc; bài tập với sơ đồ không cần triển khai.

## Tự kiểm tra

Thành phần nào phối hợp các tác nhân? Bộ điều phối; MCP mang yêu cầu công cụ giữa client và server. Gợi ý không phải đặt chỗ đã xác nhận. Với công cụ đặt chỗ, hãy bắt buộc phê duyệt rõ ràng và phân quyền ở server, không chỉ trong prompt.

## Các mẫu áp dụng lại được

Giữ việc điều phối trong ứng dụng, cung cấp giao diện công cụ hẹp và kiểm tra dữ liệu ở ranh giới server. Dùng danh tính và phân quyền theo từng yêu cầu cho công cụ HTTP được bảo vệ, thay vì dựa vào kết nối trước đó hay mã phiên. Ưu tiên [luồng phân quyền MCP hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) cho server từ xa được bảo vệ; với stdio, lấy thông tin xác thực từ môi trường.

Đây là khuyến nghị thiết kế cho bản triển khai của bạn, không khẳng định mọi biến thể của dự án gốc đã làm như vậy.

## Tài liệu tham khảo

- [Mã nguồn Azure AI Travel Agents](https://github.com/Azure-Samples/azure-ai-travel-agents)
- [Phiên bản trong MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)
- [Azure Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/)
- [Client tài liệu MCP giao thức mới trên máy](./docs-mcp/solution/python/README.md)

## Học tiếp

- Bài trước: [Tra cứu tài liệu](./docs-mcp/README.md)
- Tình huống tự chọn tiếp theo: [Cập nhật work item Azure DevOps từ YouTube](./UpdateADOItemsFromYT.md)
- Quay lại: [Tổng quan các tình huống](./README.md)
