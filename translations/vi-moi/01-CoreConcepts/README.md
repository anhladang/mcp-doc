# Các khái niệm cốt lõi của MCP – host, client và server

**Bài trước** [Nhập môn MCP](../00-Introduction/README.md) · **Bài tiếp theo** [Những thay đổi trong bản 2026-07-28](./mcp-2026-07-28.md)

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

[![Các khái niệm cốt lõi của MCP](../../../images/video-thumbnails/02.png)](https://youtu.be/earDzWGtE84)

Nhấn vào hình để xem video nếu bạn muốn. Video có thể minh họa phiên bản giao thức cũ. Khi tìm hiểu cách xử lý yêu cầu trong phiên bản hiện hành, hãy theo nội dung bài viết.

[Model Context Protocol (MCP)](https://github.com/modelcontextprotocol) đưa ra một cách thống nhất để ứng dụng kết nối với dữ liệu và công cụ bên ngoài. Mô hình ngôn ngữ lớn (LLM) có thể đề xuất dùng một công cụ. Ứng dụng sẽ quyết định có gửi yêu cầu đi hay không và sẽ chia sẻ thông tin gì.

**Chuẩn bị.** Hãy đọc [bài nhập môn](../00-Introduction/README.md). Bạn có thể làm bài tập lý thuyết mà không cần môi trường lập trình, tài khoản hay kinh nghiệm sử dụng MCP.

**Thời gian dự kiến** khoảng 20–40 phút, chưa tính thiết lập và tải xuống. Hãy đọc phần kiến trúc, các tính năng cơ bản của server, luồng thông tin và những điểm cần nhớ rồi làm bài tập. Bạn có thể để dành chi tiết giao thức và mã ví dụ theo từng ngôn ngữ để tra cứu sau khi hoàn thành bài xây dựng server đầu tiên.

## Thuật ngữ cần biết

- **Giao thức (protocol)** là bộ quy tắc mà các bên thống nhất dùng để trao đổi thông điệp.
- **Host** là ứng dụng bạn sử dụng. **Client** bên trong host gửi thông điệp MCP tới **server**, chương trình cung cấp các tính năng.
- **Kênh truyền (transport)** cho biết thông điệp được chuyển đi bằng cách nào. Stdio kết nối các tiến trình trên cùng máy qua luồng vào và ra tiêu chuẩn. Streamable HTTP truyền thông điệp qua HTTP.
- **JSON-RPC** là định dạng biểu diễn yêu cầu và phản hồi bằng JSON. **Lược đồ (schema)** mô tả cấu trúc và ràng buộc của dữ liệu, chẳng hạn như đầu vào của công cụ.
- **Capability** là tính năng mà một bên hỗ trợ. Qua bước **discovery**, client tìm hiểu những tính năng server hỗ trợ. **URI** là mã định danh tài nguyên.
- **Yêu cầu qua nhiều lượt (MRTR)** cho phép server phản hồi rằng cần thêm thông tin. Client có thể gửi lại yêu cầu sau khi thu thập đủ thông tin đó.

## Mục tiêu chính của bài học

Khi hoàn thành bài này, bạn có thể làm được những việc sau.

- Giải thích kiến trúc client–server trong MCP.
- Phân biệt vai trò và trách nhiệm của host, client và server.
- Phân tích các tính năng giúp MCP kết nối linh hoạt nhiều thành phần.
- Mô tả đường đi của thông tin trong hệ thống MCP.
- Giải thích cách gọi công cụ an toàn và tự kiểm tra qua một ví dụ.

## Tìm hiểu kỹ hơn về kiến trúc MCP

MCP tổ chức hệ thống theo mô hình client–server. Việc chia hệ thống thành các thành phần độc lập giúp ứng dụng AI làm việc với nhiều loại công cụ, cơ sở dữ liệu, API và tài nguyên bổ sung ngữ cảnh.

Trong sơ đồ dưới đây, một ứng dụng chủ có thể kết nối đồng thời với nhiều server.

```mermaid
flowchart LR
    Model["Language model (local or remote)"]
    subgraph "Host application"
        Host["Orchestration, policy, and consent"]
        C1["MCP client A"]
        C2["MCP client B"]
        C3["MCP client C"]
        Host <--> C1
        Host <--> C2
        Host <--> C3
    end
    Host <-->|"Model provider API"| Model
    C1 <-->|"MCP"| S1["Local MCP server A"]
    C2 <-->|"MCP"| S2["Local MCP server B"]
    C3 <-->|"MCP"| S3["Remote MCP server C"]
    S1 <--> D1[("Local data source A")]
    S2 <--> D2[("Local data source B")]
    S3 <-->|"Web API"| D3[("Remote service")]
```

Trong sơ đồ, bạn có thể phân biệt năm thành phần sau.

- **MCP host** là ứng dụng muốn truy cập dữ liệu qua MCP, chẳng hạn như VS Code, Claude Desktop, một IDE hoặc một công cụ AI.
- **MCP client** là thành phần trong host chuyên giao tiếp với một server. Quan hệ một client với một server là cách tổ chức ứng dụng. Với MCP `2026-07-28`, hai bên không cần giữ nguyên một kết nối hay một phiên làm việc giữa các yêu cầu.
- **MCP server** là chương trình gọn nhẹ cung cấp một số tính năng cụ thể qua giao thức chung.
- **Nguồn dữ liệu cục bộ** gồm tệp, cơ sở dữ liệu và dịch vụ trên máy bạn mà server được phép truy cập một cách an toàn.
- **Dịch vụ từ xa** là các hệ thống bên ngoài mà server có thể kết nối qua API trên Internet.

MCP dùng ngày theo định dạng YYYY-MM-DD để định danh các phiên bản đặc tả. Tại thời điểm kiểm tra ngày 3 tháng 12 năm 2026, bản ổn định hiện hành là [đặc tả 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/).

> **Điểm mới của bản `2026-07-28`.** Giao thức bỏ bước bắt tay `initialize` và mã định danh phiên ở tầng giao thức, nhờ đó tầng truyền tải không phải giữ trạng thái phiên. Phiên bản này cũng chính thức quy định cơ chế mở rộng (Extensions) và khuyến cáo ngừng dùng Roots, Sampling và Logging. Xem [những thay đổi trong đặc tả 2026-07-28](./mcp-2026-07-28.md) để biết cách chuyển đổi và nhận diện các ví dụ cũ trong phần so sánh. Các ví dụ tự chọn bên dưới đều dùng `2026-07-28`.

### 1. Host – ứng dụng chủ

Host là ứng dụng AI mà bạn trực tiếp sử dụng. Đó có thể là Claude Desktop, Visual Studio Code, Claude Code, một IDE hay trình soạn thảo có tích hợp MCP, hoặc một tác nhân AI được viết riêng cho công việc của bạn.

Host điều phối hoạt động của mô hình và các server. Cụ thể, host đảm nhiệm năm việc.

- **Làm việc với mô hình.** Chạy LLM hoặc gọi dịch vụ LLM để tạo câu trả lời và điều phối các bước xử lý.
- **Quản lý client.** Tạo và quản lý một MCP client riêng cho mỗi server mà ứng dụng sử dụng.
- **Quản lý giao diện.** Theo dõi cuộc trò chuyện, tiếp nhận thao tác của người dùng và hiển thị kết quả.
- **Áp dụng chính sách bảo mật.** Kiểm soát việc xác thực, quyền truy cập và các giới hạn bảo mật.
- **Xin người dùng chấp thuận.** Cho người dùng xem xét và quyết định việc chia sẻ dữ liệu hay thực thi công cụ.

### 2. Client – thành phần giao tiếp với server

Host tạo một client cho mỗi MCP server. Một client có thể gửi nhiều yêu cầu đến cùng dịch vụ mà không cần giữ kết nối mạng liên tục. Với MCP `2026-07-28`, mỗi yêu cầu tự mang đủ thông tin nên bất kỳ bản sao nào của server cũng có thể xử lý nó.

Client đảm nhiệm các công việc sau.

- **Trao đổi thông điệp.** Client gửi yêu cầu JSON-RPC 2.0 như `tools/call`, `resources/read` và `prompts/get`. Tin nhắn bạn gõ trong cửa sổ trò chuyện chưa phải là yêu cầu MCP.
- **Tìm hiểu tính năng.** Client có thể dùng `server/discover` để biết server hỗ trợ những phiên bản giao thức, tính năng và phần mở rộng nào.
- **Gọi công cụ.** Khi host cho phép, client gửi lời gọi đến server và chuyển kết quả về host.
- **Nhận thông báo thay đổi.** Nếu server hỗ trợ, client có thể đăng ký nhận thông báo bằng `subscriptions/listen`.
- **Xử lý phản hồi.** Client giải mã kết quả theo giao thức. Host quyết định phần nào sẽ được gửi cho mô hình hoặc hiển thị cho người dùng.

### 3. Server – chương trình cung cấp tính năng

Server nhận yêu cầu từ client và trả về phản hồi có cấu trúc. Bạn có thể viết server để bổ sung một chức năng chuyên biệt cho ứng dụng AI rồi chạy trên cùng máy với host hoặc triển khai trên nền tảng từ xa.

- **Đăng ký tính năng.** Server công bố các tài nguyên, mẫu prompt và công cụ mà client có thể sử dụng.
- **Xử lý yêu cầu.** Server thực thi công cụ, đọc tài nguyên hoặc tạo nội dung từ mẫu prompt theo yêu cầu của client.
- **Cung cấp ngữ cảnh.** Dữ liệu server trả về có thể giúp mô hình trả lời sát với tình huống hơn.
- **Quản lý trạng thái.** Khi cần lưu trạng thái ứng dụng, server có thể cấp mã tham chiếu (handle) để client gửi kèm những yêu cầu sau. Bản `2026-07-28` không có phiên ở tầng giao thức.
- **Thông báo thay đổi.** Server chỉ báo thay đổi cho những client đã đăng ký qua `subscriptions/listen`. Thông báo tiến độ của một yêu cầu vẫn đi trên luồng phản hồi của chính yêu cầu đó.

### 4. Ba tính năng cơ bản của server

MCP gọi các thành phần chức năng cơ bản là *primitives*. Một server có thể cung cấp một, hai hoặc cả ba loại dưới đây. Cách phân biệt nhanh là xem client muốn **đọc dữ liệu**, **lấy một mẫu thông điệp** hay **thực hiện thao tác**.

#### Resource – tài nguyên

Tài nguyên là dữ liệu tĩnh hoặc động giúp ứng dụng AI có thêm ngữ cảnh. Dữ liệu này có thể đến từ nhiều nguồn.

- Dữ liệu có cấu trúc cung cấp thông tin nền cho mô hình.
- Kho tri thức chứa tài liệu, bài viết, sách hướng dẫn hoặc bài nghiên cứu.
- Tệp, cơ sở dữ liệu và thông tin hệ thống trên máy.
- Phản hồi API, dịch vụ web và dữ liệu từ hệ thống bên ngoài.
- Nội dung cập nhật theo thời gian thực khi điều kiện bên ngoài thay đổi.

Mỗi tài nguyên có một URI để định danh. Client dùng `resources/list` để liệt kê tài nguyên và `resources/read` để đọc nội dung.

```text
file:///documents/project-spec.md
database://production/users/schema
api://weather/current
```

Các URI trên chỉ minh họa cách đặt định danh. Chúng không yêu cầu bạn truy cập các hệ thống đó. Với tài nguyên có tham số, hãy dùng `resources/templates/list` để lấy danh sách mẫu URI. Host quyết định phần nội dung nào của tài nguyên sẽ được đưa vào ngữ cảnh của mô hình.

#### Prompt – mẫu thông điệp

Prompt trong MCP là mẫu có thể dùng lại để tổ chức cuộc trao đổi với mô hình ngôn ngữ. Chẳng hạn, server có thể cung cấp các loại mẫu sau.

- Tin nhắn soạn sẵn hoặc câu mở đầu cuộc trò chuyện.
- Chuỗi bước chuẩn cho công việc thường gặp.
- Mẫu hướng dẫn mô hình qua một vài ví dụ (few-shot).
- Chỉ dẫn để host lựa chọn đưa vào ngữ cảnh. Server không thể dùng mẫu này để ghi đè chỉ dẫn hệ thống của host.
- Mẫu có tham số để điều chỉnh nội dung theo từng tình huống.

Client có thể tìm mẫu qua `prompts/list` và lấy nội dung qua `prompts/get`. Khi nhận đối số, server thay các biến trong mẫu bằng giá trị tương ứng.

```markdown
Generate a {{task_type}} for {{product}} targeting {{audience}} with the following requirements: {{requirements}}
```

Đây là ví dụ về nội dung mẫu. Giao thức không bắt buộc dùng cú pháp thay biến như trên và thông điệp MCP thực tế có cấu trúc khác. Server thực hiện việc thay biến, còn người dùng thường chọn mẫu qua giao diện của host.

#### Tool – công cụ

Công cụ là hàm thực hiện một thao tác cụ thể. Mô hình có thể đề xuất gọi hàm với các đối số nhất định. Host kiểm tra chính sách và sự chấp thuận của người dùng trước khi cho phép client gửi lời gọi.

Công cụ có thể gọi API, truy vấn cơ sở dữ liệu, thao tác với tệp, tính toán hoặc lấy dữ liệu mới nhất. Một số thao tác có thể làm thay đổi hệ thống bên ngoài. Mỗi công cụ có tên riêng, phần mô tả và lược đồ tham số. Server kiểm tra các đối số đầu vào và có thể trả về dữ liệu có cấu trúc với kiểu xác định.

Client dùng `tools/list` để tìm công cụ và `tools/call` để gọi. Công cụ dùng JSON Schema để mô tả và kiểm tra tham số. Siêu dữ liệu có thể chứa **biểu tượng** để giao diện dễ nhận biết hơn.

**Chú thích hành vi (tool annotations)** như `readOnlyHint` hay `destructiveHint` cho biết công cụ dự kiến hoạt động ra sao. Không dùng những gợi ý chưa được kiểm chứng này làm căn cứ cấp quyền hay kết luận công cụ an toàn.

Dưới đây là định nghĩa công cụ dưới dạng dữ liệu giao thức. Khi đăng ký trong mã nguồn, bạn sẽ gọi API của SDK.

```json
{
  "name": "search_products",
  "description": "Search the product catalog",
  "inputSchema": {
    "type": "object",
    "properties": {
      "query": { "type": "string", "minLength": 1 },
      "category": { "type": "string" },
      "max_results": { "type": "integer", "minimum": 1, "maximum": 100 }
    },
    "required": ["query"],
    "additionalProperties": false
  }
}
```

Server phải tự kiểm tra đối số và tự áp dụng giá trị mặc định khi client bỏ qua một đối số. Chú thích `default` trong JSON Schema không tự điền giá trị.

Khi chuyển định nghĩa công cụ MCP sang định dạng của nhà cung cấp mô hình, hãy giữ nguyên toàn bộ `inputSchema`, kể cả `$defs`, các tham chiếu và từ khóa kết hợp lược đồ. Nếu chỉ dùng `properties` và `required` để dựng lại lược đồ, bạn có thể làm mất các ràng buộc. Khi nhà cung cấp không hỗ trợ tính năng nào đó, hãy báo rõ giới hạn này. Server vẫn phải kiểm tra đầu vào dù host đã kiểm tra. Xem [quy định về lược đồ công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools).

## Các tính năng phía client

Trong lúc xử lý yêu cầu, server có thể cần host giúp thu thập thêm thông tin. Client khai báo những tính năng host hỗ trợ để server biết có thể đề nghị những gì. Một số cơ chế bên dưới chỉ còn được giữ lại để tương thích với hệ thống cũ.

### Sampling

> **MCP `2026-07-28` khuyến cáo ngừng dùng Sampling.** Với dự án mới, hãy gọi trực tiếp API của nhà cung cấp LLM. Sampling có thể bị loại bỏ từ bản đặc tả đầu tiên phát hành vào hoặc sau ngày 28 tháng 7 năm 2027. Xem [hướng dẫn chuyển đổi](./mcp-2026-07-28.md).

Sampling từng cho phép server nhờ ứng dụng phía client dùng mô hình ngôn ngữ để tạo nội dung. Nhờ đó, server có thể sử dụng LLM mà không phải tích hợp SDK của mô hình hoặc tự quản lý quyền truy cập mô hình.

Trong lúc xử lý một yêu cầu có hỗ trợ Sampling, server có thể nhờ mô hình của host hỗ trợ một bước xử lý, tạo phản hồi phù hợp với ngữ cảnh hoặc tham gia nhiều lượt xử lý lồng nhau. Chính sách của host vẫn được áp dụng. Server có thể truyền thêm `tools` và `toolChoice` để mô hình phía client có thể gọi công cụ trong quá trình này.

Trong phiên bản hiện hành, nếu cần tương thích với Sampling, server đặt `sampling/createMessage` trong `InputRequiredResult`. Server không gửi một lời gọi RPC độc lập đến client.

### Roots

> **MCP `2026-07-28` khuyến cáo ngừng dùng Roots.** Với dự án mới, hãy truyền tệp hoặc thư mục qua tham số công cụ, URI tài nguyên hoặc cấu hình server. Roots có thể bị loại bỏ từ bản đặc tả đầu tiên phát hành vào hoặc sau ngày 28 tháng 7 năm 2027. Xem [hướng dẫn chuyển đổi](./mcp-2026-07-28.md).

Roots cho phép client dùng URI `file://` để chỉ ra những tệp và thư mục liên quan đến yêu cầu. Client khai báo hỗ trợ Roots trong siêu dữ liệu của từng yêu cầu. Những vị trí này chỉ là gợi ý. Chúng không cấp quyền truy cập và cũng không ngăn server truy cập vị trí khác. Bạn phải áp dụng cơ chế kiểm soát quyền riêng.

Với MCP `2026-07-28`, khi xử lý yêu cầu từ một client hỗ trợ tính năng này, server có thể đưa `roots/list` vào `InputRequiredResult`. Client trả danh sách vị trí khi gửi lại yêu cầu ban đầu.

<a id="elicitation"></a>

### Elicitation – đề nghị người dùng bổ sung thông tin

Khi chưa đủ dữ liệu để thực hiện thao tác, server có thể nhờ host hỏi người dùng qua giao diện của ứng dụng. Chẳng hạn, server có thể hỏi thêm một tham số còn thiếu, mời người dùng điền tham số tùy chọn, hướng dẫn qua từng bước hoặc yêu cầu xác nhận thao tác nhạy cảm.

Server đưa `elicitation/create` vào `InputRequiredResult`. Host phải khai báo hỗ trợ hình thức elicitation tương ứng. Host có thể từ chối hoặc hủy, nên server cần xử lý được cả trường hợp client không gửi lại yêu cầu. **Không dùng biểu mẫu elicitation để thu mật khẩu, token hoặc thông tin xác thực nhạy cảm khác.**

Ở **chế độ URL**, server có thể đề nghị người dùng thực hiện một bước riêng trên web. Host hiển thị địa chỉ đích để người dùng xem xét. Hoàn tất bước trên web không tự cấp quyền thực hiện một thao tác khác. Trong phiên bản này, client biết kết quả khi gửi lại yêu cầu ban đầu. Client không chờ `notifications/elicitation/complete`.

### Logging – gửi nhật ký cho client

> **MCP `2026-07-28` khuyến cáo ngừng dùng Logging.** Với dự án mới dùng stdio, hãy ghi thông tin chẩn đoán vào `stderr`. Dùng OpenTelemetry khi cần theo dõi hệ thống bằng dữ liệu có cấu trúc. Logging có thể bị loại bỏ từ bản đặc tả đầu tiên phát hành vào hoặc sau ngày 28 tháng 7 năm 2027. Xem [hướng dẫn chuyển đổi](./mcp-2026-07-28.md).

Logging từng cho phép server gửi thông điệp nhật ký có cấu trúc cho client. Người vận hành có thể dùng chúng để theo dõi quá trình thực thi, xem trạng thái và số liệu hiệu năng, phân tích lỗi hoặc truy lại các thao tác và quyết định của server khi kiểm toán.

Khi dùng Logging để tương thích với hệ thống cũ, trường `_meta` của yêu cầu ban đầu phải có `io.modelcontextprotocol/logLevel`. Nếu thiếu, server không được gửi `notifications/message`. Phương thức `logging/setLevel` đã bị loại bỏ. Trên server stdio, tuyệt đối không ghi nhật ký chẩn đoán vào stdout vì luồng này dành riêng cho thông điệp giao thức.

## Luồng thông tin trong MCP

Hãy lần theo đường đi của một câu hỏi cần dùng dữ liệu bên ngoài.

1. **Host tạo client.** Host chọn một trong hai kênh truyền chuẩn là stdio hoặc Streamable HTTP để client kết nối với server. Kênh truyền tùy chỉnh cần được hai bên thống nhất trước. WebSocket không thuộc nhóm kênh truyền chuẩn của MCP.
2. **Client tìm hiểu server.** Client có thể gọi `server/discover` để hỏi phiên bản và tính năng được hỗ trợ. Mỗi yêu cầu đều mang theo phiên bản và khả năng của client trong `_meta`. Không có bước bắt tay để mở phiên.
3. **Người dùng đưa ra yêu cầu.** Bạn nhập câu hỏi hoặc lệnh vào host. Host điều phối cuộc trò chuyện với mô hình. MCP client chỉ lo phần giao tiếp với server.
4. **Ứng dụng cần dữ liệu hoặc công cụ.** Client có thể lấy tệp, bản ghi cơ sở dữ liệu hay bài viết từ kho tri thức. Nếu mô hình đề xuất gọi công cụ để lấy dữ liệu hoặc tính toán, host kiểm tra quyền và xin phê duyệt khi cần. Sau đó client mới gửi tên công cụ và đối số cho server.
5. **Server xử lý.** Server chạy hàm, truy vấn dữ liệu hoặc đọc tệp rồi trả kết quả có cấu trúc cho client.
6. **Host chuẩn bị câu trả lời.** Client chuyển kết quả về host. Host coi nội dung từ server là dữ liệu chưa được kiểm chứng và quyết định phần nào được đưa vào cuộc trao đổi với mô hình.
7. **Host hiển thị kết quả.** Bạn nhận câu trả lời của mô hình cùng kết quả công cụ hoặc nội dung tài nguyên liên quan. MCP không quy định giao diện người dùng của host hay API của nhà cung cấp mô hình.

Nhờ cách phân công này, ứng dụng AI có thể kết hợp dữ liệu bên ngoài với cuộc trò chuyện và tương tác qua nhiều bước.

## Hai tầng của giao thức

### Tầng dữ liệu

Tầng dữ liệu quy định cấu trúc, ý nghĩa và trình tự trao đổi thông điệp dựa trên **JSON-RPC 2.0**.

#### Các thành phần chính

- **JSON-RPC 2.0** quy định định dạng chung cho lời gọi phương thức, phản hồi và thông báo.
- **Phiên bản và discovery.** Client khai báo phiên bản giao thức và khả năng của mình trong từng yêu cầu. Server công bố thông tin hỗ trợ qua `server/discover`.
- **Tính năng của server** gồm công cụ, tài nguyên và mẫu prompt.
- **Thông tin từ client.** Server dùng quy trình nhiều lượt (MRTR) để hỏi thêm thông tin từ người dùng. Sampling và Roots chỉ còn được duy trì để tương thích.
- **Thông báo.** Client đăng ký riêng để nhận thay đổi. Tiến độ xử lý được báo theo từng yêu cầu.

#### Những điểm quan trọng khi triển khai

- Hai bên dùng phiên bản theo ngày (YYYY-MM-DD) để xác định có tương thích hay không.
- Client có thể tìm hiểu tính năng của server và phải khai báo khả năng của mình trên từng yêu cầu.
- Ứng dụng tham chiếu trạng thái qua đối số thông thường. Chẳng hạn, server cấp một mã tham chiếu giỏ hàng để client gửi kèm yêu cầu tiếp theo. Giao thức không giữ ngầm một phiên làm việc. Dù có mã giỏ hàng, người gọi vẫn cần quyền truy cập.

### Tầng truyền tải

Tầng truyền tải quản lý kênh liên lạc, cách phân tách thông điệp và việc xác thực giữa các bên.

#### Các kênh truyền được hỗ trợ

1. **stdio** phù hợp khi hai tiến trình chạy trên cùng máy. Chúng trao đổi thông điệp JSON-RPC qua luồng vào và ra tiêu chuẩn. Mỗi thông điệp kết thúc bằng ký tự xuống dòng. Server không cần mở cổng HTTP.
2. **Streamable HTTP** cho phép giao tiếp qua mạng. Client dùng HTTP POST để gửi thông điệp. Phản hồi có thể là JSON hoặc một luồng sự kiện Server-Sent Events (SSE) gắn với yêu cầu đó. HTTP client phải hỗ trợ cả hai. Với server từ xa có kiểm soát truy cập, hãy áp dụng đặc tả phân quyền OAuth của MCP. Giao thức không còn luồng sự kiện GET độc lập. Khi đăng ký nhận thay đổi, client gửi `subscriptions/listen` bằng POST và nhận sự kiện trên luồng phản hồi của yêu cầu này.

#### Vì sao tách riêng tầng truyền tải?

Cùng một thông điệp JSON-RPC 2.0 có thể đi qua nhiều kênh truyền. Nhờ vậy, khi chuyển từ server trên máy sang server từ xa, ứng dụng có thể giữ nguyên cách xử lý nội dung thông điệp.

<a id="security-considerations"></a>

### Những điều cần lưu ý về bảo mật

- **Quyền quyết định của người dùng.** Trước khi truy cập dữ liệu hay thực hiện thao tác, ứng dụng phải có sự chấp thuận rõ ràng của người dùng. Giao diện cần giúp người dùng dễ xem xét dữ liệu sẽ chia sẻ và hành động sẽ được phép thực hiện.
- **Quyền riêng tư.** Chỉ chia sẻ dữ liệu người dùng khi đã được đồng ý. Áp dụng kiểm soát truy cập phù hợp và ngăn việc truyền dữ liệu trái phép trong suốt quá trình tương tác.
- **An toàn khi gọi công cụ.** Cho người dùng biết có những công cụ nào, khi nào chúng được gọi và cách từ chối. Hãy xin xác nhận với thao tác nhạy cảm hoặc có ảnh hưởng đáng kể. MCP không bắt buộc mở hộp thoại xác nhận riêng cho mọi lần gọi. Ngay cả khi host đã duyệt, server vẫn phải tự kiểm tra quyền.

Người triển khai phải chủ động thực hiện các biện pháp này. Với HTTP, hãy kiểm tra `Origin`, chỉ cho server phát triển cục bộ lắng nghe trên địa chỉ loopback và xác thực các yêu cầu truy cập tài nguyên được bảo vệ. Xem [yêu cầu bảo mật ở tầng truyền tải](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#security-%26-endpoint).

<a id="code-examples-key-components"></a>

## Ví dụ mã nguồn cho từng thành phần chính

Bốn server stdio hoàn chỉnh dưới đây đều cung cấp công cụ `add`. Phép cộng cho kết quả dễ kiểm tra và không cần API thời tiết, thông tin xác thực hay tài khoản dịch vụ mô hình. SDK lo việc phân tách thông điệp, discovery, siêu dữ liệu của từng yêu cầu và cấu trúc bao quanh kết quả.

Hãy dùng client được cấu hình cho MCP `2026-07-28`. Client chỉ hỗ trợ cách khởi tạo cũ bằng `initialize` sẽ không phù hợp. Bạn có thể bỏ qua phần mã khi làm bài tập lý thuyết. Nếu muốn được hướng dẫn từng bước từ thiết lập môi trường đến kiểm thử, hãy xem [bài xây dựng server đầu tiên](../03-GettingStarted/01-first-server/README.md).

### .NET – thuộc tính và cơ chế tiêm phụ thuộc (dependency injection)

Dùng .NET SDK 10 để tạo dự án console và thêm đúng phiên bản gói đã chỉ định.

```shell
dotnet new console -f net10.0 -n ConceptsServer
cd ConceptsServer
dotnet add package ModelContextProtocol --version 2.4.0
dotnet add package Microsoft.Extensions.Hosting --version 10.0.15
```

Thay nội dung `Program.cs` bằng đoạn mã sau.

```csharp
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ModelContextProtocol.Server;
using System.ComponentModel;

var builder = Host.CreateApplicationBuilder(args);
builder.Logging.AddConsole(options =>
    options.LogToStandardErrorThreshold = LogLevel.Trace);
builder.Services
    .AddMcpServer(options => options.ProtocolVersion = "2026-07-28")
    .WithStdioServerTransport()
    .WithTools<CalculatorTools>();

await builder.Build().RunAsync();

[McpServerToolType]
public sealed class CalculatorTools
{
    [McpServerTool(Name = "add"), Description("Add two numbers.")]
    public static double Add(double a, double b) => a + b;
}
```

Biên dịch bằng `dotnet build`. Cấu hình MCP client để chạy `dotnet` với đối số là đường dẫn đến tệp `ConceptsServer.dll` vừa biên dịch. Gọi trực tiếp DLL giúp tránh trường hợp `dotnet run` ghi thông báo biên dịch vào stdout và làm hỏng luồng thông điệp.

Các thuộc tính (attributes) mô tả công cụ. Thành phần Generic Host của .NET đăng ký công cụ và quản lý việc dừng tiến trình server. Tên gọi *host* ở đây chỉ cơ chế quản lý ứng dụng của .NET, khác với host AI ở đầu bài. Việc chỉ định rõ phiên bản giao thức giúp server từ chối cách khởi tạo cũ.

Tham khảo [hướng dẫn nhanh C# SDK v2.4.0](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.0/samples/QuickstartWeatherServer/Program.cs) và [tùy chọn phiên bản giao thức](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.0/src/ModelContextProtocol.Core/Server/McpServerOptions.cs).

### Java – các tính năng server của API mới

Java SDK đặt phần triển khai giao thức mới trong `io.modelcontextprotocol.modern`. Thành phần quản lý công cụ hỗ trợ liệt kê và tra cứu theo tên. Kênh truyền nhận yêu cầu trực tiếp, không cần bắt tay khởi tạo.

Chuẩn bị JDK 25 và Maven. Tạo thư mục dự án trống rồi lưu tệp `pom.xml` với nội dung sau.

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>example</groupId>
  <artifactId>concepts-server</artifactId>
  <version>1.0.0</version>
  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <build>
    <plugins>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-compiler-plugin</artifactId>
        <version>3.14.1</version>
      </plugin>
    </plugins>
  </build>
  <dependencies>
    <dependency>
      <groupId>io.modelcontextprotocol.sdk</groupId>
      <artifactId>mcp</artifactId>
      <version>2.2.0</version>
    </dependency>
  </dependencies>
</project>
```

Trong dự án, tạo thư mục `src/main/java` rồi lưu đoạn mã sau vào `src/main/java/AddServer.java`.

```java
import io.modelcontextprotocol.json.McpJsonDefaults;
import io.modelcontextprotocol.modern.McpSchema.CallToolResult;
import io.modelcontextprotocol.modern.McpSchema.Implementation;
import io.modelcontextprotocol.modern.McpSchema.TextContent;
import io.modelcontextprotocol.modern.McpSchema.Tool;
import io.modelcontextprotocol.modern.server.McpRequestContext;
import io.modelcontextprotocol.modern.server.McpServer;
import io.modelcontextprotocol.modern.server.McpSyncResponse;
import io.modelcontextprotocol.modern.server.feature.McpSyncTool;
import io.modelcontextprotocol.modern.server.feature.McpSyncToolRepository;
import io.modelcontextprotocol.modern.server.feature.ToolsFeature;
import io.modelcontextprotocol.modern.server.feature.ToolsPage;
import io.modelcontextprotocol.modern.server.transport.StdioMcpTransport;
import java.util.List;
import java.util.Map;

public class AddServer {
    public static void main(String[] args) {
        var definition = Tool.builder("add", Map.of(
                "type", "object",
                "properties", Map.of("a", Map.of("type", "number"),
                                     "b", Map.of("type", "number")),
                "required", List.of("a", "b"),
                "additionalProperties", false))
                .description("Add two numbers.").build();
        var add = McpSyncTool.of(definition, (context, request) -> {
            double a = ((Number) request.arguments().get("a")).doubleValue();
            double b = ((Number) request.arguments().get("b")).doubleValue();
            return McpSyncResponse.result(CallToolResult.builder()
                    .addContent(TextContent.builder(Double.toString(a + b)).build())
                    .build());
        });
        var tools = new McpSyncToolRepository() {
            public ToolsPage list(McpRequestContext context, String cursor) {
                return ToolsPage.of(List.of(definition));
            }
            public McpSyncTool find(McpRequestContext context, String name) {
                return "add".equals(name) ? add : null;
            }
        };
        var server = McpServer.builder()
                .serverInfo(Implementation.builder("Concepts", "1.0.0").build())
                .supportedVersions(List.of("2026-07-28"))
                .feature(ToolsFeature.ofSync(tools)).build();
        var transport = new StdioMcpTransport(server, McpJsonDefaults.getMapper());
        try {
            transport.start().block();
        } finally {
            transport.closeGracefully().block();
            server.closeGracefully();
        }
    }
}
```

Biên dịch lớp Java và sao chép các gói phụ thuộc cần khi chạy.

```shell
mvn -B -ntp compile dependency:copy-dependencies
```

Cấu hình client để chạy `java` từ thư mục dự án với ba đối số lần lượt là `-cp`, `target/classes;target/dependency/*` và `AddServer`. Trên Linux và macOS, thay dấu `;` trong classpath bằng `:`.

SDK kiểm tra đối số trước khi gọi hàm xử lý (handler). Dùng `start().block()` để giữ tiến trình hoạt động đến khi stdin đóng.

Nếu muốn dùng framework, xem [lời giải Java cho bài server đầu tiên](../03-GettingStarted/01-first-server/solution/java/README.md) và hướng dẫn biên dịch đi kèm. Tham khảo [server stdio mẫu dùng API mới](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/mcp-test/src/test/java/io/modelcontextprotocol/modern/client/StdioTestServer.java) và [thành phần kiểm tra dữ liệu đầu vào của công cụ](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/mcp-core/src/main/java/io/modelcontextprotocol/modern/server/feature/ToolsFeature.java).

### Python – chú thích kiểu và decorator

Dùng Python 3.13.17 và gói `mcp` chính thức. Cần phân biệt gói này với `fastmcp` do bên thứ ba phát triển.

```shell
python -m venv .venv
python -m pip --python .venv install "mcp==2.3.0"
```

Lệnh cài đặt trên cần phiên bản pip đủ mới để hỗ trợ `--python`. Bạn cũng có thể kích hoạt `.venv` rồi chạy `python -m pip install "mcp==2.3.0"`. Lưu đoạn mã sau vào `server.py`.

```python
from mcp.server import MCPServer

mcp = MCPServer("Concepts", version="1.0.0")


@mcp.tool()
def add(a: float, b: float) -> float:
    """Add two numbers."""
    return a + b


if __name__ == "__main__":
    mcp.run(transport="stdio")
```

Cấu hình client để khởi chạy trình thông dịch Python trong môi trường ảo và truyền đường dẫn tuyệt đối đến `server.py`. SDK tạo lược đồ đối số từ chú thích kiểu (type hints) và dùng decorator để đăng ký hàm. Server này hỗ trợ yêu cầu theo giao thức mới. Vì SDK còn hỗ trợ client cũ, hãy chọn rõ phiên bản `2026-07-28` trong client khi kiểm tra bài học.

Tham khảo [server tối giản của Python SDK v2.3.0](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/docs_src/index/tutorial001.py) và [mã triển khai server](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/server/mcpserver/server.py).

### JavaScript – lược đồ và hàm tạo server

Dùng Node.js 26.14.0. Trong một thư mục trống, cài gói server dạng mô-đun và Zod.

```shell
npm init -y
npm install --save-exact @modelcontextprotocol/server@2.4.0 zod@4.6.7
```

Lưu đoạn mã sau vào `server.mjs`. Đuôi `.mjs` cho phép dùng ES modules.

```javascript
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

function createServer() {
  const server = new McpServer({ name: "Concepts", version: "1.0.0" });
  server.registerTool(
    "add",
    {
      description: "Add two numbers.",
      inputSchema: z.object({ a: z.number(), b: z.number() })
    },
    ({ a, b }) => ({
      content: [{ type: "text", text: String(a + b) }]
    })
  );
  return server;
}

serveStdio(createServer, { legacy: "reject", onerror: console.error });
```

Cấu hình client chạy `node` với đường dẫn tuyệt đối đến `server.mjs`. Hàm `registerTool` gắn lược đồ kiểm tra dữ liệu với hàm thực thi. Dùng `serveStdio` để xử lý yêu cầu theo giao thức mới. Trong SDK này, nếu kết nối trực tiếp server với `StdioServerTransport`, bạn vẫn đi theo cơ chế cũ dù đã đặt phiên bản. Tùy chọn `legacy: "reject"` ngăn việc vô tình chuyển về cơ chế cũ.

Tham khảo [ví dụ đăng ký công cụ của TypeScript SDK v2.4.0](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/packages/server/src/server/mcp.examples.ts) và [hàm khởi chạy stdio theo giao thức mới](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/packages/server/src/server/serveStdio.ts).

### Thử cùng một phép tính với các ngôn ngữ khác nhau

Nếu đã cấu hình client cho giao thức mới, hãy gửi `server/discover`, tiếp theo là `tools/list` rồi gọi `add` với `{"a": 2, "b": 3}`. Kết quả phải biểu diễn số `5`. Từng SDK có thể đóng gói giá trị đơn giản này theo cách khác nhau. Hãy kiểm tra `content` và cả `structuredContent` nếu có, thay vì so khớp nguyên văn chuỗi kết quả.

Thử gửi một đối số không phải số và xác nhận lời gọi thất bại. Hãy xem danh sách phiên bản do discovery trả về và siêu dữ liệu của yêu cầu thực tế để biết giao thức đang dùng.

Cả bốn server đều chờ client gửi dữ liệu qua stdio. Nếu bạn chạy server trong terminal thông thường, nó sẽ không tự in câu trả lời như một ứng dụng trò chuyện. Dành riêng stdout cho thông điệp MCP và dùng stderr để chẩn đoán.

- Nếu client không khởi chạy được server, hãy kiểm tra tệp thực thi, đường dẫn tuyệt đối đến tập lệnh hoặc DLL, thư mục làm việc và phiên bản SDK đã cài.
- Nếu discovery thất bại, hãy xác nhận client dùng `2026-07-28` và không gửi bước bắt tay cũ. Xem stderr của server. Một tiến trình đang chạy vẫn có thể không phản hồi.

Xem [bài tạo client](../03-GettingStarted/02-client/README.md) để được hướng dẫn từng bước.

## Bảo mật và phân quyền

Khi tích hợp công cụ hoặc nguồn dữ liệu bên ngoài với mô hình ngôn ngữ, hãy kết hợp bốn biện pháp sau.

1. **Giới hạn công cụ.** Với từng yêu cầu hoặc quy trình, client có thể giới hạn những công cụ mô hình được phép dùng. Cách này giảm nguy cơ vô tình để mô hình thấy công cụ không cần thiết. Server vẫn phải kiểm tra quyền của bên gọi trên từng yêu cầu.
2. **Xác thực.** Server từ xa có kiểm soát truy cập tuân theo đặc tả phân quyền OAuth của MCP. Hãy kiểm tra bearer token có được cấp cho đúng tài nguyên hay không. Phân biệt xác thực (ai đang gọi) với phân quyền (bên đó được làm gì).
3. **Kiểm tra đầu vào.** Công cụ khai báo kiểu dữ liệu và các ràng buộc. Server cần kiểm tra đối số trước khi chạy. Để ngăn dữ liệu đầu vào bị diễn giải thành lệnh ngoài ý muốn, hãy dùng truy vấn cơ sở dữ liệu có tham số, API an toàn để chạy tiến trình con và quy định rõ phạm vi đường dẫn được truy cập. Chỉ kiểm tra lược đồ là chưa đủ.
4. **Giới hạn tần suất.** Server có thể hạn chế số lần gọi công cụ hoặc đọc tài nguyên theo người dùng, thông tin xác thực, thao tác hoặc toàn hệ thống để tránh lạm dụng và phân bổ tài nguyên công bằng.

## Thông điệp và trình tự giao tiếp

MCP dùng thông điệp có cấu trúc theo chuẩn **JSON-RPC 2.0**. Mỗi nhóm thao tác có cách trao đổi riêng.

### Các loại thông điệp chính

#### Siêu dữ liệu và discovery

Mỗi yêu cầu theo bản `2026-07-28` đều độc lập. Trong `_meta`, client **bắt buộc** khai báo phiên bản giao thức và khả năng của mình. Đặc tả **khuyến nghị** (SHOULD) gửi thêm `clientInfo`. Các ví dụ trong khóa học gửi trường này theo quy ước, đồng thời vẫn chấp nhận yêu cầu thiếu nó. Cả ba thông tin đều do client tự khai báo. Tuyệt đối không dựa vào chúng để xác thực hay cấp quyền. Bước `identity-is-optional` trong [bản ghi trao đổi ở bài 3.17](../../../03-GettingStarted/17-stateless-core/wire-transcript.json) kiểm tra trường hợp thiếu `clientInfo`.

Khi cần, client gọi `server/discover` để lấy các phiên bản giao thức được hỗ trợ, thông tin nhận diện server, tính năng và phần mở rộng.

Với Streamable HTTP, yêu cầu có hai header `MCP-Protocol-Version` và `Mcp-Method`. Phiên bản trong header phải khớp với siêu dữ liệu trong thân yêu cầu. Khi gọi `tools/call`, `resources/read` hay `prompts/get`, client còn phải gửi `Mcp-Name` có giá trị khớp với `name` hoặc `uri` của tài nguyên trong thân yêu cầu.

Bước bắt tay `initialize`/`notifications/initialized` và mã định danh phiên ở tầng giao thức chỉ thuộc các phiên bản trước.

#### Tìm tính năng có sẵn

- `tools/list` liệt kê công cụ.
- `resources/list` liệt kê tài nguyên.
- `prompts/list` liệt kê mẫu prompt.

#### Yêu cầu thực hiện thao tác

- `tools/call` chạy một công cụ với các đối số đã cung cấp.
- `resources/read` lấy nội dung của một tài nguyên.
- `prompts/get` lấy nội dung từ mẫu prompt, có thể kèm tham số.

#### Đề nghị client bổ sung thông tin

- `elicitation/create` đề nghị người dùng bổ sung thông tin qua giao diện client trong lúc server xử lý yêu cầu.
- `sampling/createMessage` là cách cũ để nhờ LLM tạo nội dung.
- `roots/list` là cách cũ để hỏi client về các vị trí gốc trong hệ thống tệp.

Theo bản `2026-07-28`, server đặt các đề nghị này trong `InputRequiredResult` của quy trình nhiều lượt (MRTR), không dựa vào phiên kéo dài.

#### Thông báo

Muốn nhận thông báo thay đổi, client cần gửi `subscriptions/listen` với bộ lọc tương ứng mà server hỗ trợ và nhận xác nhận đăng ký. Server chỉ gửi cho client đã đăng ký.

- `notifications/tools/list_changed` báo danh sách công cụ đã thay đổi.
- `notifications/resources/list_changed` báo danh sách tài nguyên đã thay đổi.
- `notifications/prompts/list_changed` báo danh sách prompt đã thay đổi.

Để nhận `notifications/progress`, client phải cung cấp token theo dõi tiến độ. Thông báo này đi cùng yêu cầu ban đầu, tách biệt với luồng đăng ký nhận thay đổi.

Kết quả cuối cùng có thể lưu đệm của các thao tác discovery, liệt kê và đọc tài nguyên phải có `ttlMs` và `cacheScope`. Hãy tôn trọng thời hạn hiệu lực và tách bộ nhớ đệm riêng theo ngữ cảnh phân quyền. Cùng một người dùng có thể có các quyền khác nhau. Không lưu đệm kết quả trung gian của MRTR hay kết quả của lần gửi lại có `inputResponses` hoặc `requestState`. Xem [đăng ký nhận thông báo](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions) và [bộ nhớ đệm](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching).

### Cấu trúc thông điệp

| Loại | Trường và cách xử lý |
| --- | --- |
| Yêu cầu | Có `id` và `method`. JSON-RPC cơ bản cho phép bỏ `params`, nhưng MCP hiện hành yêu cầu `params._meta`. |
| Phản hồi | Có `id` và một trong hai trường `result` hoặc `error`. |
| Thông báo | Có `method` và có thể có `params`. Không có `id` và không yêu cầu trả lời. |

Trong đối tượng kết quả thành công, trường `resultType` cho biết kết quả đã hoàn tất (`"complete"`) hay đang chờ thêm dữ liệu cho MRTR (`"input_required"`).

- Server dùng `2026-07-28` **phải** gửi `resultType`. Chỉ được hiểu trường bị thiếu là `"complete"` khi làm việc với server dùng phiên bản cũ hơn.
- Client **phải** coi giá trị `resultType` mà nó không nhận ra là không hợp lệ.
- Lỗi giao thức đi trong trường `error` của JSON-RPC. Lỗi thực thi công cụ có thể nằm trong kết quả đã hoàn tất với `isError: true`. Cả hai trường hợp đều là lỗi.

Cấu trúc này giúp các bên lần theo từng lượt trao đổi, xử lý lỗi, nhận cập nhật theo thời gian thực và phối hợp nhiều công cụ.

### Phần mở rộng Tasks

Trong MCP `2026-07-28`, Tasks đã trở thành phần mở rộng chính thức. Vòng đời tác vụ được thiết kế lại với `tasks/get`, `tasks/update` và `tasks/cancel`. Phương thức `tasks/list` đã bị loại bỏ. API Tasks thử nghiệm trong phần lõi của bản `2025-11-25` không tương thích ngược với phần mở rộng này. Xem [những thay đổi của MCP 2026-07-28](./mcp-2026-07-28.md).

Khi một yêu cầu MCP thông thường cần nhiều thời gian để hoàn thành, Tasks cho phép theo dõi việc thực thi dưới dạng tác vụ có trạng thái được lưu lại. Cách này hữu ích cho tính toán tốn tài nguyên, xử lý theo lô hoặc quy trình tự động gồm nhiều bước qua nhiều lượt trao đổi. Client có thể định kỳ hỏi trạng thái, theo dõi các giai đoạn của vòng đời tác vụ và lấy kết quả sau khi công việc hoàn tất.

## Những điểm cần nhớ

- Host quản lý mô hình và tạo một client riêng cho từng server. Client giao tiếp theo giao thức, còn server cung cấp tính năng.
- Server cung cấp tool để thực hiện thao tác, resource để đọc dữ liệu và prompt để dùng lại mẫu thông điệp.
- Elicitation giúp hỏi thêm thông tin từ người dùng. Sampling và Roots chỉ còn để tương thích với hệ thống cũ.
- MCP dùng JSON-RPC 2.0 và đánh số phiên bản theo ngày. Bản `2026-07-28` hỗ trợ stdio trên máy và Streamable HTTP qua mạng, đồng thời bỏ luồng sự kiện GET độc lập.
- Tasks cho phép theo dõi công việc dài hạn. Đăng ký thay đổi và theo dõi tiến độ của từng yêu cầu là hai cơ chế riêng.
- Phải bảo vệ dữ liệu riêng tư, dùng kênh truyền an toàn và bảo đảm người dùng có quyền quyết định.

<a id="exercise"></a>

## Bài tập

Bạn có thể làm bài này mà không cần cài đặt phần mềm.

1. Người dùng nhờ trợ lý cộng 2 và 3. Hãy xác định host, client, server, công cụ, đầu vào và kết quả.
2. Nêu một việc host nên làm trước khi gọi công cụ có thể gây ảnh hưởng đáng kể.
3. Thiết kế một công cụ hữu ích trong lĩnh vực của bạn. Viết tên, tham số đầu vào, kết quả mong đợi và một tình huống mà mô hình có thể đề xuất dùng công cụ đó.

**Đối chiếu câu trả lời.** Ứng dụng trợ lý là host, thành phần MCP trong ứng dụng là client, còn chương trình tính toán là server. Công cụ `add` nhận `2` và `3` rồi trả về `5`. Với thao tác nhạy cảm hoặc có hệ quả đáng kể, host nên hiển thị rõ hành động dự kiến và xin xác nhận. Server vẫn phải tự kiểm tra quyền. Câu trả lời cho bài thiết kế tùy thuộc vào công cụ bạn chọn.

---

## Học tiếp

Đọc [những thay đổi trong bản 2026-07-28](./mcp-2026-07-28.md) để hiểu cách xử lý yêu cầu hiện hành và nhận diện các ví dụ cũ. Sau đó, hãy [xây dựng server đầu tiên](../03-GettingStarted/01-first-server/README.md). Bạn sẽ học [bảo mật](../02-Security/README.md) sau chuỗi bài thực hành nhập môn.
