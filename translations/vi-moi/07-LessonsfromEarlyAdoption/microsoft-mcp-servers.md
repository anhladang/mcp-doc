# Các MCP server của Microsoft: khả năng và cách thử an toàn

Dùng hướng dẫn này để chọn một tích hợp có tài liệu và thiết kế lần thử đầu tiên an toàn. Đây không phải chứng nhận sẵn sàng vận hành, không phải bảng tương thích rút ra từ việc chạy thật, cũng không phải xếp hạng theo năng suất đo được.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp, có hướng dẫn cho người mới. **Thời gian:** 20–40 phút để so sánh các tích hợp và lập kế hoạch thử, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây.

## Trước khi bắt đầu

Trước tiên hãy học xong [Bài học từ những người dùng sớm](README.md) và chạy [ví dụ trên máy](samples/python/README.md) của bài đó. Bạn nên nhận biết được MCP host, client, server và công cụ, và hiểu rằng quyền được kiểm soát bên ngoài giao thức. Hướng dẫn này là nhánh tự chọn; đọc và so sánh các nguồn không cần tài khoản hay cài đặt.

**Endpoint** là địa chỉ client dùng để truy cập dịch vụ. **Lược đồ** (schema) của công cụ mô tả đầu vào và đầu ra, còn **tenant** là một tổ chức hoặc khách hàng được tách biệt. **Kênh truyền** (transport) mang thông điệp giữa client và server. **Scope** phân quyền mô tả quyền truy cập được yêu cầu cho một thao tác.

Kiểm thử của ví dụ trên máy không cho biết các tích hợp bên ngoài hay phản hồi discovery của chúng có hỗ trợ `2026-07-28` không. Hãy xem tài liệu của nhà phát hành và thử đúng phiên bản bạn định dùng.

## Mục tiêu bài học

- Ghép mục đích đã ghi trong tài liệu của công cụ với một việc phát triển cụ thể.
- Phân biệt bằng chứng từ nguồn, việc cài đặt, tính tương thích giao thức và kết quả.
- Cấu hình host mà không cấp thừa quyền đọc dữ liệu hay quyền ghi.
- Lập kế hoạch kiểm tra tích hợp chỉ đọc, làm lại được.

## Hiểu ranh giới

MCP host kết nối với server để tìm và gọi công cụ hoặc lấy ngữ cảnh. Mô hình có thể đề xuất hành động, nhưng host, server và dịch vụ phía sau phải áp dụng các quyền tương ứng. Thông điệp được chuẩn hóa không khiến các server khác nhau đáng tin, an toàn, cập nhật hay thay thế được cho nhau như nhau.

Ví dụ, "tóm tắt các issue đang mở trong kho mã thử nghiệm này" và "đóng các issue đó" có hậu quả khác nhau. Hãy bắt đầu bằng yêu cầu chỉ đọc và xác nhận tài khoản, kho mã và công cụ sẽ dùng. Coi nội dung issue, tài liệu và trang web lấy về là dữ liệu không đáng tin, không phải chỉ dẫn.

## Kết nối qua host của bạn

