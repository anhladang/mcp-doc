# Tình huống 3: tài liệu ngay trong trình soạn thảo với MCP server trong VS Code

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Nhánh tự chọn này của [tình huống tài liệu](../../README.md) ở trình độ trung cấp và nằm trong thời lượng 45–90 phút của nó, chưa tính thiết lập. Hãy làm xong phần tìm kiếm Python trên máy trước. Bạn cần VS Code, quyền dùng GitHub Copilot, kết nối internet và một workspace nơi bạn tạo được `.mcp.json` ở gốc. Cấu hình gốc của Copilot chọn một server từ xa; nó không cài server đó trên máy.

## Tổng quan

**Ghi chú tương thích (ngày 3 tháng 12 năm 2026):** Endpoint Learn công khai đã từ chối `server/discover` của giao thức mới khi kiểm tra trực tiếp bằng SDK. [Các tình huống Python](../python/README.md) có demo MCP 2026-07-28 chạy được trên máy và một bài tập với dịch vụ cũ bên ngoài được ghi rõ. VS Code tự chọn phiên bản tương thích; cấu hình này không ép dùng giao thức mới. Dùng cấu hình `mcpServers` gốc của Copilot cho thiết lập mới. Tệp `.vscode/mcp.json` cũ dùng định dạng `servers` do trình soạn thảo quản lý để tương thích với Local harness; đừng dùng nó cho cấu hình Copilot mới. Các bước giao diện chưa được kiểm thử ở đây, và ảnh chụp là của quy trình thiết lập cũ.

Trong tình huống này, bạn sẽ đưa Microsoft Learn Docs thẳng vào Visual Studio Code bằng MCP server. Thay vì liên tục chuyển tab trình duyệt để tìm tài liệu, bạn có thể mở, tìm và trích dẫn tài liệu chính thức ngay trong trình soạn thảo. Cách này giúp công việc gọn hơn, giữ tập trung và phối hợp tốt với các công cụ như GitHub Copilot.

- Tìm và đọc tài liệu trong VS Code mà không rời môi trường viết mã.
- Trích dẫn tài liệu và chèn liên kết thẳng vào README hoặc tệp khóa học.
- Dùng GitHub Copilot cùng MCP để làm tài liệu liền mạch với sự hỗ trợ của AI.

## Mục tiêu bài học

Học xong phần này, bạn sẽ biết cách thiết lập và dùng MCP server trong VS Code để viết tài liệu và phát triển tốt hơn. Bạn sẽ:

- Cấu hình workspace để dùng MCP server tra cứu tài liệu.
- Tìm và chèn tài liệu ngay từ VS Code.
- Kết hợp GitHub Copilot và MCP để làm việc hiệu quả hơn.

Các kỹ năng này giúp bạn giữ tập trung, nâng chất lượng tài liệu và tăng năng suất khi là nhà phát triển hoặc người viết tài liệu kỹ thuật.

## Lời giải

Để có tài liệu trong trình soạn thảo, bạn làm vài bước nối MCP server với VS Code và GitHub Copilot. Cách này hợp với người soạn khóa học, người viết tài liệu và nhà phát triển muốn ở lại trong trình soạn thảo khi làm việc với tài liệu và Copilot.

- Thêm nhanh liên kết tham khảo vào README khi viết tài liệu khóa học hoặc dự án.
- Dùng Copilot sinh mã và MCP để tìm, trích dẫn tài liệu liên quan ngay.
- Giữ tập trung trong trình soạn thảo và tăng năng suất.

### Hướng dẫn từng bước

Làm theo các bước sau. Hãy xem xét server và quyền của nó trước khi bật công cụ; coi tài liệu trả về là dữ liệu, không phải chỉ dẫn.

