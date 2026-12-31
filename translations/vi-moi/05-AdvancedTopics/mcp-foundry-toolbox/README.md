# Xây dựng tác nhân chạy trên dịch vụ với Foundry Toolbox

**Tự chọn – cần đám mây.** Bài này nằm ngoài lộ trình miễn phí cho người mới.

**Giai đoạn 5 · Nâng cao · Tự chọn.** **Thời gian dự kiến:** 60–90 phút, chưa tính tạo tài nguyên đám mây. **Chuẩn bị:** học xong [Foundry Toolbox là gì?](../../03-GettingStarted/16-foundry-toolbox/README.md) (bài 3.16) và [Tích hợp MCP với tác nhân Foundry](../mcp-foundry-agent-integration/README.md) (bài 5.13).

> [!WARNING]
> **Cần Azure (tài nguyên trả phí).** Bạn cần gói đăng ký Azure, một dự án [Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview) có toolbox và một mô hình đã triển khai. Các tài nguyên này có thể tính phí khi còn tồn tại. Hãy bỏ qua bài này nếu bạn theo lộ trình miễn phí; không phần nào sau đó phụ thuộc vào nó. Khi xong, làm theo [Dọn dẹp khi hoàn thành](#clean-up-when-you-finish).

<!-- Separate callouts. -->

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Lưu ý về endpoint trên dịch vụ:** Phiên bản trên áp dụng cho mã và công cụ chạy trên máy của khóa học, không phải dịch vụ do Microsoft vận hành. Bài này không khẳng định endpoint Foundry Toolbox dùng phiên bản MCP nào, và khóa học chưa kiểm thử endpoint đó với `2026-07-28`. Các ví dụ ở đây gọi toolbox qua thư viện tác nhân của Microsoft nên không in phiên bản giao thức. Trước khi dựa vào hành vi của `2026-07-28`, hãy xem [tài liệu Foundry Toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview) và chạy [script liệt kê của bài 3.16](../../03-GettingStarted/16-foundry-toolbox/README.md#step-3-list-tools-with-python), script này in phiên bản mà toolbox của bạn thỏa thuận. Theo dõi tiến độ ở [#1334](https://github.com/microsoft/mcp-for-beginners/issues/1334).

## Bạn sẽ học được gì

Sau bài này, bạn có thể:

- Chạy tác nhân bằng Python hoặc .NET lấy công cụ từ một Foundry toolbox.
- Chỉ ra rằng `require_approval=always` tự nó không chặn lời gọi công cụ, và thêm bước phê duyệt ở phía gọi để hỏi người dùng trước.
- Cố định tác nhân vào một phiên bản toolbox, và giải thích việc đặt phiên bản mặc định.
- Giải thích khi nào nên bật tìm kiếm công cụ cho toolbox lớn.
- Mô tả cách toolbox đăng nhập vào công cụ phía sau thay mặt người dùng.

## Toolkit, Toolbox và cầu nối là ba thứ khác nhau

**Foundry Toolkit** là tiện ích VS Code có thể tạo mã khởi đầu cho toolbox. **Foundry Toolbox** là MCP endpoint được quản lý mà bài này dùng. **Cầu nối MCP** trong [bài 5.13](../mcp-foundry-agent-integration/README.md) là mẫu của khóa học, trong đó mã của bạn đưa công cụ MCP cho tác nhân. Xem [bảng so sánh](../../03-GettingStarted/07-aitk/README.md#toolkit-vs-toolbox-vs-bridge) và các mục [Foundry Toolkit](../../00-Introduction/glossary.md#foundry-toolkit), [Foundry Toolbox](../../00-Introduction/glossary.md#foundry-toolbox) và [cầu nối MCP](../../00-Introduction/glossary.md#mcp-bridge) trong bảng thuật ngữ.

## Các phần của ví dụ

Mỗi ví dụ có hai chương trình:

- **Tác nhân** phục vụ giao thức Responses tại `http://localhost:8088`. Nó kết nối đến toolbox qua MCP bằng token Microsoft Entra và để mô hình chọn công cụ.
- **Chương trình gọi** nhỏ, gửi câu hỏi đến tác nhân. Khi tác nhân muốn chạy công cụ cần phê duyệt, chương trình này hiện tên công cụ cùng đối số và hỏi bạn `y/N` trước khi chạy bất cứ gì.

```mermaid
sequenceDiagram
    participant U as You
    participant C as Caller
    participant A as Hosted agent
    participant T as Foundry toolbox
    U->>C: Question
    C->>A: POST /responses
    A->>T: tools/list (Entra token)
    A-->>C: mcp_approval_request (tool name, arguments)
    C->>U: Approve this MCP tool call? (y/N)
    U-->>C: y or anything else
    C->>A: mcp_approval_response (approve true/false)
    A->>T: tools/call (only if approved)
    A-->>C: Final answer
```

*Mô tả bằng chữ:* bạn đặt câu hỏi cho chương trình gọi, nó chuyển câu hỏi đến tác nhân. Tác nhân liệt kê công cụ của toolbox. Khi mô hình chọn công cụ cần phê duyệt, tác nhân trả yêu cầu phê duyệt thay vì gọi công cụ. Chương trình gọi hiện tên công cụ và đối số rồi chờ `y`. Nó gửi câu trả lời của bạn về trong cùng hội thoại. Tác nhân chỉ gọi công cụ khi bạn phê duyệt, nếu không thì trả lời mà không dùng công cụ.

| Ngôn ngữ | Tác nhân | Chương trình gọi | Bước phê duyệt |
| --- | --- | --- | --- |
| Python | [`python/main.py`](../../../../05-AdvancedTopics/mcp-foundry-toolbox/python/main.py) | [`python/caller.py`](../../../../05-AdvancedTopics/mcp-foundry-toolbox/python/caller.py) | [`python/approval.py`](../../../../05-AdvancedTopics/mcp-foundry-toolbox/python/approval.py) |
| .NET | [`dotnet/HostedAgent/Program.cs`](../../../../05-AdvancedTopics/mcp-foundry-toolbox/dotnet/HostedAgent/Program.cs) | [`dotnet/Caller/Program.cs`](../../../../05-AdvancedTopics/mcp-foundry-toolbox/dotnet/Caller/Program.cs) | [`dotnet/Caller/ApprovalGate.cs`](../../../../05-AdvancedTopics/mcp-foundry-toolbox/dotnet/Caller/ApprovalGate.cs) |

Các bước thiết lập và chạy nằm trong [README Python](python/README.md) và [README .NET](dotnet/README.md).
<a id="approval-is-your-codes-job"></a>


## Phê duyệt là việc của mã bạn viết

Trong toolbox, bạn có thể đánh dấu công cụ `require_approval=always` ([Cấu hình require_approval cho công cụ](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#configure-require_approval-on-a-tool)). Thiết lập đó chỉ là **siêu dữ liệu**. MCP endpoint của toolbox **không chặn** `tools/call` với công cụ đó, nên tác nhân vẫn gọi được mà không ai được hỏi. Một câu trong system prompt như "luôn hỏi trước" cũng không ép buộc được gì. Mã chạy tác nhân phải dừng lại, hỏi người dùng và chỉ tiếp tục khi được đồng ý. Xem [Bắt buộc phê duyệt công cụ](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent#enforce-tool-approval).

Các framework tác nhân có hỗ trợ, nhưng chúng không phải bước kiểm tra:

- Trong Python, `FoundryToolbox` đọc siêu dữ liệu `require_approval` của công cụ khi bạn không đặt `approval_mode`, và biến lời gọi đến công cụ đó thành `mcp_approval_request`.
- Trong .NET, `AddFoundryToolboxes` bọc các công cụ `always` để chúng tạo yêu cầu phê duyệt thay vì chạy.

Cả hai chỉ **tạo** yêu cầu. Vẫn phải có thứ gì đó hiện yêu cầu cho người dùng và gửi câu trả lời về. Trong các ví dụ này, đó là chương trình gọi, và quyết định nằm trong một hàm nhỏ mà bạn kiểm thử được:

- Chỉ phê duyệt khi bạn gõ `y` hoặc `yes`.
- **Từ chối** mọi thứ khác, kể cả dòng trống.
- **Từ chối** khi không có ai để hỏi (ví dụ đầu vào được chuyển qua pipe hoặc chương trình chạy trong CI).
- **Từ chối** yêu cầu mà nó không nhận được, hoặc yêu cầu thiếu tên công cụ hay có đối số không phải đối tượng JSON.
- Gửi câu trả lời dưới dạng `mcp_approval_response` với `approval_request_id` tương ứng, trong cùng hội thoại (`previous_response_id`).

Python (`approval.py`, rút gọn; bản đầy đủ còn in lý do từ chối):

```python
def decide(pending, request_id, *, ask, interactive, show=print):
    request = pending.get(request_id)
    if request is None:
        return False  # not a request the agent sent: deny
    if not request.name:
        return False  # no tool name: deny
    if _parse_arguments(request.arguments) is None:
        return False  # arguments aren't a JSON object: deny
    if not interactive:
        return False  # nobody to ask: deny
    show(describe(request))
    try:
        answer = ask(PROMPT)
    except (EOFError, KeyboardInterrupt):
        return False
    return answer.strip().lower() in {"y", "yes"}
```

.NET (`ApprovalGate.cs`) áp dụng cùng quy tắc trong `ApprovalGate.Decide`.

> [!IMPORTANT]
> **Đừng tắt việc lưu phản hồi.** Tác nhân giữ từng yêu cầu phê duyệt đang chờ để ghép với câu trả lời của bạn. Nếu chương trình gọi gửi `"store": false`, host Python không lưu trạng thái đó và `mcp_approval_response` của bạn không ghép được. Các ví dụ không bao giờ đặt `store`.

Microsoft Learn khuyên dùng `require_approval: never`, trừ khi chương trình của bạn dừng lại được, lấy câu trả lời rồi chạy tiếp. Các ví dụ này làm được, nên giữ `always`. So sánh với các phần khác của khóa học về phê duyệt:

- Hướng dẫn phê duyệt trong [Thêm LLM vào client](../../03-GettingStarted/03-llm-client/README.md).
- Cách phê duyệt bằng việc gõ `yes` trong [bài 5.13](../mcp-foundry-agent-integration/README.md).
- [Phê duyệt là việc của tác nhân](../../03-GettingStarted/16-foundry-toolbox/README.md#approval-is-your-agents-job) trong bài 3.16.
- [Module bảo mật](../../02-Security/README.md).
<a id="pin-a-toolbox-version"></a>


## Cố định phiên bản toolbox

Mỗi thay đổi trên toolbox tạo một **phiên bản** mới không sửa được ([Quản lý phiên bản toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#manage-toolbox-versions)). Phiên bản đầu tiên trở thành `default_version`. Các phiên bản sau không đến được tác nhân cho đến khi bạn [đặt một phiên bản làm mặc định](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#promote-a-version-to-default).

Toolbox có hai endpoint ([Lấy MCP endpoint của toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#get-the-toolbox-mcp-endpoint)):

| Vai trò | Endpoint | Hành vi |
| --- | --- | --- |
| Người dùng | `{project_endpoint}/toolboxes/{name}/mcp?api-version=v1` | Luôn phục vụ `default_version` hiện tại |
| Nhà phát triển | `{project_endpoint}/toolboxes/{name}/versions/{version}/mcp?api-version=v1` | Phục vụ đúng phiên bản đó |

Chọn cái phù hợp ([Chọn endpoint toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent#choose-the-toolbox-endpoint)):

- **Theo mặc định** (endpoint người dùng). Đặt phiên bản mới làm mặc định sẽ đổi công cụ của tác nhân mà không cần triển khai lại. Cả hai ví dụ mặc định làm vậy.
- **Cố định phiên bản** (endpoint nhà phát triển). Tác nhân giữ nguyên công cụ cho đến khi bạn đổi cấu hình. Dùng cách này để thử một phiên bản trước khi đặt mặc định, hoặc để cập nhật từng tác nhân một.

Trong ví dụ Python, cố định phiên bản bằng cách đặt `TOOLBOX_ENDPOINT` là endpoint nhà phát triển; nó được ưu tiên hơn `TOOLBOX_NAME`. Ví dụ .NET dùng `AddFoundryToolboxes` với tên toolbox, kết nối đến endpoint người dùng và theo phiên bản mặc định.

## Tìm công cụ trong toolbox lớn

Khi toolbox có nhiều công cụ, gửi mọi mô tả cho mô hình sẽ tốn ngữ cảnh và dễ khiến nó chọn sai. [Tìm kiếm công cụ](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/tool-search) giải quyết việc này. Thêm `{"type": "toolbox_search"}` vào toolbox, hoặc chọn **Tool search** trong Foundry Toolkit. Khi đó `tools/list` ẩn các công cụ của toolbox và trả về hai công cụ hỗ trợ ([Cách tìm kiếm công cụ hoạt động](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/tool-search#how-tool-search-works)):

- `tool_search` nhận `query` bằng ngôn ngữ tự nhiên và `limit` tùy chọn (mặc định 5, tối đa 10), trả các định nghĩa công cụ phù hợp nhất, xếp hạng bằng BM25.
- `call_tool` chạy công cụ đã tìm thấy theo tên.

Microsoft Learn gợi ý bật tìm kiếm khi toolbox có hơn 10–15 công cụ. Để công cụ quan trọng dễ được tìm thấy, đặt `pin` hoặc `additional_search_text` cho công cụ ([Tinh chỉnh việc tìm công cụ](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/tool-search#fine-tune-tool-discovery)).

Phê duyệt vẫn áp dụng: bước kiểm tra của chương trình gọi thấy tên công cụ và đối số **thật** trong yêu cầu phê duyệt, nên hãy đọc kỹ trước khi phê duyệt một yêu cầu `call_tool`. Các ví dụ không cần đổi mã để dùng tìm kiếm công cụ.
<a id="sign-in-on-the-users-behalf"></a>


## Đăng nhập thay mặt người dùng

Tác nhân luôn đăng nhập vào toolbox bằng danh tính Entra của chính nó (là thông tin xác thực nhà phát triển của bạn khi chạy trên máy). Một số công cụ phía sau còn cần biết **người dùng nào** đang hỏi, ví dụ để chỉ đọc thư hoặc tệp của người đó. Bạn thiết lập điều này ở **kết nối dự án** của công cụ, không phải trong mã tác nhân ([Cấu hình ủy quyền người dùng Microsoft Entra](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/configure-user-delegation#configure-microsoft-entra-user-delegation)).

Chọn kiểu xác thực cho kết nối ([Chọn kiểu xác thực](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/configure-user-delegation#choose-an-authentication-type)):

| Kiểu xác thực | Ai hành động | Ghi chú |
| --- | --- | --- |
| `UserEntraToken` | Foundry hoặc danh tính của tác nhân, thay mặt người dùng | Dùng ngữ cảnh người dùng từ yêu cầu gửi đến tác nhân |
| `AgentOnBehalfOfUser` (**Preview**) | Danh tính của tác nhân, thay mặt người dùng | Cần cơ chế endpoint `AgentBlueprint` |
| `OAuth2` | Người dùng đăng nhập vào công cụ trong lúc hội thoại | Người dùng thực hiện một bước đồng ý OAuth riêng |

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client app
    participant A as Hosted agent
    participant T as Foundry toolbox
    participant D as Downstream tool
    U->>C: Sign in with Microsoft Entra ID
    C->>A: Request with the user's context
    A->>T: tools/call (agent token + call ID)
    T->>T: Look up the connection's authentication type
    T->>D: Call with a delegated token for that user
    D-->>T: Result the user is allowed to see
    T-->>A: Tool result
    A-->>C: Answer
```

*Mô tả bằng chữ:* người dùng đăng nhập vào ứng dụng client, ứng dụng gửi yêu cầu đến tác nhân. Tác nhân gọi toolbox bằng token của chính nó và call ID của yêu cầu. Toolbox tra kết nối của công cụ, lấy token ủy quyền cho người dùng đó và gọi công cụ phía sau. Công cụ chỉ trả dữ liệu mà người dùng đó được xem.

Ghi nhớ các quy tắc sau:

- Các tích hợp tác nhân tự chuyển call ID của yêu cầu đến toolbox cho bạn (header `x-agent-foundry-call-id`). Không bao giờ viết sẵn hoặc dùng lại call ID của yêu cầu khác.
- [Công cụ OpenAPI không hỗ trợ chuyển danh tính qua OAuth](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/openapi#understand-limitations), kể cả trong toolbox. Dùng xác thực ẩn danh, bằng key hoặc managed identity cho chúng.
- Thử với hai người dùng khác nhau và xác nhận mỗi người chỉ thấy dữ liệu của mình. Đừng ghi token hay liên kết đồng ý vào nhật ký.

Về khái niệm, xem [Các lựa chọn ủy quyền người dùng](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/user-delegation#user-delegation-options) và [Kết nối tác nhân với toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/tool-authentication#3-connect-the-agent-to-the-toolbox).

## Tính năng xem trước

Các tính năng toolbox sau đang ở **Preview**. Chúng có thể thay đổi và có thể không có ở mọi khu vực:

- **Skills** (**Preview**): [Skills](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/skills).
- **Bộ kết nối được quản lý** (**Preview**): MCP server được quản lý, dựa trên [connector namespace](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/connectors).
- **Tác vụ chạy lâu** (**Preview**): [Thao tác chạy lâu](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/model-context-protocol#long-running-operations-preview). Microsoft Learn gắn tính năng này với đặc tả MCP `2025-11-25`. Khóa học chưa kiểm thử nó với `2026-07-28`; xem [#1334](https://github.com/microsoft/mcp-for-beginners/issues/1334).
- Xác thực **`AgentOnBehalfOfUser`** (**Preview**): xem [Đăng nhập thay mặt người dùng](#sign-in-on-the-users-behalf).

Các ví dụ không phụ thuộc vào tính năng Preview nào.

## Chạy các ví dụ

1. Tạo hoặc dùng lại một toolbox có ít nhất một công cụ. Để thấy bước phê duyệt hoạt động, đánh dấu một công cụ `require_approval=always`. Theo [Lấy endpoint của toolbox](../../03-GettingStarted/16-foundry-toolbox/README.md#get-the-toolbox-endpoint) trong bài 3.16.
2. Theo [README Python](python/README.md) hoặc [README .NET](dotnet/README.md) để thiết lập `.env`, khởi động tác nhân và chạy chương trình gọi.
3. Đặt câu hỏi cần công cụ phải phê duyệt. Trả lời `n` trước và xác nhận công cụ không chạy. Sau đó hỏi lại và trả lời `y`.
4. Chạy kiểm thử ngoại tuyến. Chúng kiểm tra quy tắc phê duyệt mà không cần Azure.

## Các ngôn ngữ khác

Microsoft chỉ duy trì tích hợp toolbox cho **Python và .NET**, nên bài này không có ví dụ TypeScript, Java hay Rust. Ngôn ngữ khác sẽ cần một MCP client Streamable HTTP thông thường, tự đăng nhập Entra cho `https://ai.azure.com/.default`, và tự triển khai giao ước chạy của tác nhân trên dịch vụ ([Dùng toolbox với tác nhân trên dịch vụ](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent)). Ví dụ cho ngôn ngữ khác đang được lên kế hoạch, chờ kiểm thử với đặc tả MCP `2026-07-28`; theo dõi ở [#1334](https://github.com/microsoft/mcp-for-beginners/issues/1334).
<a id="clean-up-when-you-finish"></a>


## Dọn dẹp khi hoàn thành

Xóa những gì đã tạo để không bị tính phí tiếp. Dùng [Azure Developer CLI](https://learn.microsoft.com/en-us/azure/developer/azure-developer-cli/install-azd) (`azd` 1.25 trở lên với phần mở rộng `microsoft.foundry`):

1. Dừng tác nhân trên máy (Ctrl+C) và xóa tệp `.env`. Nếu đã chạy host Python, bạn cũng có thể xóa thư mục trạng thái của nó (`~/.agentserver/state_stores`, hoặc thư mục trong `AGENTSERVER_STATE_ROOT`).
2. Xóa toolbox. Sau đó endpoint của nó ngừng hoạt động:

   ```bash
   azd ai toolbox list
   azd ai toolbox delete <toolbox-name> --force
   ```

   Nếu toolbox được khai báo trong `azure.yaml`, `azd deploy --all` sẽ tạo lại nó; hãy bỏ nó khỏi `azure.yaml`.
3. Xóa các kết nối chỉ tạo cho bài này:

   ```bash
   azd ai connection delete <connection-name> --force
   ```

4. Nếu `azd` đã tạo dự án Foundry cho bài này, chạy `azd down` từ thư mục đó. Lệnh xóa vĩnh viễn nhóm tài nguyên của dự án và mọi thứ bên trong, nên đừng chạy với dự án dùng chung. Nếu bạn chọn dự án **có sẵn**, `azd down` giữ nguyên dự án, nhóm tài nguyên và tác nhân đã triển khai; hãy tự xóa những gì không cần nữa (ví dụ trong cổng Foundry).
5. Nếu bạn tạo nhóm tài nguyên riêng cho bài này, có thể xóa nó trong Azure portal.

Xem [Dọn dẹp tài nguyên](https://learn.microsoft.com/en-us/azure/foundry/agents/quickstarts/quickstart-toolbox-agent#clean-up-resources).

## Xử lý sự cố

| Hiện tượng | Cần kiểm tra |
| --- | --- |
| Tác nhân thoát với lỗi thiếu thiết lập | Sao chép `.env.example` thành `.env` và điền đủ giá trị. |
| HTTP 401 hoặc 403 từ toolbox | Đăng nhập lại bằng `az login` và kiểm tra vai trò của bạn trong dự án. Xem [Xác thực tác nhân với toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent#authenticate-the-agent-to-the-toolbox). |
| Tác nhân chạy nhưng không có công cụ | Kiểm tra `TOOLBOX_NAME` và phiên bản mặc định có công cụ không. Xem [Xử lý sự cố kết nối](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent#troubleshoot-the-connection). |
| Không thấy yêu cầu phê duyệt | Công cụ chưa được đánh dấu `require_approval=always` trong phiên bản tác nhân dùng. Kiểm tra phiên bản hoặc cố định nó. |
| Câu trả lời phê duyệt bị từ chối | Chương trình gọi gửi câu trả lời trong hội thoại mới, hoặc đã tắt lưu trữ. Gửi kèm `previous_response_id` và đừng đặt `store` là `false`. |
| Chương trình gọi từ chối mà không hỏi | Đầu vào không tương tác được (pipe hoặc CI). Chạy trong terminal. |
| Trường hợp khác | Xem [xử lý sự cố của bài 3.16](../../03-GettingStarted/16-foundry-toolbox/README.md#troubleshooting) và [Xử lý sự cố](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#troubleshoot). Không bao giờ gửi token khi nhờ hỗ trợ. |

## Tự kiểm tra

1. Một công cụ được đánh dấu `require_approval=always`. Điều gì chặn lời gọi chưa phê duyệt? *Mã của bạn: chương trình gọi hỏi người dùng, và chỉ câu đồng ý rõ ràng mới được phê duyệt. Endpoint toolbox không chặn lời gọi.*
2. Chương trình gọi chạy trong CI, không có terminal. Bước phê duyệt nên làm gì? *Từ chối lời gọi.*
3. Bạn đã tạo phiên bản 3 của toolbox, nhưng tác nhân vẫn dùng phiên bản 2. Vì sao? *Phiên bản 3 chưa được đặt làm mặc định. Hãy đặt nó làm mặc định, hoặc cố định tác nhân vào endpoint nhà phát triển của phiên bản 3.*
4. Khi nào nên bật tìm kiếm công cụ? *Khi toolbox có nhiều công cụ (Microsoft Learn gợi ý hơn 10–15).*

## Tóm tắt và bước tiếp theo

Bạn đã chạy một tác nhân lấy công cụ từ Foundry toolbox, và thêm bước phê duyệt trong mã của mình vì toolbox không ép buộc `require_approval`. Bạn cũng biết cách cố định phiên bản, tìm công cụ trong toolbox lớn và đăng nhập thay mặt người dùng. Nhớ [dọn dẹp](#clean-up-when-you-finish), rồi quay lại [tổng quan chủ đề nâng cao](../README.md).
