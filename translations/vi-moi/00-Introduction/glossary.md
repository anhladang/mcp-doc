# Bảng thuật ngữ MCP

Khi gặp một thuật ngữ lạ, bạn có thể tra ở đây rồi quay lại [hướng dẫn học tập](../study_guide.md) hoặc [bài nhập môn](./README.md). Các định nghĩa mô tả MCP nói chung, độc lập với giao diện của từng ứng dụng. Ba mục cuối giúp bạn phân biệt hai sản phẩm Microsoft Foundry với một cách kết nối được dùng trong khóa học.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Các tài liệu tham chiếu về giao thức được kiểm tra ngày 3 tháng 12 năm 2026.

## Tra cứu thuật ngữ

[MCP](#model-context-protocol-mcp), [Host](#host), [Client](#client),
[Server](#server), [LLM](#large-language-model-llm), [Agent](#agent),
[Tool](#tool), [Resource](#resource), [Prompt](#prompt),
[Context](#context), [Transport](#transport), [stdio](#stdio),
[Streamable HTTP](#streamable-http), [SSE](#server-sent-events-sse),
[JSON-RPC](#json-rpc), [Schema](#schema), [SDK](#software-development-kit-sdk),
[Discovery](#discovery), [Capability](#capability),
[Request metadata](#request-metadata), [Result type](#result-type),
[Stateless](#stateless), [Elicitation](#elicitation),
[MRTR](#multi-round-trip-requests-mrtr), [Extension](#extension),
[Task](#task), [Authentication](#authentication),
[Authorization](#authorization), [OAuth](#oauth), [Token](#access-token),
[Scope](#scope), [PKCE](#proof-key-for-code-exchange-pkce),
[JWT](#json-web-token-jwt), [CIMD](#client-id-metadata-document-cimd),
[DCR](#dynamic-client-registration-dcr),
[Prompt injection](#prompt-injection), [Tool annotation](#tool-annotation),
[Pagination](#pagination), [RAG](#retrieval-augmented-generation-rag),
[Embedding](#embedding), [Roots](#roots), [Sampling](#sampling),
[Foundry Toolkit](#foundry-toolkit), [Foundry Toolbox](#foundry-toolbox),
[MCP bridge](#mcp-bridge)

## Model Context Protocol (MCP)

Giao thức mở để ứng dụng trao đổi ngữ cảnh và gọi các chức năng do server cung cấp. MCP chuẩn hóa giao tiếp giữa client và server. API dùng để gọi mô hình là phần riêng. Bạn có thể bắt đầu từ [bài nhập môn](./README.md).

## Host

Ứng dụng chủ quản lý giao diện người dùng, kết nối với mô hình, quyền hạn và các MCP client. Chẳng hạn, trình soạn thảo mã có thể đóng vai trò host. Khi mô hình đề xuất gọi công cụ, host quyết định có gửi yêu cầu đi hay không. Mô hình và MCP client là hai thành phần riêng.

## Client

Thành phần do host tạo ra để giao tiếp với một MCP server. Một host có thể quản lý nhiều client, mỗi client kết nối với một server khác nhau. Xem [các khái niệm cốt lõi](../01-CoreConcepts/README.md).

## Server

Tiến trình trên máy hoặc dịch vụ từ xa cung cấp các tính năng MCP như tool, resource và prompt. Ví dụ, server tính toán có thể cung cấp công cụ `add` mà không cần chạy LLM. Hãy thử [tạo server đầu tiên](../03-GettingStarted/01-first-server/README.md).

## Large language model (LLM)

Mô hình ngôn ngữ lớn có khả năng xử lý và tạo văn bản. Ứng dụng có thể gửi mô tả công cụ cho LLM để mô hình đề xuất lời gọi. Ứng dụng vẫn quyết định có thực thi hay không và chia sẻ những kết quả nào với mô hình.

## Agent

Tác nhân AI là một quy trình trong ứng dụng dùng mô hình để hỗ trợ lựa chọn hành động nhằm đạt một mục tiêu. Tác nhân có thể dùng công cụ MCP. Việc lập kế hoạch và cấp quyền cho tác nhân nằm ngoài phạm vi của MCP.

## Tool

Công cụ là một thao tác có tên mà client có thể gọi bằng các đối số có cấu trúc, ví dụ `add(a, b)` hoặc tìm kiếm tài liệu. Công cụ có thể làm thay đổi dữ liệu hay trạng thái hệ thống. Lược đồ đầu vào cho biết đối số nào hợp lệ. Quyền thực thi phải được kiểm tra riêng.

## Resource

Tài nguyên là dữ liệu server cung cấp qua một URI, chẳng hạn như tài liệu hay lược đồ cơ sở dữ liệu. Mẫu tài nguyên mô tả một nhóm URI có tham số. Dù biết URI, bạn vẫn cần quyền để đọc nội dung.

## Prompt

Trong ứng dụng AI nói chung, prompt là thông tin hoặc chỉ dẫn gửi cho mô hình. Riêng trong MCP, **prompt** là mẫu thông điệp do server cung cấp để dùng lại. Client có thể lấy mẫu và truyền thêm đối số nếu cần. Việc lấy mẫu thông điệp không tự kích hoạt mô hình. Xem [so sánh tool, resource và prompt](../04-PracticalImplementation/README.md).

## Context

Ngữ cảnh là thông tin bổ sung giúp mô hình hoặc ứng dụng thực hiện công việc, chẳng hạn như một đoạn trích tài liệu hoặc kết quả gọi công cụ. Cần kiểm tra độ tin cậy của ngữ cảnh và luôn tuân thủ các giới hạn quyền truy cập. Xem [cách truyền ngữ cảnh tường minh](../05-AdvancedTopics/mcp-root-contexts/README.md).

## Transport

Kênh truyền là cơ chế chuyển thông điệp giữa các bên. MCP định nghĩa hai cách truyền là stdio và Streamable HTTP. Ý nghĩa của các thông điệp cốt lõi vẫn giống nhau dù dùng cách nào. Xem [tổng quan về kênh truyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports).

## stdio

Luồng vào và luồng ra tiêu chuẩn, dùng để trao đổi thông điệp với tiến trình con do client khởi chạy. Hãy ghi nhật ký chẩn đoán vào luồng lỗi chuẩn (`stderr`) để tránh lẫn vào luồng ra dành cho giao thức (`stdout`). Xem [bài thực hành stdio](../03-GettingStarted/05-stdio-server/README.md).

## Streamable HTTP

Kênh truyền HTTP tiêu chuẩn của MCP. Mỗi thông điệp được gửi bằng một yêu cầu HTTP POST đến endpoint MCP. Phản hồi có thể là JSON hoặc luồng SSE dành riêng cho yêu cầu đó. Không cần tạo phiên MCP. Thử [truyền dữ liệu qua HTTP](../03-GettingStarted/06-http-streaming/README.md).

## Server-sent events (SSE)

Định dạng phản hồi HTTP cho phép server gửi liên tiếp nhiều sự kiện. Streamable HTTP có thể dùng SSE để đóng gói dữ liệu. Cần phân biệt cách này với kênh truyền HTTP+SSE cũ đã được khuyến cáo ngừng sử dụng. Nhận phản hồi SSE cũng chưa đủ để kết luận mô hình đang tạo và gửi dần văn bản.

## JSON-RPC

Định dạng thông điệp có cấu trúc cho yêu cầu, phản hồi, lỗi và thông báo. MCP dùng JSON-RPC 2.0. Mỗi yêu cầu có ID để ghép đúng với phản hồi tương ứng. Thông báo không yêu cầu bên nhận trả lời.

## Schema

Lược đồ mô tả cấu trúc dữ liệu theo cách phần mềm có thể đọc được. Công cụ dùng JSON Schema để mô tả đối số, ví dụ trường bắt buộc và kiểu số. Kiểm tra lược đồ chỉ xác nhận cấu trúc dữ liệu. Quyền thực hiện thao tác vẫn cần được kiểm tra riêng.

## Software development kit (SDK)

Bộ thư viện và công cụ hỗ trợ viết client hoặc server bằng một ngôn ngữ lập trình. Phiên bản gói SDK và phiên bản đặc tả MCP dùng hai hệ thống định danh riêng. Hãy kiểm tra cả các gói phụ thuộc lẫn phiên bản giao thức được hỗ trợ trong [phần bắt đầu thực hành](../03-GettingStarted/README.md).

## Discovery

Quá trình tìm hiểu các phiên bản và tính năng server công bố qua `server/discover`. Bước này không xác minh danh tính. Việc server có hỗ trợ một công cụ cũng không đồng nghĩa bạn được quyền gọi nó. Xem [cách khám phá tính năng của server](https://modelcontextprotocol.io/specification/2026-07-28/server/discover).

## Capability

Thông tin khai báo rằng client hoặc server hỗ trợ một tính năng. Client gửi danh sách khả năng của mình trong từng yêu cầu, còn server công bố qua discovery. Với tính năng tùy chọn, cả hai bên đều cần hỗ trợ phần tương ứng. Xem [kiến trúc MCP](https://modelcontextprotocol.io/specification/2026-07-28/architecture).

## Request metadata

Siêu dữ liệu của yêu cầu nằm trong các trường `_meta`, gồm phiên bản giao thức và khả năng của client. Với Streamable HTTP, một số trường còn được gửi trong header. Siêu dữ liệu không phải bằng chứng xác thực danh tính bên gọi.

## Result type

Trường `resultType` cho biết loại kết quả khi giao thức xử lý yêu cầu thành công, ví dụ `complete` hoặc `input_required`. Lỗi JSON-RPC được trả về trong phản hồi lỗi riêng. Xem [các tính năng của giao thức](../05-AdvancedTopics/mcp-protocol-features/README.md).

## Stateless

Không lưu trạng thái ở tầng giao thức nghĩa là mỗi yêu cầu tự mang đủ thông tin, không phụ thuộc vào bước bắt tay khởi tạo hay phiên làm việc trước đó. Ứng dụng vẫn có thể tự quản lý trạng thái, chẳng hạn bằng mã tham chiếu có kiểm soát quyền truy cập. Bạn vẫn phải kiểm tra xem việc thử lại từng thao tác có an toàn không.

## Elicitation

Cách server đề nghị người dùng bổ sung thông tin ngay trong phản hồi. Host trình bày đề nghị và thu thập dữ liệu được chấp thuận. Giao thức hiện hành dùng quy trình MRTR cho việc này. Server không tự ý gọi ngược về client.

## Multi-round-trip requests (MRTR)

Yêu cầu qua nhiều lượt. Server trả về `input_required`. Client thu thập thông tin còn thiếu rồi gửi lại thao tác kèm câu trả lời và dữ liệu trạng thái mà client chỉ cần chuyển tiếp nguyên vẹn. Yêu cầu mới vẫn phải được kiểm tra quyền. Xem [định nghĩa MRTR](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr).

## Extension

Phần mở rộng bổ sung tính năng cho MCP khi các bên chủ động khai báo hỗ trợ. Mức hỗ trợ tùy từng host và server. Tasks và MCP Apps là hai ví dụ. Xem [tổng quan đặc tả](https://modelcontextprotocol.io/specification/2026-07-28).

## Task

Trong phần mở rộng Tasks, một tác vụ chạy lâu được đại diện bằng một mã tham chiếu. Client dùng mã này để kiểm tra tiến độ và lấy kết quả. Hãy phân biệt Task với một lời gọi công cụ thông thường hoặc một bài tập trong giáo trình. Nên đọc [các khái niệm cốt lõi](../01-CoreConcepts/README.md) trước khi dùng phần mở rộng này.

## Authentication

Xác thực trả lời câu hỏi “Ai hoặc hệ thống nào đang gửi yêu cầu?”. Chẳng hạn, bạn có thể kiểm tra thông tin xác thực để biết danh tính bên gọi. Việc xác định bên đó được phép làm gì thuộc bước phân quyền.

## Authorization

Phân quyền xác định bên đã xác thực được phép truy cập dữ liệu nào và thực hiện thao tác gì. Cần kiểm tra quyền với từng thao tác và tài nguyên được yêu cầu, kể cả sau khi kết nối thành công. Xem [bảo mật MCP](../02-Security/README.md).

## OAuth

Cơ chế ủy quyền truy cập bằng access token. Trong luồng phân quyền của MCP qua HTTP, MCP server quản lý tài nguyên được bảo vệ và MCP client lấy token từ máy chủ phân quyền. Để bổ sung lớp định danh người dùng cho đăng nhập, có thể dùng OpenID Connect trên nền OAuth. Xem [phân quyền trong MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [bài tập OAuth](../05-AdvancedTopics/mcp-oauth2-demo/README.md).

## Access token

Thông tin xác thực mà bên gọi trình cho dịch vụ được bảo vệ. Server phải kiểm tra bên cấp token, đối tượng nhận, thời hạn hiệu lực và các quyền liên quan. Tuyệt đối không ghi token vào nhật ký hay chuyển token dành cho dịch vụ này sang dịch vụ khác cho tiện.

## Scope

Một quyền có tên được yêu cầu hoặc được cấp trong quá trình phân quyền. Scope giới hạn phạm vi truy cập. Bạn vẫn cần kiểm tra quyền trên từng dữ liệu và thao tác cụ thể. Chỉ yêu cầu những quyền thật sự cần thiết.

## Proof key for code exchange (PKCE)

Cơ chế bảo vệ trong OAuth, ràng buộc bước đổi mã ủy quyền với một giá trị bí mật do client tạo ra, gọi là code verifier. Yêu cầu phân quyền gửi một giá trị thử thách (challenge) được tính từ bí mật đó. Khi yêu cầu token, client phải chứng minh mình biết code verifier. MCP dùng phương pháp S256.

## JSON Web Token (JWT)

Định dạng biểu diễn các thông tin được khai báo (claim), thường dùng cho access token. Việc đọc được nội dung một JWT có chữ ký chưa chứng minh token đáng tin cậy. Trước khi chấp nhận, phải kiểm tra chữ ký, bên cấp, đối tượng nhận, thời hạn hiệu lực và các quyền liên quan. Xem [xác thực cơ bản](../03-GettingStarted/11-simple-auth/README.md).

## Client ID Metadata Document (CIMD)

Tài liệu mô tả siêu dữ liệu của OAuth client. URL HTTPS vừa là mã định danh client vừa là địa chỉ lấy tài liệu. Máy chủ phân quyền kiểm tra tài liệu và các địa chỉ chuyển hướng đã đăng ký. Tài liệu mô tả client nhưng không cấp quyền truy cập dữ liệu. Xem [phân quyền trong MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).

## Dynamic Client Registration (DCR)

Cơ chế OAuth cho phép đăng ký client bằng mã chương trình. MCP 2026-07-28 khuyến cáo ngừng dùng DCR. Khi xây dựng tích hợp mới, hãy dùng CIMD hoặc đăng ký trước tùy trường hợp. [Ví dụ so sánh](../02-Security/samples/cimd-dcr-auth/README.md) giữ lại cách cũ để bạn tìm hiểu, không nên dùng làm mặc định cho dự án mới.

## Prompt injection

Nội dung không đáng tin cậy cố tình khiến mô hình hoặc ứng dụng đi chệch chỉ dẫn ban đầu. Một trang web vừa tải hoặc kết quả công cụ có thể chứa nội dung như vậy. Hãy coi văn bản bên ngoài là dữ liệu và kiểm soát quyền ở bên ngoài mô hình. Xem [các biện pháp bảo mật](../02-Security/mcp-security-controls.md).

## Tool annotation

Chú thích trong siêu dữ liệu của công cụ, chẳng hạn như `readOnlyHint`, `destructiveHint` hoặc `idempotentHint`. Chúng giúp client giải thích và xử lý lời gọi. Chú thích không thể thay thế cơ chế bảo mật hay chứng minh công cụ an toàn.

## Pagination

Phân trang là cách trả về một phần danh sách cùng con trỏ (cursor) để lấy trang kế tiếp. Cách này giới hạn kích thước phản hồi và cho phép client chủ động tải tiếp khi cần. Thử [bài phân trang](../04-PracticalImplementation/pagination/README.md).

## Retrieval-augmented generation (RAG)

Cách xây dựng ứng dụng trong đó hệ thống truy xuất thông tin liên quan rồi cung cấp cho mô hình trước khi tạo câu trả lời. MCP có thể cung cấp dữ liệu hoặc công cụ truy xuất. Chất lượng của cả quy trình RAG phụ thuộc vào cách ứng dụng triển khai. Xem [các bài thực hành cơ sở dữ liệu và RAG](../11-MCPServerHandsOnLabs/README.md).

## Embedding

Cách biểu diễn nội dung bằng một dãy số để thực hiện các thao tác như tìm kiếm theo độ tương đồng. Kết quả tương tự chưa chắc đã đúng và bạn vẫn cần quyền để truy cập. Thử [tìm kiếm theo ngữ nghĩa](../11-MCPServerHandsOnLabs/07-Semantic-Search/README.md).

## Roots

Tính năng MCP cũ mô tả các vị trí liên quan trong hệ thống tệp. Roots chỉ cung cấp thông tin và không giới hạn quyền truy cập. Trong dự án mới, hãy truyền đường dẫn được phép dùng qua đối số công cụ, URI tài nguyên hoặc cấu hình server, đồng thời kiểm soát quyền độc lập.

## Sampling

Tính năng MCP cũ cho phép server nhờ client gọi mô hình để tạo nội dung. Khuyến cáo ngừng dùng Sampling chỉ áp dụng cho cơ chế này. Khi tích hợp mới ở phía server, hãy dùng API của nhà cung cấp mô hình với quyền được cấp rõ ràng. Xem [cách gọi trực tiếp nhà cung cấp](../05-AdvancedTopics/mcp-sampling/README.md). [Danh sách chính thức](https://modelcontextprotocol.io/specification/2026-07-28/deprecated) phân biệt tính năng được khuyến cáo ngừng dùng với tính năng đã bị loại bỏ.

## Foundry Toolkit

Microsoft Foundry Toolkit là tiện ích mở rộng cho Visual Studio Code để xây dựng và kiểm thử tác nhân, mô hình và MCP server ngay trong trình soạn thảo. Đây là công cụ phát triển, có thể tạo mã khởi đầu cho [Foundry Toolbox](#foundry-toolbox). Bản thân Toolkit không cung cấp endpoint MCP và cũng khác với [MCP bridge](#mcp-bridge). Xem [bài về Foundry Toolkit](../03-GettingStarted/07-aitk/README.md#toolkit-vs-toolbox-vs-bridge) hoặc [tổng quan trên Microsoft Learn](https://learn.microsoft.com/en-us/azure/foundry/how-to/develop/get-started-projects-visual-studio-code).

## Foundry Toolbox

Endpoint MCP được quản lý trong dự án Microsoft Foundry. Tác nhân có thể dùng một endpoint duy nhất để truy cập nhiều công cụ như MCP server, OpenAPI, A2A và tìm kiếm web. Dịch vụ cần tài nguyên Azure có tính phí. Đánh dấu `require_approval=always` không tự chặn `tools/call`. Mã của tác nhân phải hỏi người dùng trước. Khả năng tương thích với MCP 2026-07-28 chưa được kiểm thử ([#1334](https://github.com/microsoft/mcp-for-beginners/issues/1334)). Đối chiếu với [Foundry Toolkit](#foundry-toolkit) và [MCP bridge](#mcp-bridge) hoặc xem [tổng quan Toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview).

## MCP bridge

Trong khóa học này, MCP bridge là đoạn mã trong host cho phép tác nhân Foundry sử dụng công cụ của MCP server dưới dạng hàm. Host kiểm tra danh sách cho phép, xin bạn duyệt từng lời gọi, thực thi qua MCP client rồi trả kết quả. Đây là cách triển khai dùng trong giáo trình, khác với hai sản phẩm Microsoft là [Foundry Toolbox](#foundry-toolbox) và [Foundry Toolkit](#foundry-toolkit). Xem [bài 5.13](../05-AdvancedTopics/mcp-foundry-agent-integration/README.md) và [cách gọi hàm trong Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/function-calling).

## Học tiếp

Quay lại [lộ trình học năm chặng](../study_guide.md#five-stage-learning-path) hoặc [các khái niệm cốt lõi](../01-CoreConcepts/README.md).

