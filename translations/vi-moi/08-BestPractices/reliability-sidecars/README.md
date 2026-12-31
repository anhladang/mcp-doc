# Thử lại an toàn cho công cụ MCP: mẫu thành phần hỗ trợ độ tin cậy

Không nhận được phản hồi không có nghĩa là hành động chưa xảy ra. Một công cụ tạo phiếu hỗ trợ có thể đã tạo phiếu `T-0001` rồi mất kết nối trước khi client thấy kết quả. Nếu client thử lại một cách mù quáng, nó có thể tạo thêm `T-0002`.

Bài này chỉ cách nhận ra kết quả chưa rõ đó, giữ một định danh ổn định cho hành động dự định, và kiểm tra hệ thống phiếu trước khi thử lại. Bài tập Python đi kèm chạy trên máy bằng thư viện chuẩn và SQLite.

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian:** 60–120 phút, chưa tính thiết lập và tải xuống.
Nhánh tự chọn này tiếp nối [Thực hành tốt nhất khi phát triển MCP](../README.md); hãy làm xong phần tra cứu tài liệu của bài đó trước. Bạn nên đọc được Python, chạy được lệnh và nhận biết được công cụ MCP cùng đối tượng JSON. Không cần tài khoản đám mây hay API key của mô hình.

## Mục tiêu bài học

Học xong bài này, bạn sẽ:

- Giải thích vì sao mất phản hồi không chứng minh thao tác ghi thất bại.
- Phân biệt khóa thao tác với ID yêu cầu, ID tác vụ và ID phiếu.
- Dùng các bài kiểm thử có sẵn để so thử lại mù quáng với thử lại có bảo vệ.
- Quyết định khi nào cần đối soát kết quả và khi nào nên dừng thay vì thử lại.
- Phân biệt cách khôi phục của giao thức (tác vụ, đăng ký nhận thông báo, tiến độ) với cách khôi phục do bạn tự viết.

## Vì sao hết thời gian chờ nghĩa là "chưa rõ kết quả"

Giả sử client gọi `create_support_ticket` với khóa thao tác `op-login-ticket-0001`. Khóa thao tác (operation key) là định danh ổn định cho một hành động dự định, được dùng lại nếu phải thử lại hành động đó:

```mermaid
sequenceDiagram
    participant Client
    participant Tool as MCP tool
    participant Store as Operation store
    participant Tickets as Ticket system

    Client->>Tool: Create (op-login-ticket-0001)
    Tool->>Store: Claim key
    Store-->>Tool: Claimed
    Tool->>Tickets: Create ticket
    Tickets-->>Tool: Committed T-0001
    Tool--xClient: Reply lost
    Client->>Tool: Retry same key
    Tool->>Store: Read claim
    Tool->>Tickets: Find by key
    Tickets-->>Tool: Found T-0001
    Tool->>Store: Save verified result
    Tool-->>Client: Return T-0001
```

Kết nối hỏng sau khi phiếu đã được ghi nhưng trước khi kết quả đến nơi. Client chỉ biết là thiếu phản hồi, không biết phiếu có thiếu không. Dùng lại khóa thao tác giúp công cụ tìm và trả `T-0001` thay vì tạo `T-0002`.

## Thành phần hỗ trợ độ tin cậy làm gì

Thành phần hỗ trợ độ tin cậy (reliability sidecar) là mã ứng dụng giữ trạng thái khôi phục quanh một công cụ. Nó có thể là thư viện, middleware, dịch vụ dùng cơ sở dữ liệu, hoặc chỉ là một phần của mã công cụ. Nó không nhất thiết là tiến trình riêng, và không phải tính năng của giao thức MCP.

Nó có bốn việc:

1. lưu hành động dự định trước khi gọi hệ thống bên ngoài;
2. chỉ cho một worker giữ hành động đó;
3. nhớ đủ trạng thái để khôi phục sau sự cố; và
4. kiểm tra hệ thống bên ngoài khi kết quả chưa rõ.

Trong MCP `2026-07-28`, giao thức không có phiên, nên khóa thao tác là một đối số công cụ thông thường, đi kèm trạng thái bền vững của ứng dụng. Mẫu này cũng dùng được với các phiên bản MCP trước.