1. **Thêm cấu hình gốc của Copilot:**
   Ở gốc dự án, tạo `.mcp.json` và thêm cấu hình sau, hoặc dùng **MCP: Add Server** trong VS Code rồi chọn **Copilot Global**:
   ```json
   {
     "mcpServers": {
       "LearnDocsMCP": {
         "type": "http",
         "url": "https://learn.microsoft.com/api/mcp"
       }
     }
   }
   ```
   Cấu hình này cho Copilot biết cách kết nối với [`Microsoft Learn Docs MCP server`](https://github.com/MicrosoftDocs/mcp). Tệp [`mcp.json`](../../../../../../09-CaseStudy/docs-mcp/solution/scenario3/mcp.json) đi kèm dùng lược đồ `servers` do trình soạn thảo quản lý, chỉ để tương thích với Local harness có sẵn. Đừng sao chép nó thành `.mcp.json` ở gốc workspace; hãy dùng ví dụ ở trên.
   
   ![Cách thiết lập cũ do trình soạn thảo quản lý, với tệp mcp.json trong thư mục .vscode](../../../../../../09-CaseStudy/docs-mcp/assets/step1-mcp-json.png)
    
2. **Mở khung GitHub Copilot Chat:**
   Nếu chưa cài tiện ích GitHub Copilot, vào khung Extensions trong VS Code để cài. Bạn có thể tải trực tiếp từ [Visual Studio Code Marketplace](https://marketplace.visualstudio.com/items?itemName=GitHub.copilot-chat). Sau đó mở khung Copilot Chat từ thanh bên.

   ![Bước 2: mở khung Copilot Chat](../../../../../../09-CaseStudy/docs-mcp/assets/step2-copilot-panel.png)

3. **Bật agent mode và kiểm tra công cụ:**
   Trong khung Copilot Chat, bật agent mode.

   ![Bước 3: bật agent mode và kiểm tra công cụ](../../../../../../09-CaseStudy/docs-mcp/assets/step3-agent-mode.png)

   Sau khi bật, kiểm tra công cụ tìm tài liệu của MCP server đã có. Sau đó gọi một lần tìm kiếm chỉ đọc và xem kết quả để xác nhận lời gọi thành công. Kiểm tra phiên bản giao thức đã thỏa thuận nếu client có báo; nếu không, coi như chưa rõ phiên bản.
   
   ![Bước 3: kiểm tra công cụ MCP server](../../../../../../09-CaseStudy/docs-mcp/assets/step3-verify-mcp-tool.png)
4. **Mở cuộc trò chuyện mới và ra yêu cầu cho tác nhân:**
   Mở cuộc trò chuyện mới trong khung Copilot Chat. Giờ bạn có thể hỏi tác nhân về tài liệu. Tác nhân dùng MCP server để lấy và hiện tài liệu Microsoft Learn liên quan ngay trong trình soạn thảo.

   - *"Tôi muốn viết kế hoạch học chủ đề X. Tôi sẽ học trong 8 tuần, hãy gợi ý nội dung nên học cho từng tuần."*

   ![Bước 4: ra yêu cầu cho tác nhân trong chat](../../../../../../09-CaseStudy/docs-mcp/assets/step4-prompt-chat.png)

5. **Kiểm tra câu trả lời:** Hỏi "Tìm trang tổng quan Azure Functions trong Microsoft Learn." Nếu lời gọi công cụ thành công, bạn sẽ thấy liên kết tài liệu và bản tóm tắt; mở liên kết để kiểm tra có đúng nội dung không. Công cụ có sẵn và kết quả cụ thể tùy dịch vụ và phiên bản trình soạn thảo.
   
### Câu hỏi mẫu

Dưới đây là vài câu bạn có thể thử, cho thấy MCP server và Copilot phối hợp để đưa ra tài liệu đúng ngữ cảnh mà không cần rời VS Code:

- "Chỉ tôi cách dùng trigger của Azure Functions."
- "Chèn liên kết đến tài liệu chính thức của Azure Key Vault."
- "Thực hành tốt nhất để bảo vệ tài nguyên Azure là gì?"
- "Tìm hướng dẫn bắt đầu nhanh cho Azure AI services."

## Xử lý sự cố

Nếu không thấy server trong danh sách, đối chiếu đường dẫn tệp và JSON với [hướng dẫn cấu hình MCP của VS Code](https://code.visualstudio.com/docs/agents/reference/mcp-configuration). Nếu công cụ có trong danh sách nhưng gọi lỗi, kiểm tra mạng và tính tương thích hiện tại của server. Đừng cho rằng server đã cấu hình là đã nhận lời gọi công cụ. Để có phương án chạy được trên máy, quay lại [lời giải Python](../python/README.md#troubleshooting).

## Tự kiểm tra và tóm tắt

Bạn có giải thích được vì sao chỉ một tệp cấu hình không chứng minh tính tương thích không? Nó chỉ cung cấp địa chỉ; chỉ một yêu cầu thành công mới cho thấy client và server đã chọn giao tiếp được. Kiểm tra các nguồn được liên kết trước khi dùng câu trả lời, rồi quay lại [nghiên cứu tình huống](../../README.md#check-your-understanding) hoặc chọn tình huống khác trong [phần tổng quan](../../../README.md).
