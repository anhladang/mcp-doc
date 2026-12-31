# MCP trong thực tế: các nghiên cứu tình huống

[![MCP trong thực tế: các nghiên cứu tình huống](../../../images/video-thumbnails/10.png)](https://youtu.be/IxshWb2Az5w)

_(Bấm vào ảnh trên để xem video của bài học)_

Model Context Protocol (MCP) đang thay đổi cách ứng dụng AI làm việc với dữ liệu, công cụ và dịch vụ. Phần này trình bày các tình huống thực tế, cho thấy MCP được dùng ra sao trong nhiều bối cảnh doanh nghiệp.

## Tổng quan

Phần này đưa ra các ví dụ cụ thể về triển khai MCP và cách các tổ chức dùng giao thức này để giải bài toán phức tạp. Qua các tình huống, bạn sẽ thấy MCP linh hoạt, mở rộng được và mang lại lợi ích gì trong thực tế.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Server bên ngoài có thể hỗ trợ phiên bản khác; hãy kiểm tra tính tương thích trước khi kết nối. Ví dụ tài liệu chạy trên máy hỗ trợ đúng phiên bản này.

## Lộ trình qua các tình huống

Sau [module 8](../08-BestPractices/README.md), hãy bắt đầu với [tình huống tra cứu tài liệu](./docs-mcp/README.md): bài tập ngoại tuyến của nó cần Python nhưng không cần tài khoản đám mây. Sau đó chọn tình huống bạn quan tâm. Các tình huống còn lại chủ yếu là phân tích thiết kế; phần chạy thật (tự chọn) cần dịch vụ bên ngoài và có thể mất phí.

| Tình huống | Bạn sẽ thực hành gì | Trình độ và thời gian |
|---|---|---|
| [Tra cứu tài liệu](./docs-mcp/README.md) | Chạy client trên máy và so kết quả ngoại tuyến với tài liệu trực tuyến. | Trung cấp, 45–90 phút |
| [Tác nhân du lịch](./travelagentsample.md) | Theo dõi một yêu cầu đi qua ứng dụng và các công cụ MCP. | Trung cấp, 20–40 phút |
| [Azure DevOps và YouTube](./UpdateADOItemsFromYT.md) | Thiết kế thao tác cập nhật có phê duyệt và kiểm tra phiên bản. | Trung cấp, 20–40 phút |
| [API Management](./apimsample.md) | Đưa một thao tác REST ra thành công cụ và cân nhắc kiểm soát truy cập. | Trung cấp, 20–40 phút |
| [Đăng bài mạng xã hội](./publora-social-publishing.md) | Thiết kế biện pháp bảo vệ cho công cụ thay đổi dữ liệu bên ngoài. | Trung cấp, 20–40 phút |
| [Danh mục MCP của GitHub](#7-github-mcp-registry--accelerating-agentic-integration) | Đánh giá một tích hợp trước khi tin dùng. | Trung cấp, 20–40 phút |

Thời gian chưa tính cài đặt, tải xuống, tạo tài khoản và tạo tài nguyên đám mây. Trang này để điều hướng, không phải một bài tính giờ riêng. Trước khi bắt đầu, hãy làm xong các bài server và client cốt lõi trong [module 3](../03-GettingStarted/README.md) và ôn lại [bảo mật](../02-Security/README.md). *Host* của MCP là ứng dụng dùng MCP client để giao tiếp với server; *công cụ* (tool) là một thao tác server cung cấp. Xem [các khái niệm cốt lõi](../01-CoreConcepts/README.md) để ôn lại.

## Mục tiêu học tập chính

Qua các tình huống này, bạn sẽ:

- Hiểu MCP được áp dụng thế nào để giải các bài toán kinh doanh cụ thể
- Biết các mẫu tích hợp và cách tiếp cận kiến trúc khác nhau
- Nhận ra thực hành tốt khi triển khai MCP trong doanh nghiệp
- Hiểu những khó khăn và lời giải gặp trong triển khai thực tế
- Tìm được cơ hội áp dụng các mẫu tương tự vào dự án của mình

## Các tình huống tiêu biểu

### 1. [Azure AI Travel Agents – Bản triển khai tham khảo](./travelagentsample.md)

Theo dõi một yêu cầu du lịch đi qua bộ điều phối của ứng dụng và các công cụ MCP chạy độc lập. Bộ điều phối phối hợp các tác nhân; MCP tạo ranh giới công cụ giữa client và server.

### 2. [Cập nhật work item Azure DevOps từ dữ liệu YouTube](./UpdateADOItemsFromYT.md)

Lập kế hoạch cập nhật có phê duyệt cho một work item Azure DevOps bằng lượt xem YouTube. Xem lại nguồn, con số, thời điểm và phiên bản của work item trước khi ghi.

### 3. [Tra cứu tài liệu theo thời gian thực với MCP](./docs-mcp/README.md)

Chạy một Python client với server tài liệu trên máy, có bộ tài liệu chọn sẵn. Nếu muốn, so kết quả với tìm kiếm Microsoft Learn trực tuyến ở chế độ tương thích cũ được bật rõ ràng.

### 4. [Tạo kế hoạch học tập tương tác với MCP](./docs-mcp/README.md)

Cũng trong tình huống tài liệu, nhập chủ đề và thời lượng để dựng các phần theo tuần từ kết quả tìm kiếm. Kết quả không phải câu trả lời do LLM tạo hay đề cương chứng chỉ đã kiểm chứng.

### 5. [Tài liệu ngay trong trình soạn thảo với MCP server trong VS Code](./docs-mcp/README.md)

Tình huống tài liệu có thêm phần hướng dẫn VS Code tự chọn. Cấu hình server từ xa, yêu cầu tìm kiếm chỉ đọc và kiểm tra nguồn.

### 6. [Tạo MCP server bằng APIM](./apimsample.md)

Chọn một thao tác API để đưa ra thành công cụ và cân nhắc kiểm soát truy cập. Phần hướng dẫn tự chọn dùng Azure API Management (APIM), có thể mất phí.
<a id="7-github-mcp-registry--accelerating-agentic-integration"></a>


### 7. [GitHub MCP Registry — đẩy nhanh việc tích hợp tác nhân](https://github.com/mcp)

Danh mục MCP của GitHub giúp bạn tìm các server để tích hợp.

#### Tổng quan
Server nối ứng dụng với công cụ và dữ liệu bên ngoài. Danh mục giúp bạn tìm ứng viên, không xác nhận chúng an toàn hay tương thích.

#### Vấn đề
Các server khác nhau về nhà phát hành, quyền, chất lượng và phiên bản giao thức được hỗ trợ. Một tích hợp lạ cần được xem xét trước khi kết nối.

#### Kiến trúc giải pháp
Xem mục trong danh mục, mã nguồn và hướng dẫn thiết lập của nhà phát hành. Kiểm tra quyền yêu cầu và tính tương thích với client của bạn trước khi kết nối.

#### Lợi ích có thể có
Danh mục giúp dễ tìm chi tiết cấu hình hơn. Đó là điểm bắt đầu để đánh giá, không phải lời bảo chứng.

#### Giá trị chiến lược
Ghi lại phiên bản và quyền bạn đã xem để người khác có thể lặp lại việc đánh giá.

#### Thử làm: đánh giá một mục trong danh mục

Mở [danh mục MCP của GitHub](https://github.com/mcp), chọn một mục và ghi lại nhà phát hành, kho mã nguồn, quyền yêu cầu và phiên bản giao thức trong tài liệu. Bài này không cần cài đặt. Nếu thiếu thông tin nào, ghi là chưa rõ và xem tài liệu của nhà phát hành trước khi kết nối. Có tên trong danh mục chỉ giúp tìm thấy server, không chứng minh nó an toàn hay hỗ trợ một phiên bản giao thức cụ thể.

### 8. [Đăng bài lên mạng xã hội từ một tác nhân](./publora-social-publishing.md)

Tình huống này tìm hiểu **MCP server từ xa có quyền ghi**, tức là server có công cụ thực hiện được hành động bên ngoài, với ví dụ đăng bài mạng xã hội. Bài xét bản nháp, phê duyệt của con người và hẹn giờ mà không cần đăng bài thật.

Hãy cân nhắc phân quyền, phê duyệt của con người, thử lại an toàn và kiểm thử tách biệt. Chú thích công cụ là gợi ý, không phải cơ chế kiểm soát quyền.

## Kết luận

Các tình huống cho thấy những cách dùng MCP khác nhau: đọc tài liệu, nối API có sẵn và phối hợp công việc có thể thay đổi dữ liệu bên ngoài. Hãy dùng các mẫu này làm điểm bắt đầu, không phải chứng nhận sẵn sàng vận hành. Kiểm chứng phiên bản giao thức, SDK, hành vi của nhà cung cấp và phân quyền trong chính môi trường bạn định chạy.

## Tài liệu tham khảo

- [Kho mã GitHub của Azure AI Travel Agents](https://github.com/Azure-Samples/azure-ai-travel-agents)
- [Công cụ Azure DevOps MCP](https://github.com/microsoft/azure-devops-mcp)
- [Công cụ Playwright MCP](https://github.com/microsoft/playwright-mcp)
- [Microsoft Docs MCP Server](https://github.com/MicrosoftDocs/mcp)
- [GitHub MCP Registry — đẩy nhanh việc tích hợp tác nhân](https://github.com/mcp)
- [Ví dụ MCP của cộng đồng](https://github.com/microsoft/mcp)

## Tự kiểm tra

Chọn một tình huống và giải thích ứng dụng nào phối hợp công việc, thao tác nào là công cụ MCP và công cụ cần quyền gì. Ví dụ, trong tình huống tài liệu, Python client gọi công cụ tìm kiếm chỉ đọc; server không điều phối kế hoạch học tập.

## Học tiếp

- Bài trước: [Module 8: Thực hành tốt nhất](../08-BestPractices/README.md)
- Bắt đầu: [Tra cứu tài liệu](./docs-mcp/README.md)
- Sau các tình huống: [Module 5: Chủ đề nâng cao](../05-AdvancedTopics/README.md)
- Bài thực hành tự chọn về sau: [Module 10: Quy trình AI](../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md)