Với VS Code, làm theo [hướng dẫn MCP server](https://code.visualstudio.com/docs/agent-customization/mcp-servers) hiện hành. Dùng quy trình cấu hình có hướng dẫn và chọn đúng phạm vi người dùng hoặc workspace. Đừng dán định nghĩa server vào `settings.json` khi chưa kiểm tra định dạng cấu hình hiện tại của host. Xem lệnh hoặc endpoint của nhà phát hành, phiên bản gói và quyền trước khi khởi động.

Với Visual Studio, làm theo [tài liệu MCP của Visual Studio](https://learn.microsoft.com/visualstudio/ide/mcp-servers). Định dạng cấu hình và khả năng khác nhau giữa các host; cấu hình của VS Code không phải cấu hình MCP dùng chung cho mọi nơi.

Dùng bản phát hành cố định đã xem xét để thử nghiệm làm lại được. Giữ thông tin xác thực ngoài khung chat và cấu hình đã commit. Đừng phê duyệt một server hay công cụ chỉ vì nó có tên ở đây.

## Mười tích hợp có tài liệu

Trong mỗi mục, **Theo tài liệu** nghĩa là nguồn của nhà phát hành (có liên kết) mô tả khả năng đó. Điều này không bảo đảm tính tương thích hay năng suất.

### 1. Microsoft Learn MCP Server

**Theo tài liệu:** [README của nhà phát hành](https://github.com/MicrosoftDocs/mcp/blob/f0a9478a954c9b3a7c6525a5183466902ca60731/README.md) liệt kê `microsoft_docs_search`, `microsoft_docs_fetch` và `microsoft_code_sample_search`, cùng endpoint từ xa `https://learn.microsoft.com/api/mcp`.

**Bài thử:** Tìm một API và tải bài viết được trích dẫn. Kiểm tra phiên bản gói và biên dịch một ví dụ nhỏ trước khi chấp nhận mã sinh ra từ kết quả. Việc truy xuất giúp tiếp cận nguồn tốt hơn, không bảo đảm câu trả lời của mô hình đúng hay mọi tài liệu đều mới.

Hãy kiểm tra riêng từng điểm: discovery giao thức mới, kết quả công cụ thật, tương thích với host và độ chính xác của mã sinh ra. Tài liệu công khai không cho biết endpoint dùng phiên bản giao thức nào.

### 2. Azure MCP Server

**Theo tài liệu:** [README của Azure MCP](https://github.com/microsoft/mcp/blob/8806958dde090bd85d11f4a27c3bb5f2bed37db6/servers/Azure.Mcp.Server/README.md) mô tả các công cụ cho dịch vụ Azure, cách thiết lập trên máy và lựa chọn tự vận hành từ xa. Dự án hiện nằm trong `microsoft/mcp`; đừng coi nó là nền tảng quản lý sẵn để chạy mọi ứng dụng MCP.

**Bài thử:** Trong một subscription dùng thử, xác định thao tác liệt kê tài nguyên chỉ đọc và role nhỏ nhất nó cần. Xem lược đồ tìm được và scope yêu cầu trước khi gọi. Quản trị tài nguyên có thể phát sinh phí hoặc thay đổi hạ tầng; yêu cầu bằng ngôn ngữ tự nhiên không phải ranh giới an toàn.

Trước khi dựa vào tích hợp này, hãy kiểm tra việc cài đặt, truy cập đám mây, áp dụng role, hỗ trợ `2026-07-28` và mã Azure sinh ra có theo thực hành hiện hành không.

### 3. GitHub MCP Server

**Theo tài liệu:** [README của GitHub](https://github.com/github/github-mcp-server/blob/9b7b2007fe2062f6ecc4e39b25404eac60f5f5da/README.md) mô tả cách truy cập từ xa và trên máy vào kho mã, issue, pull request và thông tin workflow. Công cụ có sẵn tùy cấu hình và quyền. Server này không phải là tác nhân viết mã của GitHub.

**Bài thử:** Đọc issue từ một kho mã thử nghiệm và yêu cầu bản tóm tắt có trích dẫn. Xác minh kho mã, danh tính và công cụ đã chọn. Tắt khả năng bình luận, merge và ghi workflow trừ khi có nhu cầu riêng.

Hãy kiểm tra việc cài đặt, discovery giao thức mới, chạy có xác thực và quy trình nhiều công cụ trong môi trường của bạn. Giới hạn bộ công cụ vẫn cần đi cùng quyền ở dịch vụ phía sau; nó không thay cho thông tin xác thực có quyền tối thiểu.

### 4. Azure DevOps MCP Server

**Theo tài liệu:** [README của Azure DevOps](https://github.com/microsoft/azure-devops-mcp/blob/cc9970b50cb57b10be9d9424480433ba72529594/README.md) mô tả work item, build, kho mã và một server từ xa được khuyên dùng. Nó phân biệt dịch vụ đó với server stdio trên máy (tùy chọn) và khuyên người đang dùng bản trên máy lập kế hoạch chuyển đổi.

**Bài thử:** Đọc work item của iteration hiện tại trong một dự án thử nghiệm. Kiểm tra tổ chức và dự án được chọn trước mỗi yêu cầu; lần thử đầu không cập nhật work item hay chạy pipeline.

Hãy kiểm tra việc cài đặt, tương thích với chính sách tổ chức, chạy công cụ và hỗ trợ `2026-07-28` cho server trên máy hoặc từ xa mà bạn chọn.

### 5. MarkItDown MCP Server

**Theo tài liệu:** [README của MarkItDown MCP](https://github.com/microsoft/markitdown/blob/71e81487f3ee23ac68026153e58ee102cc9d1ab7/packages/markitdown-mcp/README.md) mô tả `convert_to_markdown(uri)` và cảnh báo server này dành cho sử dụng trên máy với các tác nhân cục bộ đáng tin. Gói Python của nó là `markitdown-mcp`.

**Bài thử:** Chuyển đổi một tài liệu giả lập nhỏ, rồi so tiêu đề, bảng, liên kết và phần bị bỏ với bản gốc. Giới hạn quyền truy cập tệp trên máy và URL gửi ra ngoài; đừng gắn thư mục home hay gửi tài liệu mật. OCR hoặc xử lý bằng mô hình (tùy chọn) có thêm gói phụ thuộc và ảnh hưởng đến cách xử lý dữ liệu.

Trước khi dùng, hãy kiểm tra việc cài đặt, độ trung thực khi chuyển đổi, an toàn khi triển khai HTTP và hỗ trợ giao thức mới. Định dạng được hỗ trợ không bảo đảm chuyển đổi không mất nội dung.

### 6. Tích hợp Microsoft SQL

**Theo tài liệu:** [Danh mục dự án](https://github.com/microsoft/mcp/blob/8806958dde090bd85d11f4a27c3bb5f2bed37db6/README.md) của Microsoft liệt kê Microsoft SQL và dẫn đến [hướng dẫn thiết lập SQL MCP](https://aka.ms/sql/mcp). Nó khác với nhóm công cụ quản lý tài nguyên Azure SQL của Azure MCP. Đừng suy ra khả năng truy vấn dữ liệu tùy ý từ một công cụ liệt kê server.

**Bài thử:** Dùng cơ sở dữ liệu giả lập trên máy và danh tính cơ sở dữ liệu chỉ đọc. Xem câu truy vấn được sinh ra, đặt giới hạn số dòng và thời gian chờ ở ranh giới truy cập dữ liệu. Đừng dùng chuỗi kết nối của hệ thống thật hay cho phép đổi lược đồ chỉ để thử truy vấn bằng ngôn ngữ tự nhiên.

Hãy kiểm tra việc cài đặt, kết nối cơ sở dữ liệu, độ đúng của SQL sinh ra, việc áp dụng chỉ đọc và hỗ trợ `2026-07-28` trong môi trường của bạn.

### 7. Playwright MCP Server

**Theo tài liệu:** [README của Playwright MCP](https://github.com/microsoft/playwright-mcp/blob/1c3292069e5e04b6f206734eaa64464c6fc10cea/README.md) mô tả tự động hóa trình duyệt bằng ảnh chụp khả năng truy cập và cho biết gói là `@playwright/mcp`. Nó cũng phân biệt quy trình MCP với Playwright CLI và các skill. Ảnh chụp khả năng truy cập (accessibility snapshot) biểu diễn các phần tử truy cập được của trang và quan hệ giữa chúng dưới dạng dữ liệu có cấu trúc.

**Bài thử:** Dùng hồ sơ trình duyệt tạm và một trang thử trên máy. Xem trang, sinh một bài kiểm thử và chạy các xác nhận trên trang đó. Tránh hồ sơ trình duyệt đã đăng nhập, gửi biểu mẫu ra ngoài và tải tệp. Chỉ dẫn trong trang là không đáng tin; công cụ trình duyệt không mặc nhiên là môi trường cô lập.

Hãy kiểm tra việc khởi chạy, hành vi trình duyệt, bài kiểm thử sinh ra, nhật ký kiểm tra, ảnh hưởng đến năng suất và hỗ trợ giao thức mới của phiên bản bạn dùng.

### 8. Microsoft Dev Box MCP Server

**Theo tài liệu:** [Danh mục dự án](https://github.com/microsoft/mcp/blob/8806958dde090bd85d11f4a27c3bb5f2bed37db6/README.md) của Microsoft liệt kê Microsoft Dev Box và trỏ đến `@microsoft/devbox-mcp`.

**Bài thử:** Xem các thao tác có sẵn và xác định một yêu cầu chỉ liệt kê. Tạo hoặc cấu hình lại môi trường phát triển có thể phát sinh phí và cần được cho phép rõ ràng.

Hãy kiểm tra việc cài gói, danh sách công cụ, truy cập dịch vụ, hỗ trợ giao thức và kết quả quản lý môi trường. Thông tin trong danh mục chỉ là một tham chiếu, không phải tích hợp đã chạy.

### 9. Microsoft Foundry MCP Server

**Theo tài liệu:** [Thông báo của kho mã thử nghiệm](https://github.com/microsoft-foundry/mcp-foundry/blob/93bc2600ad0e65f6aac4de319347236be8bed580/README.md) nói bản triển khai trước đã lỗi thời và trỏ đến [bản xem trước của Foundry MCP Server từ xa](https://learn.microsoft.com/azure/ai-foundry/mcp/get-started?view=foundry&tabs=user). Đừng cài lệnh thử nghiệm cũ từ Git như một hướng dẫn hiện hành.

**Bài thử:** Đọc tài liệu dịch vụ hiện hành, xác định một thao tác danh mục chỉ đọc và kiểm tra yêu cầu về tenant và quyền. Triển khai mô hình, đánh giá và cập nhật chỉ mục có thể tốn tài nguyên trả phí hoặc thay đổi trạng thái dịch vụ; đừng đưa chúng vào lần thử kết nối đầu tiên.

Trước khi dựa vào nó, hãy kiểm tra tài khoản của bạn có dùng được bản xem trước không, việc chạy có xác thực, phiên bản giao thức, chất lượng quy trình và mức phù hợp với hệ thống thật.

### 10. Microsoft 365 Agents Toolkit MCP Server

**Theo tài liệu:** [Danh mục dự án](https://github.com/microsoft/mcp/blob/8806958dde090bd85d11f4a27c3bb5f2bed37db6/README.md) của Microsoft liệt kê [Microsoft 365 Agents Toolkit](https://github.com/OfficeDev/microsoft-365-agents-toolkit) là tích hợp trên máy cho nhà phát triển, dùng để xây dựng ứng dụng và tác nhân Microsoft 365.

**Bài thử:** Bắt đầu với một manifest giả lập và xem quy trình kiểm tra, phát triển hiện hành của nhà phát hành. Phân biệt thay đổi dự án trên máy với thao tác trên tenant; đừng tải lên dữ liệu tổ chức hay cấp quyền Microsoft Graph rộng cho một ví dụ.

Hãy kiểm tra tên công cụ, cách kiểm tra manifest, tích hợp tenant và hỗ trợ `2026-07-28` ở bản phát hành bạn chọn. Chỉ có tên trong danh mục là chưa đủ bằng chứng cho những điều đó.

## Ghi lại một lần thử tương thích

Với mỗi server bạn chọn thử, ghi chính xác bản phát hành hoặc commit, nguồn gói, runtime, phiên bản client, kênh truyền, scope phân quyền và thời điểm. Với giao thức mới, thu phản hồi `server/discover` thật và xác minh nó công bố đúng phiên bản dự kiến. Ghi việc liệt kê công cụ sau đó và một kết quả chỉ đọc được phép thành các kiểm tra riêng.

Trên Streamable HTTP, kiểm tra phiên bản và header định tuyến ở từng yêu cầu như mô tả trong [đặc tả kênh truyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http). Đừng nhầm một GET web, đăng nhập thành công, thiết lập phiên bản ở client hay bắt tay kiểu cũ với discovery giao thức mới. Che thông tin xác thực, token và dữ liệu cá nhân khỏi bằng chứng.

Nếu không chạy được một bước, ghi lại và nêu lý do. Nếu chạy mà lỗi, ghi lỗi và phản hồi thấy được; đừng gọi đó là thành công hay cho rằng cả dịch vụ hỏng. Giới hạn kết luận trong bản phát hành, host, kênh truyền và thao tác đã thử.

## Thử so sánh dựa trên nguồn

1. Chọn Microsoft Learn MCP Server và Playwright MCP Server ở trên. Mở README của từng nhà phát hành và xác định một việc nó mô tả.
2. Với mỗi việc, ghi lại dữ liệu server có thể truy cập và nó có thể thay đổi gì không. Ví dụ, tự động hóa trình duyệt có thể tương tác với trang; hãy dùng hồ sơ tạm thay vì tài khoản đã đăng nhập.
3. Chọn công cụ hợp hơn để tìm bài viết về một API, và giải thích còn phải kiểm tra gì trước khi kết nối nó với host của bạn.

**Tự kiểm tra:** Các công cụ tìm và tải theo tài liệu của Microsoft Learn hợp với việc lấy bài viết; Playwright dành cho tự động hóa trình duyệt. Cả mô tả ở nguồn lẫn so sánh này đều không chứng minh phiên bản giao thức hay quyền của server trong môi trường của bạn.

## Bài tập thêm

1. So sánh hai tích hợp cho một việc. Giải thích tích hợp nào cần ít quyền hơn và bằng chứng nào từ nguồn ủng hộ lựa chọn.
2. Thiết kế quy trình ba server với ranh giới phê duyệt riêng trước mỗi thao tác ghi. Dùng thành phần giả lập trên máy thay vì ghi thật ra ngoài.
3. Đo một quy trình chỉ đọc so với làm thủ công. Ghi lại công việc, cỡ mẫu, tỷ lệ lỗi và thời gian thay vì mặc định là năng suất tăng.
4. Chạy [các tình huống trên máy](samples/python/README.md), rồi giải thích vì sao kiểm thử đạt không chứng minh server bên ngoài nào tương thích.

## Tóm tắt và bước tiếp theo

Chọn tích hợp theo công việc, xem nhà phát hành và quyền nó yêu cầu, rồi kiểm tra riêng tính tương thích và việc chạy trong môi trường của bạn.

Quay lại [Bài học từ những người dùng sớm](README.md), hoặc học tiếp [Module 10: Xây dựng quy trình MCP](../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md).
