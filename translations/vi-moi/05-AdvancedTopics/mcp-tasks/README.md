# Phần mở rộng Tasks: trả về tác vụ, không phải lời hứa

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Một số lời gọi công cụ lâu hơn thời gian client nên chờ. Với phần mở rộng Tasks, server có thể trả lời `tools/call` bằng một mã tác vụ thay vì kết quả. Client lưu mã đó, ngắt kết nối rồi hỏi lại sau, kể cả sau khi khởi động lại.

Hãy hình dung tác vụ như vé gửi áo khoác. Bạn đưa áo và nhận vé thay vì đứng chờ ở quầy. Bạn có thể đi, quay lại chỉ với tấm vé và hỏi áo đã sẵn sàng chưa. Nhưng vé không chứng minh áo là của bạn, nên nhân viên vẫn kiểm tra bạn là ai.

> [!IMPORTANT]
> Tasks là **phần mở rộng** chính thức của MCP, không thuộc giao thức lõi. [Trang tổng quan phần mở rộng](https://modelcontextprotocol.io/extensions/overview) xếp nó ở **Beta**, đang trên đường vào phần lõi (kiểm tra ngày 2026-12-04; trang đó không ghi ngày của giai đoạn). Client và server chỉ dùng sau khi đã thỏa thuận. Python SDK 2.3.0 chưa có sẵn phần triển khai Tasks. Các kiểu tác vụ duy nhất của nó là bản thử nghiệm cũ 2025-11-25. Bài này tự triển khai giao ước của phần mở rộng, dùng các điểm mở rộng của SDK: `Extension` và `MethodBinding` ở server, `ClientExtension` và `ResultClaim` ở client.

## Mục tiêu bài học

- Khai báo hỗ trợ `io.modelcontextprotocol/tasks` ở từng yêu cầu, và chỉ ra rằng server không bao giờ dùng Tasks với client không khai báo.
- Xử lý cả hai dạng kết quả từ một công cụ: `CallToolResult` trả ngay và `CreateTaskResult` có `resultType: "task"`.
- Lưu mã tác vụ, khởi động lại cả client và server, rồi hỏi cùng mã đó bằng `tasks/get` đến khi hoàn tất.
- Tuân theo `pollIntervalMs` mà server gợi ý, và dùng cách giãn thời gian có độ lệch ngẫu nhiên khi server không gợi ý.
- Trả lời yêu cầu thông tin giữa chừng của tác vụ bằng `tasks/update`.
- Đọc kết quả và lỗi cuối cùng, và coi `tasks/cancel` là đề nghị chứ không phải bảo đảm.
- Từ chối mã tác vụ khi bên gọi khác dùng.
- Áp dụng quy tắc thỏa thuận phần mở rộng chung trong SEP-2133 cho mọi phần mở rộng, không riêng Tasks.

## Chuẩn bị

Học xong [yêu cầu không lưu trạng thái](../../03-GettingStarted/17-stateless-core/README.md), [yêu cầu nhiều lượt](../../03-GettingStarted/18-multi-round-trip/README.md) và [các tính năng giao thức nâng cao](../mcp-protocol-features/README.md). Bài về yêu cầu nhiều lượt giải thích `inputRequests` và `inputResponses`, vốn được Tasks dùng lại.

| Ngôn ngữ | Runtime | SDK cố định | Hướng dẫn |
| --- | --- | --- | --- |
| Python | Python 3.13.17 | `mcp==2.3.0` | [Lời giải Python](solution/python/README.md) |

Không cần tài nguyên đám mây hay thông tin xác thực mô hình. Demo dùng kênh stdio. Kiểm thử còn chạy server qua Streamable HTTP trong bộ nhớ, với hai bên gọi mẫu. Dự kiến mất khoảng 60 đến 75 phút.

## Khi nào dùng tác vụ

Vài tính năng MCP xử lý chuyện "việc này mất thời gian". Chúng trả lời những câu hỏi khác nhau.

| Cơ chế | Câu hỏi nó trả lời | Kéo dài bao lâu |
| --- | --- | --- |
| Thông báo tiến độ | "Yêu cầu này đến đâu rồi?" | Chỉ khi luồng phản hồi của yêu cầu còn mở. Xem [các tính năng giao thức nâng cao](../mcp-protocol-features/README.md#progress-and-cancellation). |
| Đăng ký nhận thông báo | "Báo cho tôi khi danh mục thay đổi." | Chỉ khi luồng `subscriptions/listen` còn mở. Xem [đăng ký nhận thông báo](../../03-GettingStarted/19-subscriptions/README.md). |
| Tasks | "Tôi sẽ hỏi lại sau." | Server giữ trạng thái tác vụ, nên nó tồn tại qua việc mất kết nối, cho đến khi hết TTL. |
| Khóa chống lặp hoặc khóa thao tác | "Bạn đã làm việc này chưa?" | Chừng nào ứng dụng còn lưu. Đây là lựa chọn thiết kế của ứng dụng, không phải tính năng MCP. |

Khóa chống lặp ngăn lời gọi được thử lại gây tác dụng phụ lần nữa. ID công việc mà công cụ trả dưới dạng văn bản chỉ là nội dung của kết quả thông thường. Trong cả hai trường hợp, MCP client chung không hỏi được kết quả, và server không bao giờ trả `resultType: "task"`. Với Tasks, chính giao thức định nghĩa mã tác vụ, phương thức hỏi, cách trao đổi thông tin và các trạng thái cuối, nên mọi client hỗ trợ phần mở rộng đều theo dõi được tác vụ.

## Thỏa thuận phần mở rộng

Mọi phần mở rộng đều theo cùng quy tắc. [Trang về phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#extension-negotiation) nói:

- Định danh phần mở rộng **PHẢI** (MUST) theo quy tắc đặt tên khóa `_meta`, có tiền tố bắt buộc. Định danh chỉ có `tasks` là không hợp lệ.
- Nếu một bên hỗ trợ phần mở rộng còn bên kia không, bên hỗ trợ **PHẢI** (MUST) quay về hành vi giao thức lõi hoặc từ chối yêu cầu bằng lỗi phù hợp.
- Phần mở rộng **NÊN** (SHOULD) ghi rõ cách lùi dự kiến.

[SEP-2133](https://modelcontextprotocol.io/seps/2133-extensions) bổ sung rằng tiền tố nhà cung cấp **NÊN** (SHOULD) là tên miền viết ngược, như `io.modelcontextprotocol` hoặc `com.example`. Phần mở rộng chính thức dùng tiền tố `io.modelcontextprotocol`.

Trong 2026-07-28 không có bắt tay, nên việc thỏa thuận diễn ra ở mỗi yêu cầu. Client khai báo phần mở rộng trong `_meta` của yêu cầu:

```json
"_meta": {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientCapabilities": {
    "extensions": { "io.modelcontextprotocol/tasks": {} }
  }
}
```

Server công bố cùng định danh trong `capabilities.extensions` của kết quả `server/discover`. Giá trị `{}` nghĩa là "có hỗ trợ, không có thiết lập".

Bài này quy định cách lùi như sau:

| Client không khai báo Tasks mà gọi... | Server... | Lý do |
| --- | --- | --- |
| `generate_report` | Chạy báo cáo đồng bộ và trả kết quả hoàn chỉnh thông thường. | Quay về hành vi lõi vẫn chạy được, nên server lùi nhẹ nhàng. |
| `generate_report` với `require_approval: true` | Trả lỗi `-32021` kèm `data.requiredCapabilities.extensions`. | Phê duyệt giữa chừng cần tác vụ, nên server phải từ chối. |
| `tasks/get`, `tasks/update` hoặc `tasks/cancel` | Trả lỗi `-32021`. | Đặc tả Tasks yêu cầu vậy với client không khai báo phần mở rộng. |

SDK cũng bắt buộc quy tắc tiền tố. Định nghĩa lớp con của `Extension` với định danh không có tiền tố sẽ ném `TypeError` ngay khi Python đọc lớp.

## Tác vụ hoạt động thế nào

```mermaid
sequenceDiagram
    autonumber
    participant C1 as Client, first run
    participant S as Server
    participant DB as SQLite task store
    participant C2 as Client, after restart

    C1->>S: tools/call generate_report, _meta declares io.modelcontextprotocol/tasks
    S->>DB: Insert the task and its owner, then commit
    S-->>C1: resultType task, taskId, status working, pollIntervalMs 250
    C1->>C1: Save handle.json and exit
    C2->>S: tasks/get with taskId, Mcp-Name header set to taskId
    S->>DB: Load the task for this caller only
    S-->>C2: status input_required, inputRequests approval-1
    C2->>S: tasks/update with inputResponses approval-1
    S-->>C2: Empty acknowledgment
    C2->>S: tasks/get with taskId
    S-->>C2: status completed, result holds the CallToolResult
```

Tác vụ luôn ở một trong năm trạng thái.

| Trạng thái | Kết thúc | `tasks/get` có gì |
| --- | --- | --- |
| `working` | Chưa | `pollIntervalMs` khi server có gợi ý |
| `input_required` | Chưa | `inputRequests`, chứa mọi yêu cầu còn chờ |
| `completed` | Rồi | `result`, là kết quả của yêu cầu gốc, kể cả khi có `isError: true` |
| `failed` | Rồi | `error`, là lỗi JSON-RPC đã kết thúc tác vụ |
| `cancelled` | Rồi | Không có gì thêm |
<a id="run-the-lab"></a>


## Chạy bài thực hành

Thiết lập [lời giải Python](solution/python/README.md), rồi chạy từ `solution/python`:

```powershell
python -W error client.py
```

Client khởi động ba tiến trình server riêng qua stdio. Cả ba dùng cùng một tệp SQLite. Bạn thấy kết quả như sau:

```text
1. Call without opting in to Tasks
2. Call with Tasks, save the handle, and disconnect
3. New client and new server process resume from the saved handle
  input requested (approval-1): Publish the report on 'quarterly incidents'? -> approve
{
  "protocolVersion": "2026-07-28",
  "withoutExtension": {
    "resultType": "complete",
    "text": "Report on quarterly incidents: 3 findings, 0 blockers."
  },
  "approvalWithoutExtension": {
    "code": -32021,
    "message": "Client did not declare required extension 'io.modelcontextprotocol/tasks'"
  },
  "handle": {
    "resultType": "task",
    "status": "working"
  },
  "resumed": {
    "status": "completed",
    "text": "Report on quarterly incidents: 3 findings, 0 blockers."
  }
}
```

| Kết quả | Cho thấy gì |
| --- | --- |
| `protocolVersion` | Client và server dùng 2026-07-28. |
| `withoutExtension` | Khi không khai báo, cùng công cụ đó trả kết quả thông thường. Không có tác vụ nào được tạo. |
| `approvalWithoutExtension` | Lời gọi không thể hoàn tất nếu thiếu tác vụ bị từ chối bằng `-32021`. |
| `handle` | Khi đã khai báo, server trả mã tác vụ. Client lưu nó rồi ngắt kết nối. |
| `input requested` | Client mới, nói chuyện với tiến trình server mới, hỏi bằng mã đã lưu và thấy tác vụ cần phê duyệt. |
| `resumed` | Sau khi phê duyệt, tác vụ hoàn tất với cùng nội dung báo cáo. |

### Đọc bản ghi trao đổi

Một lần chạy qua Streamable HTTP được lưu trong [`fixtures/wire-trace-2026-07-28.json`](../../../../05-AdvancedTopics/mcp-tasks/solution/python/fixtures/wire-trace-2026-07-28.json). Nó có tám lượt trao đổi: `server/discover`, `tools/call` trả về tác vụ, bốn lần hỏi `tasks/get`, một `tasks/update` và `tasks/get` cuối. Mỗi yêu cầu mang `io.modelcontextprotocol/protocolVersion: 2026-07-28` trong `_meta`. ID tác vụ được thay bằng `<taskId>`. Đây là lần hỏi phát hiện tác vụ đang chờ thông tin:

```json
{
  "request": {
    "headers": {
      "mcp-protocol-version": "2026-07-28",
      "mcp-method": "tasks/get",
      "mcp-name": "<taskId>"
    },
    "body": {
      "jsonrpc": "2.0",
      "id": 6,
      "method": "tasks/get",
      "params": {
        "taskId": "<taskId>",
        "_meta": {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientInfo": { "name": "mcp", "version": "0.1.0" },
          "io.modelcontextprotocol/clientCapabilities": {
            "extensions": { "io.modelcontextprotocol/tasks": {} }
          }
        }
      }
    }
  },
  "response": {
    "status": 200,
    "body": {
      "jsonrpc": "2.0",
      "id": 6,
      "result": {
        "resultType": "complete",
        "taskId": "<taskId>",
        "status": "input_required",
        "statusMessage": "Waiting for approval to publish.",
        "pollIntervalMs": 1000,
        "inputRequests": {
          "approval-1": {
            "method": "elicitation/create",
            "params": { "mode": "form", "message": "Publish the report on 'quarterly incidents'?" }
          }
        }
      }
    }
  }
}
```

Đoạn trích bỏ vài trường như `createdAt`, `ttlMs`, `requestedSchema` của elicitation và `_meta` của server. Lưu ý kết quả `tasks/get` dùng `resultType: "complete"`. Chỉ `CreateTaskResult` từ `tools/call` dùng `"task"`.

Để kiểm tra bản ghi đã commit, chạy `python -W error wire_trace.py --check` từ `solution/python`.

## Nắm các quy tắc

Các quy tắc sau lấy từ [đặc tả Tasks](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md), trừ khi bảng ghi khác. Từ khóa tiếng Anh khớp chính xác với đặc tả.

| Quy tắc | Từ khóa | Thấy ở đâu trong bài | Nguồn |
| --- | --- | --- | --- |
| Server trả `CreateTaskResult` cho client không khai báo phần mở rộng ở yêu cầu đó | **MUST NOT** (không được) | `intercept_tool_call` kiểm tra phần mở rộng đã khai báo trước tiên. | [Thỏa thuận khả năng][spec-negotiation] |
| Server tự quyết định trả `CreateTaskResult` theo từng yêu cầu | **MAY** (có thể) | `word_count` luôn trả lời ngay. `generate_report` trả tác vụ. | [Thỏa thuận khả năng][spec-negotiation] |
| Client đã khai báo sẵn sàng xử lý cả `CallToolResult` lẫn `CreateTaskResult` | **MUST** (phải) | `TasksClientExtension` nhận xử lý `resultType: "task"`. | [Thỏa thuận khả năng][spec-negotiation] |
| Server không thể phục vụ client chưa khai báo nếu thiếu tác vụ thì trả `-32021` và nêu tên phần mở rộng | **MUST** (phải) | `require_approval` khi không khai báo | [Thỏa thuận khả năng][spec-negotiation] |
| `resultType` là `"task"` trên `CreateTaskResult` và không bao giờ trên kết quả khác | **MUST**, **MUST NOT** | Mã tác vụ dùng `"task"`. Kết quả `tasks/*` dùng `"complete"`. | [Kết quả nhiều dạng][spec-polymorphic] |
| Server trả `CreateTaskResult` trước khi tác vụ được lưu bền vững | **MUST NOT** (không được) | Lệnh ghi SQLite được commit trước khi trả mã. | [Tạo tác vụ][spec-creation] |
| Client tuân theo `pollIntervalMs`, giá trị này có thể đổi trong lúc chạy | **SHOULD**, **MAY** | `TaskClient.wait` dùng khoảng chờ mới nhất: 250 ms khi đang làm, 1000 ms khi chờ thông tin. | [Hỏi trạng thái tác vụ][spec-polling] |
| Client lưu ID tác vụ để hỏi tiếp sau khi khởi động lại | **SHOULD** (nên) | `save_handle` và `load_handle` | [Hỏi trạng thái tác vụ][spec-polling] |
| Với `input_required`, `inputRequests` chứa mọi yêu cầu còn chờ | **MUST** (phải) | `tasks/get` trả `approval-1` đến khi được trả lời. | [Hỏi trạng thái tác vụ][spec-polling] |
| Client xử lý mỗi mục `inputRequests` như yêu cầu độc lập tương đương | **MUST** (phải) | Chính sách trả lời mặc định `decline_all` từ chối mọi thứ chưa có người xem. | [Yêu cầu cập nhật tác vụ][spec-update] |
| Mỗi khóa `inputRequests` là duy nhất trong suốt vòng đời tác vụ | **MUST** (phải) | `approval-1` được cấp một lần. Client trả lời mỗi khóa một lần. | [Yêu cầu cập nhật tác vụ][spec-update] |
| Server xác nhận `tasks/update` bằng kết quả rỗng và bỏ qua khóa không còn chờ | **MUST**, **SHOULD** | Khóa lạ và khóa lặp được xác nhận nhưng không có tác dụng. | [Yêu cầu cập nhật tác vụ][spec-update] |
| Hủy bằng `tasks/cancel`, không bao giờ bằng `notifications/cancelled` | **MUST NOT** (không được) | `TaskClient.cancel` | [Hủy tác vụ][spec-cancel] |
| Sau khi xác nhận hủy, trạng thái có thể vẫn là `working` và có thể kết thúc khác `cancelled` | **MAY** (có thể) | Tác vụ đang làm dừng ở bước kế tiếp. Tác vụ đã xong vẫn là `completed`. | [Hủy tác vụ][spec-cancel] |
| `failed` không bao giờ dùng cho kết quả công cụ có `isError: true`. Tác vụ thất bại có `error` và nên có `statusMessage` | **MUST NOT**, **MUST**, **SHOULD** | Từ chối phê duyệt là `completed` kèm `isError`. Lỗi khi tạo báo cáo là `failed` với `-32603`. | [Lỗi khi chạy tác vụ][spec-exec-errors] |
| Trên Streamable HTTP, client đặt `Mcp-Name` là `params.taskId` cho `tasks/get`, `tasks/update` và `tasks/cancel` | **MUST** (phải) | Các kiểu yêu cầu đặt `name_param = "taskId"`, nên SDK tự điền header. | [Header định tuyến][spec-routing] |
| `taskId` không hợp lệ hoặc lạ trả `-32602` | **MUST** với `tasks/get`, **SHOULD** với update và cancel | Cả ba phương thức trả `-32602` "Failed to retrieve task: Task not found". | [Lỗi giao thức][spec-protocol-errors] |
| Client chưa khai báo mà gửi `tasks/get`, `tasks/update` hoặc `tasks/cancel` nhận `-32021` | **MUST** (phải) | `_load` gọi `require_client_extension` của SDK. | [Lỗi giao thức][spec-protocol-errors] |
| ID tác vụ đủ ngẫu nhiên để bên thứ ba không đoán được | **MUST** (phải) | `secrets.token_urlsafe(32)` | [Lưu ý bảo mật][spec-security] |
| Server xác thực và phân quyền mọi yêu cầu tác vụ | **MUST** (phải) | Mỗi tác vụ được lưu cùng chủ sở hữu và chỉ nạp cho chủ đó. | [Lưu ý bảo mật][spec-security] |
| Sau TTL, server có thể đánh dấu tác vụ `failed` và xóa | **MAY** (có thể) | Bài xóa tác vụ hết hạn và trả `-32602` "Task has expired". | [Hỏi trạng thái tác vụ][spec-polling] |
| Trên HTTP, server từ chối header `Mcp-Name` không khớp phần thân bằng HTTP 400 và `-32020` | **MUST** (lõi) | `check_routing_header` | [Kiểm tra ở server Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#server-validation) |
<a id="practice-in-this-lab"></a>


### Quy ước trong bài này

Các lựa chọn sau không phải yêu cầu của đặc tả. Chúng là kinh nghiệm kỹ thuật giúp bài an toàn hoặc dễ theo dõi hơn.

- **Cùng một lỗi cho tác vụ của bên gọi khác.** Đặc tả yêu cầu kiểm tra quyền ở mọi yêu cầu tác vụ nhưng không định nghĩa lỗi khi sai bên gọi. Bài trả cùng lỗi `-32602` "Task not found" như với tác vụ không tồn tại, để bên gọi không biết tác vụ của người khác có tồn tại không.
- **Giãn thời gian có độ lệch ngẫu nhiên.** Khi server gợi ý khoảng chờ, client chờ đúng khoảng đó cộng tối đa 10% ngẫu nhiên, để nhiều client không hỏi cùng lúc. Khi không có gợi ý, nó giãn từ 1 giây đến tối đa 30 giây.
- **Kiểm tra `Mcp-Name` cho `tasks/*`.** Bảng header của phần lõi chỉ liệt kê `Mcp-Name` cho `tools/call`, `resources/read` và `prompts/get`, và SDK chỉ kiểm tra các phương thức đó. Vì đặc tả Tasks bắt client gửi `Mcp-Name` để định tuyến, bài áp dụng quy tắc kiểm tra ở server của phần lõi cho cả `tasks/*`, để bộ định tuyến và server không bao giờ hiểu khác nhau về tác vụ được yêu cầu.
- **Worker lười.** Báo cáo giả lập tiến thêm một bước mỗi khi tác vụ được nạp, dựa theo đồng hồ. Cách này giữ kiểm thử ổn định. Server thật chạy công việc ở nền hoặc trên hàng đợi.
- **Lưu bằng SQLite.** SQLite đủ để chứng minh tác vụ tồn tại qua lần khởi động lại. Bản triển khai nhiều server cần kho dùng chung, hoặc định tuyến theo `Mcp-Name` đến server giữ tác vụ.
- **Danh tính cục bộ trên stdio.** Stdio không có xác thực, nên mọi tác vụ stdio thuộc về người dùng trên máy. Qua HTTP, tác vụ thuộc về bên gọi đã xác thực.
- **Token demo cố định.** Kiểm thử HTTP chấp nhận `alice-token` và `bob-token`. Server thật kiểm tra token do máy chủ phân quyền cấp.

> [!WARNING]
> ID tác vụ không chứng minh bên gọi được phép xem tác vụ. Đặc tả cho phép server coi ID tác vụ như bearer token cho trạng thái nó lưu, nhưng vẫn yêu cầu xác thực và phân quyền ở mọi yêu cầu tác vụ. Hãy gắn mỗi tác vụ với bên gọi đã tạo nó.

## Hiểu phần server

[`server.py`](../../../../05-AdvancedTopics/mcp-tasks/solution/python/server.py) định nghĩa một lớp phần mở rộng. `intercept_tool_call` chạy trước phần xử lý công cụ thông thường của SDK, nên nó chọn được dạng kết quả:

```python
if not client_declared_tasks(ctx):
    if arguments.require_approval:
        # Mid-flight approval needs a task, so reject with -32021.
        require_client_extension(ctx, TASKS_EXTENSION)
    # Graceful degradation: run synchronously and return a core result.
    return await call_next(ctx)
record = self._create(principal_of(ctx), arguments)
return {"resultType": "task", **self._task_view(record)}
```

`methods()` đăng ký `tasks/get`, `tasks/update` và `tasks/cancel` dưới dạng `MethodBinding`, SDK chỉ phục vụ chúng ở phiên bản giao thức 2026-07-28. Mọi phương thức tác vụ nạp tác vụ theo cùng thứ tự:

1. Kiểm tra `Mcp-Name` khớp `params.taskId` trên HTTP.
2. Kiểm tra yêu cầu này đã khai báo phần mở rộng.
3. Chỉ nạp tác vụ cho bên gọi sở hữu nó.
4. Xóa tác vụ và trả lỗi nếu đã hết TTL.
5. Cho công việc giả lập tiến đến thời điểm hiện tại.

`tasks/cancel` chỉ ghi lại ý định. Tác vụ đang làm dừng ở ranh giới bước kế tiếp. Tác vụ đang chờ thông tin không có việc nào đang chạy nên được hủy ngay. Tác vụ đã kết thúc giữ trạng thái cuối.

Bài không triển khai `tasks/result` hay `tasks/list`. Chúng thuộc API tác vụ thử nghiệm cũ và không tồn tại trong phần mở rộng.

## Hiểu phần client

[`client.py`](../../../../05-AdvancedTopics/mcp-tasks/solution/python/client.py) cho bạn hai cách dùng tác vụ.

- **Trong suốt.** `TasksClientExtension` khai báo phần mở rộng và nhận xử lý kết quả có `resultType: "task"`. `Client.call_tool` tự hỏi tác vụ giúp bạn và trả `CallToolResult` cuối cùng, nên mã của bạn trông giống lời gọi không dùng tác vụ.
- **Tường minh.** `session.call_tool(..., allow_claimed=True)` trả mã tác vụ gốc. Lưu nó, rồi sau đó truyền cho `TaskClient.wait`, hàm này hỏi định kỳ, trả lời mỗi yêu cầu thông tin một lần và trả trạng thái cuối.

```python
handle = await first.session.call_tool("generate_report", arguments, allow_claimed=True)
save_handle(handle_file, handle)
# ...later, in a new process...
saved = load_handle(handle_file)
state = await TaskClient(second.session, answer=approve_and_show).wait(saved)
```

`final_result` đổi tác vụ đã kết thúc thành thứ mà `tools/call` vốn sẽ trả. Nó ném `MCPError` cho `failed` và `TaskCancelledError` cho `cancelled`.

> [!NOTE]
> Demo tự phê duyệt yêu cầu thông tin để chạy được mà không cần bạn. Trong host thật, hãy hiện elicitation cho người dùng, như với yêu cầu `elicitation/create` trực tiếp. Tác vụ không phải kênh đáng tin hơn.
<a id="verify-the-behavior"></a>


## Kiểm chứng hành vi

Từ [`solution/python`](solution/python/README.md), chạy 21 bài trong `test_tasks.py`:

```powershell
python -W error -m unittest -v test_tasks
```

Phần lớn các bài còn kiểm tra trường hợp sai, để chúng thất bại đúng lý do nếu hành vi bị hỏng.

| Bài kiểm thử | Chứng minh gì |
| --- | --- |
| `test_without_opt_in_same_call_returns_complete_result_and_creates_no_task` | Không khai báo thì lời gọi trả kết quả hoàn chỉnh và kho tác vụ vẫn trống. Cùng lời gọi khi có khai báo tạo một tác vụ. |
| `test_tasks_methods_without_negotiation_are_rejected_with_32021` | `tasks/get`, `tasks/update` và `tasks/cancel` từ client chưa khai báo trả `-32021` và nêu tên phần mở rộng. Lần hủy bị từ chối không có tác dụng. |
| `test_call_that_needs_a_task_is_rejected_with_32021_without_opt_in` | Lời gọi không chạy được nếu thiếu tác vụ bị từ chối, và không có tác vụ nào được tạo. |
| `test_server_advertises_tasks_and_identifiers_need_a_vendor_prefix` | `server/discover` công bố phần mở rộng ở 2026-07-28. Định danh không có tiền tố bị từ chối. |
| `test_opted_in_client_gets_immediate_result_for_fast_tool_and_task_for_long_tool` | Client đã khai báo nhận kết quả ngay từ `word_count` và tác vụ từ `generate_report`. Đối số không hợp lệ trả lỗi công cụ, không phải tác vụ. |
| `test_call_tool_resolves_a_task_transparently` | `Client.call_tool` trả kết quả cuối của tác vụ. |
| `test_task_survives_client_and_server_restart` | Server mới và client mới trên cùng tệp SQLite tiếp tục mã đã lưu đến khi hoàn tất. Mã đã lưu không chứa chủ sở hữu. Kho trống trả "Task not found". |
| `test_poll_loop_honours_suggested_interval_and_sends_task_id_in_mcp_name` | Khi tắt độ lệch và dùng đồng hồ giả lập, client chờ đúng các khoảng được gợi ý (250 ms, rồi 1000 ms khi chờ thông tin). Mọi yêu cầu `tasks/*` mang ID tác vụ trong `Mcp-Name`. |
| `test_poll_delay_adds_bounded_jitter_and_backs_off_without_a_suggestion` | Kinh nghiệm: độ lệch chỉ cộng thêm thời gian và dưới 10%. Khi không có gợi ý, khoảng chờ tăng gấp đôi đến 30 giây. |
| `test_tasks_request_with_wrong_mcp_name_is_rejected_with_32020` | `Mcp-Name` sai hoặc thiếu trả HTTP 400 và `-32020`. Giá trị đúng trả tác vụ. |
| `test_tasks_update_supplies_requested_input_and_task_resumes` | `tasks/update` trả lời `approval-1`, tác vụ tiếp tục và hoàn tất. Khóa lạ và khóa lặp bị bỏ qua. |
| `test_declined_input_completes_with_tool_error_not_failed` | Từ chối phê duyệt kết thúc ở `completed` với `isError: true`, không phải `failed`. |
| `test_completed_task_carries_the_tool_result` | Tác vụ hoàn tất mang kết quả công cụ. Tác vụ đang làm chưa có kết quả. |
| `test_failed_task_carries_the_json_rpc_error` | Tác vụ thất bại mang `-32603` và thông báo trạng thái. `final_result` ném lỗi đó. |
| `test_cancel_is_intent_and_task_stops_at_next_step` | Sau khi xác nhận hủy, tác vụ vẫn là `working`. Nó chỉ thành `cancelled` sau bước kế tiếp. |
| `test_cancel_after_completion_keeps_completed_and_waiting_task_cancels_at_once` | Hủy tác vụ đã xong vẫn giữ `completed`. Tác vụ đang chờ thông tin được hủy ngay. |
| `test_different_principal_is_denied_the_handle` | Bên gọi khác có đúng ID tác vụ vẫn nhận "Task not found" từ cả ba phương thức. Tác vụ của chủ vẫn hoàn tất. |
| `test_unknown_and_expired_task_ids_are_invalid_params` | ID lạ và hết hạn trả `-32602`, và tác vụ hết hạn bị xóa. |
| `test_committed_trace_proves_a_2026_07_28_tasks_run` | Bản ghi đã commit gửi 2026-07-28 ở mọi yêu cầu. Hạ phiên bản hoặc thiếu `Mcp-Name` bị phát hiện. |
| `test_fresh_capture_matches_the_committed_trace` | Bản thu mới khớp bản đã commit. |
| `test_documented_client_resumes_in_new_processes` | `client.py` chạy trong tiến trình con thật, in báo cáo ở trên và xóa thư mục trạng thái. |

## Xử lý sự cố

| Hiện tượng | Nguyên nhân và cách sửa |
| --- | --- |
| `-32021` "Client did not declare required extension" | Yêu cầu không khai báo `io.modelcontextprotocol/tasks`. Truyền `extensions=[TasksClientExtension()]` cho `Client`. Khai báo theo từng yêu cầu, nên mọi yêu cầu tác vụ đều phải có. |
| `-32602` "Failed to retrieve task: Task not found" | ID sai, tác vụ thuộc bên gọi khác, hoặc server được khởi động với tệp `--db` khác. |
| `-32602` "Failed to retrieve task: Task has expired" | Đã quá TTL 15 phút của tác vụ. Hãy tạo tác vụ mới. |
| HTTP 400 kèm `-32020` | `Mcp-Name` không khớp `params.taskId`. Gửi bằng các kiểu yêu cầu tác vụ trong `client.py`, chúng tự đặt header. |
| `UnexpectedClaimedResult` | Bạn gọi `session.call_tool` với kết quả là tác vụ mà không có `allow_claimed=True`. Dùng `Client.call_tool`, hoặc truyền `allow_claimed=True` rồi tự xử lý mã. |
| `test_fresh_capture_matches_the_committed_trace` thất bại sau khi nâng cấp SDK | Bản ghi chứa tên và phiên bản client của SDK. Tạo lại bằng `python -W error wire_trace.py` và xem phần khác biệt. |

## Phần này thay cho gì

Đặc tả 2025-11-25 có [tiện ích tác vụ](https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks) thử nghiệm trong giao thức lõi. Nó dùng tham số `task` trong yêu cầu, phương thức chặn `tasks/result` và `tasks/list`. [SEP-2663](https://modelcontextprotocol.io/seps/2663-tasks-extension) chuyển tác vụ sang phần mở rộng này và đổi thiết kế:

- Server quyết định theo từng yêu cầu có trả tác vụ không. Client chỉ khai báo là xử lý được.
- `tasks/get` trả luôn kết quả cuối, nên không có `tasks/result`.
- Không có `tasks/list`, nên bên gọi này không tìm được tác vụ của bên khác.
- Hỏi thông tin giữa chừng dùng `inputRequests` và `tasks/update`, cùng dạng với yêu cầu nhiều lượt.

Phần mở rộng không tương thích về nội dung trao đổi với bản thử nghiệm. Đừng sao chép ví dụ `tasks/result` hay `tasks/list` cũ vào bản hiện hành. Server của bài trả `-32601` Method not found cho cả hai phương thức.

Bài này là phần thực hành tiếp theo đoạn nói về Tasks trong [các tính năng giao thức nâng cao](../mcp-protocol-features/README.md#logging-and-extensions), vốn cố ý không khai báo Tasks. Về các phần mở rộng Beta khác, xem [Các phần mở rộng Beta](../mcp-beta-extensions/README.md).

## Giới hạn

Các phần sau chưa được chạy. Hãy coi là **UNVERIFIED** (chưa kiểm chứng).

- Ngôn ngữ khác. Ở đây chỉ có tài liệu cho lời giải Python.
- OAuth thật, TLS và cổng mạng. Kiểm thử HTTP dùng kênh ASGI trong bộ nhớ và token demo cố định.
- `notifications/tasks` qua `subscriptions/listen`. Server **CÓ THỂ** (MAY) đẩy trạng thái tác vụ theo cách này, nhưng bài chỉ hỏi định kỳ.
- Giới hạn tần suất ở server với client hỏi nhanh hơn `pollIntervalMs`.
- Định tuyến theo `Mcp-Name` giữa nhiều server.
- Phản hồi `-32601` cho `tasks/result` và `tasks/list` được kiểm tra bằng yêu cầu thủ công, không phải bằng bài kiểm thử.

## Nguồn tham chiếu

- [Tổng quan phần mở rộng Tasks](https://modelcontextprotocol.io/extensions/tasks/overview) và [tổng quan phần mở rộng](https://modelcontextprotocol.io/extensions/overview), nơi ghi giai đoạn Beta. Các giai đoạn được định nghĩa trong [SEP-3392](https://modelcontextprotocol.io/seps/3392-extension-lifecycle).
- Đặc tả và lược đồ Tasks, cố định ở commit `cc9aaac1047a9440b07486e38f37060bbebeef4c` của `modelcontextprotocol/ext-tasks`: [`specification/2026-07-28/tasks.md`](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md) và [`schema/2026-07-28/schema.ts`](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/schema/2026-07-28/schema.ts).
- [SEP-2663: phần mở rộng Tasks](https://modelcontextprotocol.io/seps/2663-tasks-extension) và [SEP-2133: phần mở rộng](https://modelcontextprotocol.io/seps/2133-extensions).
- Các trang 2026-07-28 của phần lõi: [thỏa thuận phần mở rộng](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#extension-negotiation), [mã lỗi](https://modelcontextprotocol.io/specification/2026-07-28/basic/index) và [kiểm tra ở server Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#server-validation).
- `mcp==2.3.0` (wheel đã cài): `mcp/server/extension.py` (`MethodBinding`, `Extension`, `intercept_tool_call`), `mcp/client/extension.py` (`ResultClaim`, `ClientExtension`), `mcp/server/mcpserver/server.py` (`require_client_extension`), `mcp/shared/inbound.py` (xử lý `Mcp-Name`), `mcp/server/request_state.py` (`authenticated_principal`) và `mcp_types/_types.py` (các kiểu tác vụ chỉ dành cho 2025-11-25).

Quay lại [lộ trình học của module](../README.md#lessons-and-sample-projects).

[spec-negotiation]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#capability-negotiation
[spec-polymorphic]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#polymorphic-results
[spec-creation]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#task-creation
[spec-polling]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#task-polling
[spec-update]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#task-update-requests
[spec-cancel]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#task-cancellation
[spec-exec-errors]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#task-execution-errors
[spec-routing]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#streamable-http-routing-headers
[spec-protocol-errors]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#protocol-errors
[spec-security]: https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#security-considerations
