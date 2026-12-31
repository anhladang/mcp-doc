# Lưu đệm danh mục mà không để lộ dữ liệu giữa các khách hàng

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian dự kiến:** 45–60 phút, chưa tính thiết lập và tải xuống. Dùng CPython `3.13.17` và SDK `mcp` chính thức `2.3.0`.

Trước khi bắt đầu, hãy học xong [bài phân trang](../pagination/README.md). Bài đó dùng cùng ý tưởng danh mục và cùng các lệnh.

Tìm hiểu cách server cho client biết kết quả còn mới trong bao lâu và ai được dùng lại. Sau đó quan sát client của SDK trả các lần đọc lặp lại từ bộ nhớ đệm. [Server](../../../../04-PracticalImplementation/caching/server.py) và [client](../../../../04-PracticalImplementation/caching/client.py) chạy được dùng SDK chính thức. [Bản TypeScript](typescript/README.md) chạy cùng các kịch bản bằng TypeScript SDK.

## Mục tiêu bài học

- Đặt `ttlMs` và `cacheScope` cho một kết quả, hoặc điền chúng từ gợi ý chung của server.
- Dự đoán lời gọi nào của client đến server, lời gọi nào được trả từ bộ nhớ đệm, và chứng minh bằng cách đếm yêu cầu.
- Chọn `cache_mode` cho một lời gọi: `use`, `refresh` hoặc `bypass`.
- Giữ kết quả riêng tư trong đúng một ngữ cảnh phân quyền khi dùng chung kho lưu đệm.
- Xóa một mục còn mới khi có thông báo thay đổi, và không bao giờ lưu đệm lần gửi lại của yêu cầu nhiều lượt (MRTR).
- Đo độ ổn định của phần đầu prompt tách riêng với tỷ lệ trúng bộ nhớ đệm danh mục.

## Vì sao cần lưu đệm?

Client thường hỏi cùng một danh sách hoặc tài nguyên nhiều lần: trước mỗi lượt của mô hình, sau khi kết nối lại, hoặc khi người dùng mở một bảng. Nếu câu trả lời chưa đổi, mỗi yêu cầu đều phí thời gian và năng lực server. [Đặc tả về lưu đệm](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching) (SEP-2549) cho phép server gắn hai gợi ý vào kết quả hoàn chỉnh:

| Trường | Ý nghĩa | Ví dụ trong bài |
| --- | --- | --- |
| `ttlMs` | Số mili giây client có thể coi kết quả là còn mới. `0` nghĩa là cũ ngay lập tức. | Danh sách danh mục: `60000`. Trạng thái trực tiếp: `0`. |
| `cacheScope` | `"public"` nếu kết quả không có dữ liệu riêng của người dùng, `"private"` nếu có. | Mục trong danh mục: `public`. Hồ sơ: `private`. |

Server **phải** đưa các gợi ý này vào kết quả hoàn chỉnh của `server/discover`, bốn phương thức liệt kê và `resources/read`. Kết quả `input_required` trong [yêu cầu nhiều lượt](../../03-GettingStarted/18-multi-round-trip/README.md) không được lưu đệm.

### TTL không phải chu kỳ hỏi lại

Hãy xem `ttlMs` như hạn sử dụng, không phải đồng hồ báo thức. Client kiểm tra độ mới khi cần dữ liệu, và chỉ tải lại nếu bản đang có đã cũ. Đặc tả nói client **KHÔNG NÊN** (SHOULD NOT) coi TTL là chu kỳ tự động tải lại ngầm. Bản triển khai nào vẫn chọn hỏi định kỳ thì **PHẢI** (MUST) thêm độ lệch ngẫu nhiên và giãn thời gian.

Bài kiểm thử lần đọc đầu, đọc lại và hết hạn kiểm tra điều này: khi một mục hết hạn, số yêu cầu không đổi cho đến khi mã của bạn đọc lại mục đó.

## Chạy ví dụ hoàn chỉnh

