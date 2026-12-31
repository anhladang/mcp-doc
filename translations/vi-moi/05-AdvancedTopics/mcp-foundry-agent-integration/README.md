# Kết nối tác nhân Microsoft Foundry với MCP hiện hành

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17**, `mcp` **2.3.0**, `azure-ai-projects` **2.10.0**, `azure-identity` **1.27.0** và `openai` **3.44.0**, cố định trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và [bài Entra ở giai đoạn 3](../mcp-security-entra/README.md). Kiểm thử ngoại tuyến không cần dự án Foundry, nhưng cầu nối chạy thật thì cần. Kiểm soát truy cập theo vai trò (RBAC) cấp quyền thông qua vai trò được gán.

## Mục tiêu bài học

- Tìm hiểu một MCP server thật và đưa công cụ của nó cho tác nhân Foundry.
- Cấu hình endpoint của dự án và một bản triển khai mô hình có sẵn.
- Chuyển lời gọi hàm của tác nhân qua MCP client chính thức, cố định phiên bản.
- Yêu cầu phê duyệt, giữ dữ liệu nguồn và báo rõ lỗi công cụ.
- Dọn các hội thoại và phiên bản tác nhân do ứng dụng tạo ra.

## Vì sao dùng cầu nối phía host

Ví dụ này kết hợp **công cụ dạng hàm của Foundry với MCP client chính thức** để điều phối công cụ, xin phê duyệt và xử lý phản hồi. Nó không giả định bộ kết nối MCP có sẵn trên dịch vụ hỗ trợ phiên bản đang dùng.

[Cầu nối](../../../../05-AdvancedTopics/mcp-foundry-agent-integration/foundry_bridge.py) tạo một `PromptAgentDefinition` với các lược đồ `FunctionTool` lấy từ MCP server. Host trên máy thực hiện các lời gọi hàm đã phê duyệt bằng `Client(..., mode="2026-07-28")`, rồi gửi các mục `function_call_output` về qua Foundry Responses API. Danh sách cho phép chỉ có công cụ chỉ đọc `route_query`.

Microsoft Foundry là tên sản phẩm; gói Python vẫn là `azure-ai-projects`. SDK được cài dùng `agents.create_version` và `get_openai_client()`, không dùng threads/runs của Persistent Agents API cũ. Mỗi yêu cầu Responses có `AgentReference` cố định vào phiên bản vừa tạo. Cầu nối không dùng agent endpoint chỉ có ở bản xem trước, và không lặng lẽ chuyển sang phiên bản mới nhất do tiến trình khác tạo.

## Cầu nối, Toolkit và Toolbox

