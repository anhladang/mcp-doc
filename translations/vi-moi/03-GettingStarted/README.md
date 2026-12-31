<a id="getting-started"></a>

# Bắt đầu thực hành với MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

[![Xây dựng MCP server đầu tiên](../../../images/video-thumbnails/04.png)](https://youtu.be/sNDZO9N4m9Y)

*Nhấn vào hình trên để xem video bài học.*

<a id="your-learning-path"></a>

## Lộ trình học

Hãy hoàn thành bài [Các khái niệm cốt lõi](../01-CoreConcepts/README.md) rồi học lần lượt theo danh sách dưới đây. Bạn chỉ cần nhớ rằng **server** cung cấp công cụ hoặc dữ liệu, còn **client** kết nối với server để sử dụng chúng. Trong hai bài đầu, bạn có thể học mà không cần mô hình ngôn ngữ lớn (LLM). Khi gặp từ **stdio**, hãy hiểu đó là hai luồng vào và ra tiêu chuẩn mà host dùng để trao đổi thông điệp với tiến trình server trên cùng máy.

1. [Xây dựng server đầu tiên](01-first-server/README.md).
2. [Tạo client](02-client/README.md).
3. [Tích hợp LLM vào client](03-llm-client/README.md).
4. [Dùng server trong Visual Studio Code](04-vscode/README.md).
5. [Giao tiếp trên cùng máy qua stdio](05-stdio-server/README.md).
6. [Dùng Streamable HTTP](06-http-streaming/README.md).
7. [Kiểm tra và gỡ lỗi server](13-mcp-inspector/README.md).

Tiếp theo, hãy học về [bảo mật MCP](../02-Security/README.md), [xác thực cơ bản](11-simple-auth/README.md), [OAuth](../05-AdvancedTopics/mcp-oauth2-demo/README.md) và [bảo mật với Microsoft Entra](../05-AdvancedTopics/mcp-security-entra/README.md). Sau đó quay lại đây để học cách [kiểm thử](08-testing/README.md) và [triển khai](09-deployment/README.md) trước khi chuyển sang [ứng dụng thực tế](../04-PracticalImplementation/README.md).

### Các bài tự chọn

Khi đã chạy được server trên máy, bạn có thể thử [Microsoft Foundry Toolkit](07-aitk/README.md) hoặc [các host MCP khác](12-mcp-hosts/README.md). Sau khi học xong phần chính, hãy chọn một trong các chủ đề chuyên sâu sau.

- [Khai thác các tính năng nâng cao của server](10-advanced/README.md).
- [Xử lý yêu cầu không lưu trạng thái và dùng mã tham chiếu tường minh](17-stateless-core/README.md).
- [Hỏi thêm thông tin từ người dùng qua nhiều lượt](18-multi-round-trip/README.md). Phần này có cả chế độ URL để người dùng trả lời trong trình duyệt mà không để lộ thông tin đăng nhập.
- [Đăng ký nhận thông báo khi có thay đổi](19-subscriptions/README.md).
- [Chuyển đổi từ phiên bản tháng 11 và kiểm chứng phiên bản giao thức thực sự được sử dụng](20-migrate-legacy-peer/README.md).
- [Xây dựng MCP Apps](15-mcp-apps/README.md).

Các ví dụ Sampling độc lập đã được gỡ bỏ. Xem [vị trí mới của bài 3.14](14-sampling/README.md). Nếu muốn hỏi người dùng, hãy đọc bài 3.18. Nếu muốn gọi trực tiếp mô hình, hãy đọc bài 5.6.

**Bài tự chọn có tính phí.** Bài [Foundry Toolbox là gì?](16-foundry-toolbox/README.md) hướng dẫn liệt kê công cụ trong Microsoft Foundry Toolbox. Bài này cần tài nguyên Azure có tính phí và nằm ngoài lộ trình miễn phí cho người mới.

Model Context Protocol (MCP) là giao thức mở chuẩn hóa cách ứng dụng cung cấp ngữ cảnh cho LLM. Bạn có thể hình dung MCP giống cổng USB-C của ứng dụng AI. Một chuẩn kết nối chung giúp ứng dụng đưa nhiều nguồn dữ liệu và công cụ khác nhau vào quá trình làm việc với mô hình.

## Mục tiêu bài học

Sau phần này, bạn có thể thực hiện các công việc sau.

- Thiết lập môi trường phát triển MCP cho C#, Java, Python, TypeScript và JavaScript.
- Xây dựng và triển khai MCP server có các tài nguyên, mẫu prompt và công cụ do bạn định nghĩa.
- Viết ứng dụng chủ kết nối với MCP server.
- Kiểm thử và gỡ lỗi ứng dụng MCP.
- Nhận diện và giải quyết các sự cố thiết lập thường gặp.
- Kết nối ứng dụng MCP với những dịch vụ LLM phổ biến.

## Thiết lập môi trường phát triển MCP

Trước khi viết mã, hãy chọn ngôn ngữ và chuẩn bị các công cụ tương ứng. Phần này giúp bạn làm quen với quy trình phát triển cơ bản.

<a id="prerequisites"></a>

### Những thứ cần chuẩn bị

- **Môi trường phát triển** cho ngôn ngữ bạn chọn, có thể là C#, Java, Python, TypeScript hoặc JavaScript.
- **IDE hoặc trình soạn thảo mã** như Visual Studio, Visual Studio Code, IntelliJ, Eclipse, PyCharm hay một trình soạn thảo hiện đại khác.
- **Trình quản lý gói** như NuGet, Maven/Gradle, pip hoặc npm/yarn.
- **Khóa API** chỉ cần thiết cho các ví dụ gọi dịch vụ AI bên ngoài. Bạn có thể chạy server và client đầu tiên trên máy mà không cần khóa. Tuyệt đối không đưa khóa vào hệ thống quản lý mã nguồn.

### SDK chính thức

Các bài tiếp theo có lời giải bằng Python, TypeScript, Java và .NET. Mỗi SDK có lịch hỗ trợ MCP `2026-07-28` riêng. Trước khi chạy ví dụ, hãy kiểm tra phiên bản gói mà ví dụ dùng rồi đọc ghi chú phát hành của SDK để biết các phiên bản giao thức được hỗ trợ. Bạn có thể tra cứu [danh sách SDK chính thức](https://modelcontextprotocol.io/docs/sdk).

- [C# SDK](https://github.com/modelcontextprotocol/csharp-sdk) được duy trì cùng Microsoft.
- [Java SDK](https://github.com/modelcontextprotocol/java-sdk) được duy trì cùng Spring AI.
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) là bản triển khai chính thức cho TypeScript.
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk) là bản triển khai chính thức cho Python. `MCPServer` có tên là `FastMCP` trước phiên bản SDK 2.x.
- [Kotlin SDK](https://github.com/modelcontextprotocol/kotlin-sdk) là bản triển khai chính thức cho Kotlin.
- [Swift SDK](https://github.com/modelcontextprotocol/swift-sdk) được duy trì cùng Loopwork AI.
- [Rust SDK](https://github.com/modelcontextprotocol/rust-sdk) là bản triển khai chính thức cho Rust.
- [Go SDK](https://github.com/modelcontextprotocol/go-sdk) là bản triển khai chính thức cho Go.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

1. MCP client và MCP server khác nhau ở điểm nào?
2. Kênh truyền nào khởi chạy server trên cùng máy dưới dạng tiến trình con?
3. Bạn cần học phần nào trước khi cho người khác sử dụng server?

**Đối chiếu câu trả lời.** MCP client kết nối đến server. Server cung cấp các tính năng như công cụ. Khi dùng stdio, client khởi chạy một tiến trình con trên máy. Trước khi mở quyền sử dụng server cho người khác, hãy hoàn thành phần bảo mật.

## Những điểm cần nhớ

- SDK của từng ngôn ngữ giúp bạn thiết lập môi trường phát triển MCP dễ dàng hơn.
- Khi xây dựng server, bạn cần tạo và đăng ký công cụ với lược đồ dữ liệu rõ ràng.
- Trong ứng dụng có tích hợp mô hình, MCP client kết nối với server để ứng dụng có thể sử dụng thêm các tính năng.
- Kiểm thử và gỡ lỗi là hai bước thiết yếu để ứng dụng hoạt động ổn định.
- Bạn có thể triển khai trên máy cá nhân hoặc trên đám mây.

## Luyện tập

Ngoài bài tập và yêu cầu thực hành riêng trong từng bài học, bạn có thể tham khảo các ví dụ máy tính sau.

- [Máy tính viết bằng Java](./samples/java/calculator/README.md)
- [Máy tính viết bằng .NET](./samples/csharp/README.md)
- [Máy tính viết bằng JavaScript](./samples/javascript/README.md)
- [Máy tính viết bằng TypeScript](./samples/typescript/README.md)
- [Máy tính viết bằng Python](./samples/python/README.md)

## Tài liệu đọc thêm

- [Xây dựng tác nhân AI bằng Model Context Protocol trên Azure](https://learn.microsoft.com/azure/developer/ai/intro-agents-mcp)

## Học tiếp

Hãy bắt đầu với bài [Tạo MCP server đầu tiên](01-first-server/README.md).

Sau bài Inspector, hãy quay lại [lộ trình học](#your-learning-path) để hoàn thành phần bảo mật và kiểm thử trước khi sang mô-đun 04.
