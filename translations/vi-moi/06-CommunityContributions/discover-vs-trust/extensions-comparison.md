# So sánh Skills, Server Cards và Events

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Skills, Server Cards và Events là ba phần mở rộng chính thức của MCP. Cả ba đều ở giai đoạn **Beta**, nghĩa là dự án hoan nghênh việc sử dụng thực tế và sẽ ghi lại các thay đổi làm mất khả năng tương thích. Bài này giúp bạn hiểu từng phần mở rộng chuẩn hóa điều gì, hoạt động ra sao và còn những giới hạn nào. Không phần mở rộng nào tự cấp quyền hành động.

Hãy hình dung bạn đang ở khách sạn. Skill giống tờ hướng dẫn có đóng dấu của quầy lễ tân phát cho bạn. Server Card giống tấm biển trước khách sạn. Event giống cuộc gọi từ lễ tân báo có bưu kiện. Bạn vẫn cần đọc kỹ hướng dẫn trước khi làm theo, đối chiếu thông tin trên biển với nhân viên lễ tân và tự quyết định có xuống nhận bưu kiện hay không.

Mặc định, các phần mở rộng đều tắt. Client chỉ sử dụng một phần mở rộng sau khi đã chủ động bật và thấy server công bố hỗ trợ qua `server/discover`. Python SDK `mcp==2.3.0` dùng trong bài chưa tích hợp ba phần mở rộng này. Khi tra mã nguồn, nhóm biên soạn không tìm thấy `skills/list`, `skills/get`, `events/list`, `events/poll` hoặc `server-card`. Vì vậy, phần chạy thử trực tiếp trên trang này chỉ gồm bài tự chọn về Server Card, dùng mã do nhóm tự viết.

## Bảng so sánh nhanh