Từ thư mục này, dùng Python `3.13.17`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r ..\samples\python\requirements-test.txt
python client.py
python -m pytest -q ..\samples\python\tests
```

Client khởi động server dưới dạng tiến trình con, đọc một số tài nguyên nhiều lần và in kết quả. Mỗi phản hồi của server mang một số tăng dần theo từng lần đọc đến được server. Số lặp lại nghĩa là client đã trả lần đọc đó từ bộ nhớ đệm:

```json
{
  "supported_versions": ["2026-07-28"],
  "catalog": {"ttl_ms": 60000, "cache_scope": "public"},
  "item_reads": ["Item 001 (response 1)", "Item 001 (response 1)"],
  "live_reads": ["Live status (response 2)", "Live status (response 3)"],
  "profile_reads": [
    "Profile for the signed-in user (response 4)",
    "Profile for the signed-in user (response 4)",
    "Profile for the signed-in user (response 5)",
    "Profile for the signed-in user (response 5)"
  ]
}
```

Kết quả thật được thụt lề trên nhiều dòng hơn. Cách đọc:

- Lần đọc mục thứ hai trúng bộ nhớ đệm, nên lặp lại phản hồi 1.
- Trạng thái trực tiếp có `ttlMs: 0`, nên cả hai lần đọc đều đến server.
- Lần đọc hồ sơ thứ ba dùng `cache_mode="refresh"`. Nó tải phản hồi 5 và lưu lại, nên lần thứ tư dùng lại phản hồi 5.

Nếu PowerShell chặn việc kích hoạt, dùng `.\.venv\Scripts\python.exe` thay cho `python` trong từng lệnh.

## Hiểu phần server

[server.py](../../../../04-PracticalImplementation/caching/server.py) dùng `Server` mức thấp của SDK và đặt gợi ý theo hai cách:

- **Gợi ý chung cho cả server.** `cache_hints={"resources/list": CacheHint(ttl_ms=60000, scope="public")}` điền cả hai trường cho mọi trang `resources/list`. Đặc tả yêu cầu mọi trang của một danh sách dùng cùng `cacheScope`, và gợi ý chung bảo đảm điều đó.
- **Giá trị cho từng kết quả.** Hàm xử lý `resources/read` trả `ttl_ms` và `cache_scope` trong từng `ReadResourceResult`, vì mỗi URI cần giá trị khác nhau. Trường do hàm xử lý đặt luôn thắng gợi ý chung.

| Tài nguyên | `ttlMs` | `cacheScope` | Lý do |
| --- | --- | --- | --- |
| `catalog://items/001`–`003` | `300000` | `public` | Giống nhau với mọi người và hiếm khi đổi. |
| `account://profile` | `30000` | `private` | Nội dung tùy người hỏi. |
| `status://live` | `0` | `private` | Thay đổi ở mỗi lần đọc. |
| `report://export` | `30000` | `private` | Trước tiên hỏi định dạng qua yêu cầu nhiều lượt. Client không bao giờ lưu đệm, bất kể gợi ý. |

`resources/list` trả sáu tài nguyên này, mỗi lần ba cái, nên trang thứ hai có con trỏ `catalog-v1:3`. Nội dung hồ sơ và báo cáo nêu tên bên gọi mà `build_server(caller=...)` nhận. Đối số đó thay cho danh tính mà middleware xác thực của bạn xác định, mặc định là "the signed-in user".

Chỉ chọn `public` khi kết quả không chứa gì riêng của bên gọi. Gateway hoặc proxy dùng chung có thể trả kết quả công khai cho bất kỳ ai, kể cả khi yêu cầu ban đầu có xác thực.

## Hiểu phần client

`Client` của SDK mặc định có lưu đệm. `Client(server, mode="2026-07-28")` dùng kho riêng trong bộ nhớ của client đó và tuân theo gợi ý của server. Giữ nguyên ngữ cảnh phân quyền trong suốt vòng đời client, kể cả khi không dùng kho chung. Truyền `cache=None` để tắt lưu đệm.

Client chỉ lưu:

- **Trang đầu** của `tools/list`, `prompts/list`, `resources/list` và `resources/templates/list`. Các trang tiếp theo có con trỏ luôn đến server. Con trỏ là chuỗi rỗng vẫn là con trỏ, không phải trang đầu.
- Kết quả `resources/read`, theo khóa URI.

Lời gọi có truyền `meta` luôn đến server, rồi thay mục đã lưu.

### Không bao giờ lưu đệm lần gửi lại của MRTR

[Yêu cầu nhiều lượt](../../03-GettingStarted/18-multi-round-trip/README.md) trả lời bằng `resultType: "input_required"`, rồi client gửi lại kèm `inputResponses` và `requestState`. Đặc tả nói kết quả trung gian có `resultType: "input_required"` không được lưu đệm và không mang gợi ý lưu đệm. Đặc tả cũng nói kết quả tạo ra từ lần gửi lại, tức yêu cầu mang `inputResponses` hoặc `requestState`, **KHÔNG ĐƯỢC** (MUST NOT) lưu đệm, vì chúng phụ thuộc vào đầu vào không nằm trong khóa lưu đệm.