Cầu nối trong bài là một mẫu của khóa học, không phải sản phẩm Microsoft: mã host của bạn đưa công cụ MCP cho tác nhân Foundry dưới dạng hàm và phê duyệt từng lời gọi. [Foundry Toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview) thì khác: đó là MCP endpoint được quản lý trong một dự án Foundry. Công cụ Toolbox đánh dấu `require_approval=always` không chặn `tools/call`, nên mã tác nhân vẫn phải hỏi người dùng trước, như cầu nối này làm. Tính tương thích của Toolbox với MCP 2026-07-28 **chưa được kiểm thử** ([#1334](https://github.com/microsoft/mcp-for-beginners/issues/1334)). [Foundry Toolkit](../../00-Introduction/glossary.md#foundry-toolkit) là tiện ích VS Code. So sánh cả ba trong [Toolkit, Toolbox và cầu nối](../../03-GettingStarted/07-aitk/README.md#toolkit-vs-toolbox-vs-bridge).

## Chạy cầu nối

Tạo tác nhân và gọi mô hình có thể mất phí. Hãy dùng dự án được phép và có ngân sách.

Từ `05-AdvancedTopics`, cài các gói cố định, đăng nhập bằng `az login`, và dùng endpoint hiển thị trong dự án Foundry **của bạn**:

```powershell
$env:FOUNDRY_PROJECT_ENDPOINT = "https://YOUR-RESOURCE.services.ai.azure.com/api/projects/YOUR-PROJECT"
$env:FOUNDRY_MODEL_DEPLOYMENT = "YOUR-DEPLOYMENT-NAME"
python mcp-foundry-agent-integration\foundry_bridge.py
```

Cấp cho danh tính của bạn các quyền cần thiết trên dự án và mô hình. Mô hình, công cụ và khu vực có sẵn không giống nhau, nên hãy kiểm tra trong dự án thay vì dựa vào danh sách khu vực cố định hay tên mô hình viết sẵn.

Cầu nối khởi động [advanced_server.py](../../../../05-AdvancedTopics/samples/advanced_server.py) dưới dạng tiến trình con stdio trên máy. Với mỗi công cụ được yêu cầu, xem kỹ đối số và gõ `yes` để phê duyệt. Nhập gì khác đều là từ chối. Tác nhân không thể mở rộng danh sách cho phép. Vòng lặp dừng sau tối đa sáu phản hồi.

Kết quả công cụ giữ trường `source` để biết nguồn gốc. Nhãn nguồn không phải trích dẫn bên ngoài; khi dùng tìm kiếm web, hãy giữ URL và ngày tháng, và kiểm chứng thông tin độc lập. Kết quả công cụ không phải chỉ dẫn đáng tin cậy.

## Notebook

Dùng [notebook Python](./mcp_support_python.ipynb) để chạy cùng cầu nối này. [Notebook ngoại tuyến](./mcp_support_local.ipynb) thực hành discovery, công cụ, tài nguyên, prompt và MRTR mà không cần thông tin xác thực Azure.

Notebook chạy trên máy giúp bạn hiểu ranh giới kết nối và điều phối công cụ trước khi gọi Foundry.

## Phạm vi kiểm thử

```powershell
python -m pip install -r requirements-test.txt
python -m pytest tests\test_providers.py -q
```

Các bài kiểm thử tạo các kiểu mô hình của Foundry SDK hiện hành, giả lập client đám mây, và kết nối một MCP client giao thức mới thật với server của bài. Chúng bao gồm phê duyệt và từ chối, gửi kết quả, từ chối công cụ lạ và dọn dẹp. Chương trình chỉ xóa hội thoại và phiên bản tác nhân do nó tạo. Lỗi luôn được báo ra, kể cả lỗi khi dọn dẹp.

Kiểm thử ngoại tuyến không tạo tác nhân Foundry thật, không gọi mô hình, không kiểm tra thanh toán hay phân quyền Entra; những phần đó cần tài nguyên và thông tin xác thực. Chúng cũng không chứng minh bộ kết nối MCP có sẵn trên dịch vụ tương thích. Đừng thay cầu nối bằng công cụ MCP của dịch vụ cho đến khi bạn đã kiểm chứng discovery, thỏa thuận phiên bản, định tuyến HTTP, [yêu cầu nhiều lượt](../mcp-protocol-features/README.md#mrtr) (MRTR) và cách phân quyền của nó. MRTR cho phép server hỏi thêm thông tin trước khi client gửi lại thao tác kèm câu trả lời.

## Bảo mật khi triển khai

Với stdio, lấy thông tin xác thực của nhà cung cấp từ môi trường hoặc managed identity. Không bao giờ gửi token Foundry như token MCP. Tài nguyên MCP từ xa cần thông tin xác thực riêng gắn với audience, siêu dữ liệu tài nguyên được bảo vệ và kiểm tra quyền; xem [Entra ID](../mcp-security-entra/README.md). Đừng đi tắt bằng header Authorization tùy ý hay phê duyệt tự động.

## Bài tập

Thay công cụ mẫu trong danh sách cho phép bằng một trong các [công cụ tìm kiếm](../web-search-mcp/README.md) đã kiểm thử. Giữ lược đồ và URL nguồn, yêu cầu phê duyệt, và thêm bài kiểm thử cho lời gọi bị từ chối và lỗi giới hạn tần suất. Chỉ chạy phần đám mây với dự án được phép và có ngân sách.

## Tự kiểm tra và tóm tắt

Mô hình yêu cầu công cụ thì công cụ có tự chạy không? Không. Cầu nối kiểm tra danh sách cho phép và hỏi người dùng phê duyệt đúng đối số đó. Nó gửi kết quả riêng về Foundry và dọn các tài nguyên đã tạo.

## Tài liệu tham khảo

- [Gọi hàm trong Foundry](https://learn.microsoft.com/azure/foundry/agents/how-to/tools/function-calling)
- [Prompt agent của Foundry](https://learn.microsoft.com/azure/foundry/agents/concepts/prompt-agents)
- [Python SDK v2.3.0](https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0)

## Học tiếp

**Bài trước:** [tìm kiếm web thời gian thực](../mcp-realtimesearch/README.md) ·
**Bài tiếp theo:** [kỹ thuật ngữ cảnh](../mcp-contextengineering/README.md).