| Tiêu chí | Skills | Server Cards | Events |
| --- | --- | --- | --- |
| **Định danh** | `io.modelcontextprotocol/skills` | MCP Server Card, kiểu dữ liệu `application/mcp-server-card+json` | `io.modelcontextprotocol/events` |
| **Giai đoạn** | Beta, chưa công bố hướng phát triển tiếp theo | Beta, chưa công bố hướng phát triển tiếp theo | Beta, chưa công bố hướng phát triển tiếp theo |
| **Ngày trang tổng quan gắn nhãn Beta** | 2026-10-29, cũng là ngày đặc tả chuyển sang `specification/beta/` | 2026-10-29 | 2026-11-20, sau khi đặc tả beta được bổ sung ngày 2026-11-19 |
| **Đề xuất SEP** | [SEP-2640](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2640), Final. Mở ngày 2026-04-23, hợp nhất ngày 2026-09-13. | [SEP-2127](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2127), Final. Mở ngày 2026-01-21, hợp nhất ngày 2026-10-06. | [SEP-3415](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3415), Final. Mở ngày 2026-10-05, hợp nhất ngày 2026-11-19. |
| **Nội dung được chuẩn hóa** | Cung cấp Agent Skills qua MCP bằng `skills/list`, `skills/get` và tùy chọn `resources/directory/read`. Mỗi mục có siêu dữ liệu đầu tệp (frontmatter) và bản kê (manifest) chứa giá trị băm của từng tệp. Đọc tệp qua `resources/read`. | Tài liệu JSON mô tả danh tính và thông tin kết nối của một server trước khi kết nối. Có thể tìm thẻ qua AI Catalog tại `/.well-known/ai-catalog.json`. | Đăng ký nhận sự kiện từ hệ thống nguồn với các đối số. Dùng `events/list` rồi chọn truy vấn định kỳ (`events/poll`), nhận luồng đẩy (`events/stream`) hoặc webhook (`events/subscribe`). Có con trỏ để tiếp tục từ lần nhận trước. |
| **Bên cung cấp** | MCP server qua kết nối hiện tại | Đơn vị vận hành server công bố thẻ qua HTTP. Danh mục có thể dẫn tới thẻ trên tên miền khác. | MCP server kết nối với hệ thống nguồn, chẳng hạn dịch vụ thư điện tử hoặc quản lý sự cố |
| **Thời điểm đọc** | Sau khi `server/discover` công bố hỗ trợ, khi host lập danh sách skill hoặc khi mô hình hay người dùng chọn skill. | Trước khi kết nối đến server HTTP từ xa, chẳng hạn để cấu hình kết nối. | Sau khi `server/discover` công bố hỗ trợ, lúc đăng ký và mỗi lần nhận sự kiện. |
| **Giới hạn** | Tên skill không xác nhận tác giả hay người bảo chứng. Giá trị băm chỉ xác nhận tệp khớp bản kê. Cả hai vẫn có thể không đáng tin cậy. | Client không được dựa vào thẻ để quyết định về bảo mật hoặc kiểm soát truy cập. Khả năng hỗ trợ phần mở rộng có thể khác nhau theo người dùng. Thẻ không liệt kê công cụ. | Dữ liệu sự kiện có thể sai hoặc không an toàn. Hãy thận trọng như với kết quả công cụ. Nhận sự kiện không cấp quyền hành động cho tác nhân. |
| **Cần phân biệt với** | Skill riêng của nhà cung cấp, như [skill của tác nhân Microsoft Foundry (preview)](https://learn.microsoft.com/azure/foundry/agents/how-to/tools/skills) được tạo và quản lý phiên bản trong sản phẩm đó. Host phải ngăn skill qua MCP giả mạo skill trên máy. Công cụ cũng khác skill vì công cụ chạy trên server còn skill hướng dẫn mô hình. | Tệp `server.json` mà nhà phát hành gửi lên MCP Registry với namespace đã xác thực, kết quả `server/discover` theo từng kết nối thực tế và danh mục công cụ được phép gọi theo người dùng. | `notifications/tools/list_changed` cùng các thông báo thuộc nhóm `list_changed` chỉ báo danh sách đã đổi, không có đối số, dữ liệu hay con trỏ. Cần phân biệt cả `notifications/resources/updated` và Tasks, cơ chế theo dõi thao tác do client khởi tạo. |
| **Hỗ trợ trong `mcp==2.3.0`** | Chưa có | Chưa có. Bài thực hành dùng mã riêng để lấy và kiểm tra thẻ. | Chưa có |
| **Trong bài này** | Chỉ so sánh, không chạy với server thật | [Bài tự chọn về tính năng beta](README.md#elective-check-a-server-card-against-serverdiscover) | Chỉ so sánh, không chạy với server thật |

Để so sánh mục đăng ký, Server Card, `server/discover` và `tools/list`, xem [Bốn cách tìm hiểu một server](README.md#four-ways-to-learn-about-a-server).

## Nhận diện skill theo nguồn cung cấp

Một skill được xác định bằng cặp thông tin gồm nhãn host đặt cho server và URI của skill. Nếu hai server cùng cung cấp `skill://refunds/SKILL.md`, bạn vẫn phải coi đó là hai skill độc lập.

```mermaid
sequenceDiagram
    participant User
    participant Host
    participant Server as Server labeled docs-server
    Host->>Server: server/discover
    Server-->>Host: capabilities: resources + io.modelcontextprotocol/skills
    Host->>Server: skills/list
    Server-->>Host: entries: uri, frontmatter, resources[uri, digest, size]
    Host->>User: Show skill, its origin, and its content on request
    User-->>Host: Approve this skill (bound to every uri and digest)
    Host->>Server: resources/read skill://pdf-processing/SKILL.md
    Server-->>Host: SKILL.md bytes
    Host->>Host: Verify size, digest, and frontmatter, then tag with origin
    Note over Host,Server: Later, skills/list or skills/get shows a different resources set
    Host->>User: Prior approval is revoked. Ask again before loading.
```

1. Server khai báo `resources` và `io.modelcontextprotocol/skills` trong `server/discover`. Client chỉ gọi `skills/list` và `skills/get` sau khi thấy khai báo này.
2. `skills/list` trả về frontmatter và bản kê đầy đủ các tệp của từng skill, gồm kích thước và giá trị băm SHA-256. Nếu host chỉ có URI, `skills/get` trả về mục tương ứng. URI không xác định trả về lỗi `-32602`.
3. Khi đọc một tệp trong danh sách, host phải kiểm tra kích thước và giá trị băm. Tuyệt đối không dùng nội dung không khớp. Host còn phải đối chiếu frontmatter của `SKILL.md` với thông tin trong mục đó.
4. Ngay khi đưa nội dung skill vào ngữ cảnh của mô hình, host phải ghi rõ server cung cấp bằng nhãn do chính host đặt. Không dùng `serverInfo.name` làm định danh.
5. Nếu lưu quyết định phê duyệt, host phải gắn quyết định với từng `uri` và `digest` trong mục. Khi tập giá trị này thay đổi, quyết định mất hiệu lực. Host phải hỏi lại trước khi nạp hoặc thực thi.

Host phải coi nội dung skill là đầu vào chưa đáng tin cậy và không được đặt nội dung này lên trên các phần ngữ cảnh khác. Thực thi mã trên host và cấp quyền theo `allowed-tools` đều cần sự chấp thuận rõ ràng cho từng skill. Đặc tả cho phép host yêu cầu duyệt ngay từ bước nạp. Bài này áp dụng cách đó và yêu cầu duyệt lại mỗi khi bản kê thay đổi.

[Bài tự chọn về Skills](README.md#elective-compare-a-trusted-skill-with-a-changed-one) kiểm thử từng bước với dữ liệu đã ghi lại. Xem lớp `SkillsElectiveTests` trong [`test_discover_vs_trust.py`](../../../../06-CommunityContributions/discover-vs-trust/solution/python/test_discover_vs_trust.py). Bài này không chạy server thật để gọi `skills/list`.

## Lấy Server Card công khai

```mermaid
sequenceDiagram
    participant Client
    participant Origin as Operator origin
    participant Server as MCP server
    Client->>Origin: GET /.well-known/ai-catalog.json
    Origin-->>Client: AI Catalog (application/ai-catalog+json)
    Client->>Client: Pick entries of type application/mcp-server-card+json
    Client->>Origin: GET card url, Accept: application/mcp-server-card+json
    Origin-->>Client: Server Card
    Client->>Client: Validate against the pinned card schema
    Client->>Server: Connect, then server/discover
    Server-->>Client: serverInfo, supportedVersions, capabilities
    Client->>Client: Compare. Where they disagree, prefer server/discover.
    Note over Client,Server: The card grants nothing. Tools still go through host approval.
```

1. Khi tìm dịch vụ theo tên miền, client nên thử truy cập `/.well-known/ai-catalog.json`.
2. Mục Server Card có `identifier`, trường `type` bằng `application/mcp-server-card+json` và đúng một trong hai trường `url` hoặc `data`.
3. Khi lấy thẻ, client nên gửi `Accept: application/mcp-server-card+json`. Server có thể đặt thẻ tại `<streamable-http-url>/server-card`.
4. Trong môi trường vận hành thực tế, thẻ bắt buộc được cung cấp qua HTTPS. HTTP chỉ dành cho phát triển cục bộ nên bài tự chọn chỉ dùng `127.0.0.1`.
5. Client nên đối chiếu nội dung thẻ với kết nối thực tế và ưu tiên giá trị quan sát được khi có khác biệt. Client tuyệt đối không được coi thẻ là căn cứ để quyết định bảo mật hay quyền truy cập.

Thẻ chỉ cung cấp mô tả công khai trước khi kết nối. Thẻ không cấp quyền, không liệt kê công cụ và không dành riêng cho từng người dùng. Hai bên thương lượng phần mở rộng trong `server/discover`.

## Nhận sự kiện từ hệ thống nguồn

Sơ đồ minh họa cách truy vấn định kỳ. Dữ liệu của mỗi lần sự kiện xảy ra có cấu trúc giống nhau dù dùng cách này, luồng đẩy hay webhook.

```mermaid
sequenceDiagram
    participant Agent as Agent runtime
    participant Client
    participant Server
    Client->>Server: server/discover
    Server-->>Client: capabilities: io.modelcontextprotocol/events
    Client->>Server: events/list
    Server-->>Client: name, inputSchema, payloadSchema, delivery
    Client->>Server: events/poll {name, arguments, cursor: null}
    Server-->>Client: {events: [], cursor, nextPollMs}
    Client->>Server: events/poll {name, arguments, cursor}
    Server-->>Client: {events: [eventId, name, timestamp, data, cursor], cursor}
    Client->>Client: Persist cursor, deduplicate by eventId
    Client->>Agent: Hand over the payload as untrusted data
    Note over Agent,Server: Any follow-up tool call goes through normal authorization
    Client->>Server: After a restart, events/poll with the stored cursor
    Server-->>Client: If it can't resume there, {events: [], cursor: fresh, truncated: true}
```

1. Client không được gửi yêu cầu `events/*` khi server chưa công bố hỗ trợ phần mở rộng này.
2. `events/list` mô tả từng loại sự kiện. Client đăng ký bằng tên và đối số. Con trỏ `null` nghĩa là bắt đầu từ thời điểm hiện tại.
3. Mỗi sự kiện có dạng `{eventId, name, timestamp, data, cursor}`. Client lưu con trỏ để lần sau tiếp tục từ vị trí đó.
4. `truncated: true` cho biết có thể đã bỏ sót sự kiện. Client nên ghi nhận khoảng trống này và lưu con trỏ mới.
5. Phải xử lý dữ liệu sự kiện thận trọng như kết quả công cụ. Client nên loại bỏ nội dung nguy hiểm hoặc xử lý dữ liệu trong môi trường cách ly trước khi đưa vào mô hình.

Sự kiện không cấp quyền cho tác nhân. Những lời gọi công cụ sau đó vẫn phải qua quy trình phân quyền MCP thông thường. Với host trong bài, các lời gọi này cũng phải qua bước phê duyệt công cụ.

> [!NOTE]
> Cả ba quy trình đều là tính năng beta tự chọn. Bạn có thể hoàn thành bài thực hành mà không dùng chúng. Trước khi phát triển dựa trên một tính năng, hãy kiểm tra trạng thái trên [trang tổng quan các phần mở rộng](https://modelcontextprotocol.io/extensions/overview).

<a id="source-provenance"></a>

## Nguồn đối chiếu

### Giai đoạn phát triển và các mốc thời gian

- [Trang tổng quan phần mở rộng](https://modelcontextprotocol.io/extensions/overview) giải thích nhãn từng giai đoạn và ý nghĩa của Beta. Lịch sử trong `modelcontextprotocol/modelcontextprotocol` ghi nhận các commit `84d845729393f79b3fd3d392aa17cb86f5b6f95c` (2026-10-29, Skills và Server Cards) và `bbc31f8ded5762eae4df115b93942f5e71c8b3a7` (2026-11-20, Events).
- `modelcontextprotocol/ext-skills@ff224337b01f0c9b18b81dcf99eefe66e9a52b5c` chuyển đặc tả Skills sang `specification/beta/` theo SEP-3392 ngày 2026-10-29.
- `modelcontextprotocol/ext-events@24727f38a180b1bde5df1c6eae580ea0a0b703ee` bổ sung đặc tả Events ở giai đoạn Beta ngày 2026-11-19.
- Mốc thời gian của các PR đề xuất SEP trên GitHub gồm [#2640](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2640), [#2127](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2127) và [#3415](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3415).

### Quy trình và quy tắc

- **Skills.** Xem [tổng quan](https://modelcontextprotocol.io/extensions/skills/overview) và `modelcontextprotocol/ext-skills@c040fe23ec084fbb540390f994a50c8c75e72f7b:specification/beta/skills.mdx`. Các dòng 35–67 nói về thương lượng tính năng, 196–205 về URI của skill, 476–512 về tính toàn vẹn và 921–958 về bảo mật.
- **Server Cards.** Xem [SEP-2127](https://modelcontextprotocol.io/seps/2127-mcp-server-cards) và `modelcontextprotocol/ext-server-card@28db12c9b4a379489d46e49bf1bd4a991f05c9b7:docs/discovery.md`. Các dòng 20–31 nói về URI chuẩn (well-known), 33–43 về mục danh mục, 102–126 về quy trình của client, 146–179 về tính nhất quán, 181–200 về vị trí đặt thẻ và 287–290 về bảo mật kênh truyền.
- **Events.** Xem [tổng quan](https://modelcontextprotocol.io/extensions/events/overview) và `modelcontextprotocol/ext-events@c77b84395eff0ae32f53b0516c2214fe276ed050:specification/beta/events/events.mdx`. Các dòng 11–17 giới thiệu tính năng, dòng 78 nói về phương án dự phòng, 281 về con trỏ truy vấn, 689 về sự kiện bị thiếu, 823–831 về dữ liệu chưa đáng tin cậy và 837–843 về phân quyền.
- **Skill riêng của nhà cung cấp.** Xem [Dùng skill với tác nhân Microsoft Foundry (preview)](https://learn.microsoft.com/azure/foundry/agents/how-to/tools/skills). Khả năng sử dụng skill được cung cấp qua MCP vẫn **UNVERIFIED** (chưa xác minh).
- **Hỗ trợ trong SDK.** Khi tra gói `mcp==2.3.0` đã cài, nhóm biên soạn không tìm thấy các tên phương thức và định danh phần mở rộng nêu trên.

Quay lại [bài thực hành](README.md) hoặc [Đóng góp cho cộng đồng](../README.md).