`report://export` cho thấy lý do. Kết quả cuối của nó có `ttlMs: 30000` và `cacheScope: "private"`, nhưng nội dung phụ thuộc định dạng người dùng chọn. Nếu client lưu nó chỉ theo URI, lần đọc sau sẽ dùng lại câu trả lời trước mà không hỏi lại.

Client Python SDK tự tuân theo quy tắc này. Nó không bao giờ lưu kết quả đi qua `input_required`, và lời gọi mà bạn truyền sẵn `input_responses` hoặc `request_state` luôn đến server mà không đọc hay ghi bộ nhớ đệm. Mỗi lượt là một yêu cầu thật: hai lần đọc `report://export` đến server bốn lần.

### Chọn chế độ lưu đệm

Mỗi lời gọi lưu đệm được nhận một `cache_mode`:

| `cache_mode` | Đọc bộ nhớ đệm? | Ghi bộ nhớ đệm? | Dùng khi |
| --- | --- | --- | --- |
| `"use"` (mặc định) | Có | Có | Đọc bình thường. |
| `"refresh"` | Không | Có | Bạn biết dữ liệu đã đổi, ví dụ sau khi chính bạn ghi. |
| `"bypass"` | Không | Không | Cần một câu trả lời mới mà không ảnh hưởng bộ nhớ đệm. |

### Khi nào mục bị xóa

Hết TTL không phải cách duy nhất khiến một mục bị cũ. Client còn xóa:

- Trang đầu của danh sách khi con trỏ trang sau trả `-32602` (`Invalid Params`). Đặc tả nói nếu con trỏ không còn hợp lệ, client **NÊN** (SHOULD) bỏ mọi trang đã lưu và tải lại từ đầu.
- Danh sách hoặc tài nguyên khi có sự kiện thay đổi tương ứng trên luồng `subscriptions/listen`. [Bài đăng ký nhận thông báo](../../03-GettingStarted/19-subscriptions/README.md) trình bày chính luồng này.

### Xóa bộ nhớ đệm khi có thông báo thay đổi

Đặc tả nói khi nhận được thông báo liên quan lúc phản hồi đã lưu vẫn còn mới, thông báo đó **làm mất hiệu lực** phản hồi, và nó phải được coi là cũ ngay. Trong `2026-07-28`, thông báo thay đổi đến trên luồng `subscriptions/listen`, nên bạn chỉ nhận được khi khối `client.listen(...)` đang mở.

Trong Python SDK, việc này là **tự động**. Bạn không cần viết mã xóa. Khi luồng đang mở, client xóa các mục tương ứng trước khi vòng lặp của bạn nhận sự kiện:

| Sự kiện | Mục SDK xóa |
| --- | --- |
| Danh sách công cụ thay đổi | Trang đầu `tools/list` đã lưu. |
| Danh sách prompt thay đổi | Trang đầu `prompts/list` đã lưu. |
| Danh sách tài nguyên thay đổi | Trang đầu `resources/list` và `resources/templates/list` đã lưu. Thay đổi danh sách không xóa các mục `resources/read`. |
| Tài nguyên được cập nhật | Chỉ mục `resources/read` của URI đó. |

Vì vậy, lần đọc tiếp theo sau sự kiện đến server đúng một lần, và lần đọc sau nữa lại lấy từ bộ nhớ đệm. Nếu bạn biết có thay đổi theo cách khác, như webhook, hãy tự truyền `cache_mode="refresh"` cho lần đọc kế tiếp.

`build_server(bus=...)` nối hàm xử lý `subscriptions/listen` với một bus sự kiện trong bộ nhớ, để bài kiểm thử phát thay đổi khi mục vẫn còn mới.
<a id="share-a-cache-store-safely"></a>


## Dùng chung kho lưu đệm một cách an toàn

Gateway hoặc host nhiều người dùng có dùng chung kho phải tách theo **ngữ cảnh phân quyền**, không chỉ theo người dùng. Cùng một người có thể có scope, tenant, thông tin xác thực hoặc quyền thực tế khác nhau. Đặc tả nói bộ nhớ đệm riêng tư **không được** dùng chung giữa các ngữ cảnh phân quyền, kể cả giữa các access token khác nhau.

