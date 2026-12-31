# Model Context Protocol (MCP) dành cho người mới bắt đầu

![MCP-for-beginners](../../images/mcp-beginners.png) 

[![GitHub contributors](https://img.shields.io/github/contributors/microsoft/mcp-for-beginners.svg)](https://GitHub.com/microsoft/mcp-for-beginners/graphs/contributors)
[![GitHub issues](https://img.shields.io/github/issues/microsoft/mcp-for-beginners.svg)](https://GitHub.com/microsoft/mcp-for-beginners/issues)
[![GitHub pull-requests](https://img.shields.io/github/issues-pr/microsoft/mcp-for-beginners.svg)](https://GitHub.com/microsoft/mcp-for-beginners/pulls)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)
[![MCP Toplist](https://mcptoplist.com/badge/mcp.so%2Fmcp-for-beginners%2Fmicrosoft.svg)](https://mcptoplist.com/server/mcp.so%2Fmcp-for-beginners%2Fmicrosoft)

[![GitHub watchers](https://img.shields.io/github/watchers/microsoft/mcp-for-beginners.svg?style=social&label=Watch)](https://github.com/microsoft/mcp-for-beginners)
[![GitHub forks](https://img.shields.io/github/forks/microsoft/mcp-for-beginners.svg?style=social&label=Fork)](https://GitHub.com/microsoft/mcp-for-beginners/fork)
[![GitHub stars](https://img.shields.io/github/stars/microsoft/mcp-for-beginners?style=social&label=Star)](https://github.com/microsoft/mcp-for-beginners)

[![Microsoft Foundry Discord](https://dcbadge.limes.pink/api/server/nTYy5BXMWG)](https://discord.gg/nTYy5BXMWG)

Bạn muốn trợ lý AI có thể tra cứu tài liệu, tính toán hay gọi một dịch vụ bên ngoài? Giáo trình mã nguồn mở này hướng dẫn bạn dùng Model Context Protocol (MCP) để kết nối các thành phần đó. Qua ví dụ thực tế bằng .NET (C#), Java, TypeScript, JavaScript, Rust và Python, bạn sẽ đi từ server đầu tiên xử lý từng yêu cầu đến khám phá tính năng, phân quyền, kiểm thử, triển khai, định tuyến và mở rộng hệ thống. Mục tiêu là xây dựng quy trình AI an toàn, có thể tách thành từng phần để phát triển và mở rộng.

## Bạn sẽ học được gì?

- Phân biệt host, client và server trong MCP, đồng thời giải thích mỗi thành phần làm được gì.
- Hiểu cách MCP xử lý từng yêu cầu độc lập. Bạn không cần mở phiên làm việc. Server mô tả khả năng của mình qua `server/discover` và mỗi yêu cầu đều mang theo siêu dữ liệu riêng.
- Xây dựng và kiểm thử một MCP server, sau đó kết nối client với server đó.
- Áp dụng các biện pháp bảo mật cho ứng dụng MCP.
- Dùng MCP trong dự án thực tế và tìm hiểu các mẫu thiết kế nâng cao.

## Bắt đầu nhanh

Để chạy thử, bạn cần kiến thức lập trình cơ bản, [Git](https://git-scm.com/downloads), [Visual Studio Code](https://code.visualstudio.com/) và [Node.js 26.14.0 LTS](https://nodejs.org/dist/v26.14.0/) đi kèm npm.

1. Tải kho mã về máy rồi mở trong VS Code.

   ```bash
   git clone https://github.com/microsoft/mcp-for-beginners.git
   cd mcp-for-beginners
   code .
   ```

   Nếu muốn bỏ qua các bản dịch khi tải, hãy làm theo hướng dẫn sparse checkout trong phần [Hỗ trợ nhiều ngôn ngữ](#multi-language-support).
2. Cài các gói phụ thuộc và biên dịch [ví dụ server đầu tiên bằng TypeScript](./03-GettingStarted/01-first-server/solution/typescript/README.md).

   ```bash
   cd 03-GettingStarted/01-first-server/solution/typescript
   npm ci
   npm run build
   ```

3. Chạy `npm run inspector` theo hướng dẫn trong ví dụ. Dùng Inspector 2.18.0 đã vá lỗi, chọn giao thức hiện đại (modern), kết nối rồi gọi `add` với hai đối số `1` và `2`. Kết quả mong đợi là `3`. Xem [hướng dẫn sử dụng Inspector](./03-GettingStarted/13-mcp-inspector/README.md) để hiểu cách dùng công cụ và cảnh báo bảo mật đối với bản 2.17.0.

   Nếu kho gói bạn đang dùng không có Inspector, hãy làm theo [hướng dẫn biên dịch từ mã nguồn](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md). Trong thư mục ví dụ, chạy lệnh dưới đây sau khi thay `<inspector-cli-path>` bằng đường dẫn đến chương trình CLI vừa biên dịch.

   ```bash
   node "<inspector-cli-path>" node build/index.js stdio --method tools/call --tool-name add --tool-arg a=1 b=2 --protocol-era modern
   ```
4. Học tiếp [bài xây dựng server đầu tiên](./03-GettingStarted/01-first-server/README.md) rồi theo [lộ trình học](#your-learning-journey). Nếu muốn dùng ngôn ngữ khác, hãy chọn một [ví dụ máy tính](#basic-mcp-calculator-samples), chẳng hạn như [bản Python](./03-GettingStarted/samples/python/README.md).

## Phiên bản MCP

Giáo trình dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). MCP dùng ngày phát hành để định danh phiên bản giao thức. Xem [quy tắc đặt phiên bản](https://modelcontextprotocol.io/specification/versioning) và [những thay đổi của MCP](./01-CoreConcepts/mcp-2026-07-28.md) để biết thêm chi tiết.

Bản `2026-07-28` bỏ bước bắt tay `initialize` và cơ chế quản lý phiên bằng `Mcp-Session-Id`. Bạn có thể gọi công cụ ngay mà không cần mở phiên. Mỗi yêu cầu đều ghi rõ phiên bản giao thức và khả năng của client. Nếu muốn biết trước server hỗ trợ gì, client có thể gọi `server/discover`. Ứng dụng vẫn có thể tự lưu trạng thái khi cần. Các bài minh họa cách hoạt động của phiên bản cũ đều ghi rõ là *legacy*.

## Tình trạng cập nhật

Tính đến ngày 4 tháng 12 năm 2026, các bài học và ví dụ do dự án phát triển trong các mô-đun 00–12 đều hướng tới MCP `2026-07-28`. Server, host và dịch vụ bên ngoài được nhắc đến trong bài có thể hỗ trợ phiên bản khác.

- **Kiểm tra tự động.** [Quy trình kiểm tra ví dụ](https://github.com/microsoft/mcp-for-beginners/actions/runs/48531343374) ([tệp cấu hình](../../.github/workflows/samples-ci.yml)) đã chạy thành công 60 tác vụ trên nhánh `main` tại commit `7977ad14`. Một tác vụ có điều kiện được bỏ qua. Quy trình bao gồm Rust, Java, JavaScript, TypeScript, .NET và Python. Một số tác vụ dùng chung bộ kiểm thử cho nhiều ví dụ. Các thay đổi sau đó được kiểm tra trong từng pull request.
- **Phạm vi kiểm tra.** Quy trình biên dịch và kiểm thử ngoại tuyến. Quy trình chưa chạy từng đoạn mã trong bài, chưa thử gọi trực tiếp dịch vụ mô hình hoặc đám mây, đăng nhập hay thao tác với công cụ đồ họa. Xem phần chuẩn bị của từng bài để biết bước nào cần tài khoản hoặc tài nguyên riêng.
- **Chi tiết và lịch sử.** [Nhật ký thay đổi](./changelog.md) ghi lại các lần cập nhật giáo trình theo ngày. [Báo cáo khắc phục](./REMEDIATION_REPORT.md) cho biết những gì đã kiểm tra và các vấn đề còn tồn tại. [Báo cáo đánh giá](./AUDIT_REPORT.md) lưu lại mốc đối chiếu ban đầu ngày 2 tháng 12.
- **Bản dịch.** Trong quy trình chính thức của dự án, nhóm biên soạn chỉ cập nhật thủ công các tệp tiếng Anh. Bản dịch tự động có thể chưa phản ánh các thay đổi gần đây.

<a id="your-learning-journey"></a>

## Lộ trình học

Bạn có thể học theo năm chặng dưới đây hoặc chọn chủ đề trong bảng giáo trình.

1. **Hiểu nguyên lý.** Bắt đầu với [bài nhập môn](./00-Introduction/README.md) và [các khái niệm cốt lõi](./01-CoreConcepts/README.md).
2. **Tự xây dựng.** Tạo [server đầu tiên](./03-GettingStarted/01-first-server/README.md), [client](./03-GettingStarted/02-client/README.md) và [client có tích hợp LLM](./03-GettingStarted/03-llm-client/README.md). Sau đó tìm hiểu [VS Code](./03-GettingStarted/04-vscode/README.md), [stdio](./03-GettingStarted/05-stdio-server/README.md), [Streamable HTTP](./03-GettingStarted/06-http-streaming/README.md) và [MCP Inspector](./03-GettingStarted/13-mcp-inspector/README.md). Bạn có thể thử thêm [Foundry Toolkit](./03-GettingStarted/07-aitk/README.md) và [các ứng dụng chủ MCP khác](./03-GettingStarted/12-mcp-hosts/README.md).
3. **Bảo mật.** Tìm hiểu [bảo mật MCP](./02-Security/README.md), [xác thực cơ bản](./03-GettingStarted/11-simple-auth/README.md), [OAuth](./05-AdvancedTopics/mcp-oauth2-demo/README.md) và [Microsoft Entra ID](./05-AdvancedTopics/mcp-security-entra/README.md).
4. **Ứng dụng.** Học cách [kiểm thử](./03-GettingStarted/08-testing/README.md), [triển khai](./03-GettingStarted/09-deployment/README.md), [áp dụng vào dự án](./04-PracticalImplementation/README.md) rồi xem [kinh nghiệm phát triển](./08-BestPractices/README.md) và [các tình huống thực tế](./09-CaseStudy/README.md).
5. **Học chuyên sâu.** Chọn [chủ đề nâng cao](./05-AdvancedTopics/README.md), [đóng góp cho cộng đồng](./06-CommunityContributions/README.md), [kinh nghiệm triển khai ban đầu](./07-LessonsfromEarlyAdoption/README.md), [workshop](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md), [thực hành cơ sở dữ liệu](./11-MCPServerHandsOnLabs/README.md) hoặc [công cụ phát triển](./12-tooling/README.md). Bạn cũng có thể tìm hiểu [server nâng cao](./03-GettingStarted/10-advanced/README.md), [thu thập thông tin qua nhiều lượt với MRTR](./05-AdvancedTopics/mcp-protocol-features/README.md) và [MCP Apps](./03-GettingStarted/15-mcp-apps/README.md).

## Toàn bộ giáo trình

Thời lượng chỉ dùng để lập kế hoạch, chưa bao gồm thiết lập, tải xuống và cấp phát tài nguyên đám mây. Các trang mục lục không tính thành bài riêng. Bạn có thể bắt đầu ở mức **cơ bản** khi chưa biết MCP. Ở mức **trung cấp**, bạn cần biết xây dựng một công cụ chạy trên máy. Ở mức **nâng cao**, bạn cần biết bảo mật và kiểm thử công cụ đó. Mỗi bài đều nêu rõ yêu cầu đầu vào.

| Mục | Chủ đề | Nội dung | Liên kết | Trình độ | Thời gian dự kiến |
|--------|-------|-------------|------|-------|----------------|
| 00 | Nhập môn MCP | MCP là gì và đóng vai trò gì trong quy trình xử lý của ứng dụng AI? | [Đọc bài](./00-Introduction/README.md) | Cơ bản | 20–40 phút |
| 0.1 | Bảng thuật ngữ MCP | Tra cứu cách hiểu host, client, server, discovery, phân quyền và những thuật ngữ cốt lõi khác. | [Tra cứu](./00-Introduction/glossary.md) | Cơ bản | Tra cứu |
| 01 | Các khái niệm cốt lõi | Tìm hiểu kỹ hơn về các thành phần của MCP và cách chúng phối hợp. | [Đọc bài](./01-CoreConcepts/README.md) | Cơ bản | 20–40 phút |
| 1.1 | MCP có gì mới trong bản 2026-07-28? | Tìm hiểu giao thức không lưu trạng thái, cơ chế mở rộng và các tính năng được khuyến cáo ngừng dùng. | [Hướng dẫn](./01-CoreConcepts/mcp-2026-07-28.md) | Cơ bản | 20–40 phút |
| 02 | Bảo mật trong MCP | Nhận diện mối đe dọa và cách phòng tránh. Phần danh sách kiểm tra cho doanh nghiệp là tự chọn. | [Đọc bài](./02-Security/README.md) | Cơ bản | 20–40 phút |
| 2.1 | Phân quyền với CIMD và DCR | Dùng một server MCP có kiểm soát truy cập để so sánh CIMD, cách đăng ký được khuyến nghị, với DCR, phương án dự phòng đã lỗi thời. | [Ví dụ](./02-Security/samples/cimd-dcr-auth/README.md) | Nâng cao | 60–120 phút |
| 03 | Bắt đầu thực hành với MCP | Thiết lập môi trường, tạo server và client cơ bản rồi kết nối chúng. | [Đọc bài](./03-GettingStarted/README.md) | Cơ bản | Mục lục |
| 3.1 | Server đầu tiên | Tự xây dựng MCP server đầu tiên. | [Hướng dẫn](./03-GettingStarted/01-first-server/README.md) | Cơ bản | 45–90 phút |
| 3.2 | Client đầu tiên | Viết một MCP client cơ bản. | [Hướng dẫn](./03-GettingStarted/02-client/README.md) | Cơ bản | 45–90 phút |
| 3.3 | Client sử dụng LLM | Tích hợp mô hình ngôn ngữ lớn vào client. | [Hướng dẫn](./03-GettingStarted/03-llm-client/README.md) | Cơ bản | 45–90 phút |
| 3.4 | Tích hợp với VS Code | Sử dụng MCP server trong VS Code. | [Hướng dẫn](./03-GettingStarted/04-vscode/README.md) | Cơ bản | 45–90 phút |
| 3.5 | Server dùng stdio | Tạo server giao tiếp qua luồng vào và luồng ra tiêu chuẩn. | [Hướng dẫn](./03-GettingStarted/05-stdio-server/README.md) | Cơ bản | 45–90 phút |
| 3.6 | Truyền dữ liệu theo luồng qua HTTP | Triển khai HTTP streaming trong MCP. | [Hướng dẫn](./03-GettingStarted/06-http-streaming/README.md) | Cơ bản | 45–90 phút |
| 3.7 | Microsoft Foundry Toolkit | Dùng Microsoft Foundry Toolkit với MCP. | [Hướng dẫn](./03-GettingStarted/07-aitk/README.md) | Cơ bản | 45–90 phút |
| 3.8 | Kiểm thử | Kiểm tra hoạt động của MCP server do bạn viết. | [Hướng dẫn](./03-GettingStarted/08-testing/README.md) | Trung cấp | 45–90 phút |
| 3.9 | Triển khai | Đưa MCP server vào môi trường vận hành thực tế. | [Hướng dẫn](./03-GettingStarted/09-deployment/README.md) | Trung cấp | 60–120 phút |
| 3.10 | Sử dụng server nâng cao | Khai thác các tính năng nâng cao và cải thiện kiến trúc. | [Hướng dẫn](./03-GettingStarted/10-advanced/README.md) | Nâng cao | 60–120 phút |
| 3.11 | Nhập môn xác thực và phân quyền | Học từ các nguyên tắc cơ bản đến kiểm soát truy cập theo vai trò (RBAC). | [Hướng dẫn](./03-GettingStarted/11-simple-auth/README.md) | Trung cấp | 60–120 phút |
| 3.12 | Ứng dụng chủ MCP | Cấu hình Claude Desktop, Cursor, Cline và các host khác. | [Hướng dẫn](./03-GettingStarted/12-mcp-hosts/README.md) | Cơ bản | 45–90 phút |
| 3.13 | MCP Inspector | Dùng Inspector để gỡ lỗi và kiểm thử MCP server. | [Hướng dẫn](./03-GettingStarted/13-mcp-inspector/README.md) | Cơ bản | 30–45 phút |
| 3.14 | Hỏi người dùng hoặc mô hình (đã chuyển) | Giữ lại liên kết cũ. Xem mục 3.18 để hỏi người dùng, mục 5.6 hoặc 3.3 để hỏi mô hình. | [Xem vị trí mới](./03-GettingStarted/14-sampling/README.md) | Tra cứu | 5 phút |
| 3.15 | MCP Apps | Xây dựng ứng dụng MCP. | [Hướng dẫn](./03-GettingStarted/15-mcp-apps/README.md) | Nâng cao | 60–120 phút |
| 3.16 | Foundry Toolbox là gì? | **Tự chọn, cần dịch vụ đám mây.** Dùng MCP Inspector và Python để liệt kê công cụ trong Microsoft Foundry Toolbox. Cần tài nguyên Azure có tính phí. | [Hướng dẫn](./03-GettingStarted/16-foundry-toolbox/README.md) | Trung cấp | 30–45 phút |
| 3.17 | Yêu cầu không lưu trạng thái và mã tham chiếu tường minh | Tìm hiểu discovery, metadata, giỏ hàng gắn với từng người gọi và hai bản sao server nhận yêu cầu luân phiên. Có ví dụ Python, TypeScript, C# và phần trao đổi cốt lõi viết bằng Java, Rust. | [Hướng dẫn](./03-GettingStarted/17-stateless-core/README.md) | Trung cấp | 45–60 phút |
| 3.18 | Thu thập thông tin qua nhiều lượt | Hỏi thêm thông tin, xin chấp thuận, bảo vệ trạng thái để tiếp tục và thử lại an toàn. Chế độ URL cho phép trả lời trong trình duyệt mà không lộ thông tin đăng nhập. Có Python, TypeScript, C# và client Java cho chế độ URL. | [Hướng dẫn](./03-GettingStarted/18-multi-round-trip/README.md) | Trung cấp | 45–60 phút |
| 3.19 | Đăng ký nhận sự kiện thay đổi | Dùng Python để lắng nghe, xác nhận và lọc sự kiện, kết nối lại sau khi mất luồng và dùng khóa thao tác để tránh xử lý trùng khi thử lại. | [Hướng dẫn](./03-GettingStarted/19-subscriptions/README.md) | Trung cấp | 30–45 phút |
| 3.20 | Chuyển đổi từ phiên bản tháng 11 | Kiểm tra hai đầu kết nối cũ và mới. Chỉ chuyển về bản cũ khi được phép, tuyệt đối tránh làm vậy khi gặp lỗi phân quyền. Xác nhận phiên bản qua bản ghi thông điệp. Thực hành bằng Python và xem hướng dẫn cho Python, TypeScript, C#, Java và Rust. | [Hướng dẫn](./03-GettingStarted/20-migrate-legacy-peer/README.md) | Nâng cao | 60–75 phút |
| 04 | Ứng dụng thực tế | Sử dụng SDK, gỡ lỗi, kiểm thử và viết mẫu prompt có thể dùng lại. | [Đọc bài](./04-PracticalImplementation/README.md) | Trung cấp | 60–120 phút |
| 4.1 | Phân trang | Dùng con trỏ (cursor) để đọc từng phần của tập kết quả lớn. | [Hướng dẫn](./04-PracticalImplementation/pagination/README.md) | Trung cấp | 45–90 phút |
| 4.2 | Bộ nhớ đệm | Lưu danh mục mà vẫn tách biệt dữ liệu của từng bên thuê (tenant). Tìm hiểu `ttlMs`, `cacheScope`, bộ nhớ đệm riêng cho từng ngữ cảnh phân quyền và cách vô hiệu hóa dữ liệu cũ khi có thay đổi. | [Hướng dẫn](./04-PracticalImplementation/caching/README.md) | Trung cấp | 30–45 phút |
| 05 | Chủ đề MCP nâng cao | Tìm hiểu AI đa phương thức, mở rộng hệ thống và ứng dụng trong doanh nghiệp. | [Đọc bài](./05-AdvancedTopics/README.md) | Nâng cao | Mục lục |
| 5.1 | Tích hợp Azure | Kết nối MCP với Azure. | [Hướng dẫn](./05-AdvancedTopics/mcp-integration/README.md) | Nâng cao | 60–120 phút |
| 5.2 | Đa phương thức | Xử lý nhiều dạng dữ liệu khác nhau. | [Hướng dẫn](./05-AdvancedTopics/mcp-multi-modality/README.md) | Nâng cao | 60–120 phút |
| 5.3 | Ví dụ OAuth 2.0 | Triển khai cơ chế xác thực dùng OAuth 2.0. | [Hướng dẫn](./05-AdvancedTopics/mcp-oauth2-demo/README.md) | Trung cấp | 60–120 phút |
| 5.4 | Truyền ngữ cảnh tường minh | Dùng đối số, URI tài nguyên và mã tham chiếu do server cấp. Bản MCP `2026-07-28` khuyến cáo ngừng dùng Roots. | [Hướng dẫn](./05-AdvancedTopics/mcp-root-contexts/README.md) | Nâng cao | 60–120 phút |
| 5.5 | Định tuyến | Tìm hiểu các chiến lược định tuyến trong MCP. | [Hướng dẫn](./05-AdvancedTopics/mcp-routing/README.md) | Nâng cao | 60–120 phút |
| 5.6 | Gọi trực tiếp mô hình | Gọi dịch vụ cung cấp mô hình với giới hạn chi phí và bước xin phép riêng. Bản MCP `2026-07-28` khuyến cáo ngừng dùng Sampling. | [Hướng dẫn](./05-AdvancedTopics/mcp-sampling/README.md) | Nâng cao | 60–120 phút |
| 5.7 | Mở rộng hệ thống | Tăng khả năng phục vụ của hệ thống MCP. | [Hướng dẫn](./05-AdvancedTopics/mcp-scaling/README.md) | Nâng cao | 60–120 phút |
| 5.8 | Bảo mật | Tìm hiểu những vấn đề bảo mật nâng cao. | [Hướng dẫn](./05-AdvancedTopics/mcp-security/README.md) | Nâng cao | 60–120 phút |
| 5.9 | Tìm kiếm trên web | Xây dựng chức năng tìm kiếm trên web. | [Hướng dẫn](./05-AdvancedTopics/web-search-mcp/README.md) | Nâng cao | 60–120 phút |
| 5.10 | Truyền dữ liệu theo thời gian thực | Xây dựng chức năng truyền dữ liệu liên tục. | [Hướng dẫn](./05-AdvancedTopics/mcp-realtimestreaming/README.md) | Nâng cao | 60–120 phút |
| 5.11 | Tìm kiếm theo thời gian thực | Triển khai tìm kiếm theo thời gian thực. | [Hướng dẫn](./05-AdvancedTopics/mcp-realtimesearch/README.md) | Nâng cao | 60–120 phút |
| 5.12 | Xác thực qua Entra ID | Xác thực bằng Microsoft Entra ID. | [Hướng dẫn](./05-AdvancedTopics/mcp-security-entra/README.md) | Trung cấp | 60–120 phút |
| 5.13 | Tích hợp Foundry | Kết nối với Microsoft Foundry. | [Hướng dẫn](./05-AdvancedTopics/mcp-foundry-agent-integration/README.md) | Nâng cao | 60–120 phút |
| 5.14 | Thiết kế ngữ cảnh | Chọn và tổ chức thông tin để mô hình sử dụng hiệu quả. | [Hướng dẫn](./05-AdvancedTopics/mcp-contextengineering/README.md) | Nâng cao | 60–120 phút |
| 5.15 | Kênh truyền tùy chỉnh | Tự triển khai kênh truyền cho MCP. | [Hướng dẫn](./05-AdvancedTopics/mcp-transport/README.md) | Nâng cao | 60–120 phút |
| 5.16 | Tính năng của giao thức | Thông báo tiến độ, hủy yêu cầu và mẫu URI tài nguyên. | [Hướng dẫn](./05-AdvancedTopics/mcp-protocol-features/README.md) | Nâng cao | 60–120 phút |
| 5.17 | Lập luận đối lập giữa các tác nhân AI | Hai tác nhân dùng chung công cụ MCP để bảo vệ hai quan điểm trái ngược. Tác nhân thứ ba đánh giá lập luận. | [Hướng dẫn](./05-AdvancedTopics/mcp-adversarial-agents/README.md) | Nâng cao | 60–120 phút |
| 5.18 | Tác nhân chạy trên đám mây với Foundry Toolbox | **Tự chọn, cần dịch vụ đám mây.** Tạo tác nhân Python hoặc .NET dùng Foundry Toolbox, kiểm tra phê duyệt phía gọi, cố định phiên bản và tìm công cụ. Cần tài nguyên Azure có tính phí. | [Hướng dẫn](./05-AdvancedTopics/mcp-foundry-toolbox/README.md) | Nâng cao | 60–90 phút |
| 5.19 | Phần mở rộng beta | **Tự chọn.** So sánh giai đoạn phát triển của Skills, Server Cards và Events. Chạy thử Events cục bộ ở chế độ truy vấn định kỳ. | [Hướng dẫn](./05-AdvancedTopics/mcp-beta-extensions/README.md) | Nâng cao | 45–60 phút |
| 5.20 | Phần mở rộng Tasks | Trả về một tác vụ có thể theo dõi. Dùng Python hoặc C# để bật tính năng beta, kiểm tra định kỳ, bổ sung dữ liệu, hủy và tiếp tục sau khi khởi động lại. | [Hướng dẫn](./05-AdvancedTopics/mcp-tasks/README.md) | Nâng cao | 60–75 phút |
| 5.21 | Chính sách tại gateway | Phân quyền theo yêu cầu thực sự được chuyển tiếp. Đối chiếu định tuyến và các header `Mcp-Param-*` với nội dung yêu cầu, kiểm tra token, yêu cầu thêm quyền, chuyển tiếp ngữ cảnh truy vết W3C và thử lại thao tác ghi an toàn. Có Python, TypeScript và chính sách APIM tự chọn. | [Hướng dẫn](./05-AdvancedTopics/mcp-gateway-policy/README.md) | Nâng cao | 75–90 phút |
| 5.22 | Phân quyền trong doanh nghiệp (tự chọn) | Ai cấp token và token dành cho ai? So sánh ủy quyền của người dùng, thông tin xác thực giữa máy với máy (M2M) và trao đổi ID-JAG trong Enterprise-Managed Authorization. Dùng Python, TypeScript và bên cấp token cục bộ. | [Hướng dẫn](./05-AdvancedTopics/mcp-enterprise-auth/README.md) | Nâng cao | 60–90 phút |
| 06 | Đóng góp cho cộng đồng | Cách đóng góp cho hệ sinh thái MCP. | [Hướng dẫn](./06-CommunityContributions/README.md) | Trung cấp | 20–40 phút |
| 6.1 | Tìm thấy một server chưa đủ để tin cậy nó | Xác minh thông tin trong registry, cố định định nghĩa công cụ và tách bước khám phá khỏi bước cấp quyền. | [Hướng dẫn](./06-CommunityContributions/discover-vs-trust/README.md) | Trung cấp | 45–60 phút |
| 07 | Bài học từ những nhóm triển khai đầu tiên | Tìm hiểu trải nghiệm triển khai trong thực tế. | [Hướng dẫn](./07-LessonsfromEarlyAdoption/README.md) | Trung cấp | 20–40 phút |
| 7.1 | MCP server của Microsoft | Khám phá các ví dụ do Microsoft cung cấp. | [Hướng dẫn](./07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md) | Trung cấp | 20–40 phút |
| 08 | Kinh nghiệm phát triển MCP | Cải thiện hiệu năng, khả năng chịu lỗi và phục hồi. | [Hướng dẫn](./08-BestPractices/README.md) | Trung cấp | 20–40 phút |
| 8.1 | Sidecar hỗ trợ độ tin cậy | Tìm hiểu các mẫu thiết kế giúp hệ thống hoạt động ổn định. | [Hướng dẫn](./08-BestPractices/reliability-sidecars/README.md) | Trung cấp | 60–120 phút |
| 8.2 | Thiết kế công cụ | Giúp mô hình chọn đúng công cụ và client kiểm tra được kết quả bằng dữ liệu có cấu trúc, giới hạn của schema và định nghĩa được cố định. | [Hướng dẫn](./08-BestPractices/tool-design/README.md) | Trung cấp | 60–90 phút |
| 09 | Tình huống ứng dụng MCP | Phân tích các ví dụ triển khai thực tế. | [Hướng dẫn](./09-CaseStudy/README.md) | Trung cấp | 20–40 phút |
| 9.1 | Tra cứu tài liệu bằng MCP | Khám phá một tình huống sử dụng server tài liệu. | [Hướng dẫn](./09-CaseStudy/docs-mcp/README.md) | Trung cấp | 45–90 phút |
| 10 | Workshop thực hành | Xây dựng MCP server với Microsoft Foundry Toolkit. | [Workshop](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md) | Trung cấp | Mục lục |
| 10.1 | Mô hình và tác nhân | Khám phá mô hình và tác nhân AI (agent). | [Lab 1](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab1/README.md) | Trung cấp | 45–90 phút |
| 10.2 | Tác nhân trình duyệt | Kết nối tác nhân có thể thao tác với trình duyệt. | [Lab 2](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab2/README.md) | Trung cấp | 45–90 phút |
| 10.3 | Server thời tiết | Xây dựng server cung cấp thông tin thời tiết. | [Lab 3](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/README.md) | Trung cấp | 45–90 phút |
| 10.4 | Quy trình phát triển | Tự động hóa công việc với Git và trình soạn thảo mã. | [Lab 4](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/README.md) | Trung cấp | 45–90 phút |
| 11 | Tích hợp cơ sở dữ liệu với MCP server | Thực hành tích hợp PostgreSQL qua chuỗi 13 bài lab. | [Thực hành](./11-MCPServerHandsOnLabs/README.md) | Nâng cao | Mục lục |
| 11.1 | Giới thiệu | Tổng quan về kết nối MCP với cơ sở dữ liệu qua bài toán phân tích bán lẻ. | [Lab 00](./11-MCPServerHandsOnLabs/00-Introduction/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.2 | Kiến trúc cốt lõi | Tìm hiểu kiến trúc server, các lớp cơ sở dữ liệu và mẫu thiết kế bảo mật. | [Lab 01](./11-MCPServerHandsOnLabs/01-Architecture/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.3 | Bảo mật và mô hình nhiều bên thuê | Kiểm soát quyền trên từng hàng dữ liệu (RLS), xác thực và truy cập dữ liệu trong hệ thống nhiều tenant. | [Lab 02](./11-MCPServerHandsOnLabs/02-Security/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.4 | Thiết lập môi trường | Chuẩn bị môi trường phát triển, Docker và tài nguyên Azure. | [Lab 03](./11-MCPServerHandsOnLabs/03-Setup/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.5 | Thiết kế cơ sở dữ liệu | Thiết lập PostgreSQL, thiết kế lược đồ cho dữ liệu bán lẻ và tạo dữ liệu mẫu. | [Lab 04](./11-MCPServerHandsOnLabs/04-Database/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.6 | Xây dựng MCP server | Tạo server kết nối với cơ sở dữ liệu. | [Lab 05](./11-MCPServerHandsOnLabs/05-MCP-Server/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.7 | Phát triển công cụ | Tạo công cụ truy vấn dữ liệu và đọc cấu trúc lược đồ. | [Lab 06](./11-MCPServerHandsOnLabs/06-Tools/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.8 | Tìm kiếm theo ngữ nghĩa | Dùng Azure OpenAI và pgvector để biểu diễn dữ liệu dưới dạng vector (embedding). | [Lab 07](./11-MCPServerHandsOnLabs/07-Semantic-Search/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.9 | Kiểm thử và gỡ lỗi | Chọn chiến lược kiểm thử, công cụ gỡ lỗi và cách xác minh kết quả. | [Lab 08](./11-MCPServerHandsOnLabs/08-Testing/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.10 | Tích hợp VS Code | Cấu hình MCP trong VS Code và sử dụng AI Chat. | [Lab 09](./11-MCPServerHandsOnLabs/09-VS-Code/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.11 | Chiến lược triển khai | Triển khai với Docker, Azure Container Apps và xem xét nhu cầu mở rộng. | [Lab 10](./11-MCPServerHandsOnLabs/10-Deployment/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.11a | Hai bản sao server chạy thực tế | **Tự chọn.** Gửi cùng lời gọi đến hai tiến trình dùng chung kho dữ liệu, khởi động lại một tiến trình, thử lại an toàn và đối chiếu dấu vết thực thi. Có mẫu Azure tùy chọn với ngân sách giới hạn. | [Hướng dẫn](./11-MCPServerHandsOnLabs/10-Deployment/two-replicas/README.md) | Nâng cao | 45–60 phút |
| 11.12 | Giám sát | Dùng Application Insights, ghi nhật ký và theo dõi hiệu năng. | [Lab 11](./11-MCPServerHandsOnLabs/11-Monitoring/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 11.13 | Kinh nghiệm vận hành | Tối ưu hiệu năng, tăng cường bảo mật và chuẩn bị cho môi trường thực tế. | [Lab 12](./11-MCPServerHandsOnLabs/12-Best-Practices/README.md) | Nâng cao | 45–90 phút mỗi bài |
| 12 | Công cụ hỗ trợ MCP | Kết nối MCP server với ứng dụng chủ. | [Hướng dẫn](./12-tooling/README.md) | Trung cấp | 20–40 phút |
| 12.1 | Ứng dụng Copilot | Sử dụng MCP server trong ứng dụng Copilot. | [Hướng dẫn](./12-tooling/01-copilot-app/README.md) | Trung cấp | 45–90 phút |

## Dự án mẫu

Hãy chọn một ví dụ máy tính để bắt đầu, sau đó tìm hiểu những cách triển khai phức tạp hơn.

<a id="basic-mcp-calculator-samples"></a>

### Ví dụ máy tính cơ bản dùng MCP

| Ngôn ngữ | Nội dung | Liên kết |
|----------|-------------|------|
| C# | Ví dụ MCP server | [Xem mã nguồn](./03-GettingStarted/samples/csharp/README.md) |
| Java | Máy tính MCP | [Xem mã nguồn](./03-GettingStarted/samples/java/calculator/README.md) |
| JavaScript | Bản minh họa MCP | [Xem mã nguồn](./03-GettingStarted/samples/javascript/README.md) |
| Python | MCP Server | [Xem mã nguồn](./03-GettingStarted/samples/python/README.md) |
| TypeScript | Ví dụ MCP | [Xem mã nguồn](./03-GettingStarted/samples/typescript/README.md) |
| Rust | Ví dụ MCP | [Xem mã nguồn](./03-GettingStarted/samples/rust/README.md) |

### Ví dụ triển khai MCP nâng cao

| Ngôn ngữ | Nội dung | Liên kết |
|----------|-------------|------|
| C# | Ví dụ nâng cao | [Xem mã nguồn](./04-PracticalImplementation/samples/csharp/README.md) |
| Java với Spring | Ví dụ ứng dụng chạy trong container | [Xem mã nguồn](./04-PracticalImplementation/samples/java/containerapp/README.md) |
| JavaScript | Ví dụ nâng cao | [Xem mã nguồn](./04-PracticalImplementation/samples/javascript/README.md) |
| Python | Triển khai nâng cao | [Xem mã nguồn](./04-PracticalImplementation/samples/python/README.md) |
| TypeScript | Ví dụ container | [Xem mã nguồn](./04-PracticalImplementation/samples/typescript/README.md) |

## Kiến thức nền tảng

MCP là một giao thức, tức tập hợp quy tắc chung để trao đổi thông tin. **Host** là ứng dụng quản lý việc tương tác với mô hình. Mỗi khi kết nối với một **server**, host tạo một **client** riêng cho server đó. Mỗi client chỉ giao tiếp với một server. Server có thể cung cấp công cụ (tool), tài nguyên (resource) và mẫu lời nhắc (prompt). Mô hình và MCP client đảm nhiệm hai vai trò khác nhau.

## Trợ giúp và tài liệu tham khảo

- Xem [hướng dẫn học tập](./study_guide.md) để chọn lộ trình, tra [bảng thuật ngữ](./00-Introduction/glossary.md) khi gặp khái niệm mới và xem [nhật ký thay đổi](./changelog.md) để theo dõi cập nhật.
- Thảo luận về MCP trên [Microsoft Foundry Discord](https://discord.gg/nTYy5BXMWG) hoặc gửi phản hồi và báo lỗi sản phẩm tại [Microsoft Foundry Developer Forum](https://aka.ms/foundry/forum).
- Khám phá [tài liệu MCP](https://modelcontextprotocol.io/) và [cộng đồng MCP](https://modelcontextprotocol.io/community/communication).

<a id="multi-language-support"></a>

### Hỗ trợ nhiều ngôn ngữ

#### Các bản dịch do [Co-op Translator](https://github.com/Azure/co-op-translator) quản lý

<!-- CO-OP TRANSLATOR LANGUAGES TABLE START -->
[Arabic](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ar/README.md) | [Bengali](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/bn/README.md) | [Bulgarian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/bg/README.md) | [Burmese (Myanmar)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/my/README.md) | [Chinese (Simplified)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/zh-CN/README.md) | [Chinese (Traditional, Hong Kong)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/zh-HK/README.md) | [Chinese (Traditional, Macau)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/zh-MO/README.md) | [Chinese (Traditional, Taiwan)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/zh-TW/README.md) | [Croatian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/hr/README.md) | [Czech](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/cs/README.md) | [Danish](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/da/README.md) | [Dutch](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/nl/README.md) | [Estonian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/et/README.md) | [Finnish](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/fi/README.md) | [French](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/fr/README.md) | [German](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/de/README.md) | [Greek](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/el/README.md) | [Hebrew](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/he/README.md) | [Hindi](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/hi/README.md) | [Hungarian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/hu/README.md) | [Indonesian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/id/README.md) | [Italian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/it/README.md) | [Japanese](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ja/README.md) | [Kannada](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/kn/README.md) | [Khmer](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/km/README.md) | [Korean](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ko/README.md) | [Lithuanian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/lt/README.md) | [Malay](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ms/README.md) | [Malayalam](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ml/README.md) | [Marathi](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/mr/README.md) | [Nepali](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ne/README.md) | [Nigerian Pidgin](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/pcm/README.md) | [Norwegian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/no/README.md) | [Persian (Farsi)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/fa/README.md) | [Polish](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/pl/README.md) | [Portuguese (Brazil)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/pt-BR/README.md) | [Portuguese (Portugal)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/pt-PT/README.md) | [Punjabi (Gurmukhi)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/pa/README.md) | [Romanian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ro/README.md) | [Russian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ru/README.md) | [Serbian (Cyrillic)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/sr/README.md) | [Slovak](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/sk/README.md) | [Slovenian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/sl/README.md) | [Spanish](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/es/README.md) | [Swahili](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/sw/README.md) | [Swedish](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/sv/README.md) | [Tagalog (Filipino)](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/tl/README.md) | [Tamil](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ta/README.md) | [Telugu](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/te/README.md) | [Thai](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/th/README.md) | [Turkish](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/tr/README.md) | [Ukrainian](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/uk/README.md) | [Urdu](https://github.com/microsoft/mcp-for-beginners/blob/main/translations/ur/README.md) | [Vietnamese](../../translations/vi/README.md)

> **Bạn muốn tải kho mã về máy?**
>
> Các bản dịch sang hơn 50 ngôn ngữ làm tăng đáng kể dung lượng tải xuống. Để chỉ lấy phần cần thiết, hãy dùng sparse checkout.
>
> **Bash trên macOS hoặc Linux**
> ```bash
> git clone --filter=blob:none --sparse https://github.com/microsoft/mcp-for-beginners.git
> cd mcp-for-beginners
> git sparse-checkout set --no-cone '/*' '!translations' '!translated_images'
> ```
>
> **CMD trên Windows**
> ```cmd
> git clone --filter=blob:none --sparse https://github.com/microsoft/mcp-for-beginners.git
> cd mcp-for-beginners
> git sparse-checkout set --no-cone "/*" "!translations" "!translated_images"
> ```
>
> Bạn vẫn có đủ tài liệu và mã nguồn để hoàn thành khóa học, đồng thời tiết kiệm thời gian tải.
<!-- CO-OP TRANSLATOR LANGUAGES TABLE END -->

## 🤝 Cùng xây dựng cộng đồng học tập

Khi bạn sửa lỗi chính tả, đề xuất cách giải thích dễ hiểu hơn hoặc bổ sung một ví dụ, những người mới học khác cũng sẽ được hưởng lợi.

Cảm ơn Microsoft Valued Professional [Shivam Goyal](https://www.linkedin.com/in/shivam2003/) đã đóng góp các ví dụ mã nguồn.

Quy trình đóng góp có hướng dẫn tự động để hỗ trợ bạn, kể cả bước ký Thỏa thuận cấp phép dành cho người đóng góp (CLA) khi cần.

## 📜 Giáo trình mã nguồn mở

Toàn bộ giáo trình được phát hành theo [giấy phép MIT](../../LICENSE). Bạn có thể sử dụng, sửa đổi và chia sẻ để giúp lập trình viên ở khắp nơi tiếp cận kiến thức về MCP.

## 🤝 Hướng dẫn đóng góp

Dự án hoan nghênh mọi ý kiến và đóng góp. Trong hầu hết trường hợp, bạn cần đồng ý với Thỏa thuận cấp phép dành cho người đóng góp (CLA). Thỏa thuận này xác nhận bạn có quyền cấp và thực sự cấp cho dự án quyền sử dụng phần đóng góp của mình. Xem chi tiết tại <https://cla.opensource.microsoft.com>.

Khi bạn gửi pull request (PR), bot CLA sẽ tự xác định bạn có cần ký hay không và thông báo trên PR qua kết quả kiểm tra hoặc bình luận. Hãy làm theo hướng dẫn của bot. Bạn chỉ cần hoàn tất một lần cho tất cả kho mã dùng chung CLA này.

Dự án áp dụng [Bộ quy tắc ứng xử nguồn mở của Microsoft](https://opensource.microsoft.com/codeofconduct/). Hãy xem [câu hỏi thường gặp](https://opensource.microsoft.com/codeofconduct/faq/) hoặc gửi thắc mắc và góp ý đến [opencode@microsoft.com](mailto:opencode@microsoft.com).

---

*Sẵn sàng thực hành? Hãy bắt đầu từ [Mô-đun 00 – Nhập môn MCP](./00-Introduction/README.md).*

## 🎒 Các khóa học khác
Bạn cũng có thể tham khảo những khóa học khác do nhóm biên soạn.

<!-- CO-OP TRANSLATOR OTHER COURSES START -->
### LangChain
[![LangChain4j for Beginners](https://img.shields.io/badge/LangChain4j%20for%20Beginners-22C55E?style=for-the-badge&&labelColor=E5E7EB&color=0553D6)](https://aka.ms/langchain4j-for-beginners)
[![LangChain.js for Beginners](https://img.shields.io/badge/LangChain.js%20for%20Beginners-22C55E?style=for-the-badge&labelColor=E5E7EB&color=0553D6)](https://aka.ms/langchainjs-for-beginners?WT.mc_id=m365-94501-dwahlin)
[![LangChain for Beginners](https://img.shields.io/badge/LangChain%20for%20Beginners-22C55E?style=for-the-badge&labelColor=E5E7EB&color=0553D6)](https://github.com/microsoft/langchain-for-beginners?WT.mc_id=m365-94501-dwahlin)
---

### Azure / Edge / MCP / Agents
[![AZD for Beginners](https://img.shields.io/badge/AZD%20for%20Beginners-0078D4?style=for-the-badge&labelColor=E5E7EB&color=0078D4)](https://github.com/microsoft/AZD-for-beginners?WT.mc_id=academic-105485-koreyst)
[![Edge AI for Beginners](https://img.shields.io/badge/Edge%20AI%20for%20Beginners-00B8E4?style=for-the-badge&labelColor=E5E7EB&color=00B8E4)](https://github.com/microsoft/edgeai-for-beginners?WT.mc_id=academic-105485-koreyst)
[![MCP for Beginners](https://img.shields.io/badge/MCP%20for%20Beginners-009688?style=for-the-badge&labelColor=E5E7EB&color=009688)](https://github.com/microsoft/mcp-for-beginners?WT.mc_id=academic-105485-koreyst)
[![AI Agents for Beginners](https://img.shields.io/badge/AI%20Agents%20for%20Beginners-00C49A?style=for-the-badge&labelColor=E5E7EB&color=00C49A)](https://github.com/microsoft/ai-agents-for-beginners?WT.mc_id=academic-105485-koreyst)

---
 
### Loạt bài về AI tạo sinh
[![Generative AI for Beginners](https://img.shields.io/badge/Generative%20AI%20for%20Beginners-8B5CF6?style=for-the-badge&labelColor=E5E7EB&color=8B5CF6)](https://github.com/microsoft/generative-ai-for-beginners?WT.mc_id=academic-105485-koreyst)
[![Generative AI (.NET)](https://img.shields.io/badge/Generative%20AI%20(.NET)-9333EA?style=for-the-badge&labelColor=E5E7EB&color=9333EA)](https://github.com/microsoft/Generative-AI-for-beginners-dotnet?WT.mc_id=academic-105485-koreyst)
[![Generative AI (Java)](https://img.shields.io/badge/Generative%20AI%20(Java)-C084FC?style=for-the-badge&labelColor=E5E7EB&color=C084FC)](https://github.com/microsoft/generative-ai-for-beginners-java?WT.mc_id=academic-105485-koreyst)
[![Generative AI (JavaScript)](https://img.shields.io/badge/Generative%20AI%20(JavaScript)-E879F9?style=for-the-badge&labelColor=E5E7EB&color=E879F9)](https://github.com/microsoft/generative-ai-with-javascript?WT.mc_id=academic-105485-koreyst)

---
 
### Kiến thức nền tảng
[![ML for Beginners](https://img.shields.io/badge/ML%20for%20Beginners-22C55E?style=for-the-badge&labelColor=E5E7EB&color=22C55E)](https://aka.ms/ml-beginners?WT.mc_id=academic-105485-koreyst)
[![Data Science for Beginners](https://img.shields.io/badge/Data%20Science%20for%20Beginners-84CC16?style=for-the-badge&labelColor=E5E7EB&color=84CC16)](https://aka.ms/datascience-beginners?WT.mc_id=academic-105485-koreyst)
[![AI for Beginners](https://img.shields.io/badge/AI%20for%20Beginners-A3E635?style=for-the-badge&labelColor=E5E7EB&color=A3E635)](https://aka.ms/ai-beginners?WT.mc_id=academic-105485-koreyst)
[![Cybersecurity for Beginners](https://img.shields.io/badge/Cybersecurity%20for%20Beginners-F97316?style=for-the-badge&labelColor=E5E7EB&color=F97316)](https://github.com/microsoft/Security-101?WT.mc_id=academic-96948-sayoung)
[![Web Dev for Beginners](https://img.shields.io/badge/Web%20Dev%20for%20Beginners-EC4899?style=for-the-badge&labelColor=E5E7EB&color=EC4899)](https://aka.ms/webdev-beginners?WT.mc_id=academic-105485-koreyst)
[![IoT for Beginners](https://img.shields.io/badge/IoT%20for%20Beginners-14B8A6?style=for-the-badge&labelColor=E5E7EB&color=14B8A6)](https://aka.ms/iot-beginners?WT.mc_id=academic-105485-koreyst)
[![XR Development for Beginners](https://img.shields.io/badge/XR%20Development%20for%20Beginners-38BDF8?style=for-the-badge&labelColor=E5E7EB&color=38BDF8)](https://github.com/microsoft/xr-development-for-beginners?WT.mc_id=academic-105485-koreyst)

---
 
### Loạt bài về Copilot
[![Copilot for AI Paired Programming](https://img.shields.io/badge/Copilot%20for%20AI%20Paired%20Programming-FACC15?style=for-the-badge&labelColor=E5E7EB&color=FACC15)](https://aka.ms/GitHubCopilotAI?WT.mc_id=academic-105485-koreyst)
[![Copilot for C#/.NET](https://img.shields.io/badge/Copilot%20for%20C%23/.NET-FBBF24?style=for-the-badge&labelColor=E5E7EB&color=FBBF24)](https://github.com/microsoft/mastering-github-copilot-for-dotnet-csharp-developers?WT.mc_id=academic-105485-koreyst)
[![Copilot Adventure](https://img.shields.io/badge/Copilot%20Adventure-FDE68A?style=for-the-badge&labelColor=E5E7EB&color=FDE68A)](https://github.com/microsoft/CopilotAdventures?WT.mc_id=academic-105485-koreyst)
<!-- CO-OP TRANSLATOR OTHER COURSES END -->
