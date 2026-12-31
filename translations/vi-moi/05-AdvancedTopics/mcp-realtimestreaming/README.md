# Xử lý dữ liệu thời gian thực qua MCP

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Các ví dụ chạy được dùng Python **3.13.17** và `mcp` **2.3.0** trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate).
Broker là dịch vụ nhận và phân phối sự kiện giữa các ứng dụng. Subscription của Pulsar quy định cách các bên tiêu thụ chia sẻ và xác nhận thông điệp. SSE (server-sent events) là cách server gửi sự kiện qua HTTP.

## Mục tiêu bài học

- Phân biệt luồng dữ liệu của broker với luồng phản hồi của MCP.
- Xử lý một lô sự kiện có giới hạn, báo tiến độ theo yêu cầu.
- Áp dụng chính sách kiểm soát tải, hủy, thứ tự và phát lại.
- Chọn giữa mã tác vụ, đăng ký nhận thông báo và tiến độ yêu cầu, rồi khôi phục khi từng cách gặp lỗi.
- Thiết kế việc tích hợp Kafka/Pulsar phía sau một MCP endpoint dùng chung được.

## Chạy ví dụ

Bắt đầu với `stream_observations` trong [advanced_server.py](../../../../05-AdvancedTopics/samples/advanced_server.py). Nó xử lý 1–10 quan sát giả lập, báo tiến độ sau mỗi cái và trả kết quả cuối có cấu trúc. Dữ liệu giả lập được ghi rõ, không phải phương án dự phòng khi broker thật bị lỗi.

Từ `05-AdvancedTopics`:

```powershell
python samples\advanced_client.py
python -m pytest tests\test_advanced.py -q
```

