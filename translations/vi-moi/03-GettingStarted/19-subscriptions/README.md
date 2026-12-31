# Đăng ký nhận thông báo và sự kiện thay đổi

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Học cách nhận tin khi có thay đổi thay vì hỏi đi hỏi lại. Client mở một luồng `subscriptions/listen`, cho biết quan tâm đến thay đổi nào, và chỉ tải lại dữ liệu khi server báo có thay đổi. Bạn cũng học cách xử lý khi luồng kết thúc, vì sự kiện bị lỡ không bao giờ được phát lại.

Hãy hình dung như tin nhắn báo giao hàng. Bạn không cần ra cửa xem liên tục, chỉ chờ tin nhắn rồi ra lấy. Nếu điện thoại từng tắt, bạn ra xem một lần khi mở lại máy.

## Mục tiêu bài học

- Mở luồng `subscriptions/listen` với bộ lọc thông báo.
- Kiểm tra bộ lọc đã được xác nhận và ID đăng ký.
- Tải lại tài nguyên khi có sự kiện `ResourceUpdated`, và hiểu vì sao SDK xóa bản lưu đệm trước.
- Phân biệt luồng đóng bình thường với luồng bị đứt.
- Đăng ký lại và tải lại dữ liệu sau khi luồng kết thúc.
- Dùng bản ghi trao đổi để phân biệt luồng đăng ký với một lời gọi riêng có báo tiến độ.
- Gửi lại một thao tác ghi bị mất phản hồi mà không áp dụng hai lần, nhờ khóa thao tác ở tầng ứng dụng.

## Chuẩn bị

Học xong [bài client](../02-client/README.md) và [yêu cầu không lưu trạng thái](../17-stateless-core/README.md). [Bài thực hành lưu đệm](../../04-PracticalImplementation/caching/README.md) giải thích `ttlMs` và `cache_mode`, hai thứ được dùng trong bài này.

| Ngôn ngữ | Môi trường chạy | SDK cố định | Hướng dẫn |
| --- | --- | --- | --- |
| Python | Python 3.13.17 | `mcp==2.3.0` | [Lời giải Python](solution/python/README.md) |

Không cần tài nguyên đám mây hay thông tin xác thực mô hình. Bài này chỉ dùng kênh stdio. Chưa có bản TypeScript và C#, nhưng điều đó không có nghĩa SDK bị giới hạn.

