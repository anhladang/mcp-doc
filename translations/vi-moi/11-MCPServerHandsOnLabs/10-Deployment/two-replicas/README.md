# Chạy cùng một lời gọi trên hai bản sao thật

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bài tự chọn này mở rộng [bài 10, chiến lược triển khai](../README.md). Bạn khởi động hai MCP server thành hai tiến trình riêng của hệ điều hành, đặt một proxy luân phiên phía trước và cho chúng dùng chung một kho dữ liệu. Sau đó bạn cố ý làm hỏng một server và kiểm tra rằng bên gọi không nhận ra.

Hãy hình dung quầy gửi áo khoác có hai nhân viên và một giá treo. Số vé của bạn nằm trên giá, không nằm trong trí nhớ của nhân viên, nên ai cũng lấy được áo cho bạn. Nhân viên vẫn kiểm tra vé có phải của bạn không. Nếu một người nghỉ, người kia tiếp tục làm việc với cùng giá treo.

Dành 45–60 phút cho phần trên máy. Phần Azure là tự chọn.

## Bạn sẽ học được gì

- Vì sao server 2026-07-28 không cần gắn phiên với một bản sao, và cái gì thay thế.
- Cách mã tham chiếu do server cấp luôn gắn với bên gọi đã tạo ra nó, trên mọi bản sao.
- Cách thử lại an toàn khi một bản sao chết sau khi commit: `id` JSON-RPC mới, cùng khóa thao tác của ứng dụng, không lặp tác dụng phụ.
- Cách `traceparent` của W3C trong `_meta` giúp nối các span từ những bản sao khác nhau.
- Cách đo độ trễ lúc mới khởi động và lúc đã chạy ổn định, số lời gọi mỗi bản sao và số thao tác với kho, rồi biến số lượng thành *ước tính* chi phí.
- Vì sao luồng `subscriptions/listen` kéo dài và giới hạn thời gian của serverless mâu thuẫn nhau.

## Chuẩn bị

- Học xong [yêu cầu không lưu trạng thái và mã tham chiếu tường minh](../../../03-GettingStarted/17-stateless-core/README.md). Bài này đưa các bản sao chạy chung tiến trình ở đó thành tiến trình thật.
- Đọc [đăng ký và sự kiện thay đổi](../../../03-GettingStarted/19-subscriptions/README.md) để hiểu bảng so sánh ở phần sau.
- CPython 3.13.17 (phiên bản mục tiêu của khóa học) và `mcp==2.3.0`. Các lần chạy ghi lại dưới đây dùng CPython 3.13.14 trên Windows.
- Phần trên máy không cần Docker, tài khoản đám mây, API mô hình hay thông tin xác thực.

## Các phần khớp với nhau thế nào

```mermaid
flowchart LR
    alice["client.py<br/>alice and bob"] -->|"POST /mcp<br/>Bearer token"| lb["balancer.py<br/>round robin, no affinity"]
    lb --> a["server.py replica A<br/>OS process"]
    lb --> b["server.py replica B<br/>OS process"]
    a --> store[("baskets.sqlite3<br/>shared store")]
    b --> store
    fleet["fleet.py<br/>start, kill, restart"] -.-> a
    fleet -.-> b
```

| Tệp | Vai trò |
| --- | --- |
| `server.py` | Một bản sao. `MCPServer` Streamable HTTP không lưu trạng thái, trả phản hồi JSON. Có công cụ `create_basket`, `add_item` và `view_basket`. Ánh xạ bearer token sang danh tính, thêm header phản hồi `x-replica` và `x-replica-pid`, và có `/healthz`. |
| `balancer.py` | Một reverse proxy luân phiên nhỏ. Nó không bao giờ gắn bên gọi với một bản sao. Nếu không kết nối được, nó thử bản sao kế tiếp. Nếu bản sao chết sau khi yêu cầu đã gửi, nó trả `502` với `x-upstream-error: after-send`, vì không thể biết công cụ đã commit chưa. |
| `fleet.py` | Khởi động hai bản sao và bộ cân bằng tải trên các cổng loopback tạm, chờ `/healthz` có thời hạn, và tắt hoặc khởi động lại một bản sao. |
| `client.py` | Chạy kịch bản, ghi bản sao nào phục vụ từng yêu cầu, thử lại an toàn và in số đo. |
| `cost_estimate.py` | Biến số lượng đo được thành ước tính chi phí có ghi nhãn. |
| `test_two_replicas.py` | Bảy bài kiểm thử chứng minh các bất biến. |
| `Dockerfile`, `../infra/` | Triển khai Azure Container Apps tự chọn. Tác giả khóa học chưa chạy. |

