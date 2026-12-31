# Kiểm thử và gỡ lỗi

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập.
**Chuẩn bị:** học xong [bài Inspector](../13-mcp-inspector/README.md) và phần bảo mật trong [lộ trình học](../README.md#your-learning-path).

**Lộ trình:**
[Bài trước: Entra](../../05-AdvancedTopics/mcp-security-entra/README.md) |
[Bài tiếp theo: Triển khai](../09-deployment/README.md).

Trước khi kiểm thử MCP server, bạn nên biết có những công cụ nào và cách gỡ lỗi hiệu quả. Kiểm thử tốt giúp chắc chắn server hoạt động như mong đợi và giúp tìm, sửa lỗi nhanh. Bài này trình bày các cách làm được khuyến nghị.

## Tổng quan

Bài này hướng dẫn cách chọn phương pháp và công cụ kiểm thử phù hợp.

[Bộ kiểm thử tuân thủ chính thức với phiên bản cố định](../../.github/conformance/README.md) hiện kiểm tra cả hai vai trò: 37 kịch bản bắt buộc cho server và 32 kịch bản bắt buộc cho client Python SDK, kèm các ca đối chứng cố ý sai và bản ghi trao đổi thực tế. Job kiểm tra server có tính đến danh sách lỗi đã biết, nên khi job đạt, các lỗi đó vẫn được báo cáo. Kết quả này không có nghĩa là tuân thủ hoàn toàn. Phần kiểm tra client không có danh sách lỗi được bỏ qua, và ngoại lệ dùng server giả lập kiểu cũ (có ghi trong tài liệu) không phải bằng chứng cho giao thức bản tháng 7.

## Mục tiêu bài học

Học xong bài này, bạn có thể:

- Mô tả các phương pháp kiểm thử.
- Dùng nhiều công cụ khác nhau để kiểm thử mã hiệu quả.


## Kiểm thử MCP server

Các công cụ giúp bạn kiểm thử và gỡ lỗi server:

- **MCP Inspector**: chạy được ở cả chế độ dòng lệnh lẫn giao diện trực quan.
- **Kiểm thử thủ công**: dùng curl hoặc bất kỳ công cụ nào gửi được yêu cầu HTTP.
- **Kiểm thử đơn vị**: dùng framework kiểm thử quen thuộc để kiểm tra tính năng của cả server và client.

### Dùng MCP Inspector

Inspector được viết bằng Node.js. Lệnh `npx` tải gói về nếu máy chưa có, và npm có thể lưu đệm gói đã tải.

[MCP Inspector](https://github.com/modelcontextprotocol/inspector) giúp bạn:

- **Tìm hiểu tính năng của server**: tự động phát hiện tài nguyên, công cụ và prompt
- **Thử chạy công cụ**: nhập các tham số khác nhau và xem phản hồi ngay
- **Xem siêu dữ liệu của server**: kiểm tra thông tin server, lược đồ và cấu hình

Build [server TypeScript đầu tiên](../01-first-server/solution/typescript/README.md) rồi chạy lệnh sau từ thư mục của nó:

```bash
npx @modelcontextprotocol/inspector@2.18.0 node build/index.js
```

Lệnh này khởi động Inspector cùng server đã chọn. Mở liên kết hiển thị để vào giao diện web, chọn giao thức modern rồi kết nối để xem công cụ, tài nguyên và prompt.

Ảnh sau chụp Inspector 0.10.2 trước khi kết nối đến server trên máy. Giao diện hiện nay có thể khác.

![Bản Inspector cũ hiển thị một server Node stdio chưa kết nối.](../../../../03-GettingStarted/01-first-server/assets/connect.png)

Bạn cũng có thể chạy ở chế độ dòng lệnh bằng cách thêm `--cli`. Ví dụ sau liệt kê mọi công cụ trên server:

```sh
npx @modelcontextprotocol/inspector@2.18.0 --cli node build/index.js --protocol-era modern --method tools/list
```

Nếu npm registry không có Inspector 2.18.0, dùng [hướng dẫn build từ mã nguồn](../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md#build-the-official-cli) để có bản chỉ chạy dòng lệnh.
<a id="manual-testing"></a>


### Kiểm thử thủ công

Ngoài Inspector, bạn có thể dùng một client gửi được HTTP, ví dụ curl.

Các yêu cầu HTTP theo giao thức mới độc lập với nhau, không có bước bắt tay khởi tạo hay session ID ở tầng giao thức. Khởi động [server TypeScript có xác thực cơ bản](../11-simple-auth/code/basic/typescript/README.md) tại `http://127.0.0.1:8000/mcp`, đặt `MCP_TOKEN` thành một chuỗi bí mật tự sinh trong cả hai cửa sổ shell. Ví dụ Bash sau dùng curl. Trong PowerShell, dùng `curl.exe` và cú pháp biến môi trường tương ứng.

```bash
# Discovery, including the mandatory per-request metadata.
curl --fail-with-body http://127.0.0.1:8000/mcp \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: server/discover" \
  -d '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"curl","version":"1.0.0"}}}}'

curl --fail-with-body http://127.0.0.1:8000/mcp \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: tools/list" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"curl","version":"1.0.0"}}}}'

curl --fail-with-body http://127.0.0.1:8000/mcp \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: tools/call" \
  -H "Mcp-Name: get-current-time" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get-current-time","arguments":{},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"curl","version":"1.0.0"}}}}'
```

Kết quả thành công trong nội dung trao đổi thực tế có `resultType: "complete"`. Kết quả discovery và danh sách còn có thông tin lưu đệm như `ttlMs` và `cacheScope`. Inspector và các hàm tiện ích của SDK có thể lược bỏ những trường này, nên hãy xem phản hồi thô khi kiểm tra đúng giao thức. Phiên bản không được hỗ trợ trả lỗi `-32022`. Thiếu thông tin xác thực trả HTTP 401, còn Host hoặc Origin bị từ chối trả 403. Ví dụ này không cung cấp luồng GET riêng.

Dùng [bộ kiểm thử giao thức JS/TS tự động](../tests/javascript/README.md) để kiểm tra các yêu cầu này lặp lại được mà không cần tài khoản đám mây.

### Kiểm thử đơn vị

Viết kiểm thử đơn vị cho công cụ và tài nguyên để chắc chắn chúng hoạt động đúng. Cài [các gói kiểm thử Python dùng chung](../tests/python/README.md), lưu ví dụ dưới đây thành `test_example.py` rồi chạy trong cùng môi trường:

```sh
python -m pytest -q test_example.py
```

Nếu đạt, kết quả báo một bài kiểm thử.

```python
from mcp.types import DiscoverResult
import pytest
from mcp import Client
from mcp.server import MCPServer

@pytest.fixture
def anyio_backend():
    return "asyncio"

@pytest.mark.anyio
async def test_modern_tools():
    server = MCPServer("test")

    @server.tool()
    def add(a: int, b: int) -> int:
        return a + b

    async with Client(server, mode="2026-07-28") as client:
        discovery = DiscoverResult.model_validate(await client.session.send_discover("2026-07-28"))
        client.session.adopt(discovery)
        assert "2026-07-28" in discovery.supported_versions
        first = await client.list_tools()
        second = await client.list_tools()
        assert [tool.name for tool in first.tools] == ["add"]
        assert first.model_dump() == second.model_dump()
        result = await client.call_tool("add", {"a": 2, "b": 3})
        assert not result.is_error
        assert result.structured_content == {"result": 5}
        assert (await client.call_tool("add", {"a": "invalid", "b": 3})).is_error
```

Đoạn mã trên:

- Dùng framework pytest, cho phép viết kiểm thử dưới dạng hàm và dùng câu lệnh assert.
- Tạo một MCP server có công cụ `add`.
- Dùng `assert` để kiểm tra các điều kiện.

Xem thêm ví dụ trong [kiểm thử các phương thức liệt kê của Python SDK](https://github.com/modelcontextprotocol/python-sdk/blob/main/tests/client/test_list_methods_cursor.py).

Dựa vào tệp trên, bạn có thể kiểm thử server của mình để chắc chắn các tính năng được tạo đúng.

Các SDK lớn đều có phần kiểm thử tương tự, nên bạn có thể áp dụng cho ngôn ngữ của mình.

### Bài tập tự chọn: lược đồ có phát hiện được mô tả bị tráo không?

JSON Schema mô tả hình dạng đầu vào của công cụ. Nó không cho biết phần mô tả có khớp với việc công cụ thực sự làm hay không. Trong bài này, trước khi chạy hãy đoán xem kiểm thử sẽ báo gì: mô tả của `add` và `multiply` bị tráo cho nhau, nhưng cả hai công cụ đều nhận hai số nguyên.

Lưu đoạn sau thành `test_tool_descriptions.py` và chạy trong môi trường kiểm thử Python dùng chung:

```python
from mcp import Client
from mcp.server import MCPServer
from mcp.types import DiscoverResult
import pytest

VERSION = "2026-07-28"
server = MCPServer("description-check")

@server.tool(description="Multiply two integers.")
def add(a: int, b: int) -> int:
    return a + b

@server.tool(description="Add two integers.")
def multiply(a: int, b: int) -> int:
    return a * b

@pytest.fixture
def anyio_backend():
    return "asyncio"

@pytest.mark.anyio
async def test_tool_inputs_and_named_results():
    async with Client(server, mode=VERSION) as client:
        discovery = DiscoverResult.model_validate(
            await client.session.send_discover(VERSION)
        )
        client.session.adopt(discovery)
        listed = await client.list_tools()
        tools = {tool.name: tool for tool in listed.tools}
        add_schema = tools["add"].input_schema
        multiply_schema = tools["multiply"].input_schema
        assert add_schema["type"] == multiply_schema["type"] == "object"
        assert add_schema["properties"] == multiply_schema["properties"]
        assert add_schema["required"] == multiply_schema["required"] == ["a", "b"]

        for name, expected in (("add", 5), ("multiply", 6)):
            result = await client.call_tool(name, {"a": 2, "b": 3})
            assert not result.is_error
            assert result.structured_content == {"result": expected}
            assert (
                await client.call_tool(name, {"a": "two", "b": 3})
            ).is_error
```

Chạy `python -m pytest -q test_tool_descriptions.py`. Kiểm thử vẫn đạt dù mô tả sai: hai lược đồ có cùng ràng buộc `type`, `properties` và `required`, và cả hai công cụ đều trả kết quả với hai số nguyên, đồng thời từ chối chuỗi. SDK có thể đặt giá trị `title` ở cấp ngoài cùng khác nhau vì nó đặt tên mô hình đầu vào theo tên hàm, nên hãy so sánh các ràng buộc đầu vào thay vì toàn bộ lược đồ. Kiểm thử này không xem mô tả có khớp với hàm hay không. Chỉ sửa các giá trị `description`: đặt `add` là "Add two integers." và `multiply` là "Multiply two integers." Sau đó chạy lại, các ràng buộc và kết quả vẫn như cũ.

Kiểm thử gọi từng công cụ theo tên để xem kết quả, nên không cho biết mô hình sẽ chọn công cụ nào. Muốn quan sát việc lựa chọn, hãy thử một client có kết nối với mô hình và xem công cụ nó chọn.

### Ba công cụ, ba câu hỏi

Kết quả đạt của một công cụ không trả lời thay cho công cụ khác:

| Bằng chứng | Trả lời câu hỏi nào | Không chứng minh điều gì |
| --- | --- | --- |
| Một lời gọi thành công trong Inspector 2.18.0 | Client này có kết nối được đến server và nhận kết quả một lần không? | Phiên bản giao thức nào đã chạy, hoặc server xử lý đầu vào sai ra sao |
| Cài gói thành công | SDK đúng phiên bản đã được cài chưa? | Mã có dùng API mới hoặc thỏa thuận `2026-07-28` hay không |
| Một kịch bản tuân thủ chính thức đạt | Server có đáp ứng một yêu cầu cụ thể của đặc tả không? | Công cụ của bạn đúng, hoặc các kịch bản chưa chạy cũng đạt |

Kho mã này chạy bộ kiểm thử tuân thủ chính thức với phiên bản cố định trong CI. [Hướng dẫn về bộ kiểm thử tuân thủ](../../.github/conformance/README.md) ghi rõ phiên bản gói, commit và các kịch bản, kèm một server cố ý viết sai để chắc chắn job phải thất bại. Bạn có thể làm tương tự trong CI của mình: cố định phiên bản bộ kiểm thử, ghi lại kịch bản đã chạy và giữ một ca đối chứng sai.

## Tự kiểm tra

Vì sao cần kiểm thử đối số không hợp lệ? Để chắc chắn đầu vào sai tạo ra lỗi, không bị hiểu nhầm là kết quả thành công.

## Tóm tắt

Dùng Inspector để khám phá, dùng HTTP thô để xem chi tiết giao thức và dùng kiểm thử tự động cho những kiểm tra cần lặp lại.

## Ví dụ

- [Máy tính bằng Java](../samples/java/calculator/README.md)
- [Máy tính bằng .NET](../samples/csharp/README.md)
- [Máy tính bằng JavaScript](../samples/javascript/README.md)
- [Máy tính bằng TypeScript](../samples/typescript/README.md)
- [Máy tính bằng Python](../samples/python/README.md)

## Tài liệu tham khảo

- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)

## Học tiếp

- Bài tiếp theo: [Triển khai](../09-deployment/README.md)