## Bốn loại ID cho bốn vấn đề khác nhau

Các định danh này có liên quan nhưng không thay thế nhau:

| Định danh | Xác định điều gì | Giữ nguyên khi thử lại? |
| --- | --- | --- |
| ID JSON-RPC | Một yêu cầu và phản hồi | Không; dùng ID yêu cầu mới |
| ID tác vụ MCP | Một tác vụ chạy lâu | Có; giữ để hỏi trạng thái |
| Khóa thao tác | Một hành động dự định | Có; dùng lại cho hành động đó |
| ID phiếu | Kết quả đã lưu | Có; trả về sau khi kiểm chứng |

Thông báo tiến độ và ngữ cảnh trace giúp bạn quan sát yêu cầu. Hủy là đề nghị dừng công việc. Không thứ nào trong số đó ngăn phiếu trùng.

## Xây lớp bảo vệ

Tạo khóa thao tác trước lời gọi công cụ đầu tiên và lưu cùng quy trình. Mọi lần thử tạo cùng một phiếu dự định đều dùng cùng khóa:

```json
{
  "operation_key": "op-login-ticket-0001",
  "title": "Cannot sign in"
}
```

Phiếu dự định khác thì có khóa mới. Trong hệ thống thật, hãy tạo giá trị không mang ý nghĩa, không đoán được, thay vì đưa dữ liệu khách hàng vào khóa.

Dưới đây là định nghĩa công cụ MCP đề xuất cho bộ chuyển đổi bọc quanh mã hỗ trợ. Bài tập bên dưới gọi các phương thức Python thông thường: nó không đăng ký định nghĩa này, không kiểm tra các lược đồ này và không cung cấp MCP endpoint.

```json
{
  "name": "create_support_ticket",
  "title": "Create support ticket",
  "description": "Creates or recovers one support ticket for an operation key.",
  "inputSchema": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "type": "object",
    "properties": {
      "operation_key": {
        "type": "string",
        "minLength": 16,
        "maxLength": 128,
        "description": "Stable key reused for the same intended action."
      },
      "title": {
        "type": "string",
        "minLength": 1,
        "maxLength": 200
      }
    },
    "required": ["operation_key", "title"],
    "additionalProperties": false
  },
  "outputSchema": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "type": "object",
    "properties": {
      "ticket_id": {
        "type": "string"
      },
      "operation_key": {
        "type": "string"
      },
      "status": {
        "type": "string",
        "const": "verified"
      }
    },
    "required": ["ticket_id", "operation_key", "status"],
    "additionalProperties": false
  }
}
```

Danh tính bên gọi đã xác thực đến từ ngữ cảnh server, không từ đầu vào do mô hình cung cấp. Giới hạn mỗi thao tác đã lưu theo:

- bên gọi, tenant hoặc tài khoản dịch vụ đó;
- tên và phiên bản công cụ; và
- hash của các đầu vào đã chuẩn hóa quyết định hành động bên ngoài.

Hash đầu vào trả lời một câu hỏi đơn giản: "Lần thử lại này có đòi đúng phiếu đó không?" Nếu khóa đã thuộc về một tiêu đề khác, từ chối lời gọi. Trả kết quả cũ cho đầu vào đã đổi sẽ che giấu lỗi giao ước.

Lưu việc giữ chỗ bằng một thao tác cơ sở dữ liệu nguyên tử. "Nguyên tử" nghĩa là hai worker không thể cùng thấy bản ghi trống rồi cùng trở thành chủ. Khóa trong một tiến trình là không đủ khi lần thử lại có thể đến server khác.

Quy trình tạo khóa khi hành động còn ở trạng thái `planned`. Sau đó ví dụ lưu các trạng thái:

- `claimed`: một worker đã giữ thao tác;
- `completed`: hệ thống phiếu đã trả kết quả; và
- `verified`: việc đọc từ hệ thống phiếu xác nhận kết quả.

Sự cố có thể để trạng thái ở `claimed` dù phiếu đã được tạo. Hãy coi mọi lần giữ chỗ chưa kết thúc là chưa rõ, cho đến khi có bằng chứng bên ngoài. Đừng cho rằng `claimed` nghĩa là "chưa có gì xảy ra".