Hàm hỗ trợ `AuthorizationContext` trong [client.py](../../../../04-PracticalImplementation/caching/client.py) tạo phân vùng từ issuer, subject, tenant, audience, các scope có hiệu lực, định danh thông tin xác thực và phiên bản chính sách phân quyền. Nó sắp xếp scope trước khi băm, nên thứ tự scope không làm đổi phân vùng.

Ví dụ cấu hình chạy được này dùng **dữ liệu kiểm thử**, không phải xác thực thật. Trong ứng dụng, hãy điền mọi trường từ middleware xác thực và phân quyền đáng tin cậy, sau khi nó đã kiểm tra thông tin xác thực và xác định quyền có hiệu lực:

```python
from mcp.client.caching import CacheConfig, InMemoryResponseCacheStore
from client import AuthorizationContext

context = AuthorizationContext(
    issuer="https://issuer.example",
    subject="alice",
    tenant="team-a",
    audience="https://contoso.example/mcp",
    scopes=frozenset({"profile:read"}),
    credential_id="fixture-credential-1",
    policy_revision="fixture-policy-1",
)
store = InMemoryResponseCacheStore()
cache = CacheConfig(
    store=store,
    partition=context.cache_partition(),
    target_id="https://contoso.example/mcp",
)
```

- `partition` là bắt buộc khi dùng kho tùy chỉnh. Không bao giờ chỉ dùng ID người dùng, và không tin `clientInfo`, đối số công cụ hay claim chưa kiểm tra của token để chọn phân vùng. Băm các trường không kiểm tra thông tin xác thực và không cấp quyền.
- `credential_id` là định danh không mang ý nghĩa, do middleware đáng tin cậy gán cho một thông tin xác thực đã kiểm tra. Đổi nó khi xoay vòng token, kể cả khi subject và scope không đổi. Đừng đặt bearer token vào khóa lưu đệm hay nhật ký.
- `policy_revision` thay đổi khi quyền có hiệu lực thay đổi, như thu hồi quyền mà không cấp token mới. Ví dụ này dùng chính sách dựa trên scope. Hãy thêm mọi vai trò hoặc claim mà chính sách của bạn dựa vào, hoặc tắt việc dùng lại bộ nhớ đệm nếu không xác định chắc chắn được các ngữ cảnh tương đương.
- Tạo `Client` mới với phân vùng mới khi **bất kỳ** trường nào ở trên thay đổi, kể cả khi cùng người dùng bị giảm scope. Đừng dùng lại client cũ sau khi quyền thay đổi.
- `target_id` xác định server. Trường này bắt buộc khi dùng kho tùy chỉnh mà server không phải URL, ví dụ tiến trình con stdio.

Xác thực và phân quyền trước khi tra dữ liệu riêng tư đã lưu. TTL không kéo dài hiệu lực của thông tin xác thực, và `cacheScope` không thay cho kiểm soát truy cập từng tài nguyên. Nội dung hồ sơ và giá trị ngữ cảnh trong bài là dữ liệu kiểm thử; bài không triển khai bộ kiểm tra token hay dịch vụ quyền.

> [!WARNING]
> `share_public=True` trả các mục được server đánh dấu `"public"` cho mọi phân vùng cũng bật tùy chọn này. Chỉ bật với server bạn tin là gắn nhãn đúng. Kết quả riêng tư bị gắn nhãn sai sẽ lộ giữa các người dùng. Các mục riêng tư không bao giờ được dùng chung, bất kể thiết lập này.
<a id="count-the-requests-that-reach-the-server"></a>


## Đếm số yêu cầu đến server

Kiểm thử lưu đệm mà chỉ xem trạng thái client vẫn có thể đạt dù client vẫn gọi server, hoặc dù nó trả dữ liệu của người này cho người khác. Server của bài ghi mọi yêu cầu mà hàm xử lý nhận được, dưới dạng cặp `(method, cursor or URI)` trong `Counters.requests`. Bản TypeScript giữ bản ghi tương tự trong `RequestLog`. Mỗi bài kiểm thử xác nhận trên bản ghi đó, và dùng đồng hồ giả lập thay vì chờ hết TTL.