## Đăng ký hoạt động thế nào

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: subscriptions/listen (id: listen-1, resourceSubscriptions: [board://tasks])
    S-->>C: notifications/subscriptions/acknowledged (subscriptionId: listen-1)
    C->>S: tools/call add_task
    S-->>C: notifications/resources/updated (subscriptionId: listen-1)
    S-->>C: tools/call result
    C->>S: resources/read board://tasks
    S-->>C: fresh board
    Note over S: Server shuts down or drains
    S-->>C: subscriptions/listen result (resultType: complete)
```

Client chọn sự kiện muốn nhận bằng các trường lọc sau. Tất cả đều không bắt buộc. Bỏ trường nào thì không nhận sự kiện đó.

| Trường lọc | Sự kiện client nhận |
| --- | --- |
| `toolsListChanged` | `notifications/tools/list_changed` |
| `promptsListChanged` | `notifications/prompts/list_changed` |
| `resourcesListChanged` | `notifications/resources/list_changed` |
| `resourceSubscriptions` | `notifications/resources/updated` cho các URI đã liệt kê |

[Đặc tả về đăng ký nhận thông báo](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions) đặt các quy tắc:

- Server **không được** gửi loại thông báo mà client không yêu cầu.
- Server **phải** gửi `notifications/subscriptions/acknowledged` trước tiên. Bộ lọc trong đó là phần server đồng ý thực hiện. Client **nên** so với bộ lọc mình đã yêu cầu.
- Mọi thông điệp trên luồng mang `io.modelcontextprotocol/subscriptionId` trong `_meta`. Giá trị là JSON-RPC ID của yêu cầu `subscriptions/listen`. Với stdio, client **phải** dùng nó để ghép thông báo với đăng ký tương ứng.
- Client **có thể** giữ nhiều đăng ký cùng lúc.
- Server tự kết thúc một đăng ký **nên** trả lời yêu cầu `subscriptions/listen` ban đầu bằng kết quả `complete`. Đó là đóng bình thường.
- Với stdio, sau khi kết nối lại, client **phải** gửi lại `subscriptions/listen`. Server không giữ trạng thái đăng ký.
<a id="run-the-lab"></a>


## Chạy bài thực hành

Theo [README của lời giải Python](solution/python/README.md). Client khởi động server dưới dạng tiến trình con, sau đó:

1. Đọc bảng công việc đang trống.
2. Đăng ký nhận cập nhật của `board://tasks`.
3. Thêm một việc, chờ sự kiện rồi đọc lại bảng.
4. Gọi `import_tasks` với callback tiến độ trong khi luồng đăng ký vẫn mở. Tiến độ đến cùng lời gọi, còn một sự kiện thay đổi đến trên luồng đăng ký.
5. Gọi `drain_subscriptions`, khiến server đóng bình thường mọi luồng đang mở, như có thể xảy ra khi triển khai phiên bản mới.
6. Thêm một việc khác khi không ai đăng ký.
7. Đăng ký lại rồi đọc bảng hai lần: một lần từ bộ nhớ đệm và một lần với `cache_mode="refresh"`.

Kết quả mong đợi, đã rút gọn khoảng trắng. `revision` của bảng là số việc trong đó:

```json
{
  "initial_board": {"revision": 0, "tasks": []},
  "first_listen": {
    "subscription_id": "listen-1",
    "honored": {"resourceSubscriptions": ["board://tasks"]}
  },
  "event": {"type": "ResourceUpdated", "uri": "board://tasks"},
  "board_after_event": {"revision": 1, "tasks": ["Draft the lesson"]},
  "import_progress": [[1.0, 2.0], [2.0, 2.0]],
  "import_event": {"type": "ResourceUpdated", "uri": "board://tasks"},
  "board_after_import": 3,
  "events_after_close": [],
  "first_stream_end": "graceful",
  "second_listen": {"subscription_id": "listen-2"},
  "cached_board_revision": 3,
  "refetched_board": {
    "revision": 4,
    "tasks": ["Draft the lesson", "Edit", "Publish", "Review the lesson"]
  }
}
```

| Kết quả | Cho thấy điều gì |
| --- | --- |
| `honored` | Server đồng ý toàn bộ bộ lọc. So với yêu cầu của bạn. |
| `board_after_event` | `ttlMs` của bảng là 60 giây, nhưng lần đọc vẫn trả dữ liệu mới. SDK đã xóa bản lưu đệm trước khi chuyển sự kiện cho bạn. |
| `import_progress` | Các cặp `[done, total]` từ `notifications/progress`. Chúng thuộc về lời gọi `import_tasks`, không thuộc đăng ký. |
| `import_event` | Cả lô chỉ tạo một sự kiện thay đổi trên luồng đăng ký. |
| `first_stream_end` | Vòng lặp kết thúc không lỗi, nghĩa là server chủ động đóng luồng. |
| `cached_board_revision` | Việc thứ tư được thêm khi không ai đăng ký. Không có sự kiện nào đến, nên bộ nhớ đệm vẫn giữ bản 3. |
| `refetched_board` | Tải lại sau khi đăng ký lại sẽ lấy được thay đổi đã lỡ. |
<a id="tell-the-listen-stream-from-the-call-stream"></a>


## Phân biệt luồng đăng ký với luồng của lời gọi

Đăng ký và lời gọi có báo tiến độ là hai yêu cầu riêng, mỗi bên có thông điệp của mình. Đừng nhầm lẫn:

| Bạn muốn biết | Dùng | Thông điệp mang |
| --- | --- | --- |
| “Báo tôi khi bảng thay đổi” | `subscriptions/listen` | `_meta["io.modelcontextprotocol/subscriptionId"]`, bằng ID của yêu cầu đăng ký |
| “Báo tôi yêu cầu này đến đâu rồi” | Yêu cầu bất kỳ có `_meta.progressToken` | `params.progressToken`, bằng token mà yêu cầu đó đã gửi |

Hãy ghi lại lưu lượng thật để thấy rõ. `--record` chạy server phía sau [`wire_recorder.py`](../../../../03-GettingStarted/19-subscriptions/solution/python/wire_recorder.py), một proxy stdio ghi mỗi thông điệp thành một đối tượng JSON:

```powershell
python -W error client.py --record trace.jsonl
python -W error wire_recorder.py --check trace.jsonl
```

Đoạn trích sau từ một lần chạy cho thấy hai luồng xen kẽ trên cùng kết nối stdio, rút gọn mỗi thông điệp thành một dòng:

```text
client  id=listen-1  subscriptions/listen                      resourceSubscriptions=[board://tasks]
server               notifications/subscriptions/acknowledged  subscriptionId=listen-1
client  id=3         tools/call add_task
server               notifications/resources/updated           subscriptionId=listen-1
server  id=3         result
client  id=6         tools/call import_tasks                   progressToken=6
server               notifications/progress (1 of 2)           progressToken=6
server               notifications/progress (2 of 2)           progressToken=6
server               notifications/resources/updated           subscriptionId=listen-1
server  id=6         result
```

Bộ kiểm tra báo lỗi bản ghi trong các trường hợp: yêu cầu khác `server/discover` thiếu phiên bản giao thức `2026-07-28`, xác nhận không có ID đăng ký, cập nhật không ghép được với yêu cầu đăng ký, lời gọi báo tiến độ dùng lại ID của đăng ký, tiến độ mang ID đăng ký, hoặc lời gọi không bao giờ trả kết quả. Dòng cuối của bản ghi đầy đủ thường là lỗi cho yêu cầu `listen-2` đang mở, `-32000 Connection closed`, vì client đóng kết nối mà chưa kết thúc đăng ký đó.

Bộ ghi dùng được với mọi ngôn ngữ. Đặt nó trước lệnh khởi động server mà client của bạn chạy:

```powershell
python wire_recorder.py --out trace.jsonl -- <your server command>
```
<a id="retry-a-lost-write-without-duplicating-it"></a>


## Gửi lại thao tác ghi bị mất phản hồi mà không ghi trùng

Các kênh truyền của 2026-07-28 không nối lại phản hồi đã mất. Khi phản hồi không đến, client chỉ có thể gửi lại, và lần gửi lại là **yêu cầu mới với JSON-RPC ID mới**. Giao thức không cho client biết lần đầu đã chạy hay chưa. Với thao tác đọc thì vô hại, nhưng với thao tác ghi, thay đổi có thể bị áp dụng hai lần.

`add_task` nhận một `operation_key` không bắt buộc, dài 8 đến 128 ký tự. Client tạo một khóa cho mỗi thay đổi dự định và gửi cùng khóa trong mọi lần gửi lại của thay đổi đó. Server ghi lại kết quả theo từng khóa. Lần lặp lại trả về `Already applied: <original message>`, không ghi và không phát sự kiện nữa.

Bài kiểm thử mô phỏng việc mất phản hồi: bộ chuyển tiếp bỏ phản hồi đầu tiên của `add_task`, nên client hết thời gian chờ sau một giây với `MCPError(-32001, "Request 'tools/call' timed out")`, và SDK gửi `notifications/cancelled`. Lúc đó việc ghi đã xảy ra. Client gửi lại:

| Lần gửi lại | Bảng sau đó | Cập nhật trên kênh truyền | Phản hồi của lần gửi lại |
| --- | --- | --- | --- |
| Có `operation_key` | `["Ship"]` | 1 | `Already applied: Added task 1: Ship` |
| Không có khóa | `["Ship", "Ship"]` | 2 | `Added task 2: Ship` |

> [!NOTE]
> Python SDK gộp các sự kiện giống nhau mà bạn chưa đọc, nên luồng đăng ký chỉ cho một sự kiện trong **cả hai** lần chạy, dù khi không có khóa server đã gửi hai. Hãy coi sự kiện là gợi ý cần tải lại, không phải nhật ký thay đổi. Đếm thay đổi từ dữ liệu hoặc từ kênh truyền, đừng đếm theo sự kiện nhận được.

Những điều sau là kinh nghiệm kỹ thuật, không phải quy tắc của giao thức:

- Khi hết thời gian chờ hoặc đứt kết nối, gửi lại với cùng khóa. Đừng lặng lẽ gửi lại khi lỗi xác thực hay phân quyền. Kết quả công cụ có `isError: true` nghĩa là lời gọi đã chạy, đừng gửi lại một cách máy móc.
- Hủy là lời đề nghị, không phải bảo đảm. Server có thể ghi xong trước khi thấy `notifications/cancelled`.
- Bảng này có một người dùng nên khóa áp dụng cho cả bảng. Dịch vụ thật cần gắn khóa với bên gọi và công cụ, cho khóa hết hạn sau thời gian lưu giữ, và lưu khóa trong cùng giao dịch với thao tác ghi.
<a id="handle-every-way-a-stream-ends"></a>


## Xử lý mọi kiểu kết thúc của luồng

Sự kiện không bao giờ được phát lại, nên mọi kiểu kết thúc đều có chung cách phục hồi: đăng ký lại, rồi tải lại những gì bạn cần, bỏ qua bản lưu đệm. Chỉ khác ở cách bạn biết luồng đã kết thúc.

| Kết thúc thế nào | Python SDK làm gì | Bạn làm gì |
| --- | --- | --- |
| Đóng bình thường: server gửi kết quả `complete` | Vòng lặp `async for` kết thúc bình thường | Đăng ký lại khi sẵn sàng, rồi tải lại |
| Luồng bị đứt: kết nối lỗi, không có kết quả | Vòng lặp ném `SubscriptionLost` | Kết nối lại nếu cần, đăng ký lại, rồi tải lại |
| Mã của bạn thoát khối `async with` | SDK hủy yêu cầu `subscriptions/listen` | Không cần làm gì, trừ khi vẫn cần sự kiện |
| Hơn 1.024 sự kiện chưa đọc | SDK coi luồng là bị mất và ném `SubscriptionLost` | Đọc sự kiện kịp thời, đăng ký lại và tải lại |

Đừng gọi lặp lại `listen()` trên client đã mất kết nối. [Bài kiểm thử đứt kết nối](../../../../03-GettingStarted/19-subscriptions/solution/python/test_subscriptions.py) minh họa trình tự phục hồi:

1. Nhận `SubscriptionLost` khi luồng ra của server đóng mà không có kết quả `subscriptions/listen` cuối cùng.
2. Thoát khỏi ngữ cảnh đăng ký và client cũ để các tác vụ được dọn dẹp.
3. Mở **kênh truyền và client mới**. Bộ nhớ đệm dùng chung có thể vẫn chứa bảng trông còn mới nhưng đã lỗi thời. Kết nối lại không làm nó thành mới.
4. Gửi lại `subscriptions/listen` và kiểm tra xác nhận cùng bộ lọc mới.
5. Đọc bảng với `cache_mode="refresh"` để lấy các thay đổi đã lỡ.
6. Xử lý các sự kiện tiếp theo như thường. SDK xóa bản lưu đệm tương ứng trước khi chuyển sự kiện, nên các lần đọc đó không cần `refresh`.

Bài kiểm thử giữ bảng trong bộ nhớ khi thay kết nối. Nó đóng một kênh truyền bằng luồng bộ nhớ của SDK để tạo EOF, không tự ném `SubscriptionLost` và không gọi công cụ đóng bình thường trên luồng đầu tiên. Sau đó nó tạo thay đổi khi mất kết nối, chứng minh sự kiện bị lỡ không được phát lại, và nhận cập nhật mới sau khi phục hồi. Đây là bài kiểm thử mất kênh truyền có kết quả ổn định, không phải kiểm thử lỗi TCP hay khởi động lại tiến trình con.

Vòng phục hồi trong hệ thống thật nên báo việc mất kết nối, giãn thời gian thử lại có giới hạn kèm độ lệch ngẫu nhiên, và tôn trọng việc hủy. Đừng lặng lẽ thử lại khi lỗi xác thực hay phân quyền. Kiểm tra lại ngữ cảnh phân quyền trước khi dùng lại bộ nhớ đệm chung. Việc [phân vùng bộ nhớ đệm](../../04-PracticalImplementation/caching/README.md#share-a-cache-store-safely) vẫn áp dụng sau khi kết nối lại.

> [!TIP]
> Tải lại *sau khi* luồng mới được xác nhận, không phải trước. Nếu không, bạn sẽ lỡ thay đổi xảy ra giữa lúc tải lại và lúc xác nhận.

## Hiểu phần server

[`server.py`](../../../../03-GettingStarted/19-subscriptions/solution/python/server.py) dùng `Server` mức thấp để giữ được tham chiếu đến hàm xử lý đăng ký:

- `InMemorySubscriptionBus` chuyển sự kiện trong một tiến trình. `add_task` phát `ResourceUpdated(uri="board://tasks")` sau khi thay đổi bảng.
- `ListenHandler(bus)` phục vụ `subscriptions/listen`. Nó gửi xác nhận, lọc sự kiện theo từng luồng và gắn ID đăng ký vào mỗi thông điệp. `drain_subscriptions` gọi phương thức `close()` của nó, bắt đầu đóng bình thường mọi luồng mà không chờ chúng xong.
- Kết quả của bảng có `ttlMs: 60000`. Sự kiện nhận được sẽ xóa bản lưu của client trước khi hết hạn, còn sự kiện bị lỡ thì không. Hãy tải lại sau khi đăng ký lại.

`MCPServer` tự tạo bus và hàm xử lý cho bạn. Phát sự kiện từ công cụ bằng `await ctx.notify_resource_updated(uri)` hoặc `await ctx.notify_tools_changed()`. Truyền `subscriptions=False` để tắt `subscriptions/listen`.

Bảng và bus nằm trong bộ nhớ: khởi động lại tiến trình ví dụ sẽ mất các việc. Nếu cần khôi phục trạng thái sau khi server khởi động lại, hãy dùng nơi lưu trữ bền vững của ứng dụng. Chỉ kết nối lại không làm dữ liệu bền vững.

Bus trong bộ nhớ chỉ đến được client kết nối vào cùng tiến trình. Nếu chạy nhiều bản sao sau bộ cân bằng tải, truyền cho `MCPServer` hoặc `ListenHandler` một `SubscriptionBus` dựa trên dịch vụ phát/đăng ký dùng chung để mọi bản sao thấy mọi sự kiện.

## Kiểm chứng hành vi

Từ [`solution/python`](solution/python/README.md), chạy 14 bài kiểm thử trong `test_subscriptions.py`. Chúng dùng client SDK thật và xác minh:

- Xác nhận mang ID đăng ký và bộ lọc đã yêu cầu.
- Sự kiện cập nhật xóa bảng trong bộ nhớ đệm, nên lần đọc sau đến được server.
- Không đăng ký thì bảng lưu đệm vẫn cũ cho đến khi hết TTL hoặc bạn chủ động tải lại.
- Sự kiện chỉ đến các luồng có bộ lọc phù hợp.
- Đóng bình thường kết thúc vòng lặp không lỗi. Lần đăng ký thứ hai có ID mới, và tải lại sẽ lấy được thay đổi đã lỡ.
- EOF trên kênh truyền ném `SubscriptionLost`. Client và kênh truyền mới đăng ký lại với ID mới, tải lại bảng còn trong bộ nhớ đệm, không nhận lại sự kiện đã lỡ và nhận các cập nhật sau đó bình thường.
- Tiến độ của `import_tasks` mang progress token của lời gọi, không mang ID đăng ký, còn sự kiện thay đổi đến trên luồng đăng ký.
- Lần gửi lại sau khi mất phản hồi dùng JSON-RPC ID mới. Có khóa thao tác thì bảng có một việc và kênh truyền có một cập nhật. Không có khóa thì bảng có hai việc và kênh truyền có hai cập nhật.
- Bộ kiểm tra bản ghi từ chối cập nhật không ghép được, tiến độ mang ID đăng ký và yêu cầu khai báo `2025-11-25`.
- `add_task` từ chối tiêu đề trống và khóa thao tác ngắn hơn tám ký tự. `import_tasks` từ chối lô rỗng.
- Client trong tài liệu in đúng kết quả ở trên, và bản ghi stdio của nó vượt qua bộ kiểm tra.

## Phần này thay thế gì

`subscriptions/listen` thay cho `resources/subscribe`, `resources/unsubscribe` và luồng sự kiện HTTP GET riêng. Với HTTP, mỗi yêu cầu đăng ký có luồng phản hồi riêng, và client hủy bằng cách đóng luồng đó. Trên kết nối đã thỏa thuận phiên bản giao thức cũ hơn, Python SDK ném `ListenNotSupportedError` và chỉ bạn đến API cũ `subscribe_resource()`. Xem [nhật ký thay đổi 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) và [những thay đổi trong 2026-07-28](../../01-CoreConcepts/mcp-2026-07-28.md).

## Nguồn tham chiếu

- `modelcontextprotocol/python-sdk@v2.3.0:src/mcp/server/subscriptions.py`, `src/mcp/client/subscriptions.py`, `src/mcp/client/client.py` và `src/mcp/server/mcpserver/context.py`.
- Phần mô phỏng mất kênh truyền dùng `modelcontextprotocol/python-sdk@v2.3.0:src/mcp/shared/memory.py`.
- [Đặc tả về đăng ký nhận thông báo](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions).

Quay lại [lộ trình học của module](../README.md#your-learning-path).