Bộ cân bằng tải là một tiến trình riêng, không phải vòng luân phiên phía client. Vòng lặp phía client có thể tự chọn bản sao, nhưng khi đó client biết về các bản sao, đúng thứ mà bộ cân bằng tải thật che đi. Với proxy, client chỉ thấy một URL, giống như trong Azure.

## Chạy thử

Từ thư mục gốc của kho mã:

```powershell
cd 11-MCPServerHandsOnLabs/10-Deployment/two-replicas/solution/python
python -m pip install -r requirements.txt "pytest>=9.2.0,<10"
python client.py --launch
```

Trên macOS hoặc Linux, dùng `python3` nếu `python` không có trong path.

### Kết quả mong đợi

Mã tiến trình, cổng, trace ID và thời gian khác nhau ở mỗi lần chạy. Thứ tự bản sao có thể bắt đầu bằng `B`. Đây là kết quả của một lần chạy đã ghi lại:

```text
Started replicas A (pid 26416) and B (pid 175632) sharing baskets.sqlite3; balancer at http://127.0.0.1:61606/mcp
alice create_basket                ok          [A#3:200] items=[]
alice add apple                    ok          [B#4:200] items=['apple']
bob view alice's basket            denied      [A#3:200] Error executing tool view_basket: Basket unavailable
bob view alice's basket            denied      [B#4:200] Error executing tool view_basket: Basket unavailable
Recycled A: killed pid 26416 (exit 1)
alice add bread while A is down    ok          [B#5:200] items=['apple', 'bread']
alice add milk while A is down     ok          [B#6:200] items=['apple', 'bread', 'milk']
Restarted A as pid 216096 on a new port
alice view after restart           ok          [A#7:200] items=['apple', 'bread', 'milk']
alice view after restart           ok          [B#8:200] items=['apple', 'bread', 'milk']
alice add cheese (crash, retry)    ok replayed [A#9:502 -> B#10:200] items=['apple', 'bread', 'milk', 'cheese']
Replica A exited with code 70 after committing; the retry was replayed by B
Trace ba68082fee58d280957fa593d06a6a0d in replica logs: [('A', '9', '9b1919ba2d5d9396', 'ok'), ('B', '10', 'bd3d586b22bc2e4e', 'replayed')]
Final items: ['apple', 'bread', 'milk', 'cheese']

Per replica process (local loopback measurement, not a cloud latency):
replica      pid requests startup ms  cold ms warm p50 ms  cold request
A          26416        4       5800     42.5        27.4  server/discover
B         175632       18       5232      5.8         6.9  tools/list
A         216096        1       3707      7.2           -  tools/call
A         211564       11       2864     93.0         6.5  tools/call
MCP requests per replica (both callers): {'A': 16, 'B': 18}
Store operations per replica: {'A': {'tool_calls': 15, 'read_tx': 13, 'write_tx': 2, 'statements': 40}, 'B': {'tool_calls': 16, 'read_tx': 12, 'write_tx': 4, 'statements': 52}}

COST ESTIMATE (x1 of the measured run; not a bill)
meter                                        quantity   unit price         cost
Container Apps vCPU-seconds                   9.15944      not set            -
Container Apps GiB-seconds                    18.3189      not set            -
Container Apps requests (millions)            3.5e-05      not set            -
Store transactions (SQL)                           31      not set            -
Log ingestion (GB)                          1.252e-05      not set            -
total: prices not supplied for Container Apps vCPU-seconds, ...
```

Mỗi chuỗi `[A#9:502 -> B#10:200]` liệt kê bản sao, `id` JSON-RPC và trạng thái HTTP của từng lần thử. Trên Windows, mã thoát của tiến trình bị tắt là `1`. Mã thoát `70` đến từ móc kiểm thử làm bản sao sập sau khi commit.

## Vì sao không cần gắn phiên