## Khôi phục trước khi thử lại

Khi lời gọi công cụ thất bại, xác định điều đã biết trước khi gửi thêm thao tác ghi ra ngoài:

```mermaid
flowchart TD
    A[Tool call failed] --> B{Before the external call?}
    B -- Yes --> C[Fix the cause; retry only when appropriate]
    B -- No or unsure --> D[Check the ticket system]
    D --> E{What was found?}
    E -- One match --> F[Verify and return it]
    E -- Proven absent --> G{Is another attempt safe?}
    G -- Yes --> H[Retry with the same key]
    G -- No --> I[Stop for review]
    E -- Unknown/conflict --> I
```

Lỗi kiểm tra dữ liệu xảy ra trước khi gọi API phiếu là lỗi đã biết. Đừng thử lại cùng đầu vào sai: hãy sửa trước. Nếu việc sửa làm đổi phiếu dự định, tạo khóa mới cho hành động mới đó.

Nếu yêu cầu có thể đã đến hệ thống phiếu, hãy đối soát trước. Đối soát là so lần giữ chỗ đã lưu với bản ghi phiếu gốc. Trả phiếu có sẵn khi tìm thấy đúng một bản ghi khớp. Chỉ thử lại khi chắc chắn không có phiếu và giao ước của hệ thống phía sau cho phép thử thêm một cách an toàn.

"Không tìm thấy" không phải lúc nào cũng là kết luận. Nhà cung cấp có chức năng tìm kiếm cập nhật trễ có thể cần chờ một khoảng có giới hạn rồi kiểm tra lại. Nếu hệ thống không tìm kiếm được, cho kết quả mâu thuẫn hoặc không loại trùng an toàn được, hãy dừng và báo `outcome unknown`. Dừng ở đây đôi khi gọi là "đóng khi lỗi" (failing closed): quy trình không chịu đoán.

## Bằng chứng, Tasks và hủy

Phản hồi công cụ cho biết công cụ báo gì. Điểm đánh dấu đã lưu cho biết quy trình ghi nhận gì. Bằng chứng mạnh nhất đến từ hệ thống sở hữu kết quả: trong ví dụ này là lần đọc từ hệ thống phiếu, tìm thấy đúng một phiếu khớp.

Chọn mức bằng chứng theo rủi ro. ID thông điệp của nhà cung cấp có thể đủ cho một thông báo ít rủi ro. Thanh toán, triển khai và hành động phá hủy có thể cần trạng thái từ nhà cung cấp, sổ cái hoặc người xem xét.

Phần mở rộng Tasks của MCP bổ sung cho mẫu này khi công việc chạy lâu. ID tác vụ cho phép client hỏi tiếp sau khi mất kết nối, nhưng không xác định hay loại trùng chính phiếu đó. Khi dùng Tasks, các định danh nối với nhau như sau:

```text
operation key -> Task ID -> ticket ID -> verification evidence
```

Hủy là hợp tác, không phải hoàn tác. Phiếu vẫn có thể được tạo sau khi việc hủy được xác nhận, nên kết quả chưa rõ vẫn cần đối soát.

## Khôi phục theo từng cách chờ

Thành phần hỗ trợ trả lời một câu hỏi: thao tác ghi của tôi đã xảy ra chưa? MCP 2026-07-28 cho client ba cách khác để chờ công việc, mỗi cách lỗi theo kiểu khác nhau. Không cách nào trả lời thay câu hỏi đó:

| Mẫu | Cơ chế MCP | Luồng được dùng | Ai bắt đầu | Khi lỗi thì sao | Client làm gì tiếp | Bài thực hành |
| --- | --- | --- | --- | --- | --- | --- |
| **Hỏi lại sau** | Phần mở rộng Tasks, `io.modelcontextprotocol/tasks`: phần mở rộng Beta phải bật, không thuộc lõi. Lời gọi trả ID tác vụ để hỏi bằng `tasks/get`. | Không giữ luồng nào mở. Mỗi lần hỏi là một yêu cầu riêng. | Client khai báo phần mở rộng. Server quyết định theo từng yêu cầu có trả tác vụ không. | `tasks/cancel` được xác nhận trong khi tác vụ vẫn `working`. | Giữ ID tác vụ cạnh khóa thao tác. Sau khi hủy, đối soát trước khi ghi lại. | [Bài Tasks](../../05-AdvancedTopics/mcp-tasks/README.md#run-the-lab) |
| **Báo khi danh mục thay đổi** | `subscriptions/listen` trong lõi. | Luồng phản hồi lâu dài của yêu cầu listen. | Client, bằng cách nêu loại thông báo nó muốn. | Luồng kết thúc không có kết quả. Thay đổi lúc mất kết nối không được phát lại. | Đăng ký lại với ID yêu cầu mới, rồi đọc lại bản ghi mình phụ thuộc. | [Bài đăng ký nhận thông báo](../../03-GettingStarted/19-subscriptions/README.md#handle-every-way-a-stream-ends) |
| **Cho biết yêu cầu này đến đâu** | `notifications/progress` trong lõi, theo `progressToken` của yêu cầu. | Luồng phản hồi của yêu cầu đó. | Client, bằng cách gửi `progressToken`. Server chọn có báo hay không. | Mất phản hồi sau khi thao tác ghi đã chạy. | Gửi yêu cầu mới với ID yêu cầu mới và **cùng** khóa thao tác. | [Bài đăng ký nhận thông báo](../../03-GettingStarted/19-subscriptions/README.md#retry-a-lost-write-without-duplicating-it) |

Tách rõ hai lớp:

- **Cơ chế của giao thức** quyết định bạn dùng yêu cầu, luồng hay mã nào tiếp theo. Phản hồi đã mất không tiếp nối được: luồng phản hồi bị đứt làm mất yêu cầu đang chạy, và client **PHẢI** (MUST) gửi lại dưới dạng yêu cầu mới với ID mới ([nhật ký thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog#major-changes)). Để tiếp tục nhận thay đổi sau khi luồng listen đứt, bạn mở luồng mới; còn ID tác vụ cho phép bạn hỏi lại.
- **Khôi phục ở phía ứng dụng** là kinh nghiệm kỹ thuật: khóa thao tác, giữ chỗ nguyên tử, đối soát với hệ thống gốc và dừng khi chưa rõ kết quả. Chỉ lớp này ngăn lần thử lại tạo `T-0002`. Nó chạy trong mã của bạn, dù giao thức làm gì.

Các bản ghi dưới đây đến từ lần chạy thật của các bài thực hành qua kênh truyền trong bộ nhớ, nên không thể hiện mất mạng thật. [Bài streaming thời gian thực](../../05-AdvancedTopics/mcp-realtimestreaming/README.md#ask-again-later-tell-me-when-it-changes-or-tell-me-how-its-going) trình bày đầy đủ từng bản, kèm lệnh thu và kiểm tra. Mỗi đoạn trích có một dòng cho mỗi thông điệp: `->` là client đến server, `<-` là server đến client, `XX` là phản hồi bị bộ chuyển tiếp thử nghiệm bỏ đi, và `#` là điều ứng dụng client thấy. Đoạn trích bỏ `jsonrpc`, siêu dữ liệu yêu cầu và một số trường kết quả; bài kia liệt kê mọi phần bị bỏ.

### Xác nhận hủy không phải hoàn tác

Từ [tasks-ask-again-later.json](../../../../05-AdvancedTopics/mcp-realtimestreaming/traces/tasks-ask-again-later.json), trong đó `<taskId>` thay cho một ID ngẫu nhiên:

```text
alice -> {"id":3,"method":"tasks/cancel","params":{"taskId":"<taskId>"}}
alice <- {"id":3,"result":{"resultType":"complete"}}
alice -> {"id":4,"method":"tasks/get","params":{"taskId":"<taskId>"}}
alice <- {"id":4,"result":{"resultType":"complete","taskId":"<taskId>","status":"working","statusMessage":"Gathering sources.","pollIntervalMs":250}}
```

**Cho thấy gì:** server đã xác nhận hủy, và lần hỏi kế tiếp vẫn cho thấy `working`. [Đặc tả Tasks](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#task-cancellation) nói trạng thái **CÓ THỂ** (MAY) vẫn là `working` (hoặc trạng thái chưa kết thúc khác) sau khi xác nhận, và **CÓ THỂ** (MAY) cuối cùng kết thúc ở trạng thái khác `cancelled` nếu công việc xong trước khi việc hủy có hiệu lực. Nếu công việc đó là ghi phiếu, bạn vẫn phải đối soát.

### Thay đổi đã lỡ không được phát lại

Từ [subscriptions-catalog-changes.json](../../../../05-AdvancedTopics/mcp-realtimestreaming/traces/subscriptions-catalog-changes.json), sau khi luồng listen `listen-1` của kết nối `A` bị đứt:

```text
writer -> {"id":1,"method":"tools/call","params":{"name":"add_task","arguments":{"title":"Missed during disconnect"}}}
B      -> {"id":"listen-2","method":"subscriptions/listen","params":{"notifications":{"resourceSubscriptions":["board://tasks"]}}}
B      <- {"method":"notifications/subscriptions/acknowledged","params":{"_meta":{"io.modelcontextprotocol/subscriptionId":"listen-2"},"notifications":{"resourceSubscriptions":["board://tasks"]}}}
B      -> {"id":1,"method":"resources/read","params":{"uri":"board://tasks"}}
B      <- {"id":1,"result":{"contents":[{"text":"{\"revision\": 1, \"tasks\": [\"Missed during disconnect\"]}"}],"resultType":"complete"}}
B      #  app sees no events before the graceful close
```

**Cho thấy gì:** luồng mới có ID mới và xác nhận mới, nhưng thao tác ghi xảy ra khi không có luồng nào mở chỉ thấy được qua việc đọc. Hãy coi thông báo là gợi ý để đọc hệ thống gốc, không phải nhật ký thay đổi.

### Mất phản hồi thì cần cùng khóa thao tác

Từ [progress-request-status.json](../../../../05-AdvancedTopics/mcp-realtimestreaming/traces/progress-request-status.json), trong đó bộ chuyển tiếp thử nghiệm bỏ phản hồi của một lần `add_task` có khóa:

```text
C -> {"id":3,"method":"tools/call","params":{"name":"add_task","arguments":{"title":"Ship","operation_key":"op-ship-0001"}}}
C <- {"method":"notifications/resources/updated","params":{"_meta":{"io.modelcontextprotocol/subscriptionId":"listen-1"},"uri":"board://tasks"}}
C XX {"id":3,"result":{"content":[{"text":"Added task 3: Ship"}],"resultType":"complete"}}
C #  app sees MCPError -32001: Request 'tools/call' timed out
C -> {"method":"notifications/cancelled","params":{"requestId":3,"reason":"timed out after 1s"}}
C -> {"id":4,"method":"tools/call","params":{"name":"add_task","arguments":{"title":"Ship","operation_key":"op-ship-0001"}}}
C <- {"id":4,"result":{"content":[{"text":"Already applied: Added task 3: Ship"}],"resultType":"complete"}}
```

**Cho thấy gì:** đây chính là câu chuyện `T-0001` bằng thông điệp MCP thật. Thao tác ghi đã chạy trước khi mất phản hồi. Lần thử lại là yêu cầu mới (ID 4) với cùng khóa thao tác, nên server trả kết quả ban đầu thay vì thêm công việc thứ hai. `-32001` là mã hết thời gian chờ của chính Python SDK, không phải lỗi của đặc tả.

## Chạy bài tập gây lỗi có chủ đích

Ví dụ dùng hai tệp SQLite: một đại diện cho kho thao tác, một cho hệ thống phiếu bên ngoài. Không có giao dịch nào bao trùm cả hai. Lỗi được gây ra sau khi phiếu đã ghi nhưng trước khi thành phần hỗ trợ ghi nhận hoàn tất.

Phương thức Python gọi trực tiếp nhận `caller_id` thay cho ngữ cảnh server đã xác thực. Đừng thêm `caller_id` vào lược đồ đầu vào MCP do mô hình kiểm soát.

Hãy dự đoán kết quả trước khi chạy kiểm thử:

| Cách làm | Kết quả sau khi thử lại | Số phiếu |
| --- | --- | --- |
| Thử lại mù quáng | Tạo `T-0002` sau khi mất phản hồi của `T-0001` | 2 |
| Thử lại có bảo vệ | Tìm và trả `T-0001` | 1 |

Cài Python 3.13 có module chuẩn `sqlite3`. Từ thư mục gốc của kho mã, chạy:

```bash
cd 08-BestPractices/reliability-sidecars/python
python -m unittest discover -p "test_*.py" -v
```

Trên Windows, các lệnh này chạy được trong PowerShell; nếu cần, thay `python` bằng `py -3.13`. Lệnh kết thúc bằng `Ran 6 tests` và `OK`. Nó tạo tệp SQLite tạm và xóa sau khi kiểm thử.

Nếu không tìm thấy Python, cài Python 3.13 và mở lại terminal. Nếu báo `No module named 'sqlite3'`, dùng bản Python có SQLite. Nếu không thấy bài kiểm thử nào, kiểm tra thư mục hiện tại là `08-BestPractices/reliability-sidecars/python` rồi chạy lại.

Sáu bài kiểm thử cho thấy:

1. thử lại mù quáng tạo bản trùng;
2. mất phản hồi cộng khởi động lại vẫn khôi phục được một phiếu từ lần giữ chỗ bền vững;
3. thử lại đã kiểm chứng dùng lại kết quả đã lưu;
4. đầu vào thay đổi hoặc bằng chứng bên ngoài mâu thuẫn bị từ chối;
5. lần giữ chỗ có sẵn mà không có bằng chứng bên ngoài thì dừng an toàn; và
6. giữ chỗ đồng thời chỉ nhận một chủ mà không làm lùi kết quả đã kiểm chứng.

Mở mã nguồn:

- [Bản triển khai Python](../../../../08-BestPractices/reliability-sidecars/python/reliability_sidecar.py)
- [Các bài kiểm thử](../../../../08-BestPractices/reliability-sidecars/python/test_reliability_sidecar.py)

Theo dõi `test_guarded_retry_reconciles_after_response_loss` trong tệp kiểm thử: tìm chỗ lời gọi đầu mất phản hồi, chỗ thành phần đã khởi động lại dùng lại khóa, và các xác nhận về số phiếu cùng trạng thái cuối. So nó với `test_naive_retry_repeats_a_committed_effect`. Sau đó giải thích vì sao khóa mới cho cùng hành động sẽ làm hỏng lớp bảo vệ.

Đối chiếu: lời gọi đầu để lại bản ghi `claimed` bền vững sau khi phiếu được tạo. Thành phần khởi động lại tìm thấy phiếu bằng cùng khóa, trả `T-0001` và ghi `verified`; số phiếu vẫn là một. Khóa mới xác định một thao tác khác và không khôi phục được lần giữ chỗ đó.

Giờ theo dõi `test_existing_claim_without_evidence_does_not_repeat_effect` và `test_same_key_with_different_input_is_rejected`. Với mỗi bài, ghi lại trạng thái đã lưu hoặc đầu vào thay đổi, ngoại lệ được ném và có tạo phiếu thứ hai không. So với các xác nhận trong mã: lần giữ chỗ chưa rõ ném `OperationInProgress`, đầu vào thay đổi ném `OperationKeyConflict`, và cả hai trường hợp đều không cho phép tạo thêm phiếu. Bài về xung đột còn kiểm tra bằng chứng bên ngoài không khớp ném `ReconciliationConflict`.

Cuối cùng, phác thảo cách thao tác ghi của chính bạn có thể tra bản ghi ở hệ thống đích bằng khóa thao tác. Nếu hệ thống đích không xác định được đã ghi hành động chưa, hãy mô tả cách bạn báo kết quả chưa rõ cho người vận hành thay vì đoán.

Ví dụ cố ý không có thời hạn cho lần giữ chỗ bị bỏ dở. Chính sách tiếp quản trong hệ thống thật cần thời hạn giữ, chuyển quyền sở hữu nguyên tử và một lần kiểm tra bên ngoài nữa trước khi thực hiện.

## Bản triển khai tự chọn từ cộng đồng

Agent Enhancer Utilities là một bản triển khai của cộng đồng cho mẫu cấp ứng dụng này. Bộ lập kế hoạch của nó chọn cách khôi phục, còn điểm đánh dấu ghi trạng thái giữ chỗ và kết quả chưa rõ. Công cụ nghiệp vụ hoặc MCP server vẫn thực hiện và kiểm chứng hành động thật. Dịch vụ này không thuộc đặc tả MCP và không bắt buộc cho bài học.

| Khái niệm trong bài | Thành phần Agent Enhancer | Giới hạn quan trọng |
| --- | --- | --- |
| Kế hoạch khôi phục | `workflow-guard-planner` | Không gọi công cụ nghiệp vụ |
| Giữ chỗ và khôi phục | `workflow-checkpoint` | `external_proof` luôn là `false` |
| Gọi lại chính xác | `lab.invoke_tool` | Dùng khóa chống lặp riêng |
| Kiểm chứng hành động thật | Tìm/đọc lại ở hệ thống đích | MCP nghiệp vụ chịu trách nhiệm |

Để gọi lại chính xác một lời gọi, `lab.invoke_tool` nhận `idempotency_key` ở lớp ngoài. Khóa đó xác định lời gọi đến thành phần hỗ trợ; nó không phải `operation_key` nghiệp vụ dùng cho phiếu.

Giao ước công khai đã gắn thẻ và một ví dụ tự chọn có dùng mạng:

- [Giao ước thành phần hỗ trợ độ tin cậy v1](https://github.com/artiehinz/Agent-Enhancer-Utilities/blob/v1.6.0/docs/RELIABILITY_SIDECAR_CONTRACT_V1.md)
- [Ví dụ bộ lập kế hoạch và nghiệp vụ giả lập](https://github.com/artiehinz/Agent-Enhancer-Utilities/tree/v1.6.0/examples/reliability-sidecar)

Các liên kết này minh họa mẫu ứng dụng. Chúng không khẳng định dịch vụ tuân thủ MCP `2026-07-28`, và trạng thái điểm đánh dấu không bao giờ được tính là bằng chứng bên ngoài về phiếu.

## Danh sách kiểm tra cho hệ thống thật

- [ ] Tạo và lưu khóa thao tác trước lần thử đầu tiên ra bên ngoài.
- [ ] Gắn khóa với bên gọi, phiên bản công cụ và hash đầu vào đã chuẩn hóa.
- [ ] Từ chối đầu vào thay đổi dưới khóa đã có.
- [ ] Chỉ nhận một chủ, bằng thao tác nguyên tử trên kho dùng chung.
- [ ] Chuyển khóa cho nhà cung cấp phía sau khi họ hỗ trợ chống lặp.
- [ ] Đối soát kết quả chưa rõ trước khi ghi lần nữa.
- [ ] Giữ kết quả đã kiểm chứng và bằng chứng trong suốt thời gian có thể thử lại.
- [ ] Dừng để người xem xét khi không xác định được kết quả bên ngoài một cách an toàn.

## Tóm tắt và bước tiếp theo

Hết thời gian chờ khiến kết quả của thao tác ghi trở nên chưa rõ. Giữ khóa thao tác ổn định, kiểm tra bản ghi ở hệ thống đích, và dừng nếu thiếu bằng chứng hoặc bằng chứng mâu thuẫn. Ví dụ trên máy minh họa việc khôi phục ở ứng dụng, không phải MCP endpoint hay bản triển khai hoàn chỉnh cho hệ thống thật.

Bài trước: [Thực hành tốt nhất khi phát triển MCP](../README.md).
Bài tiếp theo: [Nghiên cứu tình huống](../../09-CaseStudy/README.md).

## Tài liệu tham khảo

- [Đặc tả MCP `2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28)
- [Hướng dẫn về công cụ trong MCP `2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
- [Phần mở rộng Tasks của MCP](https://modelcontextprotocol.io/extensions/tasks/overview)
- [Đăng ký nhận thông báo trong MCP `2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions)
- [Hủy trong MCP `2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/cancellation)
- [Nhật ký thay đổi MCP `2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [Đặc tả JSON-RPC 2.0](https://www.jsonrpc.org/specification)
