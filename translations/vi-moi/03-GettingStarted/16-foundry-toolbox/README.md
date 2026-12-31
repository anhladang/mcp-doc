# Foundry Toolbox là gì?

**Tự chọn – cần đám mây.** Bài này nằm ngoài lộ trình miễn phí cho người mới.

**Trình độ:** trung cấp, tự chọn. **Thời gian dự kiến:** 15 phút thực hành nếu bạn đã có toolbox, 30–45 phút nếu tính cả phần đọc. **Chuẩn bị:** học xong [Tạo client](../02-client/README.md), [Kiểm tra và gỡ lỗi server](../13-mcp-inspector/README.md) và [Phân biệt Toolkit, Toolbox và bridge](../07-aitk/README.md#toolkit-vs-toolbox-vs-bridge).

**Lộ trình tự chọn:** học sau [Kiểm tra và gỡ lỗi server](../13-mcp-inspector/README.md), rồi quay lại [lộ trình học](../README.md#your-learning-path).

> [!WARNING]
> **Cần Azure (tài nguyên tính phí).** Bạn cần một gói đăng ký Azure, một dự án [Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview) có toolbox và một mô hình đã triển khai. Các tài nguyên này có thể tốn tiền trong suốt thời gian tồn tại. Bỏ qua bài này nếu bạn theo lộ trình miễn phí, các bài sau không phụ thuộc vào nó.

<!-- Separate callouts. -->

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Lưu ý về endpoint của dịch vụ:** Phiên bản trên áp dụng cho mã và công cụ chạy trên máy của khóa học, không phải cho dịch vụ của Microsoft. Bài này không xác nhận endpoint Foundry Toolbox dùng phiên bản MCP nào, và khóa học chưa kiểm thử endpoint đó với `2026-07-28`. Trước khi dựa vào hành vi nào của `2026-07-28`, hãy xem [tài liệu Foundry Toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview) và phiên bản giao thức mà client thực sự thỏa thuận được. [Script ở bước 3](#step-3-list-tools-with-python) có in ra phiên bản này. Theo dõi tiến độ tại [#1334](https://github.com/microsoft/mcp-for-beginners/issues/1334).
<a id="clean-up-when-you-finish"></a>


## Dọn dẹp khi học xong

Bài này chỉ đọc từ toolbox, không tạo tài nguyên. Nếu bạn đã tạo toolbox hoặc dự án chỉ để học bài này, hãy xóa sau khi xong để không phải trả tiền:

1. Xóa access token khỏi shell (xem [bước 1](#step-1-sign-in-and-get-a-token)): `Remove-Item Env:TOKEN` trong PowerShell, hoặc `unset TOKEN` trong bash.
2. Xóa toolbox bằng [Azure Developer CLI](https://learn.microsoft.com/en-us/azure/developer/azure-developer-cli/install-azd) (`azd` 1.25 trở lên, có phần mở rộng `microsoft.foundry`), hoặc xóa trong thẻ Toolboxes của Foundry Toolkit:

   ```bash
   azd ai toolbox list
   azd ai toolbox delete <toolbox-name> --force
   ```

   Sau khi xóa toolbox, endpoint của nó ngừng hoạt động.
3. Nếu bạn tạo nhóm tài nguyên chỉ cho bài này, xóa nhóm đó trong cổng Azure, hoặc chạy `azd down` từ thư mục dự án đã tạo nó. `azd down` xóa vĩnh viễn mọi thứ trong nhóm tài nguyên, nên đừng chạy với dự án dùng chung hoặc dự án có sẵn. Xem [Dọn dẹp tài nguyên](https://learn.microsoft.com/en-us/azure/foundry/agents/quickstarts/quickstart-toolbox-agent#clean-up-resources).

## Bạn sẽ học được gì

Học xong bài này, bạn có thể:

- Giải thích Foundry toolbox là gì và gom được những loại công cụ nào.
- Mô tả cách tác nhân kết nối đến toolbox.
- Đăng nhập bằng Microsoft Entra ID và liệt kê công cụ của toolbox bằng MCP Inspector và bằng MCP client Python.
- Giải thích vì sao riêng `require_approval=always` không chặn được lời gọi công cụ.

## Toolkit, Toolbox và bridge là ba thứ khác nhau

**Foundry Toolkit** là tiện ích VS Code. **Foundry Toolbox** là endpoint MCP được quản lý trong dự án Foundry, và là nội dung của bài này. **MCP bridge** trong [bài 5.13](../../05-AdvancedTopics/mcp-foundry-agent-integration/README.md) là một mô hình của khóa học, trong đó mã của bạn chuyển công cụ MCP cho tác nhân. Xem [bảng so sánh](../07-aitk/README.md#toolkit-vs-toolbox-vs-bridge) và [bảng thuật ngữ](../../00-Introduction/glossary.md#foundry-toolbox).

## Toolbox là gì?

[Toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview) là một bộ công cụ được chọn lọc, Foundry cung cấp qua **một endpoint tương thích MCP**. Bạn tạo một lần trong dự án Foundry, sau đó mọi tác nhân hoặc MCP client có quyền đều tìm và dùng được công cụ trong đó. Thông tin xác thực của từng công cụ nằm trong kết nối của dự án, không nằm trong mã của tác nhân.

Mỗi thay đổi tạo ra một **phiên bản** không thể sửa. Phiên bản đầu tiên trở thành `default_version`. Các phiên bản sau phải được đặt làm mặc định thì tác nhân mới thấy.

### Các loại công cụ toolbox gom được

Theo [danh sách công cụ được hỗ trợ](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview#supported-tools), một toolbox có thể kết hợp:

- [MCP server](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/model-context-protocol), gồm cả [MCP server được quản lý, chạy bằng connector namespace](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/connectors) (**Preview**)
- [Công cụ OpenAPI](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/openapi)
- [Công cụ tác nhân với tác nhân (A2A)](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/agent-to-agent)
- [Tìm kiếm web](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/web-search)
- Foundry IQ (Azure AI Search), code interpreter, tìm trong tệp, tự động hóa trình duyệt, Fabric IQ, Work IQ và công cụ nhắc việc
- [Tìm kiếm công cụ](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/tool-search), bổ sung hai công cụ hỗ trợ `tool_search` và `call_tool` cho toolbox lớn
- [Skill](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/skills) (**Preview**)

Một số công cụ của tác nhân không đưa vào toolbox được, trong đó có [gọi hàm](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/function-calling). Không phải loại công cụ nào cũng có ở mọi khu vực hoặc với mọi mô hình.

## Toolbox kết nối với tác nhân thế nào

Toolbox là một MCP server truy cập qua Streamable HTTP. Bên gọi gửi bearer token của Microsoft Entra với scope `https://ai.azure.com/.default`.

```mermaid
flowchart LR
    A[Hosted agent, LangChain agent, or MCP client] -- "MCP over HTTPS + Entra token" --> T[Foundry toolbox endpoint]
    T --> M[MCP servers]
    T --> O[OpenAPI tools]
    T --> X[A2A agents]
    T --> W[Web search and other built-in tools]
```

*Mô tả bằng lời:* tác nhân hoặc MCP client gửi yêu cầu MCP kèm token Entra đến endpoint của toolbox. Toolbox chuyển từng lời gọi đến MCP server, công cụ OpenAPI, tác nhân A2A hoặc công cụ có sẵn tương ứng, dùng thông tin xác thực lưu trong kết nối của dự án.

Các cách kết nối phổ biến:

- **Tác nhân được lưu trữ trên Foundry (hosted agent)** với [tích hợp Python và .NET](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent) do Microsoft duy trì (xem [hosted agent](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/hosted-agents)).
- **LangChain** với [Dùng Foundry Toolbox cùng LangChain](https://learn.microsoft.com/en-us/azure/foundry/how-to/develop/langchain-toolbox).
- **MCP client bất kỳ**, như MCP Inspector hoặc client Python trong bài này, để xem toolbox có những công cụ nào.

Toolbox có hai [dạng endpoint](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#get-the-toolbox-mcp-endpoint):

| Vai trò | Endpoint | Dùng để |
| --- | --- | --- |
| Người dùng | `{project_endpoint}/toolboxes/{toolbox_name}/mcp?api-version=v1` | Kết nối tác nhân, luôn phục vụ `default_version` |
| Nhà phát triển | `{project_endpoint}/toolboxes/{toolbox_name}/versions/{version}/mcp?api-version=v1` | Thử một phiên bản cụ thể trước khi đặt làm mặc định |

`{project_endpoint}` có dạng `https://<account>.services.ai.azure.com/api/projects/<project>`.
<a id="approval-is-your-agents-job"></a>


### Phê duyệt là việc của tác nhân

Toolbox có thể đánh dấu công cụ là `require_approval=always`. Endpoint **không chặn** `tools/call` với công cụ đó: tác nhân vẫn gọi được mà không ai được hỏi. Chính mã của tác nhân phải cho người dùng xem tên công cụ và đối số, chờ đồng ý rồi mới gọi. Chỉ dùng system prompt thì không bảo đảm được điều này. Xem [Thực thi việc phê duyệt công cụ](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent#enforce-tool-approval), hướng dẫn phê duyệt trong [Thêm LLM vào client](../03-llm-client/README.md) và cách yêu cầu gõ `yes` trong [bài 5.13](../../05-AdvancedTopics/mcp-foundry-agent-integration/README.md).

Liệt kê công cụ không chạy chúng. Các ví dụ trong bài này chỉ liệt kê.

## Trước khi bắt đầu

Bạn cần:

- Một dự án Foundry đã có toolbox. Để tạo, xem [Tạo và quản lý toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox) hoặc [bài bắt đầu nhanh về toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/quickstarts/quickstart-toolbox-agent).
- Vai trò **Foundry User** trong dự án ([điều kiện cần](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#prerequisites)).
- [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli), đã đăng nhập bằng `az login` vào tenant sở hữu dự án.
- Node.js 26.14.0 LTS cho MCP Inspector và Python 3.13 cho client Python.
<a id="get-the-toolbox-endpoint"></a>


### Lấy endpoint của toolbox

Dùng endpoint dành cho **người dùng**, theo một trong hai cách:

- Trong VS Code, chọn **Foundry Toolkit** ở Activity Bar. Trong **My Resources**, mở dự án rồi **Tools**. Ở thẻ **Toolboxes**, sao chép giá trị cột **Endpoint URL**.
- Hoặc chạy `azd ai toolbox show <toolbox-name>` rồi ghép URL theo dạng ở trên.

Lưu vào biến môi trường. Trong PowerShell:

```powershell
$env:TOOLBOX_ENDPOINT = "https://<account>.services.ai.azure.com/api/projects/<project>/toolboxes/<toolbox-name>/mcp?api-version=v1"
```

Trong bash:

```bash
export TOOLBOX_ENDPOINT="https://<account>.services.ai.azure.com/api/projects/<project>/toolboxes/<toolbox-name>/mcp?api-version=v1"
```
<a id="step-1-sign-in-and-get-a-token"></a>


## Bước 1: Đăng nhập và lấy token

Inspector cần bearer token. Lấy một token Entra ngắn hạn cho Foundry và giữ trong biến môi trường. Không bao giờ đặt token vào URL.

PowerShell:

```powershell
$env:TOKEN = az account get-access-token --scope https://ai.azure.com/.default --query accessToken -o tsv
```

bash:

```bash
export TOKEN="$(az account get-access-token --scope https://ai.azure.com/.default --query accessToken -o tsv)"
```

> [!CAUTION]
> Hãy coi token như mật khẩu. Đừng in ra, chia sẻ hay commit. Token gõ trên dòng lệnh có thể nằm lại trong lịch sử shell hoặc danh sách tiến trình, nên hãy xóa biến khi xong (xem [Dọn dẹp](#clean-up-when-you-finish)).

## Bước 2: Liệt kê công cụ bằng MCP Inspector

Chạy Inspector CLI đúng phiên bản với toolbox. Lệnh gửi `tools/list` và in kết quả.

PowerShell:

```powershell
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli `
  --transport http --server-url "$env:TOOLBOX_ENDPOINT" `
  --header "Authorization: Bearer $env:TOKEN" `
  --method tools/list --format json
```

bash:

```bash
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli \
  --transport http --server-url "$TOOLBOX_ENDPOINT" \
  --header "Authorization: Bearer $TOKEN" \
  --method tools/list --format json
```

Mỗi công cụ trong kết quả có `name`, `description`, `inputSchema` và, với công cụ của toolbox, giá trị `_meta.tool_configuration.require_approval`. Inspector che các header nhạy cảm khi in. Xem thêm tùy chọn trong [Kiểm tra và gỡ lỗi server](../13-mcp-inspector/README.md).
<a id="step-3-list-tools-with-python"></a>


## Bước 3: Liệt kê công cụ bằng Python

Script [`python/list_tools.py`](../../../../03-GettingStarted/16-foundry-toolbox/python/list_tools.py) đăng nhập bằng [`DefaultAzureCredential`](https://learn.microsoft.com/en-us/python/api/overview/azure/identity-readme), dùng lại phiên `az login` của bạn. Nó kết nối đến toolbox, liệt kê mọi công cụ rồi in tên, thiết lập phê duyệt và mô tả. Script không bao giờ gọi công cụ và không in token.

Từ thư mục `16-foundry-toolbox/python`:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1   # bash: source .venv/bin/activate
python -m pip install -r requirements.txt
python list_tools.py
```

Script đọc `TOOLBOX_ENDPOINT` từ môi trường. Bạn cũng có thể sao chép `.env.example` thành `.env` rồi dán endpoint vào đó. Git bỏ qua `.env`. Nếu thiếu biến, script dừng trước khi đăng nhập.

Phần chính của script gửi token qua header rồi yêu cầu danh sách công cụ:

```python
from mcp import Client
from mcp.client.streamable_http import create_mcp_http_client, streamable_http_client


async def list_tools(endpoint: str, token: str):
    headers = {"Authorization": f"Bearer {token}"}
    async with create_mcp_http_client(headers=headers) as http:
        transport = streamable_http_client(endpoint, http_client=http)
        async with Client(transport, mode="auto") as client:
            result = await client.list_tools()
            return client.protocol_version, result.tools
```

`mode="auto"` cho phép client chuyển về cách bắt tay cũ khi server cần. Script in phiên bản giao thức mà client thực sự thỏa thuận được, để bạn biết toolbox đã dùng phiên bản nào.

Kết quả mẫu (chỉ để minh họa, tên công cụ, phiên bản và mô tả của bạn sẽ khác):

```text
Negotiated protocol version: <version reported by your toolbox>
Found 2 tool(s):
- docs_search [require_approval: never]: Search the product documentation.
- send_email [require_approval: always]: Send an email on the user's behalf.
```

Nếu tác nhân dùng `send_email`, mã của tác nhân phải hỏi người dùng trước khi gọi.

## Các ngôn ngữ khác

Microsoft chỉ duy trì tích hợp toolbox cho **Python và .NET**, nên bài này không có ví dụ TypeScript, Java hay Rust. Để gọi toolbox từ ngôn ngữ khác, bạn dùng MCP client Streamable HTTP thông thường, tự lấy token Entra cho `https://ai.azure.com/.default` và tự triển khai giao ước runtime của hosted agent ([Dùng toolbox với hosted agent](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent)). Ví dụ cho ngôn ngữ khác sẽ được bổ sung khi có thể trình bày mà không cần tự viết mã đăng nhập.
<a id="troubleshooting"></a>


## Xử lý sự cố

| Dấu hiệu | Cần kiểm tra |
| --- | --- |
| HTTP 401 | Token hết hạn hoặc sai scope. Lấy token mới cho `https://ai.azure.com/.default`. |
| HTTP 403 | Có hai lần kiểm tra quyền: danh tính của bạn khi gọi toolbox, và toolbox khi gọi từng công cụ phía sau. Kiểm tra dự án, phiên bản và vai trò của bạn trước. Xem [Xác thực với toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/tool-authentication#3-connect-the-agent-to-the-toolbox). |
| Không có hoặc thiếu công cụ | Kiểm tra tên toolbox và phiên bản mặc định có chứa công cụ không. Với công cụ MCP, A2A hoặc OpenAPI, kiểm tra kết nối và quyền. Công cụ có sẵn có thể vẫn đang được tạo, hãy chờ vài giây rồi thử lại. |
| Không thấy công cụ của phiên bản mới | Endpoint cho người dùng chỉ phục vụ phiên bản mặc định. [Đặt phiên bản mới làm mặc định](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#promote-a-version-to-default) hoặc thử bằng endpoint cho nhà phát triển. |
| Trường hợp khác | Theo [Xử lý sự cố](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#troubleshoot) và [Chẩn đoán lỗi tìm công cụ](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#diagnose-discovery-failures). Không bao giờ gửi token trong yêu cầu hỗ trợ. |

## Tự kiểm tra

1. Đâu là endpoint MCP được quản lý: Foundry Toolkit hay Foundry Toolbox? *Foundry Toolbox. Foundry Toolkit là tiện ích VS Code.*
2. Công cụ được đánh dấu `require_approval=always`. Toolbox có từ chối `tools/call` mà chưa ai phê duyệt không? *Không. Mã của tác nhân phải hỏi người dùng trước.*
3. Vì sao dùng endpoint cho người dùng trong tác nhân? *Vì nó luôn phục vụ phiên bản mặc định, nên bạn có thể đổi phiên bản mà không phải sửa mã tác nhân.*

## Tóm tắt và bước tiếp theo

Foundry toolbox đặt nhiều loại công cụ sau một endpoint MCP, đăng nhập bằng Microsoft Entra ID. Bạn đã liệt kê công cụ bằng Inspector và Python mà không chạy công cụ nào. Nhớ [dọn dẹp](#clean-up-when-you-finish) rồi quay lại [lộ trình học](../README.md#your-learning-path).