| Kịch bản | Số yêu cầu đến server | Bài kiểm thử Python | Bài kiểm thử TypeScript |
| --- | --- | --- | --- |
| Đọc lần đầu | 1 | `test_cold_warm_and_expired_reads_count_server_requests` | `cold, warm and expired reads count server requests` |
| Đọc lại trong TTL | Thêm 0 | Cùng bài | Cùng bài |
| Đọc khi đã hết hạn | Thêm 1 ở lần đọc kế tiếp. Riêng việc hết hạn không gửi gì. | Cùng bài | Cùng bài |
| Các con trỏ khác nhau | 1 cho trang đầu, rồi 1 cho mỗi lời gọi trang sau, kể cả con trỏ lặp lại | `test_each_distinct_cursor_reaches_the_server` | `the first-page walk is cached and each explicit cursor reaches the server` |
| Con trỏ rỗng `""` | 1, được gửi như một con trỏ. Không nhận trang đầu đã lưu. | Cùng bài Python và [test_pagination.py](../../../../04-PracticalImplementation/samples/python/tests/test_pagination.py) | `an empty cursor reaches the server and a refresh restarts from the first page` |
| Đổi bên gọi trên kho dùng chung | 1 cho mỗi ngữ cảnh phân quyền với hồ sơ riêng tư, nên là 2 với hai bên gọi. Không bên nào thấy mục của bên kia. | `test_caller_switch_never_serves_another_contexts_private_entry` | `a caller switch never serves another context's private entry` |
| Danh sách tài nguyên thay đổi khi còn mới | Thêm 1, một lần. Các lần đọc sau lại lấy từ bộ nhớ đệm, và các mục đã đọc vẫn được giữ. | `test_list_changed_invalidates_a_fresh_entry_once` | `a list change invalidates a fresh list entry once` |
| Tài nguyên được cập nhật | Thêm 1, chỉ cho URI đó | `test_resource_updated_invalidates_only_that_uri` | `a resource update invalidates only that URI` |
| MRTR hoặc lần gửi lại có sẵn dữ liệu | Mọi lượt, mọi lần: 2 cho mỗi lần đọc hoàn tất, 1 cho mỗi lần gửi lại có sẵn dữ liệu | `test_mrtr_results_and_seeded_retries_are_never_cached` | `MRTR rounds and seeded retries are never cached` |

[Bản TypeScript](typescript/README.md) có vài khác biệt thấy được qua số đếm. Client của nó duyệt mọi trang khi gọi `listResources()` không có con trỏ và lưu danh sách gộp, nên lần liệt kê đầu gửi hai yêu cầu. Nó không xóa trang đã lưu khi gặp `-32602`, nên bài tự làm mới. `readResource()` của nó còn lưu cả kết quả đi qua `input_required`, nên bản TypeScript chạy các lượt MRTR bên ngoài bộ nhớ đệm.

### Đo riêng độ ổn định của phần đầu prompt

Trúng bộ nhớ đệm danh mục giúp bớt một yêu cầu MCP. Bộ nhớ đệm prompt của nhà cung cấp mô hình tiết kiệm thứ khác: nó chỉ dùng lại khi phần đầu prompt giống lần trước đến từng byte. Đây là hai con số khác nhau, nên hãy đo riêng.

[client.py](../../../../04-PracticalImplementation/caching/client.py) tạo văn bản danh mục cho prompt bằng `catalog_prompt_prefix()`. Nó giữ thứ tự của server và bỏ những gì thay đổi theo từng lần tải. Qua năm lượt của mô hình (đọc lần đầu, đọc lại, hết hạn, sau khi danh sách đổi, rồi đọc lại), `test_prompt_prefix_stability_is_measured_separately_from_cache_hits` ghi cả hai con số:

| Phép đo | Kết quả qua năm lượt | Lý do |
| --- | --- | --- |
| Tỷ lệ trúng bộ nhớ đệm danh mục | 2 trên 5 lần đọc trang đầu | Hết hạn và thay đổi danh sách đều buộc tải lại. |
| Phần đầu prompt ổn định | 1 giá trị duy nhất | Nội dung danh mục không đổi, nên tải lại vẫn cho cùng dữ liệu. |
| Phần đầu có kèm thời điểm tải | 5 giá trị khác nhau | Một giá trị hay đổi làm mất khả năng dùng lại bộ nhớ đệm prompt, kể cả khi trúng bộ nhớ đệm danh mục. |

Tỷ lệ trúng danh mục thấp không nhất thiết làm mất khả năng dùng lại bộ nhớ đệm prompt, và tỷ lệ cao cũng không bảo đảm có. Kinh nghiệm: chỉ tạo văn bản cho mô hình từ nội dung danh mục, theo thứ tự ổn định, và không để thời điểm hay ID yêu cầu trong phần đầu prompt. Lưu đệm prompt thuộc về nhà cung cấp mô hình, không thuộc MCP. Bài này không gọi mô hình và không đo bộ nhớ đệm của nhà cung cấp.

