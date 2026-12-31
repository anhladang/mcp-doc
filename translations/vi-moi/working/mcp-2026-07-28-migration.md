# Danh sách di chuyển MCP 2026-07-28

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Ngày tồn kho:** 2026-12-04.
**Các tiêu chuẩn:** `752147d06c4577ba597d187625e29159ffa7b783`.
Kiểm kê **Trạng thái:** với di chuyển lớp 1, loại bỏ lớp 2, và kết quả mẫu lớp 3; không phải là chứng nhận hoàn thành toàn kho. Kết quả lớp 1 (di cư) được ghi lại trong
[Kết quả Lớp 1](#layer-1-outcomes-migration-pr). Ghi nhận số tiền thực tế đã xóa trên [gỡ bỏ sổ cái](#removal-ledger) và
[Kết quả Lớp 2](#layer-2-outcomes-removal-pr). Các ví dụ chạy mới và các khoảng trống còn lại được ghi lại trong [Kết quả Lớp 3](#layer-3-outcomes-feature-pr).

## Phạm vi và phương pháp

Trước khi bất kỳ tệp kho mã nào được chỉnh sửa, tất cả 13.887 đường dẫn theo dõi đã được liệt kê.tệp văn bản, bao gồm mọi bản dịch theo dõi, được tìm kiếm cho phiên bản được yêu cầu, vòng đời, Rễ, Sampling, Đăng nhập, Vận chuyển, Nhiệm vụ, và mô hình tiến trình. Phả tích quan hệ phụ thuộc được kiểm kê độc lập với các từ khoá truy cập. Danh sách tìm thấy 77 biểu đồ, 160 mục đánh dấu mô-đun lesson/sample tiếng Anh, 156 tệp tiếng Anh khớp với các điều khoản giao thức cũ hoặc mới, và 2.896 tệp đã dịch khớp trong 55 thư mục ngôn ngữ. Đây là số lượng tệp, không phải số lượng mẫu bị hỏng.

Các tìm kiếm bao gồm `2025-11-25`, `protocolVersion`, `MCP-Protocol-Version`, `initialize`, `notifications/initialized`, `Mcp-Session-Id`, các kho phiên, định tuyến sticky, `roots/list`, `list_roots`, `listRoots`, thông báo callbacks/change, `sampling/createMessage`, `create_message`, `createMessage`, `sampling_callback`, `logging/setLevel`, `set_logging_level`, `ctx.log/debug/info/warning/error`, `send_log_message`, `notifications/message`, `ping`, `send_ping`, đăng ký tài nguyên, `Last-Event-ID`, `tasks/result`, `tasks/list`, `-32002`, và tiến trình từ client sang server. Bộ mở rộng cũng bao gồm sổ tay, tập lệnh, biểu thức chính quy và tệp khoá.

Hầu hết các mẫu đã được chuyển đổi trong những thay đổi trước. Một từ khớp không phải là bằng chứng về hành vi dây cũ. Lấy thí dụ, kiểm tra âm khẳng định rằng không có phần đầu đã gỡ bỏ; bài học Ứng dụng có một công cụ bình thường tên là `ping`; và Java dùng `initialize` cho một trình tạo khóa. Không có gì là một giao thức giữ-sống.

## Nguồn có thẩm quyền và sự khác biệt so với yêu cầu

Đọc trước khi phân loại mẫu:

- [Bản ghi thay đổi cuối cùng](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [Sổ đăng ký tính năng đã lạc hậu](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
- [Blog của những ứng cử viên phát hành](https://blog.modelcontextprotocol.io/posts/2026-07-28-release-candidate/)
- [SDK Python được khuyến cáo ngừng sử dụng](https://py.sdk.modelcontextprotocol.io/deprecated/)
- [Bài học di chuyển hiện có](../01-CoreConcepts/mcp-2026-07-28.md)
- [Quy tắc phiên bản cuối cùng](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)
- [Quy tắc MRTR cuối cùng](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [Phần mở rộng tác vụ](https://modelcontextprotocol.io/extensions/tasks)

| Nhóm tính năng đã yêu cầu | Tình hình được xác minh và kết quả thực hiện |
| --- | --- |
| Thiết lập quan hệ, tiêu đề phiên giao thức, giữ-sống giao thức | Bị loại khỏi lõi hiện đại; bảo tồn các bài kiểm thử âm tính và tài liệu tương thích có chủ ý, không được khuyến khích sử dụng. |
| Gốc, Sampling, Khả năng ghi nhật ký | Đã lạc hậu, chưa bị gỡ bỏ; gỡ bỏ hợp lệ sớm nhất là một sửa đổi vào hoặc sau 2027-07-28. Đừng đưa chúng vào các ví dụ mới. |
| Thay thế Sampling | Cơ quan đăng ký quy phạm khuyến nghị các API của nhà cung cấp trực tiếp. MRTR thay đổi việc cung cấp trọng tải Mẫu vẫn còn được khuyến cáo ngừng sử dụng; nó không làm cho Mẫu trở thành tính năng hoạt động, không được khuyến cáo ngừng sử dụng. Thích các ví dụ của nhà cung cấp Trực tiếp hiện có hơn. |
| Yêu cầu bổ sung thông tin (elicitation) | Sử dụng MRTR. Giá trị `inputRequests` cuối cùng chứa `method` và `params`; đừng sao chép hình dạng `type` / `schema` lỗi thời của blog RC. |
| Thay thế rễ | Sử dụng đối số công cụ rõ ràng, URI tài nguyên, hoặc cấu hình server. Yêu cầu Rễ nhúng là hỗ trợ khả năng tương thích, không phải thiết kế mới ưa thích. |
| Yêu cầu siêu dữ liệu | Cần thiết phiên bản giao thức và khả năng client; nhận diện client là THƯỜNG, không phải PHẢI. Gửi nhận diện trong những ví dụ này. Nó không phải là xác thực. |
| Khám phá và định tuyến HTTP | Thực hiện khám phá; phương pháp đối chiếu và phiên bản giao thức trong dòng đầu HTTP. `Mcp-Name` áp dụng cho thao tác đã đặt tên, không bừa bãi cho mọi RPC. |
| Kết quả và gợi ý nhớ tạm | Kết quả lõi thông thường sử dụng `complete`; MRTR sử dụng `input_required`. Kết quả discovery/list/read hoàn thành lưu trữ yêu cầu `ttlMs` và `cacheScope`; không phải tất cả các kết quả đều có thể lưu trữ. |
| Tác vụ | Phần mở rộng giới thiệu `resultType: "task"`. Bảo tồn nó thay vì ép buộc mọi phản hồi với `complete`. Dùng get/update/cancel; thao tác list/result bị gỡ bỏ không phải là thay thế. |
| Thông báo và phát trực tuyến | Dùng các đăng ký phản hồi POST đã chọn để thay đổi. Tiến trình được chọn từ server sang client và được chọn theo yêu cầu. Không có GET riêng lẻ hay sự kiện replay/resumption. |
| Các bản ghi | Thích ghi lưu ngôn ngữ hơn bộ lỗi tiêu chuẩn và Đo lường Mở. Ghi lưu giao thức theo yêu cầu vẫn còn là hành vi tương thích được khuyến cáo ngừng sử dụng, không phải là một ví dụ về khả năng quan sát mới. |
| Thẩm quyền và lược đồ | Thẩm tra một nhà phát hành hiện thời trước khi mua lại mã; ràng buộc thông tin xác thực với nhà phát hành; thích CIMD/pre-registration hơn DCR. Dùng hỗ trợ JSON Schema 2020-12 thật, bao gồm tham chiếu cục bộ và xác thực bị chặn. |
| Nghĩa đen của zero-match audit | Không tương thích với bản dịch được giữ lại, việc di chuyển lịch sử report/callouts cần thiết, các kiểm thử âm, và các tải trọng tương thích nhúng có giá trị. Báo cáo các khớp thô và phân loại mỗi ngoại lệ; đừng xóa các kiểm thử hữu ích hoặc viết lại lịch sử để tạo ra số không. |

Tuyên bố của cơ quan đăng ký đã được khuyến cáo ngừng sử dụng rằng không có tính năng nào đã bị xóa *theo chính sách vòng đời* không phủ nhận việc loại bỏ các lỗi trong bản ghi thay đổi. Đặc điểm kỹ thuật cuối cùng, không phải blog đối tượng phát hành lịch sử, chi phối.

<a id="sdk-support"></a>

## Hỗ trợ SDK

Ghi chú phát hành đã được kiểm tra thay vì suy luận hỗ trợ giao thức từ một phiên bản chính. Sàn hỗ trợ và đích tested/pinned của kho mã là riêng biệt. Giữ lại các đích hiện thời theo yêu cầu của [AGENTS.md](../AGENTS.md), thay vì hạ cấp các mẫu đã được chuyển sang một phát hành hỗ trợ đầu tiên. Không mẫu nào là LEGACY chỉ vì thiếu một trình biên dịch cục bộ hay gương gói.

| SDK | Hỗ trợ ổn định đầu tiên được thiết lập bằng bằng chứng phát hành | Đích kho lưu hiện có | Hãy cẩn thận |
| --- | --- | --- | --- |
| Python | [2.0.0](https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.0.0) | 2.3.0 | Sử dụng `MCPServer` và `Client` hiện đại; kiểm tra lưu lượng khám phá thực tế. |
| SDK mô-đun TypeScript/JavaScript | [Lõi 2.0.0](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/%40modelcontextprotocol%2Fcore%402.0.0) và gói mô-đun khớp | 2.4.0; Bộ điều hợp nút 2.1.2 | Bộ chuyển đổi monolithic/legacy cũ không phải đích. Gói có phiên bản chuyển đổi độc lập. |
| C# | [2.0.0](https://github.com/modelcontextprotocol/csharp-sdk/releases/tag/v2.0.0) | 2.4.0, net10.0 | Xác minh đàm phán discovery/per-request, không chỉ các tham chiếu gói. |
| Java | [2.2.0](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0) | 2.2.0 | Sử dụng `io.modelcontextprotocol.modern`. Ghi chú phát hành nói rõ ràng rằng các phần mở rộng client hiện đại chưa được hỗ trợ. |
| Spring AI | [2.1.0 đã xác nhận phát hành hỗ trợ](https://github.com/spring-projects/spring-ai/releases/tag/v2.1.0) | 2.1.0 | Rõ ràng `MODERN` có mặt trong cấu hình server. Phiên bản hỗ trợ sớm nhất không được thiết lập độc lập. |
| Rust | [rmcp 3.0.0](https://github.com/modelcontextprotocol/rust-sdk/releases/tag/rmcp-v3.0.0) | 3.12.1 | `serve()` một mình vẫn chọn vòng đời di sản; sử dụng vòng đời khám phá rõ ràng. |
| Inspector | [2.17.0 ổn định](https://github.com/modelcontextprotocol/inspector/releases/tag/2.17.0) | 2.17.0 | Bản phát hành này có sửa chữa bảo mật. Đừng thay thế một mặc định gương cũ hơn. |

## Kiểm kê mẫu và quyết định

Các đường dẫn có dấu ngoặc đơn liệt kê các thư mục anh chị em, không phải các dự án chưa được kiểm tra thêm. `ok` có nghĩa là không có việc sử dụng bị cấm hoạt động nào được xác định trong kiểm kê tĩnh; việc thực hiện vẫn còn lại **UNVERIFIED** cho đến khi được ghi lại bên dưới. Một phiên bản SDK hỗ trợ không phải là một yêu cầu rằng mọi phần mở rộng tùy chọn được thực hiện. Các biểu thức kiểm thử được chia sẻ kế thừa SDK của mẫu sở hữu của họ; các ví dụ chỉ SDK đám mây không phải là SDK server MCP.

| file/folder | bài học | language/SDK | các tính năng được dùng | trạng thái (removed/deprecated/ok) | SDK có hỗ trợ 2026-07-28 không? (phiên bản Y/N +) | quyết định (HỢP TÁC / LUẬN / PHÁP LÝ / GIỮ) |
| --- | --- | --- | --- | --- | --- | --- |
| `02-Security/samples/cimd-dcr-auth` | Bảo mật | SDK mô-đun TypeScript | HTTP hiện đại, CIMD, kiểm tra nhà phát hành, tương thích DCR rõ ràng | ok | Y, 2.4.0 | KEEP |
| `03-GettingStarted/01-first-server/solution/{dotnet,java,python,rust,typescript}` | Server đầu tiên | C #, Spring AI, Python, Rust, TypeScript | Khám phá, công cụ, stdio/HTTP, siêu dữ liệu | ok | Y, 2.4.0 / 2.1.0 với Java 2.2.0 / 2.3.0 / 3.12.1 / 2.4.0 | KEEP |
| `03-GettingStarted/02-client/solution/{dotnet,java,python,rust,server,typescript}` | Client | C #, Java, Python, Rust, TypeScript | Khám phá hiện đại và các lời gọi máy tính | ok | Y, 2.4.0 / 2.2.0 / 2.3.0 / 3.12.1 / 2.4.0 | KEEP |
| `03-GettingStarted/02-client/client_example_{csharp.cs,java.java,python.py,typescript.ts}` | Danh sách khách | C #, Java, Python, TypeScript | Các ví dụ về client hiện đại được bao phủ bởi các bộ | ok | Y, sở hữu các chân bộ | KEEP |
| `03-GettingStarted/02-client/client_example_rust.rs` | Danh sách client mồ côi | Rust | Legacy `serve()` và đường dẫn tính toán không tồn tại anh chị em | đã gỡ bỏ | Y, rmcp 3.12.1 hỗ trợ thay thế | REMOVE: được thực hiện trong lớp 2; bản sao của giải pháp Rust có thể chạy được |
| `03-GettingStarted/03-llm-client/solution/{dotnet,java,python,rust,typescript}` | Client mô hình | C #, Java, Python, Rust, TypeScript | Tích hợp nhà cung cấp trực tiếp và phân phối công cụ | ok | Y, sở hữu biểu thức chính quy dùng các đích hiện thời | KEEP |
| `03-GettingStarted/04-vscode/solution` | VS Code | Cấu hình máy | Chạy máy tính cục bộ | ok | Y, đã tham chiếu đến các server hiện đại; tách biệt hỗ trợ máy | KEEP |
| `03-GettingStarted/05-stdio-server/solution/{dotnet,python}` | Stdio | C #, Python | Giao thông địa phương hiện đại | ok | Y, 2.4.0 / 2.3.0 | KEEP |
| `03-GettingStarted/05-stdio-server/solution/typescript` | Stdio | TypeScript | Server mô-đun hiện thời nhưng mô tả gói cũ | ok | Y, 2.4.0 | MIGRATE: nhãn đặc tả đúng và kiểm tra khả năng thực hiện. Mô tả **Hoàn thành trong lớp 1:** `package.json` bây giờ nói 2026-07-28; xây dựng, dây stdio thô và Inspector 2.17.0 đã được kiểm tra (xem kết quả) |
| `03-GettingStarted/06-http-streaming/solution/{dotnet,python}` | Streamable HTTP | C #, Python | Yêu cầu-đã kiểm tra tiến trình và các lời gọi không lưu trạng thái | ok | Y, 2.4.0 / 2.3.0 | KEEP |
| `03-GettingStarted/06-http-streaming/solution/java/{calculator-client,calculator-server}` | Streamable HTTP | AI Java/Spring | Client hiện đại, server MODERN, tiến trình | ok | Y, 2.2.0 / AI 2.1.0 mùa xuân | KEEP |
| `03-GettingStarted/06-http-streaming/solution/rust/{calculator-httpclient,calculator-httpserver}` | Streamable HTTP | Rust | Khám phá rõ ràng, HTTP không lưu trạng thái | ok | Y, 3.12.1 | KEEP |
| `03-GettingStarted/07-aitk/solution` | Việc gán bộ công cụ | Liệt kê Python | Công cụ tính căn bậc hai | ok | Y, đã tham chiếu giải pháp Python 2.3.0 | KEEP |
| `03-GettingStarted/10-advanced/code/{python,typescript}` | Server nâng cao | Python/TypeScript | Schemas và bộ xử lý công cụ cấp thấp | ok | Y, 2.3.0 / 2.4.0 | KEEP |
| `03-GettingStarted/11-simple-auth/code/basic/{python,typescript}` | Độ xác thực người mang cục bộ | Python/TypeScript | Endpoint hiện đại được bảo vệ | ok | Y, 2.3.0 / 2.4.0 | KEEP |
| `03-GettingStarted/11-simple-auth/code/jwt-lab/{python,typescript}` | Bài thực hành JWT | Thư viện JWT, không có SDK MCP | Bài tập xác minh tiền tố | ok | Y thông qua các mẫu xác thực hiện đại đi kèm; không có phụ thuộc MCP độc lập | KEEP |
| `03-GettingStarted/11-simple-auth/solution/{python,typescript}` | Xác thực đã lọc | Python/TypeScript | Thẻ bài truy cập JWT và các công cụ hiện đại | ok | Y, 2.3.0 / 2.4.0 | KEEP |
| `03-GettingStarted/14-sampling/code/python` | Yêu cầu mô hình thuộc sở hữu của khách | Python | Nhúng MRTR đã lạc hậu Sampling, gọi ngược nhà cung cấp, so sánh trực tiếp LLM | đã lạc hậu | Y, 2.3.0; không phải là ngoại lệ "-SDK " không được hỗ trợ | BỎ: đã thực hiện trong lớp 2; các thay thế cung cấp trực tiếp và gợi ý đã được liên kết |
| `03-GettingStarted/14-sampling/solution/python` | Gán mô tả sản phẩm | Python | Trọng tải Sampling đã lạc hậu thông qua MRTR | đã lạc hậu | Y, 2.3.0 | BỎ: được thực hiện trong lớp 2; điểm học tập hữu ích được giữ lại trong ghi chú thay thế |
| `03-GettingStarted/15-mcp-apps/{assignment/typescript/my-app,code/typescript/my-app,ext-apps/examples/basic-host}` | MCP Apps | TypeScript; ứng dụng ext | Tài nguyên giao diện người dùng, máy được sandboxed, lời gọi công cụ ứng dụng | ok | Y, lõi 2.4.0; ext-apps 2.0.4 | KEEP; phân biệt tên công cụ ứng dụng với RPC lõi đã gỡ bỏ |
| `03-GettingStarted/15-mcp-apps/code/typescript` | Trình khởi chạy ứng dụng | giấy bọc npm | Khởi chạy dự án con | ok | Biểu thức con từ Y đến Y | KEEP |
| `03-GettingStarted/16-foundry-toolbox/python` | Foundry Toolbox | SDK Python/provider | Khám phá Toolbox chống lại dịch vụ bên ngoài | ok | Y, MCP 2.3.0; chưa xác minh dịch vụ trực tiếp | KEEP |
| `03-GettingStarted/samples/{csharp,java/calculator,javascript,python,rust,typescript}` | Máy tính | Tất cả sáu ngôn ngữ chính | Công cụ, khám phá, kênh truyền hiện đại | ok | Y, các chân mục tiêu hiện tại | KEEP |
| `03-GettingStarted/tests/{dotnet,javascript,python}` | Kiểm tra chung | C #, Node, Python | Hành vi hiện đại tích cực và khẳng định phương pháp loại bỏ tiêu cực | ok | Y, sở hữu chân mẫu | MIGRATE chỉ kiểm thử kết hợp với mẫu changed/removed; giữ lại khẳng định âm |
| `04-PracticalImplementation/samples/csharp/{src/AppHost,src/Calculator,src/ServiceDefaults,tests}` | Triển khai thực tế | C #/Aspire | Các mặc định HTTP và dịch vụ hiện đại | ok | Y, MCP 2.4.0; các dự án cơ sở hạ tầng không có phụ thuộc MCP | KEEP |
| `04-PracticalImplementation/samples/java/containerapp` | An toàn nội dung | Java/LangChain4j | Các lời gọi công cụ hiện đại và nhà cung cấp an toàn bên ngoài | ok | Y, client hiện đại đã cấu hình; nhà cung cấp cần thiết thông tin xác thực | KEEP |
| `04-PracticalImplementation/samples/{javascript,typescript,python}` | Server thực tế | JavaScript, TypeScript, Python | tools/resources/prompts hiện đại | ok | Y, 2.4.0 / 2.3.0 | KEEP |
| `04-PracticalImplementation/pagination` | Trang trí | Python | Liệt kê và con trỏ có đóng | ok | Y, bộ ứng dụng Python 2.3.0 dùng chung | KEEP |
| Yêu cầu `05-AdvancedTopics/samples` và người chủ | Bộ nâng cao dùng chung | Python | Xử lý rõ ràng, gợi ý MRTR, tiến trình, nhà cung cấp trực tiếp, vận chuyển hàng đợi | ok | Y, 2.3.0 | KEEP; mở rộng vùng phủ riêng |
| `05-AdvancedTopics/mcp-root-contexts` | Ngữ cảnh cụ thể | Bộ chia sẻ Python | Dứt khoát arguments/resources và xử lý được phép, không phải khả năng Gốc | ok | Y, 2.3.0 | KEEP: đã là một thay thế hữu ích |
| `05-AdvancedTopics/mcp-sampling` | Tạo nhà cung cấp trực tiếp | Bộ chia sẻ Python | API phản hồi của nhà cung cấp, không phải Sampling giao thức | ok | Y, 2.3.0 | KEEP: thay thế được khuyên dùng bởi registry |
| `05-AdvancedTopics/mcp-oauth2-demo` | OAuth | AI Java/Spring | Server được bảo vệ MODERN | ok | Y, 2.2.0 / 2.1.0 | KEEP |
| `05-AdvancedTopics/web-search-mcp` | Tìm kiếm trên Mạng | Bộ chia sẻ Python | Công cụ tìm kiếm và lời gọi nhà cung cấp trực tiếp | ok | Y, 2.3.0 | KEEP |
| `05-AdvancedTopics/mcp-foundry-agent-integration` | Tích hợp tác nhân | Python/notebook | Cầu MCP cục bộ và ranh giới đám mây | ok | Y, pin 2.3.0 dùng chung; chưa xác minh dịch vụ trực tiếp | KEEP |
| `05-AdvancedTopics/mcp-foundry-toolbox/{python,dotnet/Caller,dotnet/HostedAgent,dotnet/tests}` | Tác nhân lưu trữ | SDK Provider/agent | Duyệt hộp công cụ bên ngoài và tìm kiếm công cụ | ok | Không có SDK server MCP trực tiếp; giao thức bên ngoài chưa được thẩm tra | KEEP, giữ lại một cách rõ ràng các cảnh báo phiên bản dịch vụ |
| `06-CommunityContributions/samples/python` | Đóng góp CSV | Python | Công cụ hiện đại và đầu vào CSV bị chặn | ok | Y, 2.3.0 | KEEP |
| `07-LessonsfromEarlyAdoption/samples/python` | Kịch bản áp dụng sớm | Python | Các công cụ hiện đại và các xét nghiệm phân lập nhà cung cấp | ok | Y, 2.3.0 | KEEP |
| `08-BestPractices/samples/python` | Các phương pháp tốt nhất | Python | Công cụ xác nhận, hành vi bị chặn, siêu dữ liệu hiện đại | ok | Y, 2.3.0 | KEEP |
| `08-BestPractices/reliability-sidecars/python` | Xe phụ độ tin cậy | Python, không có quan hệ phụ thuộc MCP | Thử lại cấp ứng dụng và tính không thời gian | ok | Không có SDK dây; có thể sử dụng được cùng với các server hiện đại | KEEP |
| `09-CaseStudy/docs-mcp/solution/python` | Thu hồi tài liệu | Python | Các công cụ tài liệu hiện đại và kế hoạch học tập | ok | Y, 2.3.0 | KEEP |
| `09-CaseStudy/docs-mcp/solution/scenario3` | Tài liệu soạn thảo | Cấu hình máy | Server bên ngoài trong VS Code | ok | Hành vi host/server bên ngoài chưa được xác minh | KEEP |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/{lab2/code,lab3/code/weather_mcp,lab4/code/github_mcp_server}` và dự án py gốc | Bài thực hành quy trình | Python | Công cụ Browser/weather/GitHub, khám phá, phê duyệt rõ ràng | ok | Y, 2.3.0 | KEEP |
| `11-MCPServerHandsOnLabs/solution` và kiểm tra yêu cầu | Bài thực hành Database/RAG | Python | Công cụ hiện đại, MRTR, đã lạc hậu giao thức gọi ghi nhật ký | đã lạc hậu | Y, 2.3.0 | Phát xạ nhật ký MIGRATE đến stderr và cập nhật phụ thuộc checks/docs. **Hoàn thành trong lớp 1:** `sales_summary` nhật ký đến stderr thông qua `logging`; kiểm thử dây, năm README bài thực hành và `VALIDATION.md` được cập nhật (xem kết quả) |
| `00-Introduction`, `01-CoreConcepts`, `02-Security`, `03-GettingStarted`, `04-PracticalImplementation`, `05-AdvancedTopics`, `06-CommunityContributions`, `07-LessonsfromEarlyAdoption`, `08-BestPractices`, `09-CaseStudy`, `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit`, `11-MCPServerHandsOnLabs`, `12-tooling` Bài văn xuôi tiếng Anh | Chương trình giảng dạy | Tài liệu và các đoạn nội tuyến | Giải thích hiện tại cộng với tham chiếu historical/deprecation | ok | Áp dụng bảng SDK sở hữu cho các đoạn | Chỉ còn lại MIGRATE recommendations/navigation; bảo tồn cảnh báo chính xác |
| `01-CoreConcepts/mcp-2026-07-28.md` | Điều gì đã thay đổi | So sánh lịch sử | Cố ý before/after ví dụ dây | ok | Không phải là mẫu kế thừa có thể thực hiện được | KEEP; đừng bao giờ xóa |
| `AUDIT_REPORT.md`, `REMEDIATION_REPORT.md`, `changelog.md` | Bằng chứng lịch sử | Tài liệu | Sửa đổi trước và giới hạn đã ghi lại | ok | Không thể chạy mẫu | KEEP history (lịch sử); phụ thêm kết quả hiện thời |
| `translations/**`, `translated_images/**` | Chương trình giảng dạy đã tạo ra | Các bản sao đã tạo | Tham chiếu giao thức cũ hơn, bao gồm các bài học tiếng Anh đã loại bỏ | Tham chiếu deprecated/removed | Đừng suy ra hỗ trợ SDK từ văn xuôi đã dịch | KEEP chưa bị động; tái tạo từ các nguồn tiếng Anh bị ảnh hưởng |

Không có mẫu LEGACY-SDK không được hỗ trợ đã xác nhận trong bản kiểm kê đầu tiên này. Đừng thêm một biểu ngữ kế thừa sai vào SDK có khả năng hiện đại, vì việc thực hiện không thành công trên máy này. Thiếu hỗ trợ tính năng thuộc về bảng khoảng cách.

<a id="removal-ledger"></a>

## Xóa sổ cái

Lớp 2 xoá các tệp theo đây từ cơ sở lớp 1. Các đường dẫn bên dưới là bản ghi lịch sử, không phải liên kết đến tệp không còn tồn tại. Bài học đã thay đổi được bảo vệ và bản dịch đã tạo không thay đổi.

| Di dời thực tế hoặc diện tích lưu giữ | Lý do | Cái gì thay thế nó |
| --- | --- | --- |
| DELETE `03-GettingStarted/02-client/client_example_rust.rs` | Vòng đời di sản; sao chép client Rust hiện đại, chạy được và không có mục nhập manifest/test độc lập; tham chiếu đến một server không tồn tại anh chị em | [Giải pháp Rust hiện đại](../03-GettingStarted/02-client/solution/rust/README.md); bài học của client giữ lại liên kết đó và thêm một ghi chú thay thế |
| DELETE `03-GettingStarted/14-sampling/code/python/{.env.example,README.md,client.py,provider.py,requirements.txt,server.py,server_direct_llm.py}` | Vận chuyển MRTR hiện đại nhưng Sampling vẫn được khuyến cáo ngừng sử dụng; so sánh trực tiếp của nhà cung cấp sao chép giảng dạy thế hệ hiện có | [Client mô hình nhà cung cấp trực tiếp](../03-GettingStarted/03-llm-client/README.md), [tạo trực tiếp](../05-AdvancedTopics/mcp-sampling/README.md) và [Tạo ra MRTR](../05-AdvancedTopics/mcp-protocol-features/README.md) |
| `03-GettingStarted/14-sampling/solution/README.md` và `solution/python/{.env.example,README.md,client.py,requirements.txt,server.py}` | Việc gán sản phẩm lặp lại cùng một khả năng đã lỗi thời và phụ thuộc vào trình trợ giúp nhà cung cấp bị xoá | [Ghi chú thay thế bài học](../03-GettingStarted/14-sampling/README.md): không có sự gán trùng lặp hay liên kết mẫu trong tương lai bị hỏng |
| LẠI các phần hướng dẫn và đoạn từ `03-GettingStarted/14-sampling/README.md` | Văn bản cũ đã trình bày không đúng MRTR khi tạo Mẫu hiện tại | Ghi chú thay thế ngắn tại tuyến đường hiện có, với gợi ý direct-provider/current và liên kết deprecation/changelog quy phạm |
| DELETE `03-GettingStarted/tests/python/test_sampling.py`; chỉ thay thế kiểm tra bảo vệ độc lập với khả năng | Kiểm tra catalog/provider dành riêng cho mẫu không còn có mẫu sở hữu; xóa bỏ bảo vệ tiếp tục không liên quan sẽ làm giảm độ bao phủ | [Sự cố gợi-thử chỉ](../../../03-GettingStarted/tests/python/mrtr_fixture.py), [Hồi quy MRTR](../../../03-GettingStarted/tests/python/test_mrtr.py), và [các thử của nhà cung cấp trực tiếp](../../../03-GettingStarted/tests/python/test_llm.py) hiện tại; `test_auth.py` giữ lại ràng buộc chủ thể xác thực |
| Tên thư mục bài học Roots/Sampling độc lập trong Môđun 05 | Không gỡ bỏ ứng cử viên: nội dung đã dạy các API context/direct rõ ràng | Giữ lại các thay thế hiện tại và làm rõ các ghi chú phản đối |
| Ứng dụng công cụ ứng dụng có tên `ping` | Không phải là một RPC lõi bị gỡ bỏ; tên `tools/call` thông thường được định nghĩa bởi ứng dụng | Giữ chức năng của ứng dụng; chỉ làm rõ hoặc đổi tên nếu cần thiết để tránh nhầm lẫn |

Đã xóa hết 15 tệp: danh sách Rust, 13 bài-14 tệp code/documentation, và tệp thử Sampling. Lộ trình bài vẫn còn ghi chú ngắn. Không thay đổi phiên bản SDK; gỡ bỏ hai biểu thức lỗi thời không phải là một sự bật phiên bản.

Sửa chữa điều hướng nội bộ bao gồm các bài học về root `README.md`, `study_guide.md`, `03-GettingStarted/README.md`, client và server nâng cao, điều hướng ứng dụng, tài liệu kiểm thử Python dùng chung, và mục nhập `changelog.md` hiện thời. Đường dẫn changelog/audit lịch sử vẫn còn là lịch sử, không phải liên kết hay câu lệnh hoạt động. `.github/samples.json` không còn thanh ghi hoặc bị xóa mẫu, đoạn văn bản kiểm tra không còn mong đợi hàng rào Python trong ghi chú thay thế, và CI chọn hồi quy từ chối gốc nghỉ hưu.

Tính toàn vẹn tiếp tục, hết hạn, ràng buộc request/caller và phát lại giống hệt nhau vẫn được bảo vệ thông qua gợi ra SDK thực. Việc cố định chỉ kiểm thử không phải là mẫu khoảng cách mới, hệ thống phê duyệt sản xuất hoặc thay thế cho lớp 3.

## Sơ đồ chương trình giảng dạy

Ngôn ngữ mô tả nguồn chạy được hoặc trình diễn các đoạn, không phải bản dịch. Mô-đun 03 thường hỗ trợ Python, TypeScript, C #, Java, và Rust; máy tính JavaScript của nó cũng là một ví dụ hạng nhất. Mô-đu-bản 05 chủ yếu là Python cộng với Java OAuth và Python/C # tác nhân lưu trữ. Thiếu ngôn ngữ dưới đây không phải là lỗi SDK.

| Module/lesson | Các khái niệm | Ngôn ngữ hay dạng |
| --- | --- | --- |
| 00 Giới thiệu; Chú giải | Server, client, server, thuật ngữ | Khái niệm |
| 01. Các khái niệm cốt lõi; những gì đã thay đổi | Tools/resources/prompts, siêu dữ liệu, khám phá, historical diff | Các snippet của Python, JavaScript, C #, Java; sơ đồ di chuyển |
| 02 An ninh; kiểm soát an ninh; các biện pháp nghiệp vụ tốt nhất và trang tham khảo nhanh | Ranh giới của sự ủy quyền, sự tiêm chích tức thì, sự tin tưởng, tầm ngắm | Khái niệm, mẫu CIMD TypeScript |
| 02 Hướng dẫn và an toàn nội dung Azure | Giới hạn an toàn của nhà cung cấp | Các khái niệm liên quan đến các mẫu thực tế |
| 03.01 server đầu tiên | Dụng cụ và kênh truyền | Python, TypeScript, C #, Java, Rust |
| Client 03.02 | Khám phá, công cụ listing/calling | Python, TypeScript, C #, Java, Rust |
| Client LLM 03.03 | Tích hợp nhà cung cấp trực tiếp client sở hữu | Python, TypeScript, C #, Java, Rust |
| 03.04 VS Code | Cấu hình máy | JSON và liên kết server chạy được |
| 03.05 Stdio | Vận chuyển quy trình cục bộ, kỷ luật của đầu lỗi tiêu chuẩn | Python, TypeScript, C # |
| Phát HTTP 03.06 | HTTP không lưu trạng thái, tiến trình đã kiểm tra yêu cầu | Python, C #, Java, Rust |
| Bộ công cụ 03.07 | Thí nghiệm Host/model | Sự gán Python và hướng dẫn máy |
| Thử 03.08 | Xác thực theo dây và giả lập nhà cung cấp | Các bộ chia sẻ Python, Node, C #, Java, Rust |
| Triển khai 03.09 | Triển khai và uỷ quyền không có chủ | Khái niệm |
| 03.10 nâng cao | Các công cụ và xác thực cấp thấp | Python, TypeScript |
| 03.11 Xác thực đơn giản | Thẻ bài truy cập Bearer/JWT, phạm vi | Python, TypeScript |
| Máy 03.12 | Cấu hình dành riêng cho máy | JSON và hướng dẫn |
| Trình Inspector 03.13 | Khám phá công cụ, thực hiện, gỡ lỗi | Lệnh Inspector |
| Phiếu Sampling thay thế 03.14 | Con trỏ cung cấp trực tiếp và gợi ra; hướng dẫn đã lạc hậu bị gỡ bỏ trong lớp 2 | Chỉ tham chiếu; không có bản Sampling có thể chạy được |
| Ứng dụng 03.15 | Tài nguyên UI, công cụ, máy được đánh dấu bằng sandboxed | Chỉ TypeScript |
| Hộp công cụ đúc 03.16 | Công cụ hộp công cụ bên ngoài | Python; cần thiết đám mây |
| Lõi không lưu trạng thái 03.17 | Khám phá, siêu dữ liệu, xử lý rõ ràng, người nghe round-robin, gợi ý bộ nhớ đệm riêng | Python, TypeScript, C # |
| 03.18 Đầu vào đa chiều | Tạo ra, quyết định của người dùng, trạng thái được bảo vệ, ID thử lại, giới hạn phát lại | Python, TypeScript, C # |
| 03 Máy tính | Triển khai công cụ, lỗi, kiểm tra dây hiện đại | Python, TypeScript, JavaScript, C #, Java, Rust |
| 04 Thực hành; đánh số trang | Tools/resources/prompts, an toàn nội dung, triển khai, phân trang | Python, TypeScript, JavaScript, C #, Java; trang trong Python |
| Tích hợp 05.01 | Ranh giới nhà cung cấp | Chia sẻ Python |
| Đa phương thức 05.02 | Gõ nội dung image/audio/text | Chia sẻ Python |
| 05.03 OAuth | MCP hiện đại được bảo vệ bằng OAuth | AI Java/Spring |
| 05.04 Ngữ cảnh công khai | Các đối số được liệt kê, URI tài nguyên, các tay cầm sắp hết hạn | Chia sẻ Python |
| Định tuyến 05.05 | Định tuyến ứng dụng; hướng dẫn phần đầu | Chia sẻ Python; không có cổng phần đầu chạy được |
| Tạo trực tiếp 05.06 | API nhà cung cấp trực tiếp, ngân sách, xử lý lỗi | Chia sẻ Python |
| Co giãn 05.07 | Bản sao và trạng thái ứng dụng | Khái niệm; không có ví dụ round-robin có thể chạy được |
| Bảo mật 05.08 | Uỷ quyền mỗi lần hoạt động | Liên kết và hướng dẫn Python |
| Tìm kiếm trên Mạng 05.09 | Công cụ được nhà cung cấp hỗ trợ | Python |
| 05.10 Phát trực tiếp thời gian thực | progress/cancellation đã đóng kết | Chia sẻ Python; không có ví dụ đăng ký có thể chạy được |
| Tìm kiếm thời gian thực 05.11 | Context-aware truy vấn | Chia sẻ Python |
| 05.12 Entra | Nhận dạng và uỷ quyền | Hướng dẫn; ranh giới đám mây |
| Tích hợp tác nhân đúc 05.13 | Cách ly cầu MCP và nhà cung cấp | Python/notebook |
| Kỹ thuật ngữ cảnh 05.14 | Ngân sách ngữ cảnh và truy xuất | Chia sẻ Python |
| Vận chuyển tự do 05.15 | Hàng đợi trong tiến trình chứa thư MCP thực tế | Python |
| Các tính năng giao thức 05.16 | Khám phá, gợi ý MRTR, tiến trình, gợi ý bộ nhớ đệm | Chia sẻ Python |
| 05.17 Tác nhân đối kháng | CÁC CÔNG CỤ ĐƯỢC CHIA, VAI TRÒ LÝ D | Chia sẻ Python |
| Bộ lưu 05.18 | Khám phá Toolbox, phê duyệt, tìm kiếm công cụ | Yêu cầu Python, C #; đám mây |
| Cộng đồng 06 | Thiết kế đóng góp và các công cụ CSV bị ràng buộc | Python |
| 07 Áp dụng sớm; server Microsoft | Đánh đổi kịch bản và ranh giới host/service | Kịch bản Python và hướng dẫn khái niệm |
| 08. Các phương pháp tốt nhất; sự hoài nghi về độ tin cậy | Xác thực, thử lại, idempotency, huỷ bỏ | Python |
| 09 Chỉ số tình huống-nghiên cứu | Mô hình sản xuất và cảnh báo | Khái niệm |
| 09 Azure DevOps/YouTube | Tự động hoá bên ngoài và phê duyệt ghi | Conceptual/external |
| 09 Quản lý API | Cổng API-to-tool | Hướng dẫn External/cloud |
| 09 MCP tài liệu, kịch bản 1-3 | Truy xuất, kế hoạch học tập, tích hợp trình soạn thảo | Cấu hình Python và máy |
| 09 Publora | Xuất bản và uỷ quyền từ xa | Hướng dẫn dịch vụ bên ngoài |
| 09 tác nhân lữ hành | Phối hợp tác nhân | Hướng dẫn mẫu bên ngoài |
| 10 bài thực hành 1 | Người mẫu và người dẫn | Cấu hình bộ công cụ |
| 10 bài thực hành 2 | Công cụ duyệt và client mẫu | Python |
| 10 bài thực hành 3 | Server thời tiết và Inspector | Python |
| 10 bài thực hành 4 | Tự động hóa mã GitHub/VS được chấp nhận | Python |
| 11.00 Giới thiệu | Tích hợp co sở dữ liệu | Giải pháp bán lẻ dùng chung Python |
| Kiến trúc 11.01 | Ranh giới Repository/provider | Giải pháp bán lẻ dùng chung Python |
| Bảo mật 11.02 | Uỷ quyền lưu trữ và thuê | Giải pháp bán lẻ dùng chung Python |
| Thiết lập 11.03 | Các bên phụ thuộc và dịch vụ địa phương | Python, SQL, container |
| Cơ sở dữ liệu 11.04 | Giản đồ, bảo mật hàng, vectơ | SQL |
| Server MCP 11.05 | Vòng đời hiện đại và MRTR | Python |
| Công cụ 11.06 | Truy vấn bán lẻ đóng kết | Python |
| Tìm kiếm ngữ nghĩa 11.07 | Nhúng ranh giới và thu hồi | Python, PostgreSQL/pgvector |
| Thử 11.08 | Tích hợp giao thức và cơ sở dữ liệu | Python |
| 11.09 VS Code | Cấu hình máy cục bộ | JSON |
| Triển khai 11.10 | Ranh giới từ xa được bảo vệ | Hướng dẫn: mẫu cục bộ là stdio |
| Giám sát 11.11 | Nhật ký và số liệu ứng dụng | Python; ghi lưu giao thức cần di chuyển |
| 11.12 Những cách thực hành tốt nhất | Quyền truy cập, xử lý lỗi, thao tác | Giải pháp dùng chung Python |
| 12 Công cụ; Ứng dụng lái xe Copilot 12.01 | Thiết lập máy và phê duyệt công cụ | Cấu hình và hướng dẫn |

## Phân tích khoảng trống

P1 là tính đúng đắn server/client cốt lõi và thay thế cho việc dạy bị loại bỏ. P2 là phần mở rộng tùy chọn, độ sâu hoạt động và tính chẵn lẻ ngôn ngữ bổ sung. P3 là sư phạm bổ sung. Các đường dẫn được đề xuất không phải là liên kết cho đến khi chúng tồn tại. Tìm kiếm nguồn toàn bộ không tìm thấy bài tập `subscriptions/listen`, `tasks/get`, `tasks/update`, `traceparent`, hoặc JSON Schema `2020-12` rõ ràng. Hỗ trợ SDK ngầm không giống như bài tập bài học có tính năng đó.

| khái niệm | hiện đang được bảo hiểm? (ở đâu) | khoảng cách | mẫu đề xuất | mô-đun đích | ngôn ngữ | mức ưu tiên (P1/P2/P3) |
| --- | --- | --- | --- | --- | --- | --- |
| Yêu cầu không lưu trạng thái và xử lý rõ ràng | [03.17](../03-GettingStarted/17-stateless-core/README.md), được thêm vào lớp 3 | Đóng đối với ba ngôn ngữ; sự bền bỉ phân tán vẫn nằm ngoài phạm vi | Cửa hàng ứng dụng chia sẻ, xử lý giỏ rõ ràng, hai người nghe, không có ái lực | 03 | Python, TypeScript, C # | P1 |
| Khám phá và lựa chọn phiên bản | [03.17](../03-GettingStarted/17-stateless-core/README.md), được thêm vào lớp 3 | Đóng cho ba ngôn ngữ; các chân Python chính xác được kiểm tra trong CI | Khám phá STDIO thật, lỗi phiên bản mở không được hỗ trợ, phục hồi HTTP, client SDK chỉ hiện đại | 03 | Python, TypeScript, C # | P1 |
| Tạo ra MRTR | [03.18](../03-GettingStarted/18-multi-round-trip/README.md), được thêm vào lớp 3 | Đóng cho ba ngôn ngữ; các chân Python chính xác được kiểm tra trong CI | Đầu vào người dùng không nhạy, accept/decline/cancel, trạng thái được bảo vệ, echo chính xác và ID mới | 03 | Python, TypeScript, C # | P1 |
| Thay thế rễ | [03.17](../03-GettingStarted/17-stateless-core/README.md), được thêm vào lớp 3 | Đóng cho ba ngôn ngữ | Cho phép các phím tài liệu làm đối số thông thường; không có đường dẫn tùy ý hay khả năng Gốc | 03 | Python, TypeScript, C # | P1 |
| Thay thế Sampling | Client nhà cung cấp trực tiếp trong 03.03; thế hệ trong 05.06; [ghi chú thay thế](../03-GettingStarted/14-sampling/README.md) | Đóng bằng cách dùng lại và liên kết user-input/context có ngôn ngữ chéo mới | Không có mẫu lấy trùng; MRTR không ghi đè mẫu | 03 và 05 | Client Python, TypeScript, C #, Java, Rust đã có | P1 |
| Đổi đăng ký | Văn xuôi trong các bài học protocol/streaming | Không có luồng opt-in có thể chạy, acknowledgement, tag thông báo, ngắt kết nối dọn dẹp | `mcp-subscriptions` | 05 | Python, TypeScript, C # sau khi xác minh nguồn | P2 |
| Phần mở rộng tác vụ | Khái niệm cốt lõi và bài văn về di cư | Không có vòng đời task/get/update/cancel bền và chạy được | `mcp-tasks` với thương lượng mở rộng rõ ràng và lỗi cuối cùng | 05 | Python, TypeScript, C # sau khi xác minh nguồn; Java 2.2 xác nhận khoảng cách phần mở rộng client hiện đại | P2 |
| MCP Apps | Chạy được TypeScript server/host trong 03.15 | Python/C # chẵn lẻ và ma trận host | Mở rộng bài học đã có, không phải một bản sao TypeScript khác | 03.15 | Chỉ Python, C # nếu các API SDK phần mở rộng đã được kiểm tra | P2 |
| Phạm vi bộ nhớ tạm và tiêu đề định tuyến | Kiểm tra cổng [03.17](../03-GettingStarted/17-stateless-core/README.md) và kiểm tra qua dây | Đầu consistency/private không-gợi ý TTL bị bao phủ; cách ly cache-hit vẫn còn hoãn | Không có sự hiện thực bộ nhớ tạm hay yêu cầu tái sử dụng bộ nhớ tạm đã thử | 03/05 | Python, TypeScript, C # | P2 |
| OpenTelemetry và stderr | Ghi nhật ký stderr và theo dõi văn xuôi | Không có bài tập lan truyền theo dấu vết ngữ cảnh; bán lẻ vẫn phát ra các bản ghi giao thức đã lạc hậu | `mcp-observability`, ngữ cảnh `_meta` rõ ràng cộng với chụp đầu lỗi tiêu chuẩn | 05 | Python, TypeScript, C # sau khi xác minh nguồn | P2 |
| Đang cứng hoá quyền truy cập | Thử nghiệm mẫu CIMD TypeScript và nhà phát hành | Tính chẵn lẻ ngôn ngữ thêm; không thể giả định dịch vụ xác thực bên ngoài được kiểm tra | Mở rộng bài học xác thực hiện có thay vì nhân đôi nó | 02 | Python, C # sau khi đã xác minh hỗ trợ SDK xác thực | P2 |
| Giản đồ JSON đầy đủ 2020-12 | Giản đồ tạo ra thông thường | Không có `$defs` / `$ref` /thành phần có trọng tâm và trình diễn đầu ra không phải đối tượng | `mcp-json-schema` với độ phân giải tham chiếu chỉ cục bộ và giới hạn xác nhận | 05 | Python, TypeScript, C # sau khi xác minh nguồn | P2 |
| Dịch Before/after | Bảo vệ 01 bài học thay đổi | Không có khác biệt di chuyển kề nhau có thể chạy được | Thêm khác biệt đã chú thích vào bài học đã có sau khi chứng minh được các ví dụ thay thế | 01 | Python trước; đừng phục hồi các đề xuất cũ | P3 |

## Kế hoạch thẩm tra và bằng chứng

Quét tệp theo dõi đầy đủ **Hàng tồn kho đã hoàn thành:**, biểu đồ SDK, bản đồ chủ đề tiếng Anh, so sánh đặc điểm kỹ thuật chính thức và kiểm tra hỗ trợ phát hành-note.
**Bằng chứng thực hiện Lớp 1:** được ghi vào
[Kết quả Lớp 1](#layer-1-outcomes-migration-pr). Các mẫu mà lớp 1 không thay đổi không được thực thi lại, và các tuyên bố kiểm thử kho trước đó không phải là bằng chứng mới.

Khám phá môi trường ban đầu chỉ tìm thấy một trình khởi chạy Windows Store Python, không có lệnh Node/npm/Java/Maven/Rust trên PATH, và trình khởi chạy.NET không có SDK được cài đặt. Thử kiểm kê Python không bắt đầu một tiến trình Python và đã bị dừng lại; kiểm kê hoàn thành sử dụng PowerShell/.NET thay thế. Thử cung cấp công cụ riêng lẻ sau khi hỏng công cụ cụ thể, mà không thay đổi thiết lập máy dùng chung. Đừng đổ lỗi môi trường chạy không sẵn sàng cho hộp cát hay đánh nhãn sai mẫu LEGACY.

Đối với mỗi bản ghi mẫu changed/new: chính xác lệnh SDK/runtime, build/test, mã thoát, lỗi protocol/version, yêu cầu siêu dữ liệu, `resultType`, gợi ý bộ nhớ đệm, các tính năng đã lộ ra, và kết quả của Inspector 2.17.0. Không đạt được cảnh báo phản đối. Đối với HTTP thô xác thực các tiêu đề cần thiết và không lưu trạng thái phiên giao thức. Chỉ giới hạn nhà cung cấp Mock trong các bài kiểm thử; báo cáo kiểm tra nhà cung cấp trực tiếp riêng biệt. Dọn dẹp mọi quy trình bắt đầu để xác minh.

Chạy xác thực mục tiêu liên kết cục bộ và phân mảnh qua tiếng Anh và bản dịch, ngăn cách các lỗi dịch sẵn có khỏi các lần hồi quy. Không thể sửa chữa tệp dịch bằng tay. Tính sẵn sàng liên kết bên ngoài là một kiểm tra riêng về mạng; một dấu chấm grep chỉ cú pháp không phải là một bộ kiểm tra liên kết. Đừng xác nhận liên kết bị hỏng bằng không trong khi bất kỳ phân loại nào vẫn còn chưa được kiểm tra hoặc bị lỗi.

<a id="layer-1-outcomes-migration-pr"></a>

## Kết quả của Lớp 1 (di cư PR)

Ngày: 2026-12-04. Chi nhánh `leestott-migrate-samples-mcp-2026-07-28`.

### Thay đổi được thực hiện

| Đường dẫn | & Thay đổi | Lý do |
| --- | --- | --- |
| `11-MCPServerHandsOnLabs/solution/server.py` | `sales_summary` ghi nhật ký `sales_summary row_count=<n>` qua Python `logging` (stderr) thay vì `ctx.session.send_log_message` | Khả năng ghi nhật ký giao thức đã lỗi thời trong 2026-07-28; trình trợ giúp SDK đã tăng `MCPDeprecationWarning` (4 cảnh báo trong lần chạy cơ bản) |
| `11-MCPServerHandsOnLabs/solution/tests/stdio_server.py` | Gọi `logging.basicConfig(level=logging.INFO)` trong điểm vào server thử | Làm cho dòng lỗi tiêu chuẩn có thể quan sát được trong kiểm tra dây |
| `11-MCPServerHandsOnLabs/solution/tests/test_stdio.py` | `wire` cố định bắt được stderr; `test_wire_mrtr_and_stderr_logging` khẳng định không có `notifications/message` ngay cả với `io.modelcontextprotocol/logLevel: info`, khẳng định dòng stderr, và khẳng định retry không gửi thông báo nhật ký | Thay thế khẳng định rằng thông báo nhật ký giao thức sẽ đến |
| `11-MCPServerHandsOnLabs/{README.md,01-Architecture,05-MCP-Server,08-Testing,11-Monitoring}/README.md` | Văn bản bài học bây giờ nói rằng nhật ký toán tử đi đến stderr và thông báo nhật ký giao thức không được phát ra; `08-Testing` hiển thị lệnh pytest `-W error` | Giữ cho các bài học tiếng Anh phù hợp với mã |
| `11-MCPServerHandsOnLabs/solution/VALIDATION.md` | Các hàng đã cập nhật cộng với tiểu mục "2026-12-04 tái kiểm chứng" | Ghi lại độ lệch và bằng chứng |
| `03-GettingStarted/05-stdio-server/solution/typescript/package.json` | `description` ghi là 2026-07-28 (là 2025-11-25) | Nhãn cũ; mã đã dùng `serveStdio` với `legacy: "reject"` |
| `changelog.md` | Mục "4 tháng 12 năm 2026" mới | Quy ước cho các thay đổi quan trọng |

### Các va chạm phiên bản SDK

Không có. Mọi bản kê khai đều đã khớp với các chân đích AGENTS.md (Python `mcp` 2.3.0, TypeScript 2.4.0 với Node adapter 2.1.2, C # 2.4.0 trên net10.0, Java SDK 2.2.0 với Spring AI 2.1.0, `rmcp` 3.12.1, Inspector 2.17.0). Các tầng hỗ trợ trong bảng SDK bên trên được báo cáo riêng và không có gì bị hạ cấp.

### Điểm nhập đã được xác minh (xem xét tĩnh, không cần thay đổi)

| Diện tích | Bằng chứng | Kết quả |
| --- | --- | --- |
| Client TypeScript/JavaScript | `versionNegotiation` ghim vào 2026-07-28 | Hiện đại; không thay đổi |
| TypeScript/JavaScript server stdio | `serveStdio(..., { legacy: "reject" })` | Hiện đại; không thay đổi |
| Server HTTP TypeScript/JavaScript | `createMcpHandler` cho mỗi yêu cầu | Hiện đại; không thay đổi |
| C# | Mọi client đều đặt `McpClientOptions { ProtocolVersion = "2026-07-28" }`; server HTTP dùng `WithHttpTransport(o => o.Stateless = true)` | Hiện đại; không thay đổi |
| Java | Mọi lần nhập là `io.modelcontextprotocol.modern.*`; server Spring AI chọn `MODERN` | Hiện đại; không thay đổi |
| Rust (rổ lỗi) server tiêu chuẩn (`01-first-server/solution/rust`, `samples/rust`) | Chúng gọi `.serve(stdio())` nhưng chỉ ghi đè `supported_protocol_versions()` lên `[V_2026_07_28]`. Trong rmcp 3.12.1 `serve_server_with_ct_inner` trả lời `server/discover`, chấp nhận yêu cầu đầu tiên với `_meta` trực tiếp hoàn chỉnh, và từ chối `initialize` vì `negotiate_protocol_version` không tìm thấy phiên bản nào với một cái bắt tay. Cảnh báo kiểm kê về `serve()` áp dụng cho phía client. | Hiện đại bằng cách đọc nguồn; **UNVERIFIED theo thực hiện** (không cung cấp chuỗi công cụ Rust; không thay đổi tệp Rust) |
| Python `docs_client.py` | Mặc định là `PROTOCOL_VERSION` với một `send_discover` thật; `--legacy-server` là tùy chọn cho một endpoint bên ngoài rõ ràng, in ra một thông báo stderr và bị từ chối cho bản demo đi kèm | Tùy chọn tương thích có chủ đích; không thay đổi |
| Python `ClientSession(*streams)` trong `05-AdvancedTopics/samples/queue_transport.py` | Chạy với `python -W error`: danh sách khám phá 2026-07-28, `tools/list` và `tools/call` thành công, thoát 0 | Hiện đại; không thay đổi |
| Orphan `client_example_rust.rs`, lesson-14 Thư mục Sampling | Chưa chạm vào | Thuộc vào lớp gỡ bỏ |

### Bằng chứng xác nhận

Môi trường chạy của máy được cung cấp trong thư mục phiên chạy riêng; không thay đổi môi trường dùng chung. Python 3.13.17 (gói NuGet chính thức), Node 26.14.0 (SHA-256 được kiểm tra so với `SHASUMS256.txt` chính thức) và npm 11.21.3.

| Kiểm tra | Lệnh (từ thư mục đã ghi rõ) | Kết quả |
| --- | --- | --- |
| Đường cơ sở thử trước khi sửa chữa | `pytest -q -W error::DeprecationWarning -W error::mcp.MCPDeprecationWarning` trong `11-MCPServerHandsOnLabs/solution` | 39 qua, 1 bỏ qua, 4 `MCPDeprecationWarning` từ `server.py:99` |
| Bộ lọc bắt mã cũ | Cùng lệnh với `server.py` cũ được phục hồi | 4 gặp lỗi |
| Thí nghiệm sau khi sửa chữa | Cùng một lệnh | 39 đã qua, 1 bỏ qua, không có cảnh báo (chạy 2026-12-04 cuối cùng 16:4 2 UTC) |
| Cài đặt và biên dịch bài thực hành (`.github/samples.json`) | `pip check`; `python -m compileall -q .` | Không có yêu cầu bị hỏng; thoát 0 |
| TypeScript xây dựng stdio | `npm ci` rồi `npm run build` trong `03-GettingStarted/05-stdio-server/solution/typescript` | Thoát 0 |
| Dây chuẩn TypeScript | JSON-RPC thô trên stdio | `server/discover` trả về `resultType: "complete"` với `supportedVersions: ["2026-07-28"]`; `tools/list` và `tools/call` thành công; `ping` và `initialize` trả về -32601; đầu ra chuẩn là JSON-RPC thuần tuý |
| Trình Inspector stdio TypeScript | Inspector 2.17.0 CLI, `--protocol-era modern`, `tools/list` và `tools/call` | Thành công |
| Hàng đợi vận chuyển mẫu | `python -W error queue_transport.py` trong `05-AdvancedTopics/samples` | Thoát 0 |
| Gạch xơ đánh dấu | `markdownlint-cli2` trên 7 đã thay đổi các tệp Markdown, so với cơ sở | 351 kết quả trước và sau; không có kết quả mới (tất cả đều tồn tại trước, chủ yếu là MD013/MD022/MD032 trong các mục `changelog.md` cũ) |
| Liên kết cục bộ và mảnh | Script trên 7 tệp đã thay đổi Markdown | Đã kiểm tra 80 liên kết cục bộ, 0 thiếu, 0 mảnh hỏng |

### Mục UNVERIFIED và trình chặn

- **Thử nghiệm cơ sở dữ liệu.** Một kiểm tra bị bỏ qua vì `TEST_DATABASE_URL` không được đặt. Không có sẵn sàng PostgreSQL/pgvector.
- **Trụ `httpx2` cục bộ.** `requirements-test.txt` chân 2.17.0; chỉ mục có thể tới được (một ủy nhiệm gói Microsoft cũ) kết thúc ở 2.16.2 và `files.pythonhosted.org` không bắt tay TLS từ máy này. Bộ bài thực hành cục bộ chạy với 2.16.2. Không có cờ vượt qua TLS và không có cài đặt toàn cục được dùng. **Cập nhật CI ngược dòng được báo cáo bởi điều phối viên:** [lớp 1 công việc trong bài thực hành Linux](https://github.com/microsoft/mcp-for-beginners/actions/runs/47380283122/job/145206990877) cài đặt chính xác `mcp==2.3.0` và `httpx2==2.17.0`; `python -m pytest -q` trả lại `39 passed, 1 skipped in 3.00s` tại `2026-12-04T16:51:34.6614726Z`. Điều này giải quyết việc thực hiện bài thực hành ngoại tuyến chính xác pin trong CI, không phải giới hạn gương cục bộ.
- **Inspector server bài thực hành.** Không chạy lại cho thay đổi này; chạy được ghi lại trước đó là trong `VALIDATION.md`. Kiểm tra dây stdio thực hành cùng hành vi.
- **Chế độ duyệt web.** Inspector 2.17.0 mặc định là thời đại giao thức kế thừa, vì thế CLI bất thường chạy chống lại server chỉ-hiện-hiện bị từ chối trừ khi `--protocol-era modern` đã qua. `npm run inspector` tập lệnh và README không thay đổi; người dùng chọn thời đại hiện đại trong giao diện người dùng. Ghi nhận như là quan sát chỉ.
- **TypeScript định vị lại phiên bản stdio.** `serveStdio` giữ kết nối tới phiên bản yêu cầu đầu tiên. Một `protocolVersion` không hợp lệ khi yêu cầu đầu tiên trả về -32022, nhưng một phiên bản khác sau khi yêu cầu đầu hợp lệ không bị từ chối. Nó khớp với ghi chú dịch TypeScript SDK 2.4.0 và không phải là lỗi trong mẫu.
- **Không được thực hiện trong lớp 1:** Mẫu Java, C # và Rust (không có JDK/Maven,.NET SDK hoặc Rust toolchain được cung cấp, và không có mã nào thay đổi), cộng với các bộ mẫu mà lớp 1 không chạm vào. Đừng đọc những điều này là khoảng trống hỗ trợ hoặc trạng thái LEGACY.
- **Đường cơ sở liên kết kho lưu (được điều phối viên báo cáo).** 8.375 tệp Markdown theo dõi và 36.470 ứng cử viên mục tiêu cục bộ đã được kiểm tra, với 56 dương tính giả mã nội tuyến được lọc. Thiếu đích cục bộ: Tiếng Anh 0, bản dịch đã tạo 2.413 (v. d. `translations/ar/01-CoreConcepts/README.md:71` đến `./mcp-2026-07-28-release-candidate.md`, và `translations/ar/02-Security/README.md:492` đến `./mcp-security-best-practices-2025.md`). Những mục này có trước tác phẩm này và không thể chỉnh sửa bằng tay. Các liên kết HTTP bên ngoài (54.630 lần xuất hiện) và 973 liên kết chứa mảnh không được kiểm tra, vì vậy yêu cầu "liên kết bị hỏng không" trên toàn kho không được đưa ra.

### Ngoại lệ grep đã phân loại

Một grep không-đối-số nghĩa đen không được tạo ra một cách có chủ ý. Những lần truy cập còn lại bên ngoài bài học di chuyển được bảo vệ là:

- Khẳng định tiêu cực rằng `Mcp-Session-Id` không có: `03-GettingStarted/tests/*`, `02-Security/samples/cimd-dcr-auth/test/server.test.ts`, `05-AdvancedTopics/tests/test_advanced.py`, `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/.../test_protocol.py`, `09-CaseStudy/docs-mcp/.../test_scenarios.py`, và các kiểm tra Java và Rust.
- `05-AdvancedTopics/tests/test_advanced.py:195`, khẳng định `ping` và `logging/setLevel` bị từ chối.
- Văn bản `2025-11-25` lịch sử hoặc giải thích trong `01-CoreConcepts/mcp-2026-07-28.md`, `01-CoreConcepts/README.md`, `08-BestPractices/README.md`, `changelog.md`, `AUDIT_REPORT.md` và `05-AdvancedTopics/mcp-foundry-toolbox/README.md`.
- Bài học `sampling_callback` và `03-GettingStarted/tests/python/test_sampling.py` đã có mặt ở lớp 1; cả hai đều bị loại bỏ ở lớp 2.
- Tất cả nội dung `translations/`, được tái tạo thay vì chỉnh sửa.

<a id="english-files-needing-translation-regeneration"></a>

### Tệp tiếng Anh cần tái tạo bản dịch

Chỉ dịch Markdown. `translations/` không bị sửa đổi.

- `11-MCPServerHandsOnLabs/README.md`
- `11-MCPServerHandsOnLabs/01-Architecture/README.md`
- `11-MCPServerHandsOnLabs/05-MCP-Server/README.md`
- `11-MCPServerHandsOnLabs/08-Testing/README.md`
- `11-MCPServerHandsOnLabs/11-Monitoring/README.md`
- `11-MCPServerHandsOnLabs/solution/VALIDATION.md`
- `changelog.md`

Thay đổi không phải dấu vết (`server.py`, `tests/stdio_server.py`, `tests/test_stdio.py`, `package.json`) và báo cáo làm việc này không cần tái tạo.

<a id="layer-2-outcomes-removal-pr"></a>

## Kết quả tầng 2 (loại bỏ PR)

Ngày: 2026-12-04. Chi nhánh `leestott-mcp-invalid-sample-removals`. Căn cứ: `leestott-migrate-samples-mcp-2026-07-28` tại `1b97fd49ed6dfffbc6413ac81d1bd95d509f9261`.

[gỡ bỏ sổ cái](#removal-ledger) ghi lại mỗi lần xóa và thay thế nó. Không có sự tăng vọt SDK, mẫu chương trình giảng dạy mới, hoặc chỉnh sửa bản dịch thủ công.

### Xác nhận bằng chứng cho việc gỡ bỏ

Môi trường chạy cục bộ: CPython 3.13.17 bị cô lập; MCP 2.3.0, pytest 9.2.0, PyJWT 2.15.1, python-dotenv 1.2.2, OpenAI **3.60.0**, và httpx2 **2.16.2**. Phiên bản nhà cung cấp là một sự thay thế chẩn đoán, không phải chân OpenAI 3.61.0 của kho mã; xem giới hạn bên dưới. Không có danh sách nào bị hạ cấp. Node 26.14.0 chạy trực tiếp trình khởi chạy Inspector 2.17.0 lưu trữ, với `MCP_CATALOG_PATH` được sàng lọc đến các tạo tác phiên chạy hơn là nhà của người dùng. Tất cả các lệnh bên dưới chạy từ kho mã gốc trừ khi có quy định khác.

| Kiểm tra | Mệnh lệnh hoặc bằng chứng | Kết quả |
| --- | --- | --- |
| Đã nhắm hồi quy continuation/auth | `python -m pytest -q -W error::DeprecationWarning -W error::mcp.MCPDeprecationWarning 03-GettingStarted/tests/python/test_mrtr.py 03-GettingStarted/tests/python/test_auth.py --tb=short` | 11 qua trong 4,20 giây; không có cảnh báo |
| Bộ ứng dụng Python môđun 03 tồn tại | Cờ cảnh báo giống với `03-GettingStarted/tests/python 03-GettingStarted/samples/python --tb=short` | 47 đã qua trong 39.72s; SDK stdio/HTTP thật, biên giới nhà cung cấp trực tiếp bị chế giễu, không cảnh báo |
| Thu thập, phụ thuộc, cú pháp | `python -m pytest -q --collect-only 03-GettingStarted/tests/python 03-GettingStarted/samples/python`; `python -m pip check`; `python -m compileall -q 03-GettingStarted` | 47, không có lỗi, xuất cảnh 0 |
| Lựa chọn bộ ứng dụng và đăng ký | `python -m unittest discover -s .github/scripts -p "test_*.py" -v`; `python .github/scripts/samples_ci.py --full --report <session-artifact>` | 51 đã qua; 30 bộ thực thi được chọn; không có root mẫu đã nghỉ hưu |
| Thay thế MRTR hiện thời hiện tại | `python -W error 05-AdvancedTopics/samples/advanced_client.py` | Thoát 0; `Protocol: 2026-07-28 complete`, bảy công cụ, resource/prompt kết quả, `beginner brief about weather`, ba quan sát |
| Inspector, chỉ-thử-đập | `node $Inspector --cli --protocol-era modern --transport stdio --method tools/list $Python 03-GettingStarted/tests/python/mrtr_fixture.py`; lặp lại với `--method tools/call --tool-name list_records` | Danh sách `record` và `list_records`; trả về một danh sách rỗng, `isError: false`; thoát 0 |
| Inspector, server MRTR còn sống | Lệnh `tools/list` giống với `05-AdvancedTopics/samples/advanced_server.py` | Bảy công cụ hiện thời; thoát 0. Việc gợi ra tương tác được thực hiện bởi SDK client/tests, không phải lời gọi CLI này |
| Tất cả các liên kết và neo tiếng Anh | `md_link_audit.py --english` chỉ đọc từ phiên chạy lớp 1, với báo cáo JSON trong phiên chạy này | 177 tệp đánh dấu tiếng Anh, 1.696 liên kết nội bộ, 0 mục tiêu bị thiếu, 0 mảnh hỏng; 1.061 liên kết ngoài không được lấy |
| Mục tiêu cục bộ toàn bộ | Kiểm toán inline/reference PowerShell của điều phối viên, sau khi xoá giai đoạn | 8.372 tệp đánh dấu, 36.370 ứng cử viên đích cục bộ, thiếu tiếng Anh 0; bản dịch tạo ra 2.468 thiếu |
| Tệp và sự xoá được bảo vệ | `git diff --cached --exit-code` cho bản dịch, dịch hình ảnh, những gì là thay đổi bài học, và cả hai Module 05 bài học thay thế; sự tồn tại hệ thống tệp kiểm tra cho tất cả các đường dẫn bị xóa | Nội dung được bảo vệ không thay đổi; mục tiêu đã xóa vắng mặt |

Vùng phủ được giữ lại: tạm thời `input_required` và kết quả hoàn thành, phát hiện, gợi ý về bộ nhớ đệm, lỗi phiên bản không được hỗ trợ, thiếu khả năng gợi ý, trạng thái tampered/expired, đối số thay đổi, tái sử dụng công cụ sai, ràng buộc chủ thể xác thực, đầu vào accepted/declined/cancelled, và phát lại giống hệt nhau. Các lần thử lại ủy quyền thô bây giờ dùng ID JSON-RPC mới. Khẳng định dây âm hiện tại cho headers/methods bị loại bỏ vẫn còn nguyên vẹn.

### Giới hạn còn lại để giảm

- **Quần áo xơ vải không sạch.** Mặc định `markdownlint-cli2` trên mười tệp Markdown đã thay đổi báo cáo 757 kết quả so với 747 ở cơ sở lớp 1. Chỉ có MD013 (chiều dài dòng 80 cột) xuất hiện trên các dòng thêm vào, chủ yếu là các bảng inventory/evidence cần thiết; không có quy tắc không có chiều dài mới. kho mã yêu cầu độ dài hợp lý, không phải là một giới hạn cứng. Định dạng hiện thời không được viết lại như là một phần của lớp gỡ bỏ này.
- **Đặt phụ thuộc cục bộ chính xác: UNVERIFIED.** Gói ủy nhiệm đã cấu hình chỉ có OpenAI thông qua 3.60.0, vì thế cài đặt yêu cầu `openai==3.61.0` không thay đổi sẽ thất bại. PyPI trực tiếp làm hỏng bắt tay TLS thành `files.pythonhosted.org`. Chạy thử 47 sử dụng chẩn đoán OpenAI 3.60.0; nó không thiết lập chính xác địa chỉ nhà cung cấp. Không có quyền cao hơn TLS không an toàn, thay đổi cài đặt máy chia sẻ, hoặc thay đổi pin kho mã được sử dụng.
- **Bản dịch đã tạo ra cần được tái tạo.** 2.468 mục tiêu địa phương còn thiếu bao gồm đường cơ sở 2.413 mục tiêu cộng với **Chương 55: hãy tìm hiểu xem bạn có thể làm gì để thay đổi cuộc sống của mình**:
  `translations/<language>/03-GettingStarted/02-client/README.md` vẫn liên kết với `../../../../03-GettingStarted/02-client/client_example_rust.rs`. Nguồn client tiếng Anh giờ chỉ ra giải pháp chạy được. Tái tạo tất cả 55 đối tác thay vì chỉnh sửa bằng tay hay giữ lại mã shim giả.
- **Phạm vi liên kết.** Kiểm tra mô tả toàn bộ không lấy 54.491 ứng viên liên kết ngoài hoặc xác nhận 981 ứng viên chứa mảnh. Kiểm tra tiếng Anh riêng xác nhận các mảnh Markdown cục bộ, không phải tất cả các neo được dịch hoặc một trang web được hiển thị đầy đủ. Số lượng ứng viên khác với kiểm tra ban đầu vì các dương tính sai trong mã nội tuyến được lọc trước đó. Đây là số không tham chiếu tiếng Anh cục bộ bị hỏng, không phải số không toàn kho.
- **Môi trường chạy mẫu không thay đổi.** Rust, Java, và C # không được thực hiện cục bộ; không có SDK tương ứng được cài đặt và nguồn của chúng không thay đổi. Các lời gọi của nhà cung cấp trực tiếp và ủy quyền đám mây vẫn còn **UNVERIFIED** mà không có thông tin xác thực. Bản cố định mới chỉ là thử, không phải là bài học mới có thể triển khai.
- **Từ zero-grep theo nghĩa đen được cố tình không được tuyên bố.** Các từ tính năng bị gỡ bỏ còn tồn tại trong các bài kiểm thử âm, hồ sơ lịch sử, giải thích từ chối, bài học đã thay đổi được bảo vệ, bản dịch bất biến, và tên công cụ Ứng dụng. Bài học đang hoạt động-14 Việc triển khai Sampling bị gỡ bỏ; tên không bị che khuất để tạo ra số đếm bằng không.

<a id="english-sources-for-layer-2-regeneration"></a>

### Nguồn tiếng Anh cho việc tái tạo lớp 2

Tái tạo các nguồn tiếng Anh đã thay đổi bằng các ngôn ngữ được tạo ra dưới đây; không chỉnh sửa các tệp đã dịch bằng tay:

- `README.md`
- `study_guide.md`
- `changelog.md`
- `03-GettingStarted/README.md`
- `03-GettingStarted/02-client/README.md`
- `03-GettingStarted/10-advanced/README.md`
- `03-GettingStarted/14-sampling/README.md`
- `03-GettingStarted/15-mcp-apps/README.md`
- `03-GettingStarted/tests/python/README.md`

Hoà giải hoặc loại bỏ các đối tác được tạo ra cũ của các nguồn bị xoá này thông qua quy trình dịch:

- `03-GettingStarted/14-sampling/code/python/README.md`
- `03-GettingStarted/14-sampling/solution/README.md`
- `03-GettingStarted/14-sampling/solution/python/README.md`

Báo cáo hoạt động này và các tệp không phải Markdown fixture/configuration/test không cần tái tạo dịch mã. Các liên kết tạo ra sẵn có có thể vẫn còn cũ cho đến khi tiến trình công việc chạy; chúng không được nguỵ trang như cố định trong PR này.

### Yêu cầu dọn dẹp bản dịch: bị chặn

Một yêu cầu tiếp theo xóa các bản dịch cũ. Một kiểm tra đường đi theo dõi tìm thấy **165 tệp dịch mồ côi thật sự**: ba đường dẫn README tiếng Anh bị xóa ở trên mỗi đường dẫn có các đối tác trong tất cả 55 ngôn ngữ được tạo ra. 55 bài học đã dịch-14 bài học gốc README vẫn có một nguồn tiếng Anh (hiện là ghi chú thay thế), cũng như 55 bài học client có chứa các liên kết Rust cũ. 110 tệp đó cần tái tạo, không phải xóa toàn bộ tệp.

Quy trình làm việc của Co-op Translator không có mặt trong nhánh này:
`.github/workflows/` chỉ chứa `samples-ci.yml`. Danh sách tiến trình công việc trực tiếp của kho mã cũng không có tiến trình công việc translation/cleanup. Do đó, không thể chạy việc dọn dẹp tự động. Không sử dụng các chỉnh sửa tệp tạo ra bằng tay hay giải pháp xóa văn lệnh. Nhà duy trì kho mã cần khôi phục quá trình dịch đã được phê duyệt để hòa giải 165 tệp mồ côi và tái tạo các nguồn bị ảnh hưởng; PR này không cho rằng điều đó đã xảy ra.

<a id="layer-3-outcomes-feature-pr"></a>

## Kết quả của Lớp 3 (đặc điểm PR)

Ngày: 2026-12-04. Các mẫu mới dùng các chân đích của kho mã hiện thời thay vì hạ cấp xuống sàn hỗ trợ đầu tiên. Không có bản dịch tạo ra nào được biên tập.

### Mẫu lõi không lưu trạng thái

Đã thêm [03.17](../03-GettingStarted/17-stateless-core/README.md) với server Python, TypeScript, và C # và client SDK. Hai bộ nghe HTTP độc lập dùng chung một kho trong tiến trình bị chặn; một bộ nghe thứ ba chuyển tiếp vòng-bin. Điều này chứng tỏ các tay cầm đọc chéo, không phải bộ lưu trữ tiến trình riêng biệt bền. Mọi bộ nghe đều chỉ loopback (loopback). Chứng chỉ giảng dạy công cộng không phải là xác thực thực sự, và `clientInfo` không bao giờ cung cấp cho chủ sở hữu.

| Thi hành | Chân mới | Bằng chứng Build/run | Inspector 2.17.0, STDIO hiện đại |
| --- | --- | --- | --- |
| Python | mcp 2.3.0; uvicorn 0.54.0; httpx2 2.17.0 | Năm kiểm thử đã vượt qua Python 3.13.17 với `-W error`; địa phương httpx2 là 2.16.2, vì vậy xác nhận HTTP pin chính xác là **UNVERIFIED** | `tools/list` và `tools/call create_basket` được truyền trong cùng một môi trường chẩn đoán |
| TypeScript | modul client/server/core 2.4.0; nút điều chỉnh 2.1.2; zod 4.6.7; TypeScript 6.0.3 | `npm run build`; 5 phép thử đã chạy qua trên Node 26.14.0 | `tools/list` và `tools/call create_basket` đã qua |
| C# | Mô hìnhContextProtocol / AspNetCore 2.4.0; net10.0 | SDK 10.0.404 build: 0 warnings/errors; 5 lần thử qua | `tools/list` và `tools/call create_basket` đã qua |

Lệnh nằm trong mỗi ngôn ngữ README. Trình điều khiển thử chuẩn thư viện chung thực hiện việc thực hiện SDK thật và ghi lưu lượng HTTP khách SDK thật. Nó kiểm tra tìm kiếm, metadata trên mọi yêu cầu, khớp các tiêu đề định tuyến, `complete`, private/zero-TTL gợi ý danh sách công cụ, thứ tự công cụ ổn định, phiên bản không được hỗ trợ (`-32022`), thiếu metadata (`-32602`), không khớp tiêu đề tên (`-32020`), tiếp tục sao chép chéo, từ chối chủ sở hữu sai, không cho phép các khóa tài liệu, bổ sung idempotent và từ chối biên HTTP cục bộ. Tiến trình STDIO mới thực hiện việc từ chối phiên bản mở một cách độc lập.

Xem lại đã nhận diện một lỗi cổng TypeScript được che bởi sự chuẩn hóa phần đầu của máy ghi thử. Các yêu cầu được phân đoạn trực tiếp được sao chép HTTP 500 trước khi sửa chữa. Cổng hiện thời loại bỏ phần đầu `Transfer-Encoding` đến cùng với `Content-Length` trước khi chuyển tiếp thân đã đệm của nó bằng `fetch`. Bài kiểm tra sao chép chéo được chia sẻ gửi yêu cầu tạo và tiếp tục theo từng đoạn thực sự trực tiếp qua cả ba cổng, mà không cần máy ghi.

Phục hồi exact-pin bằng Python bị lỗi khi chống lại ủy nhiệm đã cấu hình, vì nó dừng lại ở httpx2 2.16.2. Một thử lại an toàn chống lại PyPI định vị 2.17.0, nhưng không bắt tay TLS thành tệp. pythonhosted.org. Các pin không được hạ xuống, và việc thẩm tra TLS không bị tắt. CI exact-pin sau đó được thông qua, như được ghi lại bên dưới. Nhật ký tắt C # của Inspector bao gồm hủy đăng ký tự động; lệnh thoát bằng không. Đây không phải là cảnh báo phản đối hay bài học đăng ký đã thử.

### Mẫu đa chiều

Đã thêm [03.18](../03-GettingStarted/18-multi-round-trip/README.md) bằng ba ngôn ngữ với cùng chân SDK/runtime. Công cụ `preview_note` chỉ đọc yêu cầu một kiểu không nhạy. Python/TypeScript hiển thị các lần thử lại rõ ràng; C # dùng bộ quản lý đầu vào của SDK. Mọi client đợi quyết định.

| Thi hành | Bảo vệ nhà nước và xử lý năng lực | Bằng chứng Build/run | Inspector 2.17.0 |
| --- | --- | --- | --- |
| Python | SDK `RequestStateSecurity`, khóa ngẫu nhiên, ràng buộc caller/request, TTL mười phút; cổng có thể hiển thị dạng rõ ràng | Năm bài kiểm thử đã vượt qua với `-W error`; địa phương httpx2 2.16.2 có nghĩa là xác nhận 2.17.0 chính xác là **UNVERIFIED** | Khám phá STDIO hiện đại và `tools/list` đã được thông qua |
| TypeScript | SDK đã ký codec, phím ngẫu nhiên, ràng buộc caller/method, kiểm tra tool/topic, TTL; cổng SDK mỗi yêu cầu nhập mới | Xây dựng vượt qua; năm kiểm thử đã vượt qua | Khám phá STDIO hiện đại và `tools/list` đã được thông qua |
| C# | Bảo vệ dữ liệu có giới hạn thời gian phù du, liên kết caller/method/tool/topic; ngoại lệ khả năng rõ ràng | Xây dựng: không warnings/errors; 5 lần kiểm tra đã qua | Khám phá STDIO hiện đại và `tools/list` đã được thông qua |

Vùng phủ bao gồm kết quả `input_required` và `complete` thô, khả năng dạng missing/URL-only, khả năng kiểm tra lại, accept/decline/cancel, kiểu không hợp lệ, câu trả lời thiếu, trạng thái sửa đổi, thời hạn sử dụng, caller/topic khác, và phát lại an toàn của xem trước chỉ đọc. Các client SDK thực tế được thực hiện trên STDIO và HTTP, bao gồm cả đầu vào decline/cancel/unrecognized. Lưu lượng HTTP đã ghi lưu chứng minh ID thử lại mới, tiếng vang trạng thái chính xác, đối số không thay đổi, `inputResponses`, khả năng biểu mẫu, siêu dữ liệu, và tiêu đề định tuyến. Inspector chạy chỉ thiết lập phát hiện, hoàn thành tương tác **không**.

Python và C # từ chối khả năng biểu mẫu còn thiếu trên mọi lời gọi công cụ. TypeScript gửi một yêu cầu nhập mới; một kết quả hoàn chỉnh sau một câu trả lời đã có không cần kiểm tra khả năng nhập khác. Không có ngôn ngữ nào coi tính toàn vẹn trạng thái là sự cưỡng bách dùng một lần. Thẻ bài TypeScript được ký, không được mật mã hóa. Tất cả các khóa đều là quy trình cục bộ; không có nhận dạng sản xuất, cửa hàng nonce bền, dịch vụ khóa phân phối hoặc nhà cung cấp bên ngoài được yêu cầu kiểm tra.

### Khoảng trống còn lại và ranh giới xác nhận

- Hiện tại có thực hiện P1 và tính chẵn lẻ ngôn ngữ chính. Việc thực hiện phụ thuộc chính xác của Python vẫn là một trình chặn môi trường cục bộ, không phải là một khoảng cách SDK; CI Linux pin chính xác cho cả hai mẫu Python mới sau đó được thông qua. Layer 2 của Linux CI cài đặt riêng mcp 2.3.0 và vượt qua 47 bài kiểm thử chia sẻ ([chạy 47383895934](https://github.com/microsoft/mcp-for-beginners/actions/runs/47383895934)), đó không phải là bằng chứng cho các mẫu mới hoặc httpx2 2.17.0.
- Đăng ký P2, Tasks, OpenTelemetry propagation, nâng cao JSON Schema bài tập, cache-hit, và tính chẵn lẻ ngôn ngữ Apps/auth bổ sung được hoãn lại. Ví dụ TypeScript Apps/CIMD hiện tại không được sao chép. Giới hạn mở rộng client hiện đại của Java 2.2 vẫn là khoảng cách release-note được thiết lập riêng biệt; không có tuyên bố SDK không được hỗ trợ mới nào được suy ra.
- Cả hai họ đều được đăng ký trong cơ chế CI mẫu hiện có. Thay đổi trình điều khiển dùng chung chọn cả sáu mẫu; bài kiểm thử riêng cho bài học chọn ba biến thể ngôn ngữ tương ứng. Bộ chọn vượt qua 53 bài kiểm thử.
- Tất cả tám README mới đều vượt qua markdownlint-cli2 0.24.2 với MD013 bị tắt bởi vì kho mã này không áp đặt giới hạn dòng cứng. Tài liệu `node_modules` của các phụ thuộc bị loại trừ.
- Mục tiêu cục bộ bằng tiếng Anh và các đoạn tiêu đề được kiểm tra riêng biệt với các URL bên ngoài và các bản dịch được tạo ra. Kiểm tra nguồn được sắp xếp đã kiểm tra 185 tệp tiếng Anh và 1.748 liên kết cục bộ: không có mục tiêu thiếu và không có đoạn sai; 1.087 liên kết bên ngoài không được lấy. Tính sẵn sàng HTTP bên ngoài và sửa chữa dịch tạo ra vẫn còn **UNVERIFIED** ở đây; bộ chặn dọn dẹp lớp 2 vẫn còn áp dụng. Không có yêu cầu liên kết không ngắt toàn kho được thực hiện.
- Kiểm tra mẫu tệp theo dõi lặp đi lặp lại vẫn tìm ra các giải thích lịch sử, các kiểm tra âm tính, nội dung tương thích hiện có, và các bản dịch được tạo ra. server mới không thực hiện các thao tác bị gỡ bỏ; sự vắng mặt của các khẳng định trong trình điều khiển dùng chung là có chủ ý. Kiểm kê lịch sử không bị xóa để tạo ra kết quả không khớp theo nghĩa đen.

### Theo dõi bảo mật

Bộ phân loại vấn đề mở không tìm thấy vấn đề mở thông thường báo cáo lỗi bảo mật. Dependabot cảnh báo 1599/1601 nhận diện `python-dotenv==1.2.1` trong mô hình client và giải pháp scoped-auth của Python. Một chân gửi riêng cho cả hai 1.2.2, bản phát hành có vá đầu tiên cho
[GHSA-mf9w-mj56-hr94 / CVE-2026-28684](https://github.com/advisories/GHSA-mf9w-mj56-hr94). Sáu kiểm thử model-client/auth tập trung đã vượt qua với cảnh báo là lỗi. Những mẫu này nạp các tệp dotenv; không tìm thấy cách sử dụng các API viết lại bị ảnh hưởng của lời khuyên, vì thế không khẳng định khả năng khai thác mẫu.

Live GitHub kiểm tra báo cáo 1599/1601 vẫn mở cho đến khi sửa chữa này đến nhánh mặc định và được quét lại. Cảnh báo 1602/1603 bây giờ được sửa sau khi loại bỏ bài học 14 đến chính; 1310 đã được sửa. Không cảnh báo nào được bỏ qua bằng tay.

Phục hồi npm cuối cùng cũng cho thấy hai khuyến cáo `cross-spawn` chuyển tiếp trong cả hai tệp khoá TypeScript mới: quan trọng
[GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) và [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) cao. Cả hai đều ảnh hưởng đến 7.0.6 đã giải quyết và được vá trong 7.1.0. Các client mẫu khởi chạy các tệp thực thi cố định thay vì chấp nhận các lệnh tùy ý; tìm phụ thuộc không phải là một yêu cầu khai thác mẫu đã được chứng minh.

Gương npm đã cấu hình thiếu 7.1.0 và TLS đăng ký npm trực tiếp gặp lỗi. Theo quy ước bài học 3.05 hiện có, cả hai biểu thức mới hiện nay ghi đè lên `cross-spawn` với kho lưu phát hành 7.1.0 ngược dòng tại giao thức `515dc55a97592a3d96745b8ed47d084baff00f1f` bất biến. Thẻ phát hành được chú thích đã được kiểm tra qua GitHub; thẻ của nó không được xác thực bởi GPG. npm tạo ra các mục khóa và giá trị toàn vẹn SHA-512, và `npm ci` kiểm tra kho lưu. `npm ls cross-spawn` báo cáo chỉ có 7.1.0 trong mỗi mẫu. Cả hai bản dựng và mười kiểm tra TypeScript đều thông qua lại. Chân SDK MCP không thay đổi.

Một `npm audit --json` tiếp theo thất bại với HTTP 429 tại proxy kiểm toán được cấu hình. Kiểm toán trùng lặp của mẫu thứ hai không được thử sau giới hạn tỷ lệ đó. Do đó một kiểm toán npm đầy đủ mới là **UNVERIFIED**, không phải là tuyên bố không có khả năng gây tổn thương; hai phạm vi tư vấn cụ thể và phiên bản upstream được vá đã được kiểm tra độc lập với GitHub.

### Chứng minh CI sau khi mở tính năng PR

[Chạy 47389520063](https://github.com/microsoft/mcp-for-beginners/actions/runs/47389520063) đã hoàn thành thành công ở sửa đổi `271314b463f09e460101b68ab10130c1373491f5`, trước khi theo dõi chéo riêng biệt. Tất cả sáu công việc mẫu mới đều được thông qua. Công việc không lưu trạng thái Python `145239511138` cài đặt `httpx2==2.17.0` và vượt qua 5 kiểm thử trong 5.978s; công việc MRTR `145239511018` cài đặt cùng một chốt chính xác và vượt qua 5 thử trong 9.536s. Điều này giải quyết việc thực hiện chốt chính xác cho những nguồn Python không thay đổi mà không che giấu giới hạn gương cục bộ. Công việc chia sẻ Python `145239515462` cài đặt dotenv 1.2.2 và vượt qua 47 kiểm thử. Những thay đổi chỉ phụ thuộc TypeScript tiếp theo đã được xây dựng lại và kiểm thử lại cục bộ; việc chạy CI trước đó không phải là bằng chứng cho tệp khóa cuối cùng của chúng.

### Nguồn tiếng Anh cho tái tạo lớp 3

- `README.md`
- `03-GettingStarted/README.md`
- `03-GettingStarted/14-sampling/README.md`
- `03-GettingStarted/17-stateless-core/README.md`
- `03-GettingStarted/17-stateless-core/solution/python/README.md`
- `03-GettingStarted/17-stateless-core/solution/typescript/README.md`
- `03-GettingStarted/17-stateless-core/solution/dotnet/README.md`
- `03-GettingStarted/18-multi-round-trip/README.md`
- `03-GettingStarted/18-multi-round-trip/solution/python/README.md`
- `03-GettingStarted/18-multi-round-trip/solution/typescript/README.md`
- `03-GettingStarted/18-multi-round-trip/solution/dotnet/README.md`
- `study_guide.md`
- `changelog.md`

Báo cáo làm việc và tệp code/configuration/test không cần dịch. Lớp gỡ bỏ đã được hợp nhất qua PR 1353; tính năng PR nhắm mục tiêu chính mà không giảm bớt hay bao gồm cả việc xóa bỏ đó một lần nữa.

## Phân tách PR và tái tạo dịch mã

1. `chore(samples): migrate to MCP spec 2026-07-28`: hàng tồn kho này, di cư còn lại, tests/docs phụ thuộc và bằng chứng xác nhận thực tế.
2. `chore(content): remove samples invalid under MCP 2026-07-28`: các loại bỏ, ghi chú thay thế, liên kết, đăng ký gói thầu được duyệt; nêu rõ lý do.
3. `feat(samples): add MCP 2026-07-28 samples`: P1 Sampling trước, một commit per new sample, runnable language parity, sau đó P2 chỉ khi được hỗ trợ và kiểm tra.

Mỗi PR phải bao gồm các bảng liên quan, thay đổi phiên bản thật (kể cả "không có" nếu các chân đã khớp), bằng chứng thực hiện, các khoảng trống chưa được giải quyết, và các tệp tiếng Anh chính xác cần tái tạo bản dịch. Các PR sau này phụ thuộc vào lớp trước; đừng đổ nội dung mới trước khi xem lại lớp gỡ bỏ. Đừng tự động hợp nhất PR nào.

Lớp 1 của danh sách nguồn tiếng Anh thực tế là dưới
[Kết quả Lớp 1](#english-files-needing-translation-regeneration); danh sách của lớp 2 nằm dưới [Kết quả Lớp 2](#english-sources-for-layer-2-regeneration). Lớp 3 phải thêm danh sách `git diff --name-only` riêng. Các ngôn ngữ được tạo ra để khớp là: ar, bg, bn, cs, da, de, el, en, es, et, fa, fi, fr, he, hi, hr, hu, id, it, ja, km, kn, ko, lt, ml, mr, ms, my, ne, nl, no, pa, pcm, pl, pt-BR, pt-PT, ro, ru, sk, sl, sr, sv, sw, ta, te, th, tl, tr, uk, vi, zh-CN, zh-HK, zh-MO, zh-TW.

Tái sinh cũng có thể cần thiết cho các cuộc di cư tiếng Anh trước bức ảnh này:
2.896 bản dịch khớp vẫn còn chứa thuật ngữ giao thức. Con số này là một cờ kiểm kê, không phải là bằng chứng cho thấy mọi bản dịch đó là không đúng.