Bài kiểm thử gọi qua SDK chính thức, xác minh thứ tự quan sát cùng ba lần cập nhật tiến độ, và kiểm tra `resultType: "complete"` ở cuối. Trong kết quả của client, tìm một kết quả có ba quan sát với giá trị thứ tự `0`, `1` và `2`. Nếu lỗi import Python, kích hoạt môi trường theo [phần thiết lập của module](../README.md#run-and-validate). [Bộ chuyển đổi hàng đợi](../../../../05-AdvancedTopics/samples/queue_transport.py) minh họa hàng đợi giới hạn một thông điệp và cách dọn dẹp kênh truyền ổn định.

## Ba loại luồng khác nhau

| Luồng | Mục đích | Vòng đời |
| --- | --- | --- |
| Topic của broker | Sự kiện bền vững và điểm đánh dấu | Độc lập với MCP |
| Phản hồi/tiến độ của công cụ | Báo cáo công việc của một thao tác | Theo yêu cầu đó |
| `subscriptions/listen` | Thông báo thay đổi đã đăng ký | Một luồng POST |

Đừng gửi số liệu đo tùy ý dưới dạng thông báo đổi tài nguyên MCP, và đừng giữ một yêu cầu công cụ mở mãi như đăng ký broker. Hãy cung cấp truy vấn có giới hạn, bản chụp, hoặc mã con trỏ do server cấp, tùy ứng dụng. Mã tham chiếu phải có thời hạn, thu hồi được và được kiểm tra quyền ở mỗi lần dùng.

MCP không có khởi tạo cho cả kết nối hay phiên giao thức. Luồng phản hồi bị đứt làm mất yêu cầu đang chạy; Streamable HTTP hiện hành không tiếp nối bằng ID sự kiện SSE hay `Last-Event-ID`. Con trỏ của ứng dụng có thể hỗ trợ phát lại có chủ ý, nhưng đó không phải khả năng tiếp nối của kênh truyền.
<a id="ask-again-later-tell-me-when-it-changes-or-tell-me-how-its-going"></a>


## Hỏi lại sau, báo khi thay đổi, hay cho biết đang đến đâu

Khi client không thể chỉ ngồi chờ phản hồi, nó đang hỏi một trong ba câu. MCP 2026-07-28 trả lời mỗi câu bằng một cơ chế khác nhau, và mỗi cơ chế gặp lỗi theo cách khác nhau. Hãy chọn theo câu hỏi, đừng chọn theo chữ "streaming":

| Mẫu | Cơ chế MCP | Luồng được dùng | Ai bắt đầu | Khi lỗi thì sao | Client làm gì tiếp | Bài thực hành |
| --- | --- | --- | --- | --- | --- | --- |
| **Hỏi lại sau** | Phần mở rộng Tasks, `io.modelcontextprotocol/tasks`. Đây là phần mở rộng Beta phải bật, không thuộc lõi. Lời gọi trả mã tác vụ, sau đó dùng `tasks/get`, `tasks/update` và `tasks/cancel`. | Không giữ luồng nào mở. Mỗi lần hỏi là một yêu cầu ngắn có phản hồi riêng. | Client khai báo phần mở rộng. Server quyết định theo từng yêu cầu có trả mã không. | `tasks/get` của bên gọi khác nhận `-32602`. `tasks/cancel` được xác nhận trong khi tác vụ vẫn `working`. | Lưu ID tác vụ ở nơi bền vững, hỏi lại theo `pollIntervalMs` đến khi có trạng thái cuối. | [Bài Tasks](../mcp-tasks/README.md#run-the-lab) |
| **Báo khi danh mục thay đổi** | `subscriptions/listen` trong lõi, với bộ lọc như `toolsListChanged` hoặc `resourceSubscriptions`, một xác nhận, và các thông báo gắn ID đăng ký. | Luồng phản hồi lâu dài của chính yêu cầu listen. | Client, bằng cách nêu các loại thông báo nó muốn. | Luồng kết thúc mà không có kết quả `subscriptions/listen`. Thay đổi xảy ra lúc mất kết nối không được phát lại. | Đăng ký lại với ID yêu cầu mới, chờ xác nhận mới, rồi đọc lại những gì mình phụ thuộc. | [Bài đăng ký nhận thông báo](../../03-GettingStarted/19-subscriptions/README.md#handle-every-way-a-stream-ends) |
| **Cho biết yêu cầu này đến đâu** | `notifications/progress` trong lõi, khớp theo `progressToken` mà yêu cầu gửi trong `_meta`. | Luồng phản hồi của đúng yêu cầu đó. | Client, bằng cách gửi `progressToken`. Server chọn có báo hay không. | Mất phản hồi sau khi tiến độ đạt 2 trên 2. Không gì tiếp nối luồng hay gửi lại phản hồi. | Đọc lại để biết kết quả, hoặc gửi yêu cầu mới với ID mới. Kèm khóa thao tác khi ghi. | [Bài đăng ký, luồng lời gọi](../../03-GettingStarted/19-subscriptions/README.md#retry-a-lost-write-without-duplicating-it) |

Bạn có thể dùng chung cả ba. Bài đăng ký nhận thông báo giữ một luồng listen mở trong khi gọi công cụ có báo tiến độ, và client phân biệt hai thứ bằng `subscriptionId` và `progressToken`.

### Thu và kiểm tra bản ghi

Mỗi bản ghi lỗi dưới đây đến từ lần chạy thật của mã server trong bài, không phải ví dụ viết tay. [capture_traces.py](../../../../05-AdvancedTopics/mcp-realtimestreaming/traces/capture_traces.py) chạy từng kịch bản trong một tiến trình Python riêng, ghi mọi thông điệp và tạo ra một lỗi. Từ `05-AdvancedTopics/mcp-realtimestreaming/traces`, chạy:

```powershell
python -m pip install -r requirements.txt
python -W error capture_traces.py --check
python -W error -m unittest -v test_traces
```

`--check` chạy lại cả hai bài và so bản thu mới với dữ liệu đã lưu. Nó in `Checked 3 fixtures: a fresh capture of each lab matches.` Chạy không có `--check` để ghi lại dữ liệu sau khi bài thay đổi. [test_traces.py](../../../../05-AdvancedTopics/mcp-realtimestreaming/traces/test_traces.py) chỉ đọc dữ liệu đã lưu nên không cần mạng. Nó kết thúc bằng `Ran 19 tests` và `OK`, và mỗi bài được đặt tên theo nhận định nó kiểm tra, như `test_relisten_uses_a_new_id_and_gets_a_new_acknowledgement`.

Mỗi đoạn trích được rút gọn còn một dòng cho mỗi thông điệp:

- `->` là client đến server, `<-` là server đến client, `XX` là thông điệp server bị bộ chuyển tiếp thử nghiệm bỏ đi.
- Dòng `#` cho biết ứng dụng client thấy gì, hoặc một bước mà bài thực hiện.
- Đoạn trích bỏ `jsonrpc`, `_meta` của từng yêu cầu (phiên bản giao thức, thông tin và khả năng client), gợi ý lưu đệm, TTL, thời điểm của tác vụ, `isError: false`, `type` của nội dung, cùng `uri` và `mimeType` trong kết quả đọc tài nguyên. Chúng cũng bỏ các trao đổi `server/discover` và `tools/list`. `progressToken` và ID đăng ký được giữ. Dữ liệu đã lưu có đủ mọi thông điệp, và `test_readme_excerpts_come_from_the_fixtures` đối chiếu từng dòng trích với chúng.

### Bản ghi lỗi: hỏi lại sau

Nguồn: [tasks-ask-again-later.json](../../../../05-AdvancedTopics/mcp-realtimestreaming/traces/tasks-ask-again-later.json), thu từ [bài Tasks bằng Python](../mcp-tasks/solution/python/README.md) qua Streamable HTTP trong bộ nhớ. Mỗi cặp `->` và `<-` là một POST và phản hồi HTTP của nó. Alice và Bob là hai client riêng với bearer token riêng, nên mỗi bên bắt đầu ở ID yêu cầu 1 với `server/discover`. `<taskId>` thay cho ID tác vụ ngẫu nhiên, và dữ liệu không bao giờ ghi header `Authorization`.

```text
alice -> {"id":2,"method":"tools/call","params":{"name":"generate_report","arguments":{"topic":"quarterly incidents"}}}
alice <- {"id":2,"result":{"resultType":"task","taskId":"<taskId>","status":"working","statusMessage":"Gathering sources.","pollIntervalMs":250}}
bob   -> {"id":2,"method":"tasks/get","params":{"taskId":"<taskId>"}}
bob   <- {"id":2,"error":{"code":-32602,"message":"Failed to retrieve task: Task not found"}}
bob   #  HTTP 400
alice -> {"id":3,"method":"tasks/cancel","params":{"taskId":"<taskId>"}}
alice <- {"id":3,"result":{"resultType":"complete"}}
alice -> {"id":4,"method":"tasks/get","params":{"taskId":"<taskId>"}}
alice <- {"id":4,"result":{"resultType":"complete","taskId":"<taskId>","status":"working","statusMessage":"Gathering sources.","pollIntervalMs":250}}
lab   #  advance the fake clock 1000 ms: the worker reaches its next step and sees the cancel
alice -> {"id":5,"method":"tasks/get","params":{"taskId":"<taskId>"}}
alice <- {"id":5,"result":{"resultType":"complete","taskId":"<taskId>","status":"cancelled","statusMessage":"Cancelled at the client's request."}}
```

**Cho thấy gì:** mã tác vụ không phải thông tin xác thực, và xác nhận hủy không phải là công việc đã dừng. Bob bị từ chối, còn tác vụ của Alice vẫn `working` cho đến khi một lần hỏi sau đó trả `cancelled`.

Trong phản hồi `tasks/get`, `resultType: "complete"` mô tả chính phản hồi, còn `status` mô tả tác vụ. Các quy tắc sau lấy từ [đặc tả Tasks](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md):

- [Hủy tác vụ](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#task-cancellation): khi thành công, server **PHẢI** (MUST) xác nhận yêu cầu bằng kết quả rỗng. Trạng thái quan sát được của tác vụ **CÓ THỂ** (MAY) vẫn là `working` (hoặc trạng thái chưa kết thúc khác) sau khi xác nhận. Việc hủy là **hợp tác**: yêu cầu chỉ thể hiện ý định, server quyết định có thực hiện không và khi nào.
- [Lưu ý bảo mật](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#security-considerations): server **PHẢI** (MUST) xác thực và kiểm tra quyền ở mỗi yêu cầu liên quan đến tác vụ, để bảo đảm client được phép truy cập tác vụ đó.
- [Hỏi trạng thái tác vụ](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#task-polling): client **NÊN** (SHOULD) lưu ID tác vụ ở nơi bền vững để tiếp tục hỏi sau sự cố hoặc khởi động lại.

Với `taskId` không hợp lệ hoặc không tồn tại, phần [lỗi giao thức](https://github.com/modelcontextprotocol/ext-tasks/blob/cc9aaac1047a9440b07486e38f37060bbebeef4c/specification/2026-07-28/tasks.md#protocol-errors) của đặc tả nói server **PHẢI** (MUST) trả lỗi này cho `tasks/get`, tức `-32602`. Đặc tả không định nghĩa lỗi cho tác vụ của bên gọi khác. Trả cùng `-32602` là [quy ước của bài](../mcp-tasks/README.md#practice-in-this-lab), để bên gọi không biết được tác vụ của người khác có tồn tại không. Đặc tả cũng cho phép client ngừng hỏi sau khi gọi `tasks/cancel`. Nếu bạn quan tâm đến kết quả, hãy hỏi tiếp: công việc vẫn có thể kết thúc ở `completed`.

### Bản ghi lỗi: báo khi danh mục thay đổi

Nguồn: [subscriptions-catalog-changes.json](../../../../05-AdvancedTopics/mcp-realtimestreaming/traces/subscriptions-catalog-changes.json), thu từ [bài đăng ký nhận thông báo](../../03-GettingStarted/19-subscriptions/README.md) qua luồng trong bộ nhớ của SDK chính thức, mang cùng thông điệp như stdio. `A`, `writer` và `B` là ba kết nối client đến một server và một bảng. ID yêu cầu là của chính SDK, không có gì bị che.

```text
A      -> {"id":"listen-1","method":"subscriptions/listen","params":{"notifications":{"resourceSubscriptions":["board://tasks"]}}}
A      <- {"method":"notifications/subscriptions/acknowledged","params":{"_meta":{"io.modelcontextprotocol/subscriptionId":"listen-1"},"notifications":{"resourceSubscriptions":["board://tasks"]}}}
A      -> {"id":1,"method":"resources/read","params":{"uri":"board://tasks"}}
A      <- {"id":1,"result":{"contents":[{"text":"{\"revision\": 0, \"tasks\": []}"}],"resultType":"complete"}}
A      #  server-to-client stream closed before any subscriptions/listen result
A      #  app sees SubscriptionLost: subscription 'listen-1' ended without the server's graceful close; re-listen and refetch
writer -> {"id":1,"method":"tools/call","params":{"name":"add_task","arguments":{"title":"Missed during disconnect"}}}
writer <- {"id":1,"result":{"content":[{"text":"Added task 1: Missed during disconnect"}],"resultType":"complete"}}
B      -> {"id":"listen-2","method":"subscriptions/listen","params":{"notifications":{"resourceSubscriptions":["board://tasks"]}}}
B      <- {"method":"notifications/subscriptions/acknowledged","params":{"_meta":{"io.modelcontextprotocol/subscriptionId":"listen-2"},"notifications":{"resourceSubscriptions":["board://tasks"]}}}
B      -> {"id":1,"method":"resources/read","params":{"uri":"board://tasks"}}
B      <- {"id":1,"result":{"contents":[{"text":"{\"revision\": 1, \"tasks\": [\"Missed during disconnect\"]}"}],"resultType":"complete"}}
B      -> {"id":2,"method":"tools/call","params":{"name":"drain_subscriptions","arguments":{}}}
B      <- {"id":2,"result":{"content":[{"text":"Asked every open subscription stream to close gracefully"}],"resultType":"complete"}}
B      <- {"id":"listen-2","result":{"_meta":{"io.modelcontextprotocol/subscriptionId":"listen-2"},"resultType":"complete"}}
B      #  app sees no events before the graceful close
```

**Cho thấy gì:** luồng listen mới có ID mới và xác nhận mới, nhưng không có thay đổi đã lỡ. Client chỉ biết về `Missed during disconnect` nhờ đọc lại bảng, vốn đã từ phiên bản 0 lên phiên bản 1.

Các quy tắc sau lấy từ trang [Đăng ký nhận thông báo](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions):

- [Xác nhận](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions#acknowledgment): server **PHẢI** (MUST) gửi `notifications/subscriptions/acknowledged` làm thông điệp đầu tiên mang ID đăng ký trong `_meta`, tại `io.modelcontextprotocol/subscriptionId`.
- [Đóng luồng đúng cách](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions#graceful-closure): kênh truyền đóng mà không có kết quả hoàn tất nghĩa là mất kết nối ngoài dự kiến, và client **CÓ THỂ** (MAY) coi đó là lý do để kết nối lại. Trên stdio, client **PHẢI** (MUST) gửi lại `subscriptions/listen` để lập lại đăng ký, vì server không giữ trạng thái đăng ký qua các lần kết nối.

Không gì trên luồng mới gửi lại thay đổi đã lỡ, nên đọc lại sau xác nhận mới là cách để client bắt kịp. Bài đăng ký nhận cập nhật của một tài nguyên. Các bộ lọc `toolsListChanged`, `promptsListChanged` và `resourcesListChanged` dùng cùng luồng, cách xác nhận và khôi phục, nhưng bản ghi này không chạy chúng.

### Bản ghi lỗi: cho biết yêu cầu này đến đâu

Nguồn: [progress-request-status.json](../../../../05-AdvancedTopics/mcp-realtimestreaming/traces/progress-request-status.json), thu từ các công cụ `import_tasks` và `add_task` của bài đăng ký, qua cùng luồng trong bộ nhớ. Kết nối `C` đã mở sẵn luồng listen `listen-1`. Bộ chuyển tiếp bỏ hai phản hồi: kết quả `import_tasks` sau cả hai thông báo tiến độ, và phản hồi của một lần `add_task` có khóa. Sau đó thời gian chờ một giây của SDK báo `-32001`.

```text
C -> {"id":1,"method":"tools/call","params":{"name":"import_tasks","arguments":{"titles":["Plan","Build"]},"_meta":{"progressToken":1}}}
C <- {"method":"notifications/progress","params":{"progressToken":1,"progress":1,"total":2,"message":"Imported Plan"}}
C <- {"method":"notifications/progress","params":{"progressToken":1,"progress":2,"total":2,"message":"Imported Build"}}
C <- {"method":"notifications/resources/updated","params":{"_meta":{"io.modelcontextprotocol/subscriptionId":"listen-1"},"uri":"board://tasks"}}
C XX {"id":1,"result":{"content":[{"text":"Imported 2 tasks"}],"resultType":"complete"}}
C #  app sees MCPError -32001: Request 'tools/call' timed out
C -> {"method":"notifications/cancelled","params":{"requestId":1,"reason":"timed out after 1s"}}
C -> {"id":2,"method":"resources/read","params":{"uri":"board://tasks"}}
C <- {"id":2,"result":{"contents":[{"text":"{\"revision\": 2, \"tasks\": [\"Plan\", \"Build\"]}"}],"resultType":"complete"}}
C -> {"id":3,"method":"tools/call","params":{"name":"add_task","arguments":{"title":"Ship","operation_key":"op-ship-0001"}}}
C <- {"method":"notifications/resources/updated","params":{"_meta":{"io.modelcontextprotocol/subscriptionId":"listen-1"},"uri":"board://tasks"}}
C XX {"id":3,"result":{"content":[{"text":"Added task 3: Ship"}],"resultType":"complete"}}
C #  app sees MCPError -32001: Request 'tools/call' timed out
C -> {"method":"notifications/cancelled","params":{"requestId":3,"reason":"timed out after 1s"}}
C -> {"id":4,"method":"tools/call","params":{"name":"add_task","arguments":{"title":"Ship","operation_key":"op-ship-0001"}}}
C <- {"id":4,"result":{"content":[{"text":"Already applied: Added task 3: Ship"}],"resultType":"complete"}}
```

**Cho thấy gì:** tiến độ đạt 2 trên 2 nhưng phản hồi không đến, nên tiến độ chỉ cho biết công việc đang diễn ra, không cho biết nó kết thúc thế nào. Client biết kết quả nhập bằng cách đọc lại, và thử lại thao tác ghi bằng yêu cầu mới (ID 4, không phải 3) với cùng khóa thao tác, nên server không áp dụng hai lần.

Các quy tắc sau lấy từ đặc tả:

- [Nhật ký thay đổi, thay đổi lớn 4](https://modelcontextprotocol.io/specification/2026-07-28/changelog#major-changes): thông báo gắn với yêu cầu như `notifications/progress` và `notifications/message` tiếp tục đi trên luồng phản hồi của yêu cầu liên quan, không đi trên luồng `subscriptions/listen`.
- [Nhật ký thay đổi, thay đổi lớn 9](https://modelcontextprotocol.io/specification/2026-07-28/changelog#major-changes): luồng phản hồi bị đứt làm mất yêu cầu đang chạy; client **PHẢI** (MUST) gửi lại dưới dạng yêu cầu mới với ID mới.
- [Tiến độ](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/progress#implementation-notes): thông báo tiến độ **PHẢI** (MUST) dừng sau khi hoàn tất.
- [Hủy](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/cancellation#transport-specific-cancellation): trên stdio, client **PHẢI** (MUST) gửi thông báo `notifications/cancelled` nêu ID yêu cầu. Trên Streamable HTTP, đóng luồng phản hồi SSE chính là tín hiệu hủy.

Trên các luồng trong bộ nhớ này, cũng như trên stdio, cập nhật của listen và tiến độ dùng chung một kênh, và `subscriptionId` cùng `progressToken` phân biệt chúng. Trên Streamable HTTP, tiến độ sẽ đi trên luồng phản hồi SSE riêng của POST `tools/call`. `-32001` là mã hết thời gian chờ của Python SDK, không phải lỗi của đặc tả: nhật ký thay đổi để dải `-32000` đến `-32019` cho từng bản triển khai tự định nghĩa. Đối số `operation_key` là kinh nghiệm kỹ thuật của bài, không phải tính năng giao thức; xem [các thành phần hỗ trợ độ tin cậy](../../08-BestPractices/reliability-sidecars/README.md).

## Kết nối Kafka hoặc Pulsar phía sau công cụ

Giữ MCP server chuẩn làm giao diện công khai và dùng consumer của broker ở bên trong. Với Kafka, xác định quyền theo topic/partition, bên sở hữu consumer group, việc commit offset và cách xử lý trùng lặp. Với Pulsar, xác định loại subscription, xác nhận, xác nhận âm và chính sách gửi lại. Đừng để topic hay subscription do mô hình cung cấp vượt ra ngoài danh sách cho phép.

Giới hạn hàng đợi bên trong và kiểm soát tải thay vì để bộ nhớ tăng vô hạn. Truyền thời hạn và tín hiệu hủy, đóng consumer khi dọn dẹp. Tách việc xác nhận đã nhận khỏi việc xử lý thành công. Chỉ ghi điểm đánh dấu an toàn sau khi điều kiện nghiệp vụ của ứng dụng đã thỏa mãn. Cả MCP lẫn broker đều không tự bảo đảm tác dụng phụ xảy ra đúng một lần.

Với IoT, dùng thời điểm của sự kiện và chấp nhận dữ liệu đến muộn. Với quyết định tài chính hoặc vận hành, đừng coi độ trễ thấp là đúng; hãy quy định cách xử lý dữ liệu cũ và sai thứ tự. Với phân tích, tách tải phát lại/bổ sung dữ liệu khỏi yêu cầu tương tác và bảo vệ hạn mức dùng chung.

## Bài tập và giới hạn của bằng chứng

Thay nguồn quan sát giả lập bằng một broker bạn kiểm soát, giữ giao diện công cụ có giới hạn. Thử sự kiện trùng và sai thứ tự, consumer lỗi, con trỏ hết hạn, hủy, và hàng đợi bên trong bị đầy. Đo tuổi của sự kiện từ đầu đến cuối, không chỉ độ trễ yêu cầu.

Ví dụ trên máy kiểm tra ranh giới MCP; nó không chứng minh kết nối Kafka/Pulsar thật, phát lại bền vững, triển khai đám mây, thông lượng hay một nền tảng xử lý sự kiện hoàn chỉnh. Hãy thử những phần đó với broker thật.

Các bản ghi lỗi dùng kênh truyền trong bộ nhớ và đồng hồ giả lập. Chúng không cho thấy mất mạng thật, luồng phản hồi Streamable HTTP đứt giữa lúc báo tiến độ, hay bài Tasks bằng C#.

## Tự kiểm tra và tóm tắt

Luồng tiến độ của một lời gọi công cụ có phải đăng ký broker bền vững không? Không. Nó thuộc về yêu cầu đó; phát lại bền vững và điểm đánh dấu là việc riêng của ứng dụng và broker. Ví dụ trên máy xử lý một lô giả lập có giới hạn, không phải sự kiện thật.

Server đã xác nhận `tasks/cancel` của bạn. Công việc đã dừng chưa? Chưa chắc. Việc hủy là hợp tác, nên hãy hỏi tiếp nếu bạn cần biết kết quả. Và nếu luồng listen bị đứt, hãy đăng ký lại rồi đọc lại: luồng mới không phát lại những gì bạn đã lỡ.

## Học tiếp

**Bài trước:** [tìm kiếm web](../web-search-mcp/README.md) ·
**Bài tiếp theo:** [tìm kiếm web thời gian thực](../mcp-realtimesearch/README.md).