### Chứng minh bài kiểm thử cách ly có thể thất bại

Kinh nghiệm: sau khi viết bài kiểm thử cách ly, hãy cố tình làm hỏng phần mã nó bảo vệ và xem nó có thất bại đúng lý do không. Trong [client.py](../../../../04-PracticalImplementation/caching/client.py), cho `cache_partition()` trả cùng một chuỗi với mọi ngữ cảnh, rồi chạy:

```powershell
python -m pytest -q -p no:cacheprovider `
  ..\samples\python\tests\test_caching.py -k caller_switch
```

Lúc này Bob nhận hồ sơ đã lưu của Alice, và bài kiểm thử thất bại. Kết quả có đoạn:

```text
AssertionError: assert 'Profile for ... (response 1)' == 'Profile for bob (response 2)'
  - Profile for bob (response 2)
  + Profile for alice (response 1)
```

Hoàn tác thay đổi và chạy lại bài kiểm thử trước khi tiếp tục. Bài kiểm thử vẫn đạt khi phân vùng là hằng số thì không chứng minh được các bên gọi được tách riêng.

## Kiểm chứng hành vi

[Các bài kiểm thử lưu đệm](../../../../04-PracticalImplementation/samples/python/tests/test_caching.py) chạy client SDK thật với server này, dùng đồng hồ giả lập thay vì chờ. Chúng xác minh:

- Gợi ý của danh sách có hiệu lực đến đúng khi hết `ttlMs`, sau đó tải lại.
- Các trang tiếp theo luôn đến server, và con trỏ cũ làm xóa trang đầu đã lưu.
- `ttlMs: 0`, `refresh` và `bypass` hoạt động như bảng ở trên.
- Trong kho dùng chung, người thứ hai tải lại kết quả riêng tư. Khi cả hai client bật `share_public`, kết quả công khai được dùng lại còn kết quả riêng tư thì không.
- Cùng một người chỉ dùng lại mục riêng tư khi ngữ cảnh phân quyền giống hệt. Giảm scope, xoay vòng thông tin xác thực, đổi phiên bản chính sách hoặc khác tenant đều buộc đọc mới, kể cả với `share_public=True`.
- Đọc lần đầu, đọc lại và hết hạn, các con trỏ khác nhau, đổi bên gọi, đổi danh sách, cập nhật tài nguyên và các lượt MRTR gửi đúng số yêu cầu trong [bảng đếm](#count-the-requests-that-reach-the-server).
- Độ ổn định của phần đầu prompt được đo riêng với tỷ lệ trúng danh mục: một phần đầu qua năm lượt, trong khi chỉ hai lượt trúng bộ nhớ đệm.
- Client trong tài liệu in đúng kết quả ở trên.

[Các bài kiểm thử phân trang](../../../../04-PracticalImplementation/samples/python/tests/test_pagination.py) kiểm tra con trỏ rỗng và con trỏ bị bỏ qua được xử lý riêng.

Từ thư mục này, chạy bộ Python:

```powershell
python -m pytest -q -p no:cacheprovider ..\samples\python\tests
```

Để chạy cùng các kịch bản bằng TypeScript, theo [bản TypeScript](typescript/README.md).

## Học tiếp

**Tự kiểm tra:** Server trả `ttlMs: 300000` cho `tools/list`. Client có nên gọi `tools/list` mỗi năm phút không? Không. TTL cho client biết bản của mình còn mới trong bao lâu. Chỉ tải lại khi bạn cần danh sách và bản đang có đã cũ.

Tiếp theo, tìm hiểu cách sự kiện thay đổi thay cho việc hỏi định kỳ trong [bài đăng ký nhận thông báo](../../03-GettingStarted/19-subscriptions/README.md), hoặc quay lại [triển khai thực tế](../README.md).

## Nguồn tham chiếu

- `modelcontextprotocol/python-sdk@v2.3.0:src/mcp/client/caching.py`, `src/mcp/client/client.py` và `src/mcp/server/caching.py`.
- `@modelcontextprotocol/client@2.4.0` và `@modelcontextprotocol/server@2.4.0` cho [bản TypeScript](typescript/README.md).
- [Đặc tả về lưu đệm](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching) và [nhật ký thay đổi 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog).
- [Đặc tả về phân trang](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination).
