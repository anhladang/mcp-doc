# Công cụ hỗ trợ phát triển MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Chặng cuối – Học chuyên sâu

**Bài trước** [Thực hành với cơ sở dữ liệu và RAG](../11-MCPServerHandsOnLabs/README.md)

**Trình độ trung cấp.** Bạn cần khoảng 20–40 phút để đọc bài tổng quan và tìm hiểu các tài liệu đi kèm, chưa tính thời gian cài đặt, tải xuống và tạo tài nguyên đám mây.

Sau các bài thực hành về cơ sở dữ liệu và RAG, bạn có thể học thêm cách kết nối MCP server với một ứng dụng chủ (host). Host cho phép tác nhân AI sử dụng những công cụ do server cung cấp. Bạn có thể làm các bài tập ở đây mà không cần triển khai lên Azure hay chạy cơ sở dữ liệu.

Bạn nên hiểu vai trò của client và server, biết công cụ là gì và cách dùng công cụ an toàn. Nếu còn điểm nào chưa rõ, hãy xem lại [các khái niệm cốt lõi](../01-CoreConcepts/README.md) và [bảo mật MCP](../02-Security/README.md).

## Chọn bước tiếp theo

1. Làm theo bài [Sử dụng MCP server trong ứng dụng GitHub Copilot](./01-copilot-app/README.md). Bạn sẽ kết nối với một server tra cứu tài liệu công khai và một server tính toán chạy trên máy, rồi kiểm tra kết quả thực sự do công cụ trả về. Bài thực hành cần khoảng 45–90 phút, chưa tính thời gian thiết lập.
2. Đối chiếu cách host và server hoạt động với đặc tả hiện hành. Một lời gọi công cụ thành công chưa cho biết hai bên đã dùng phiên bản giao thức nào.
3. Dùng các tài liệu bên dưới để tìm server phù hợp với công việc của bạn. Trước khi kết nối, hãy xem ai phát hành server, server yêu cầu quyền gì và nhà phát hành có hướng dẫn bảo mật nào.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Làm sao để biết AI đã dùng công cụ khi trả lời bạn? Mô hình có thể tự tạo câu trả lời mà không liên hệ với server. Để kiểm chứng, hãy tìm bản ghi lời gọi công cụ và xem dữ liệu server trả về.

## Tài liệu chính thức của MCP

- [Tài liệu MCP](https://modelcontextprotocol.io/) gồm hướng dẫn chi tiết và các bài thực hành.
- [Đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/) mô tả kiến trúc giao thức và các yêu cầu kỹ thuật.
- [Tổ chức MCP trên GitHub](https://github.com/modelcontextprotocol) cung cấp các SDK, công cụ và ví dụ mã nguồn mở.
- [Cộng đồng MCP](https://modelcontextprotocol.io/community/communication) là nơi thảo luận và đóng góp cho dự án.
- [Hướng dẫn bảo mật MCP trên Azure](https://microsoft.github.io/mcp-azure-security-guide/mcp/) giới thiệu các biện pháp bảo vệ và giảm thiểu rủi ro.

## Cộng đồng và hỗ trợ

### Tìm trợ giúp

- Tham gia [Azure AI Discord](https://discord.com/invite/ByRwuEEgH4) để được chuyên gia hỗ trợ.
- Tham gia [các kênh thảo luận của cộng đồng MCP](https://modelcontextprotocol.io/community/communication) để trao đổi thêm về giao thức.

<a id="finish-the-journey"></a>

## Hoàn thành lộ trình

Sau bài thực hành, hãy chọn một công việc bạn muốn cải thiện bằng MCP. Xác định những công cụ và dữ liệu tối thiểu cần dùng, rồi kiểm tra quyền truy cập trước khi kết nối server. Bạn có thể trở về [trang chủ giáo trình](../README.md) để ôn lại một chủ đề hoặc chia sẻ kinh nghiệm với cộng đồng qua các kênh trên.
