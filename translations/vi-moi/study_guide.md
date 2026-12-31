# Hướng dẫn học MCP dành cho người mới bắt đầu

Lộ trình gồm năm chặng, từ hiểu nguyên lý MCP đến tự xây dựng, bảo mật và ứng dụng một giải pháp tích hợp. Hãy bắt đầu ở [trang chính](./README.md), dùng sơ đồ bài học bên dưới để lên kế hoạch và mở [bảng thuật ngữ](./00-Introduction/glossary.md) khi cần tra cứu.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Đặc tả và các liên kết vào giáo trình đã được kiểm tra vào ngày 3 tháng 12 năm 2026. Các host hay dịch vụ bên ngoài có thể hỗ trợ phiên bản khác. Hãy xem ghi chú về khả năng tương thích trong từng bài.

## Chọn lộ trình phù hợp

- **Nếu mới làm quen với MCP**, bạn nên lần lượt học [Hiểu nguyên lý](#stage-1-understand), [Tự xây dựng](#stage-2-build), [Bảo mật](#stage-3-secure) và [Ứng dụng](#stage-4-apply) rồi chọn một chủ đề để [học chuyên sâu](#stage-5-go-further).
- **Nếu muốn học nhanh**, hãy đi theo thứ tự [00](./00-Introduction/README.md) → [01](./01-CoreConcepts/README.md) → [03.01](./03-GettingStarted/01-first-server/README.md) → [03.02](./03-GettingStarted/02-client/README.md) → [03.13](./03-GettingStarted/13-mcp-inspector/README.md) → [02](./02-Security/README.md). Dự kiến mất **180–345 phút (khoảng 3–6 giờ)**, chưa tính thiết lập. Lộ trình này bỏ qua một số bài thực hành. Hãy quay lại [chặng 2](#stage-2-build) để học bù trước khi dùng client có LLM, tích hợp với host hay kết nối từ xa.
- **Nếu đã tự xây dựng server trên máy**, hãy kiểm tra xem bạn đã đạt mục tiêu của hai chặng đầu chưa rồi bắt đầu từ chặng Bảo mật. Bạn chỉ cần chọn một ngôn ngữ để thực hành.
- **Nếu không dùng dịch vụ đám mây**, hãy học chặng đầu và các bài chạy server, client trên máy ở chặng 2. Bài tập về dịch vụ mô hình, nhà cung cấp danh tính và triển khai có yêu cầu riêng. Bạn có thể đọc giáo trình mà không cần tạo tài nguyên đám mây.

## Trước khi bắt đầu

Chặng đầu không yêu cầu kinh nghiệm MCP hay tài khoản đám mây. Sang chặng thực hành, bạn cần biết sửa tệp và chạy lệnh trong terminal với một ngôn ngữ được hỗ trợ. Xem [Bắt đầu thực hành](./03-GettingStarted/README.md) để chuẩn bị môi trường chạy, trình quản lý gói và trình soạn thảo. Mỗi ví dụ có README riêng ghi rõ những gói cần cài và các lệnh cần chạy.

[Host](./00-Introduction/glossary.md#host) quản lý quyền hạn và kết nối với mô hình. Các [client](./00-Introduction/glossary.md#client) của host giao tiếp với [server](./00-Introduction/glossary.md#server). Mô hình có thể đề xuất gọi [công cụ](./00-Introduction/glossary.md#tool), còn MCP client chịu trách nhiệm gửi yêu cầu. Hãy bắt đầu bằng ví dụ máy tính chạy cục bộ trước khi kết nối với dữ liệu thật hoặc công cụ có quyền ghi.

**Trình độ đầu vào.** Bạn có thể học ở mức cơ bản dù chưa từng dùng MCP. Ở mức trung cấp, bạn cần biết xây dựng và kiểm tra hoạt động của một công cụ trên máy. Ở mức nâng cao, bạn còn cần biết kiểm thử công cụ và giải thích ai được phép làm gì.

**Thời lượng dùng để lập kế hoạch.** Hãy dành 20–40 phút cho một bài lý thuyết hoặc tình huống thực tế, 45–90 phút cho một bài thực hành thông thường và 60–120 phút cho một bài tích hợp nâng cao. Các ngoại lệ được nêu bên dưới. Thời gian này chưa bao gồm cài đặt, tải xuống, tạo tài nguyên đám mây và xử lý sự cố. Các trang mục lục và lời giải bằng ngôn ngữ khác không tính thành bài học riêng.

<a id="five-stage-learning-path"></a>

## Lộ trình học năm chặng

| Chặng | Mục tiêu | Khi nào bạn có thể học tiếp? |
| --- | --- | --- |
| [1. Hiểu nguyên lý](#stage-1-understand) | Giải thích giao thức và phạm vi của nó | Bạn phân biệt được host, client, server, tool, resource và prompt. |
| [2. Tự xây dựng](#stage-2-build) | Chạy và kiểm tra server cùng client trên máy | Bạn gọi được công cụ, kiểm tra đối số và kết quả, giải thích được cách truyền thông điệp. |
| [3. Bảo mật](#stage-3-secure) | Kiểm soát truy cập trước khi mở cho người khác sử dụng | Bạn phân biệt được xác thực và phân quyền, đồng thời biết cách từ chối thao tác trái phép. |
| [4. Ứng dụng](#stage-4-apply) | Kiểm thử và sử dụng trong tình huống thực tế | Bạn trình bày được một ca kiểm thử thành công, giải thích được một lỗi và lý do chọn các biện pháp kiểm soát khi triển khai. |
| [5. Học chuyên sâu](#stage-5-go-further) | Chọn hướng chuyên môn hoặc đóng góp cho dự án | Bạn hoàn thành một nhánh tự chọn và ghi lại các giả định, giới hạn của giải pháp. |

Mỗi bài được xếp vào một chặng chính. Số thư mục được giữ nguyên nên thứ tự học có thể khác thứ tự thư mục. README của ví dụ và lời giải thuộc cùng chặng với bài học tương ứng. Bạn có thể quay lại bảng thuật ngữ hoặc tài liệu tham khảo ở bất kỳ chặng nào.

<a id="stage-1-understand"></a>

## Chặng 1 – Hiểu nguyên lý

**Trình độ cơ bản.** Bạn có thể bắt đầu ngay cả khi chưa từng dùng MCP. Hãy đọc theo thứ tự dưới đây và tra bảng thuật ngữ khi cần. Bạn không cần học thuộc các định nghĩa.

| Thứ tự | Bài học | Thời gian dự kiến |
| --- | --- | --- |
| 1 | [00 Nhập môn MCP](./00-Introduction/README.md) | 20–40 phút |
| 2 | [01 Các khái niệm cốt lõi](./01-CoreConcepts/README.md) | 20–40 phút |
| 3 | [Đặc tả ngày 28 tháng 7 năm 2026](./01-CoreConcepts/mcp-2026-07-28.md) | 20–40 phút |

**Trước khi sang chặng 2**, hãy mô tả cách host dùng client để gửi yêu cầu đến server. Nêu một ví dụ cho mỗi khái niệm [resource](./00-Introduction/glossary.md#resource), [prompt](./00-Introduction/glossary.md#prompt) và tool. Vì sao việc đọc được mô tả của một công cụ không đồng nghĩa với việc bạn có quyền chạy nó?

<a id="stage-2-build"></a>

## Chặng 2 – Tự xây dựng

**Trình độ cơ bản.** Bạn cần trả lời được các câu hỏi cuối chặng 1 và có môi trường lập trình cho một ngôn ngữ. Hãy xem [hướng dẫn thiết lập](./03-GettingStarted/README.md) rồi làm lần lượt bảy bài chính. Nếu muốn kết nối client với LLM, hãy cấu hình dịch vụ cung cấp mô hình theo hướng dẫn trong bài 03.03. Đừng lưu thông tin xác thực trong mã nguồn.

| Thứ tự | Bài học | Thời gian dự kiến |
| --- | --- | --- |
| 1 | [03.01 Xây dựng server đầu tiên](./03-GettingStarted/01-first-server/README.md) | 45–90 phút |
| 2 | [03.02 Tạo client](./03-GettingStarted/02-client/README.md) | 45–90 phút |
| 3 | [03.03 Tích hợp LLM vào client](./03-GettingStarted/03-llm-client/README.md) | 45–90 phút |
| 4 | [03.04 Tích hợp với VS Code](./03-GettingStarted/04-vscode/README.md) | 45–90 phút |
| 5 | [03.05 Giao tiếp qua stdio](./03-GettingStarted/05-stdio-server/README.md) | 45–90 phút |
| 6 | [03.06 Streamable HTTP](./03-GettingStarted/06-http-streaming/README.md) | 45–90 phút |
| 7 | [03.13 MCP Inspector](./03-GettingStarted/13-mcp-inspector/README.md) | 30–45 phút |
| Tự chọn | [03.07 Microsoft Foundry Toolkit](./03-GettingStarted/07-aitk/README.md) | 45–90 phút |
| Tự chọn | [03.12 Cấu hình ứng dụng chủ MCP](./03-GettingStarted/12-mcp-hosts/README.md) | 45–90 phút |
| Tự chọn, cần dịch vụ đám mây | [03.16 Foundry Toolbox là gì?](./03-GettingStarted/16-foundry-toolbox/README.md) (cần tài nguyên Azure có tính phí) | 30–45 phút |

Khi học bài 03.02, bạn có thể tham khảo [các ví dụ client hoàn chỉnh](./03-GettingStarted/02-client/complete_examples.md). Thời lượng của chặng này không tính thêm một bài riêng cho các ví dụ đó.

Các bài tự chọn giúp bạn thử những ứng dụng chủ và công cụ khác nhau. Bạn có thể bỏ qua nếu chưa cần. Hãy kiểm tra yêu cầu về trình soạn thảo và tài khoản trong từng bài. Nếu chưa có tài khoản của nhà cung cấp mô hình, bạn có thể thực hành với server, client và kênh truyền trên máy trước, rồi quay lại bài LLM sau.

Khi dùng MCP Inspector, hãy chọn bản 2.18.0 đã vá lỗi và chế độ giao thức hiện đại (modern). Nếu kho gói của bạn chưa có phiên bản này, hãy xem cách biên dịch công cụ dòng lệnh (CLI) từ mã nguồn trong [hướng dẫn Inspector](./03-GettingStarted/13-mcp-inspector/README.md). Không dùng bản 2.17.0 có lỗi bảo mật để thay thế.

**Tự đánh giá.** Hãy dùng client gọi một phép tính trên server, kiểm tra kết quả và giải thích sự khác nhau giữa [stdio](./00-Introduction/glossary.md#stdio) và [Streamable HTTP](./00-Introduction/glossary.md#streamable-http). Bạn có thể làm trước phần kiểm tra trên máy trong [bài 03.08 về kiểm thử](./03-GettingStarted/08-testing/README.md) ở chặng 4. Chỉ chạy các ví dụ chưa có xác thực trên máy cá nhân. Hãy học xong chặng Bảo mật trước khi dùng dữ liệu nhạy cảm hoặc cho người khác truy cập server.

<a id="stage-3-secure"></a>

## Chặng 3 – Bảo mật

**Yêu cầu đầu vào.** Hoàn thành phần tự đánh giá ở chặng 2. Người mới có thể đọc bài tổng quan về bảo mật, còn phần thực hành ở mức trung cấp. Hãy đọc tổng quan trước khi thêm thông tin xác thực vào ứng dụng.

| Thứ tự | Bài học | Thời gian dự kiến |
| --- | --- | --- |
| 1 | [02 Tổng quan về bảo mật](./02-Security/README.md) | 20–40 phút |
| 2 | [03.11 Xác thực cơ bản](./03-GettingStarted/11-simple-auth/README.md) | 60–120 phút |
| 3 | [05 Phân quyền với OAuth](./05-AdvancedTopics/mcp-oauth2-demo/README.md) | 60–120 phút |
| 4 | [05 Microsoft Entra ID](./05-AdvancedTopics/mcp-security-entra/README.md) | 60–120 phút |

Để thực hành với Entra, bạn cần cấu hình tenant và ứng dụng theo README của bài học. Nếu chưa có quyền truy cập, bạn vẫn có thể tìm hiểu thiết kế mà không cần tạo tài nguyên. Xác thực Basic hoặc ví dụ minh họa riêng về [JWT](./00-Introduction/glossary.md#json-web-token-jwt) không thay thế được luồng phân quyền của MCP qua HTTP.

Các tài liệu dưới đây đều thuộc chặng Bảo mật. Hãy chọn đọc theo nhu cầu. Bạn chưa cần hoàn thành danh sách kiểm tra dành cho doanh nghiệp để tạo server đầu tiên trên máy.

| Tài liệu hoặc bài tập | Trình độ | Thời gian dự kiến |
| --- | --- | --- |
| [Kinh nghiệm bảo mật MCP](./02-Security/mcp-security-best-practices.md) | Trung cấp đến nâng cao | 30 phút |
| [Các biện pháp kiểm soát bảo mật](./02-Security/mcp-security-controls.md) | Nâng cao | 40 phút |
| [Tra cứu nhanh các biện pháp nên áp dụng](./02-Security/mcp-best-practices.md) | Trung cấp | 30 phút |
| [Khái niệm cơ bản về Azure Content Safety](./02-Security/azure-content-safety.md) | Cơ bản đến trung cấp | 20 phút |
| [Triển khai Azure Content Safety](./02-Security/azure-content-safety-implementation.md) (tài liệu tham khảo về thiết kế) | Trung cấp | 20 phút |
| [So sánh CIMD với cơ chế DCR cũ](./02-Security/samples/cimd-dcr-auth/README.md) | Nâng cao | 60–120 phút |

[CIMD](./00-Introduction/glossary.md#client-id-metadata-document-cimd) là tài liệu mô tả siêu dữ liệu của client. [DCR](./00-Introduction/glossary.md#dynamic-client-registration-dcr) là cách đăng ký client khác mà MCP đã khuyến cáo ngừng sử dụng.

**Tự đánh giá.** Hãy phân biệt [xác thực](./00-Introduction/glossary.md#authentication) và [phân quyền](./00-Introduction/glossary.md#authorization), xác định dịch vụ mà một access token được cấp cho và thử gửi một yêu cầu không đủ quyền để quan sát server từ chối. Hai bài OAuth và Entra nằm trong thư mục 05 nhưng thuộc chặng này. Hãy ôn lại trước bài triển khai và trước các bài tích hợp ở chặng 5 có sử dụng danh tính.

<a id="stage-4-apply"></a>

## Chặng 4 – Ứng dụng

**Trình độ trung cấp.** Sau khi hoàn thành phần tự đánh giá ở chặng 3, hãy trở lại mô-đun 03 để học kiểm thử và triển khai. Áp dụng những kỹ năng đó trong mô-đun 04, tìm hiểu cách tăng độ tin cậy ở mô-đun 08 rồi chọn một tình huống thực tế ở mô-đun 09.

Triển khai có thể phát sinh chi phí. Dù đã có bản thiết kế, bạn vẫn cần kiểm tra môi trường thực tế có đáp ứng các yêu cầu của nền tảng nêu trong bài hay không.

| Thứ tự | Bài học | Thời gian dự kiến |
| --- | --- | --- |
| 1 | [03.08 Kiểm thử](./03-GettingStarted/08-testing/README.md) | 45–90 phút |
| 2 | [03.09 Triển khai](./03-GettingStarted/09-deployment/README.md) | 60–120 phút |
| 3 | [04 Ứng dụng thực tế](./04-PracticalImplementation/README.md) | 60–120 phút |
| 4 | [04 Phân trang](./04-PracticalImplementation/pagination/README.md) | 45–90 phút |
| Thực hành tự chọn | [04 Bộ nhớ đệm](./04-PracticalImplementation/caching/README.md) | 30–45 phút |
| 5 | [08 Kinh nghiệm phát triển MCP](./08-BestPractices/README.md) | 20–40 phút |
| Thực hành tự chọn | [08 Dùng sidecar để tăng độ tin cậy](./08-BestPractices/reliability-sidecars/README.md) | 60–120 phút |
| Thực hành tự chọn | [08 Thiết kế công cụ](./08-BestPractices/tool-design/README.md) | 60–90 phút |
| 6 | [09 Tổng quan các tình huống thực tế](./09-CaseStudy/README.md) | 20–40 phút |

Sau phần thực hành chính, hãy chọn một tình huống dưới đây. Bạn không cần triển khai tất cả các dịch vụ được nhắc đến.

| Tình huống | Thời gian dự kiến |
| --- | --- |
| [Tác nhân AI hỗ trợ du lịch](./09-CaseStudy/travelagentsample.md) | 20–40 phút |
| [Kết nối Azure DevOps với YouTube](./09-CaseStudy/UpdateADOItemsFromYT.md) | 20–40 phút |
| [Tra cứu tài liệu, lập kế hoạch học tập và tích hợp với trình soạn thảo](./09-CaseStudy/docs-mcp/README.md) | 45–90 phút |
| [Azure API Management](./09-CaseStudy/apimsample.md) | 20–40 phút |
| [GitHub MCP Registry](./09-CaseStudy/README.md#7-github-mcp-registry--accelerating-agentic-integration) | 20–40 phút |
| [Đăng bài lên mạng xã hội](./09-CaseStudy/publora-social-publishing.md) | 20–40 phút |

**Tự đánh giá.** Hãy chạy các bước kiểm tra của ví dụ bạn chọn, giải thích một trường hợp dự kiến sẽ thất bại và xác định ví dụ cần dịch vụ bên ngoài cũng như quyền truy cập nào. Trước khi chia sẻ, hãy xem lại phần Bảo mật và kiểm thử lại sau mỗi thay đổi cấu hình. Sau đó chọn một hướng học chuyên sâu phù hợp.

<a id="stage-5-go-further"></a>

## Chặng 5 – Học chuyên sâu

Sau khi đạt mục tiêu của chặng 4, hãy xem yêu cầu đầu vào của từng nhánh bên dưới. Bạn có thể chọn chủ đề theo nhu cầu. [Mục lục chủ đề nâng cao](./05-AdvancedTopics/README.md) và [danh sách ví dụ](./05-AdvancedTopics/samples/README.md) giúp bạn tìm mã nguồn tương ứng với từng bài đọc. OAuth và Entra vẫn thuộc chặng Bảo mật.

### Mở rộng ứng dụng của bạn

**Trình độ nâng cao.** Hãy bắt đầu với server đã được kiểm thử trên máy. Nếu bài học sử dụng dịch vụ bên ngoài, bạn cần chuẩn bị tài nguyên và thông tin xác thực theo hướng dẫn của bài.

Hãy phân biệt việc gọi trực tiếp dịch vụ tạo nội dung với tính năng Sampling cũ của MCP. Khi thực hành gọi trực tiếp, hãy chọn bản triển khai mô hình hỗ trợ Responses API và tùy chọn điều chỉnh mức suy luận (reasoning effort). Kiểm tra yêu cầu và chi phí trước khi chạy. Các bài kiểm thử cục bộ không cần tài khoản đám mây.

| Bài học | Yêu cầu bổ sung hoặc trọng tâm | Thời gian dự kiến |
| --- | --- | --- |
| [03.10 Sử dụng server nâng cao](./03-GettingStarted/10-advanced/README.md) | Tool, resource và prompt | 60–120 phút |
| [03.14 Hỏi người dùng hoặc mô hình (đã chuyển)](./03-GettingStarted/14-sampling/README.md) | Trang này giữ lại các liên kết cũ. Xem bài 3.18 để hỏi người dùng, bài 5.6 hoặc 3.3 để hỏi mô hình. | 5 phút |
| [03.15 MCP Apps](./03-GettingStarted/15-mcp-apps/README.md) | Ứng dụng chủ tương thích có hỗ trợ Apps | 60–120 phút |
| [03.16 Foundry Toolbox là gì?](./03-GettingStarted/16-foundry-toolbox/README.md) (tự chọn, cần dịch vụ đám mây) | Gói đăng ký Azure và dự án Foundry có Toolbox (tài nguyên tính phí) | 30–45 phút |
| [03.17 Yêu cầu không lưu trạng thái và mã tham chiếu tường minh](./03-GettingStarted/17-stateless-core/README.md) | Hoàn thành hai bài đầu về server và client. Chọn Python, TypeScript hoặc C#. Bản Java và Rust chỉ minh họa phần trao đổi cốt lõi. Không cần đám mây. | 45–60 phút |
| [03.18 Hỏi người dùng qua nhiều lượt](./03-GettingStarted/18-multi-round-trip/README.md) | Hiểu yêu cầu không lưu trạng thái. Dùng Python, TypeScript hoặc C# với dữ liệu cục bộ không nhạy cảm. Phần chế độ URL có ví dụ Python và client Java tương ứng. | 45–60 phút |
| [03.19 Đăng ký nhận sự kiện thay đổi](./03-GettingStarted/19-subscriptions/README.md) | Học bài yêu cầu không lưu trạng thái và bài thực hành về bộ nhớ đệm. Chỉ dùng Python, không cần đám mây. | 30–45 phút |
| [03.20 Chuyển đổi từ phiên bản tháng 11 và kiểm chứng phiên bản đã chạy](./03-GettingStarted/20-migrate-legacy-peer/README.md) | Hiểu yêu cầu không lưu trạng thái. Thực hành trên máy bằng Python. Có hướng dẫn chuyển đổi cho Python, TypeScript, C#, Java và Rust. | 60–75 phút |
| [05 Tích hợp Azure](./05-AdvancedTopics/mcp-integration/README.md) | Cấu hình Azure khi chạy với dịch vụ thật | 60–120 phút |
| [05 Đa phương thức](./05-AdvancedTopics/mcp-multi-modality/README.md) | Mô hình và nhà cung cấp hỗ trợ loại dữ liệu bạn chọn | 60–120 phút |
| [05 Phụ lục thiết kế triển khai OAuth](./05-AdvancedTopics/mcp-oauth2-demo/apimoauth.md) (tự chọn) | [Bài OAuth trên máy](./05-AdvancedTopics/mcp-oauth2-demo/README.md) và [các tình huống thực tế](./09-CaseStudy/README.md) | 60–120 phút |
| [05 Truyền ngữ cảnh tường minh](./05-AdvancedTopics/mcp-root-contexts/README.md) | URI tài nguyên và phân quyền | 60–120 phút |
| [05 Định tuyến](./05-AdvancedTopics/mcp-routing/README.md) | Xử lý yêu cầu và lược đồ công cụ | 60–120 phút |
| [05 Gọi trực tiếp mô hình](./05-AdvancedTopics/mcp-sampling/README.md) | Cấu hình nhà cung cấp, giới hạn chi phí và xin chấp thuận | 60–120 phút |
| [05 Mở rộng hệ thống](./05-AdvancedTopics/mcp-scaling/README.md) | Áp dụng kiến thức về độ tin cậy và triển khai | 60–120 phút |
| [05 Tăng cường bảo mật](./05-AdvancedTopics/mcp-security/README.md) | Ôn lại chặng Bảo mật trước | 60–120 phút |
| [05 Ví dụ công cụ tìm kiếm web](./05-AdvancedTopics/web-search-mcp/README.md) | Cần thông tin xác thực SerpAPI khi tìm kiếm trực tuyến | 60–120 phút |
| [05 Truyền dữ liệu theo thời gian thực](./05-AdvancedTopics/mcp-realtimestreaming/README.md) | Streamable HTTP và hủy yêu cầu | 60–120 phút |
| [05 Tìm kiếm theo thời gian thực](./05-AdvancedTopics/mcp-realtimesearch/README.md) | Quy trình tìm kiếm và xử lý kết quả | 60–120 phút |
| [05 Tích hợp tác nhân Foundry](./05-AdvancedTopics/mcp-foundry-agent-integration/README.md) | Cấu hình Foundry khi kết nối dịch vụ thật | 60–120 phút |
| [05 Thiết kế ngữ cảnh](./05-AdvancedTopics/mcp-contextengineering/README.md) | Ngữ cảnh được truyền tường minh và kết quả công cụ | 60–120 phút |
| [05 Kênh truyền tùy chỉnh](./05-AdvancedTopics/mcp-transport/README.md) | Kênh truyền tiêu chuẩn và JSON-RPC | 60–120 phút |
| [05 Tính năng giao thức](./05-AdvancedTopics/mcp-protocol-features/README.md) | Discovery, siêu dữ liệu và xử lý lỗi | 60–120 phút |
| [05 Nhiều tác nhân tranh luận từ các góc nhìn đối lập](./05-AdvancedTopics/mcp-adversarial-agents/README.md) | Điều phối tác nhân và giới hạn quyền sử dụng công cụ | 60–120 phút |
| [05.18 Tác nhân trên đám mây dùng Foundry Toolbox](./05-AdvancedTopics/mcp-foundry-toolbox/README.md) (tự chọn) | Bài 03.16, gói đăng ký Azure, dự án Foundry có Toolbox và mô hình đã triển khai. Tài nguyên có tính phí. Chỉ dùng Python hoặc .NET. | 60–90 phút |
| [05.19 Các phần mở rộng beta gồm Skills, Server Cards và Events](./05-AdvancedTopics/mcp-beta-extensions/README.md) (tự chọn) | Bài tính năng giao thức. Dùng Python để chạy ví dụ Events trên máy ở chế độ truy vấn định kỳ. | 45–60 phút |
| [05.20 Phần mở rộng Tasks – trả về tác vụ để client theo dõi](./05-AdvancedTopics/mcp-tasks/README.md) | Bài tính năng giao thức, Python hoặc C# và kho lưu tác vụ cục bộ | 60–75 phút |
| [05.21 Phân quyền theo yêu cầu mà gateway thực sự chuyển tiếp](./05-AdvancedTopics/mcp-gateway-policy/README.md) | Yêu cầu không lưu trạng thái và OAuth cơ bản. Dùng Python hoặc TypeScript với bên cấp token cục bộ. Bài tập không áp dụng chính sách APIM tự chọn. | 75–90 phút |
| [05.22 Phân quyền trong doanh nghiệp – ai cấp token và cấp cho ai?](./05-AdvancedTopics/mcp-enterprise-auth/README.md) | OAuth cơ bản và [bài bảo mật](./02-Security/README.md). Dùng Python hoặc TypeScript với bên cấp token trên máy. Không cần tenant Entra hay Okta. | 60–90 phút |

### Học hỏi từ cộng đồng

**Trình độ trung cấp.** Hãy chuẩn bị một câu hỏi cụ thể hoặc một thay đổi nhỏ để thảo luận. Đọc mô-đun 06 trước rồi đến 07. Danh sách server chỉ để tham khảo. Việc một dịch vụ được liệt kê không có nghĩa là nhóm biên soạn khuyến nghị sử dụng dịch vụ đó.

| Bài học | Thời gian dự kiến |
| --- | --- |
| [06 Đóng góp cho cộng đồng](./06-CommunityContributions/README.md) | 20–40 phút |
| [06 Tìm thấy một server chưa đủ để tin cậy nó](./06-CommunityContributions/discover-vs-trust/README.md) | 45–60 phút |
| [07 Bài học từ những nhóm triển khai đầu tiên](./07-LessonsfromEarlyAdoption/README.md) | 20–40 phút |
| [07 Hướng dẫn về MCP server của Microsoft](./07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md) | 20–40 phút |

### Xây dựng quy trình hoàn chỉnh

**Trình độ trung cấp.** Xem [yêu cầu của mô-đun 10](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md) để chuẩn bị Python, Git, trình soạn thảo và các công cụ cần thiết cho bài tập về trình duyệt và mô hình bạn chọn. Hãy làm lần lượt các bài sau.

| Bài thực hành | Thời gian dự kiến |
| --- | --- |
| [10.1 Khám phá mô hình và tác nhân](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab1/README.md) | 45–90 phút |
| [10.2 Kết nối tác nhân điều khiển trình duyệt](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab2/README.md) | 45–90 phút |
| [10.3 Xây dựng server thời tiết](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/README.md) | 45–90 phút |
| [10.4 Tự động hóa quy trình phát triển](./10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/README.md) | 45–90 phút |

### Truy xuất dữ liệu từ cơ sở dữ liệu

**Trình độ nâng cao.** Xem [tổng quan các bài thực hành về cơ sở dữ liệu và RAG](./11-MCPServerHandsOnLabs/README.md) để chọn làm bài ngoại tuyến hoặc thực hành với PostgreSQL và Azure đã cấu hình. [RAG](./00-Introduction/glossary.md#retrieval-augmented-generation-rag) và [embedding](./00-Introduction/glossary.md#embedding) là các khái niệm ở tầng ứng dụng, nằm ngoài nhóm tính năng cơ bản của MCP. Hãy học theo thứ tự vì mỗi bài đều xây dựng tiếp trên cùng một ứng dụng.

| Bài thực hành | Thời gian dự kiến |
| --- | --- |
| [11.00 Giới thiệu](./11-MCPServerHandsOnLabs/00-Introduction/README.md) | 45–90 phút |
| [11.01 Kiến trúc](./11-MCPServerHandsOnLabs/01-Architecture/README.md) | 45–90 phút |
| [11.02 Bảo mật](./11-MCPServerHandsOnLabs/02-Security/README.md) | 45–90 phút |
| [11.03 Thiết lập môi trường](./11-MCPServerHandsOnLabs/03-Setup/README.md) | 45–90 phút |
| [11.04 Cơ sở dữ liệu](./11-MCPServerHandsOnLabs/04-Database/README.md) | 45–90 phút |
| [11.05 MCP server](./11-MCPServerHandsOnLabs/05-MCP-Server/README.md) | 45–90 phút |
| [11.06 Công cụ](./11-MCPServerHandsOnLabs/06-Tools/README.md) | 45–90 phút |
| [11.07 Tìm kiếm theo ngữ nghĩa](./11-MCPServerHandsOnLabs/07-Semantic-Search/README.md) | 45–90 phút |
| [11.08 Kiểm thử](./11-MCPServerHandsOnLabs/08-Testing/README.md) | 45–90 phút |
| [11.09 VS Code](./11-MCPServerHandsOnLabs/09-VS-Code/README.md) | 45–90 phút |
| [11.10 Triển khai](./11-MCPServerHandsOnLabs/10-Deployment/README.md) | 45–90 phút |
| [11.10 Tự chọn – chạy hai bản sao server thực tế](./11-MCPServerHandsOnLabs/10-Deployment/two-replicas/README.md) | 45–60 phút |
| [11.11 Giám sát](./11-MCPServerHandsOnLabs/11-Monitoring/README.md) | 45–90 phút |
| [11.12 Kinh nghiệm vận hành](./11-MCPServerHandsOnLabs/12-Best-Practices/README.md) | 45–90 phút |

### Thử một ứng dụng chủ khác

**Trình độ trung cấp.** Xem [tổng quan về công cụ](./12-tooling/README.md). Trước khi kết nối server, hãy kiểm tra ứng dụng chủ hỗ trợ phiên bản giao thức nào và kiểm soát quyền ra sao.

| Bài học | Thời gian dự kiến |
| --- | --- |
| [12.01 MCP trong ứng dụng GitHub Copilot](./12-tooling/01-copilot-app/README.md) | 45–90 phút |

**Tự đánh giá.** Giải thích nhánh bạn chọn bổ sung tính năng gì, làm lại bài tập cục bộ nếu có và phân biệt kết quả trong môi trường thử nghiệm với hành vi của dịch vụ thật. Hãy quay lại phần Kiểm thử và Bảo mật mỗi khi bạn thay đổi kênh truyền, thông tin xác thực, quyền truy cập dữ liệu hoặc tác động của công cụ lên hệ thống.

## Tiếp tục học

Tra định nghĩa trong [bảng thuật ngữ](./00-Introduction/glossary.md), tìm hiểu giao thức qua [tài liệu MCP chính thức](https://modelcontextprotocol.io/) và theo dõi quá trình phát triển SDK cùng đặc tả tại [tổ chức MCP trên GitHub](https://github.com/modelcontextprotocol).

Nếu muốn đóng góp một cải tiến nhỏ, hãy xem [hướng dẫn đóng góp cho cộng đồng](./06-CommunityContributions/README.md). Giáo trình có mã mẫu theo từng ngôn ngữ, hình minh họa gốc và các bản dịch tự động. Khi đề xuất sửa nội dung gốc, hãy bắt đầu từ bài học tiếng Anh và README của ví dụ đi kèm.