Đặc tả quy định MCP là giao thức không lưu trạng thái. Theo mục [Không lưu trạng thái](https://modelcontextprotocol.io/specification/2026-07-28/basic#statelessness), server **KHÔNG NÊN** (SHOULD NOT) yêu cầu client dùng lại cùng kết nối hay tiến trình, và trạng thái kéo dài qua nhiều yêu cầu **PHẢI** (MUST) được tham chiếu bằng một mã tường minh mà client gửi ở từng yêu cầu. [Kênh truyền Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) đã bỏ phiên ở mức giao thức, nên không có `Mcp-Session-Id` để định tuyến theo.

Vậy mã của bạn còn hai việc:

1. **Giữ trạng thái bên ngoài tiến trình.** Cả hai bản sao mở cùng một tệp SQLite. Mỗi lời gọi công cụ mở một giao dịch ngắn riêng, và thao tác ghi dùng `BEGIN IMMEDIATE`, nên hai tiến trình không bao giờ ghi xen kẽ dở dang.
2. **Kiểm tra quyền mỗi lần dùng mã tham chiếu.** `create_basket` trả một `basket_id` không đoán được, và kho ghi lại danh tính sở hữu nó. `view_basket` và `add_item` tra cả giỏ hàng *lẫn* chủ sở hữu. bob nhận cùng câu trả lời `Basket unavailable` cho giỏ của người khác và cho giỏ không tồn tại, nên lỗi không xác nhận mã đó có thật.

Vì cả hai việc nằm trong mã và dữ liệu, thiết lập [gắn phiên](https://learn.microsoft.com/azure/container-apps/sticky-sessions) của Azure Container Apps giữ nguyên mặc định, `none`.

## Thay bản sao mà vẫn giữ trạng thái

`fleet.kill("A")` kết thúc tiến trình của bản sao A. Bộ cân bằng tải không kết nối được, nên gửi yêu cầu sang B, và B đọc giỏ hàng từ kho. `fleet.restart("A")` khởi động một tiến trình mới có mã tiến trình và cổng mới, và bộ cân bằng tải được báo địa chỉ mới. Bản A khởi động lại sau đó phục vụ một giỏ hàng mà nó chưa từng thấy lúc tạo. Đó chính là tính chất cho phép mở rộng thêm bản sao: không bản sao nào sở hữu gì cả.

## Thử lại mà không lặp tác dụng phụ

Lỗi nguy hiểm là khi bản sao commit rồi chết trước khi trả lời. Móc kiểm thử làm đúng như vậy với lời gọi `cheese`:

```mermaid
sequenceDiagram
    participant C as client.py
    participant L as balancer.py
    participant A as replica A
    participant B as replica B
    participant S as shared store
    C->>L: tools/call add_item (id 9, key K)
    L->>A: forward
    A->>S: insert item, remember key K
    A--xL: process exits before replying
    L-->>C: 502, x-upstream-error: after-send
    C->>L: tools/call add_item (id 10, same key K)
    L->>B: forward
    B->>S: key K already used for this request
    B-->>C: stored result, replayed: true
```

Hai quy tắc giúp việc thử lại an toàn:

- **`id` JSON-RPC mới cho mỗi lần thử.** `id` chỉ ghép phản hồi với yêu cầu của nó. Đặc tả yêu cầu nó khác mọi yêu cầu mà bên gửi còn đang chờ, và không nói gì về việc công việc đã xảy ra hay chưa. SDK cấp `id` mới cho mỗi lần thử, nên đừng dùng `id` để phát hiện trùng lặp.
- **Cùng khóa thao tác cho cùng ý định.** `add_item` và `create_basket` yêu cầu một `operation_key`. Kho lưu từng khóa, theo danh tính, kèm dấu vân tay của đối số và kết quả, trong cùng giao dịch với thay đổi. Lặp lại với cùng đối số trả kết quả đã lưu với `replayed: true`. Lặp lại với đối số *khác* bị từ chối với `Operation key already used for a different request`.

`client.py` chỉ thử lại công cụ chỉ đọc hoặc lời gọi có khóa thao tác. Khóa và giỏ hàng có thời hạn, nên kho không phình mãi.

## Nối trace qua các bản sao

Đặc tả dành riêng các khóa `traceparent`, `tracestate` và `baggage` trong [`_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic#_meta) cho W3C Trace Context. `client.py` gửi một trace ID cho cả thao tác `cheese` và một span ID mới cho mỗi lần thử:

```python
meta = {"traceparent": f"00-{trace_id}-{span_id}-01"}
```

Bộ cân bằng tải ghi trace ID mà nó chuyển tiếp, và mỗi bản sao ghi một dòng nhật ký JSON `tool_call` có `trace_id`, `parent_span_id`, `jsonrpc_id` và `operation_key`. Trong kết quả mong đợi, bản sao A ghi lần thử đã commit và bản sao B ghi lần phát lại, đều thuộc trace `ba68082fee58d280957fa593d06a6a0d`. Tìm ID đó là bạn thấy cả hai span. `traceparent` sai định dạng bị bỏ qua, và bản sao bắt đầu một trace mới.

Bài này ghi dòng nhật ký thay vì xuất span OpenTelemetry, để bạn đọc được mà không cần bộ thu thập. Tên các trường tương ứng với những gì một exporter sẽ gửi.

## Đo độ trễ, lời gọi và thao tác với kho

Bảng độ trễ có một dòng cho mỗi *tiến trình* bản sao, nên bản sao khởi động lại có dòng mới:

- **Startup ms**: từ lúc tạo tiến trình đến khi `/healthz` báo khỏe.
- **Cold ms**: yêu cầu MCP đầu tiên mà tiến trình đó phục vụ.
- **Warm p50 ms**: trung vị của các yêu cầu còn lại.
- **Requests** và **store operations**: do client, đường dẫn `/stats` của từng bản sao và các dòng nhật ký cùng đếm. Bài kiểm thử kiểm tra ba nguồn khớp nhau.

Đây là số đo loopback trên một máy. Chúng cho thấy thời gian nằm ở đâu, như lúc khởi động trình thông dịch, nhưng không phải độ trễ đám mây. Bài kiểm thử kiểm tra bất biến chứ không kiểm tra ngưỡng thời gian: cả hai bản sao đều phục vụ và trạng thái còn nguyên.

## Ước tính chi phí từ số đo

`cost_estimate.py` cho ra **ước tính**, ghi nhãn là kinh nghiệm kỹ thuật. Nó không phải hóa đơn, bảng giá hay yêu cầu của giao thức:

```text
quantity                = measured count x (target requests / measured requests)
vCPU-seconds            = replica seconds x vCPU per replica
GiB-seconds             = replica seconds x memory GiB per replica
million requests        = requests / 1,000,000
store transactions      = read transactions + write transactions
log GB                  = log bytes / 1,000,000,000
estimate                = sum of (quantity x unit price you supply)
```

Khóa học không kèm giá, vì giá thay đổi và phụ thuộc khu vực, tiền tệ. Sao chép `prices.example.json` thành `prices.json`, điền đơn giá từ các trang giá Azure được dẫn, rồi chạy:

```powershell
python client.py --launch --usage-out usage.json
python cost_estimate.py usage.json --prices prices.json --target-requests 1000000
```

Ước tính dùng cỡ vCPU và bộ nhớ khớp với `infra/main.bicep`. Nó không trừ phần miễn phí hằng tháng, vì phần đó dùng chung cho mọi ứng dụng trong subscription của bạn. Nhân tuyến tính ước tính cao hơn thực tế với ứng dụng bận, và thấp hơn khi `minReplicas` giữ bản sao nhàn rỗi, nên hãy so với số liệu thật nếu bạn triển khai.

## Luồng kéo dài và giới hạn của nền tảng

Lời gọi công cụ ngắn hợp với hầu hết nền tảng. Luồng `subscriptions/listen` thì khác: đó là một yêu cầu có phản hồi được giữ mở.

| Câu hỏi | `subscriptions/listen` (giao thức) | Azure Container Apps | Azure Functions, HTTP trigger |
| --- | --- | --- | --- |
| Một yêu cầu kéo dài được bao lâu? | Giao thức không đặt mức tối đa. Luồng mở cho đến khi client hủy, server kết thúc hoặc kênh truyền đóng. | [Thời gian chờ yêu cầu của ingress là 240 giây](https://learn.microsoft.com/azure/container-apps/ingress-overview). Premium ingress, chạy trên workload profile dành riêng có tính phí, thêm [thời gian chờ khi nhàn rỗi 4–30 phút](https://learn.microsoft.com/azure/container-apps/ingress-environment-configuration#advanced-ingress-settings) (mặc định 4). | Hàm kích hoạt bằng HTTP phải trả lời trong [230 giây](https://learn.microsoft.com/azure/azure-functions/functions-scale#timeout) ở mọi gói. Sau đó bên gọi nhận `502` trong khi hàm vẫn chạy. |
| Có giới hạn thực thi riêng không? | Không. | Không có giới hạn theo yêu cầu ngoài ingress. Bản sao chạy đến khi bị thu bớt. | Thời gian chờ của hàm: gói Consumption mặc định 5 phút, tối đa 10. Flex Consumption, Premium và Dedicated: mặc định 30 phút. |
| Điều gì xảy ra khi luồng kết thúc bất ngờ? | [Kênh truyền đóng mà không có kết quả hoàn thành](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions#cancellation). Client có thể kết nối lại, phải gửi lại `subscriptions/listen` và nên lấy trạng thái hiện tại, vì thông báo bị lỡ không được phát lại. | Cùng quy tắc giao thức. Việc thu bớt bản sao hay bản phát hành mới cũng có thể kết thúc luồng đang mở. | Cùng quy tắc giao thức, nhưng gặp thường xuyên hơn nhiều. |
| Có hợp với bài này không? | Không dùng. Công cụ của bài là lời gọi ngắn. | Hợp với lời gọi ngắn. Luồng dài cần client biết kết nối lại và lấy lại dữ liệu. | Lời gọi ngắn thì hợp. Luồng listen kéo dài không vừa giới hạn HTTP. |

Giới hạn của nền tảng là thực tế kỹ thuật. Có chấp nhận kết nối lại thường xuyên hay không là lựa chọn kỹ thuật, không phải yêu cầu của giao thức. Bài này chưa kiểm chứng việc giới hạn 240 giây của Container Apps có cắt một luồng vẫn đang gửi sự kiện hay không. Hãy thử trên bản triển khai của bạn trước khi dựa vào đó.

## Tự chọn: triển khai lên Azure Container Apps trong ngân sách

> [!IMPORTANT]
> **Triển khai UNVERIFIED (chưa kiểm chứng).** Tác giả khóa học đã biên dịch và kiểm tra `infra/main.bicep` bằng Bicep CLI 0.49.2, nhưng chưa build image hay triển khai. Các bước này tạo tài nguyên tính phí: container registry gói Basic, storage account, Log Analytics workspace và container app. Ngân sách chỉ gửi cảnh báo chứ không chặn chi tiêu, và dữ liệu chi phí có thể trễ 8–24 giờ. Hãy xóa hết khi xong.

`infra/main.bicep` giữ bản triển khai nhỏ gọn:

- Mặc định `minReplicas: 0`, nên ứng dụng [thu về 0](https://learn.microsoft.com/azure/container-apps/scale-app) và không tính phí sử dụng khi nhàn rỗi.
- `maxReplicas: 2`, mức cao nhất mà mẫu cho phép.
- Gắn phiên `none`, chế độ một bản phát hành, và 0.25 vCPU với 0.5 GiB mỗi bản sao.
- Giới hạn lượng dữ liệu nạp hằng ngày của Log Analytics và lưu 30 ngày.
- Ngân sách tháng có cảnh báo ở 50% và 90% chi phí thực tế và ở 100% chi phí dự báo.
- Image được kéo bằng managed identity, và bearer token ngẫu nhiên được truyền dưới dạng secret. Server từ chối khởi động ngoài loopback nếu dùng token mẫu công khai.

> [!WARNING]
> Mẫu này gắn tệp SQLite từ một Azure Files share. Cách đó giúp bài tập chỉ có một thành phần, nhưng theo [hướng dẫn của chính SQLite](https://www.sqlite.org/useovernet.html), SQLite trên hệ thống tệp mạng chỉ an toàn khi ít truy cập đồng thời. Với lưu lượng thật, hãy đặt cùng giao ước kho đó trong một cơ sở dữ liệu được quản lý.

Triển khai bằng PowerShell 7 và Azure CLI. `az acr build` build image trong Azure, nên bạn không cần Docker:

```powershell
cd 11-MCPServerHandsOnLabs/10-Deployment/two-replicas/infra
az login
./deploy.ps1 -ResourceGroup rg-two-replicas -Location <region> -BudgetAmount <amount> -BudgetEmail <you@example.com>
```

Script in URL MCP và đặt `TWO_REPLICAS_TOKEN` cùng `TWO_REPLICAS_BOB_TOKEN` trong phiên PowerShell của bạn mà không in giá trị.

Để đo hai bản sao đã chạy sẵn, chỉ nâng mức tối thiểu trong lúc đo:

```powershell
az containerapp update --name two-replicas --resource-group rg-two-replicas --min-replicas 2
cd ../solution/python
python client.py --url <mcp-url>
az containerapp update --name two-replicas --resource-group rg-two-replicas --min-replicas 0
```

Để đo lúc khởi động từ đầu, chờ đến khi ứng dụng thu về 0. Việc thu bớt diễn ra sau một khoảng chờ, nên hãy kiểm tra bằng `az containerapp replica list --name two-replicas --resource-group rg-two-replicas`. Sau đó chạy lại client. Yêu cầu đầu tiên sẽ gồm cả thời gian khởi động bản sao.

Tên bản sao lấy từ biến môi trường `CONTAINER_APP_REPLICA_NAME`. Số thao tác với kho và việc nối trace lấy từ [nhật ký console trong Log Analytics](https://learn.microsoft.com/azure/container-apps/log-monitoring):

```kusto
ContainerAppConsoleLogs_CL
| where ContainerAppName_s == "two-replicas"
| extend e = parse_json(Log_s)
| where tostring(e.event) == "tool_call"
| summarize calls = count(), read_tx = sum(toint(e.store_read_tx)),
    write_tx = sum(toint(e.store_write_tx)) by replica = tostring(e.replica)
```

```kusto
ContainerAppConsoleLogs_CL
| extend e = parse_json(Log_s)
| where tostring(e.trace_id) == "<trace-id>"
| project TimeGenerated, replica = tostring(e.replica), jsonrpc_id = tostring(e.jsonrpc_id),
    parent_span_id = tostring(e.parent_span_id), outcome = tostring(e.outcome)
```

Đo chi phí thật trong cổng Azure: mở **Cost Management** > **Cost analysis**, đặt phạm vi là resource group của bạn, nhóm theo **Meter** và dùng độ chi tiết theo ngày. So với đầu ra của `cost_estimate.py` và chỉnh lại các giả định. Chờ khoảng một ngày để có dữ liệu.

Xóa mọi thứ:

```powershell
./deploy.ps1 -ResourceGroup rg-two-replicas -Teardown
az group exists --name rg-two-replicas
```

Lệnh thứ hai in `false` khi đã xóa xong.

## Kiểm chứng

Chạy kiểm thử từ `solution/python`:

```powershell
python -m pytest -q test_two_replicas.py
```

Kết quả mong đợi: `7 passed`. Mỗi bài kiểm thử tự khởi động cặp bản sao riêng, nên cả bộ mất một hai phút. Thêm `-s` để xem bảng độ trễ.

| Tiêu chí | Bài kiểm thử |
| --- | --- |
| Lời gọi luân phiên giữa hai tiến trình, và mã tham chiếu từ bản sao này dùng được trên bản kia mà không cần header phiên | `test_calls_alternate_and_handle_works_on_both_replicas` |
| Danh tính khác bị từ chối trên cả hai bản sao, và yêu cầu không có token nhận `401` | `test_other_principal_is_denied_on_either_replica` |
| Tắt bản sao đã tạo mã tham chiếu, tiếp tục trên bản kia, khởi động lại và đọc cùng trạng thái trên cả hai; bob vẫn bị từ chối | `test_recycling_a_replica_preserves_authorized_state` |
| Sập sau khi commit được thử lại với `id` JSON-RPC mới và cùng khóa thao tác, không trùng mặt hàng; dùng lại khóa cho đối số khác bị từ chối | `test_retry_after_crash_uses_new_jsonrpc_id_and_no_duplicate` |
| Một trace ID nối bộ cân bằng tải và cả hai bản sao; `traceparent` sai định dạng bắt đầu trace mới | `test_traceparent_correlates_spans_across_replicas` |
| Độ trễ lúc mới khởi động và lúc ổn định, số yêu cầu mỗi bản sao và số thao tác với kho được đo, đếm theo ba cách và đưa vào ước tính có ghi nhãn | `test_measures_cold_warm_latency_call_counts_and_store_ops` |
| Bản sao lắng nghe ngoài loopback từ chối token mẫu công khai | `PublicModeTest.test_public_mode_refuses_fixture_credentials` |

Tự kiểm tra:

- Vì sao bộ cân bằng tải chuyển được sang bản sao khác khi lỗi kết nối, nhưng không làm được sau khi đã gửi yêu cầu?
- Điều gì sẽ sai nếu lần thử lại dùng cùng khóa thao tác nhưng đổi mặt hàng?
- Số nào trong bảng sẽ thay đổi trên Azure, và số nào giữ nguyên?

## Nguồn tham chiếu

Đặc tả (2026-07-28):

- [Không lưu trạng thái](https://modelcontextprotocol.io/specification/2026-07-28/basic#statelessness) và [ngữ cảnh trace trong `_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic#_meta)
- [Kênh truyền Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [Đăng ký và hủy](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions)

Python SDK `mcp==2.3.0` ([bản phát hành](https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.3.0)):

- `MCPServer(...)`, `tool()` và `streamable_http_app()` với `stateless_http=True` và `json_response=True`: `src/mcp/server/mcpserver/server.py`.
- `Context.request_context.meta` mang `_meta` của client, gồm cả `traceparent`: `src/mcp/server/mcpserver/context.py` và `src/mcp/server/context.py`.
- `id` JSON-RPC mới cho mỗi yêu cầu: `src/mcp/shared/jsonrpc_dispatcher.py`.
- `502` từ bộ cân bằng tải trở thành `MCPError` với mã `-32603`: `src/mcp/client/streamable_http.py`.

Azure, trên Microsoft Learn:

- [Tổng quan ingress](https://learn.microsoft.com/azure/container-apps/ingress-overview), [gắn phiên](https://learn.microsoft.com/azure/container-apps/sticky-sessions) và [thiết lập ingress của môi trường](https://learn.microsoft.com/azure/container-apps/ingress-environment-configuration)
- [Quy tắc mở rộng và giới hạn bản sao](https://learn.microsoft.com/azure/container-apps/scale-app), [kiểm tra sức khỏe](https://learn.microsoft.com/azure/container-apps/health-probes) và [gắn lưu trữ Azure Files](https://learn.microsoft.com/azure/container-apps/storage-mounts)
- [Tính phí và phần miễn phí](https://learn.microsoft.com/azure/container-apps/billing) và [biến môi trường có sẵn](https://learn.microsoft.com/azure/container-apps/environment-variables)
- [Thời gian chờ của Azure Functions](https://learn.microsoft.com/azure/azure-functions/functions-scale#timeout) và [giới hạn của HTTP trigger](https://learn.microsoft.com/azure/azure-functions/functions-bindings-http-webhook-trigger)
- [Tạo ngân sách](https://learn.microsoft.com/azure/cost-management-billing/costs/tutorial-acm-create-budgets) và [giới hạn hằng ngày của Log Analytics](https://learn.microsoft.com/azure/azure-monitor/logs/daily-cap)
- Giá: [Container Apps](https://azure.microsoft.com/pricing/details/container-apps/), [Azure Files](https://azure.microsoft.com/pricing/details/storage/files/) và [Azure Monitor](https://azure.microsoft.com/pricing/details/monitor/)

Tác giả khóa học đã biên dịch và kiểm tra `infra/main.bicep` (Bicep CLI 0.49.2, không có cảnh báo) và phân tích `infra/deploy.ps1` không lỗi. Chưa kiểm chứng: triển khai mẫu, build image, chạy script triển khai, khóa tệp SQLite trên Azure Files, xóa ngân sách, các truy vấn KQL, chi phí thật, và cách Container Apps hay Functions xử lý luồng `subscriptions/listen` kéo dài.

## Học tiếp

Quay lại [bài 10, chiến lược triển khai](../README.md), hoặc đọc [mở rộng ứng dụng MCP không lưu trạng thái](../../../05-AdvancedTopics/mcp-scaling/README.md) để biết các mẫu cho hệ thống thật.
