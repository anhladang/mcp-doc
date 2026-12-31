# Thẻ chuyển đổi Python

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng thẻ này để chuyển MCP server và client Python từ SDK 1.x (2025-11-25 và trước đó) sang MCP Python SDK 2.3.0 (2026-07-28). Python là hướng chạy được chính của bài. Mọi đoạn mã và bản ghi ở đây đã được chạy với `mcp==2.3.0` trên Python 3.13. Hướng dẫn chính thức là [Chuyển sang v2](https://py.sdk.modelcontextprotocol.io/migration/).

## Server: `FastMCP` thành `MCPServer`

Mục [FastMCP đổi tên thành MCPServer](https://py.sdk.modelcontextprotocol.io/migration/#fastmcp-renamed-to-mcpserver) trong hướng dẫn mô tả việc đổi tên. Package `mcp.server.fastmcp` không còn trong 2.3.0.

```python
# Before: SDK 1.x
from mcp.server.fastmcp import FastMCP

server = FastMCP("modern-weather")
```

```python
# After: SDK 2.3.0 (solution/python/modern_peer.py)
from mcp.server import MCPServer

server = MCPServer("modern-weather", version="2.0.0")
```

Trong công cụ, `ctx.fastmcp` nay là `ctx.mcp_server`. Ngoài ra các hàm `@server.tool()` không đổi. Qua stdio, `server.run()` trả lời `server/discover` và xử lý `_meta` từng yêu cầu của 2026-07-28, đồng thời vẫn chấp nhận bắt tay `initialize` từ client cũ. Vì vậy một tiến trình tạo được cả bản ghi trước và sau ở bên dưới.

## Client: từ tự ghép lớp thành `Client(target)`

Trong 1.x, bạn tự dựng ba lớp: kênh truyền, phiên và bắt tay `initialize`. Cách này vẫn chạy trên 2.3.0 và vẫn dùng 2025-11-25. Bài thực hành thu bản ghi “trước” theo cách đó (`capture_before` trong `probe_client.py`).

```python
# Before: explicit transport, session, and handshake
from mcp import ClientSession, StdioServerParameters, stdio_client

params = StdioServerParameters(command="python", args=["modern_peer.py"])
async with stdio_client(params) as (read, write):
    async with ClientSession(read, write) as session:
        init = await session.initialize()  # always 2025-11-25 here
        result = await session.call_tool("get_forecast", {"city": "Seattle"})
```

Trong 2.3.0, `Client` quản lý cả ba lớp và chọn giao thức qua `mode` ([Client mặc định mode='auto'](https://py.sdk.modelcontextprotocol.io/migration/#client-defaults-to-modeauto)):

```python
# After: one object, and you choose how it negotiates
from mcp import Client, StdioServerParameters

params = StdioServerParameters(command="python", args=["modern_peer.py"])
async with Client(params) as client:  # mode="auto"
    result = await client.call_tool("get_forecast", {"city": "Seattle"})
    print(client.protocol_version, result.structured_content)
```

| `mode` | Gửi gì trước tiên | Với `modern_peer.py` |
| --- | --- | --- |
| `"auto"` (mặc định) | `server/discover`. Nếu câu trả lời thuộc giao thức cũ, lùi về `initialize`. | `2026-07-28` |
| `"2026-07-28"` | Không gửi gì. Client dùng luôn phiên bản đó mà không dò. | `2026-07-28` |
| `"legacy"` | `initialize`, giống 1.x đến từng byte. | `2025-11-25` |

Cột thứ ba là giá trị `client.protocol_version` in ra khi chạy đoạn mã với từng chế độ. Trường `mode` và chú thích của nó nằm ở `mcp/client/client.py` L335-342, và `Client.__aenter__` (L452-475) rẽ nhánh theo đó: `"legacy"` gọi `initialize`, `"auto"` gọi `negotiate_auto`, còn khi cố định phiên bản thì gọi `adopt` mà không dò (L467).

### Hai hành vi mặc định cần biết trước khi dựa vào

- **`mode="auto"` lùi phiên bản với hầu như mọi lỗi.** `negotiate_auto` (`mcp/client/_probe.py` L52-114) gọi `initialize()` với mọi lỗi JSON-RPC, trừ -32022 không có phiên bản chung (L71-81). Qua HTTP, kênh truyền biến lỗi 401 trơn thành lỗi JSON-RPC, nên thiếu token sẽ làm kết nối bị hạ phiên bản. `test_sdk_auto_mode_downgrades_on_a_bare_401` ghi lại điều đó. `negotiate()` của bài chặt hơn: lỗi quyền hoặc HTTP 401/403 không bao giờ quyết định giao thức.
- **`mode` cố định phiên bản không dò.** Với server cũ không kiểm tra `initialize`, yêu cầu đầu tiên chính là `tools/call` thật, và server cũ sẽ chạy nó. SDK chỉ từ chối phản hồi sau đó, vì kết quả không có `resultType`. `test_sdk_pinned_mode_skips_the_probe_so_the_trace_guard_catches_it` cho thấy lời gọi đã chạy trước khi client nhận ra. Nếu công cụ có tác động thật, hãy dò trước bằng `negotiate()` của bài, hoặc dùng `mode="auto"` kèm phần xử lý xác thực của bạn.

Thời gian chờ khi dò của `mode="auto"` là `DISCOVER_TIMEOUT_SECONDS = 10.0` (`mcp/client/session.py` L68). Đây không phải đối số của `Client`, nên `negotiate()` của bài nhận `probe_timeout`, và các bài kiểm thử truyền 0.5 giây.

## Bản ghi đã thu

Dưới đây là cùng lời gọi `get_forecast` đến cùng `modern_peer.py`, lấy từ các bản ghi đã commit. Các dòng được lược bằng `…`.

**Trước** (`traces/before-2025-11-25.jsonl`): bắt tay, rồi các yêu cầu trơn.

```json
{"seq": 1, "dir": "client->server", "message": {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-11-25", "capabilities": {}, "clientInfo": {"name": "migration-lab", "version": "1.0.0"}}}}
{"seq": 2, "dir": "server->client", "message": {"jsonrpc": "2.0", "id": 1, "result": {"capabilities": {…}, "protocolVersion": "2025-11-25", "serverInfo": {"name": "modern-weather", "version": "2.0.0"}}}}
{"seq": 3, "dir": "client->server", "message": {"jsonrpc": "2.0", "method": "notifications/initialized"}}
{"seq": 7, "dir": "client->server", "message": {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_forecast", "arguments": {"city": "Seattle"}}}}
{"seq": 8, "dir": "server->client", "message": {"jsonrpc": "2.0", "id": 3, "result": {"content": […], "isError": false, "structuredContent": {"city": "Seattle", "temperature_c": 21.5, "conditions": "sunny"}}}}
```

**Sau** (`traces/after-2026-07-28.jsonl`): một lần dò, sau đó mọi yêu cầu mang `_meta` riêng và mọi kết quả có `resultType`.

```json
{"seq": 2, "dir": "client->server", "message": {"jsonrpc": "2.0", "id": 1, "method": "server/discover", "params": {"_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientInfo": {"name": "migration-lab", "version": "1.0.0"}, "io.modelcontextprotocol/clientCapabilities": {}}}}}
{"seq": 3, "dir": "server->client", "message": {"jsonrpc": "2.0", "id": 1, "result": {"cacheScope": "private", "capabilities": {…}, "resultType": "complete", "supportedVersions": ["2026-07-28"], "ttlMs": 0, "_meta": {"io.modelcontextprotocol/serverInfo": {"name": "modern-weather", "version": "2.0.0"}}}}}
{"seq": 7, "dir": "client->server", "message": {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_forecast", "arguments": {"city": "Seattle"}, "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28", …}}}}
{"seq": 8, "dir": "server->client", "message": {"jsonrpc": "2.0", "id": 3, "result": {"content": […], "isError": false, "resultType": "complete", "structuredContent": {"city": "Seattle", "temperature_c": 21.5, "conditions": "sunny"}, "_meta": {…}}}}
```

Nhìn các import đã đổi tên thì không thấy điều này. Bản ghi thì có: không `initialize`, không `notifications/initialized`, và mọi yêu cầu đều có phiên bản. `prove_revision()` trong `probe_client.py` đọc bản ghi, trả về `legacy 2025-11-25` cho tệp đầu và `modern 2026-07-28` cho tệp sau. `test_committed_traces_prove_old_and_new` kiểm tra điều đó, còn `test_fresh_captures_match_the_committed_traces` báo lỗi nếu bản thu mới khác tệp đã commit.

## SDK 2.3 kiểm tra `x-mcp-header` khi đăng ký công cụ

Trang công cụ của 2026-07-28 quy định `x-mcp-header` chỉ được (MUST) áp dụng cho tham số kiểu nguyên thủy (số nguyên, chuỗi, boolean), không cho phép kiểu number ([Định nghĩa công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)). Từ 2.3.0, SDK thực thi quy định này khi bạn đăng ký công cụ, không phải khi client gọi. [Ghi chú phát hành 2.3.0](https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.3.0) nói `@mcp.tool()`, `add_tool` và `Tool.from_function` ném `InvalidSignature` (PR #3620). Trong SDK đã cài, lỗi được ném ở `mcp/server/mcpserver/tools/base.py` L109, và các quy tắc nằm ở `mcp/shared/inbound.py` L191-232.

```python
from typing import Annotated

from pydantic import Field

@server.tool()  # raises InvalidSignature: ... invalid x-mcp-header annotation ...
def by_number(region: Annotated[float, Field(json_schema_extra={"x-mcp-header": "Region"})]) -> str:
    return str(region)
```

`test_x_mcp_header_is_validated_at_registration` chứng minh: tham số `float` ném lỗi ngay tại decorator, còn cùng chú thích trên tham số `str` thì đăng ký được. Nếu server 1.x có chú thích header trên tham số `float`, `str | None`, danh sách hoặc enum, nay nó lỗi ngay khi import. Với header không bắt buộc, ghi chú phát hành đưa ra `Annotated[str | None, WithJsonSchema({"type": "string", "x-mcp-header": "Region"})] = None`.

## Các thay đổi tên khác

Theo [hướng dẫn chuyển đổi](https://py.sdk.modelcontextprotocol.io/migration/):

- `McpError` nay là `MCPError` ([McpError đổi tên](https://py.sdk.modelcontextprotocol.io/migration/#mcperror-renamed-to-mcperror)).
- `streamablehttp_client` đã bị bỏ. Dùng `streamable_http_client`, hoặc truyền chuỗi URL cho `Client` ([streamablehttp_client bị bỏ](https://py.sdk.modelcontextprotocol.io/migration/#streamablehttp_client-removed)).
- `httpx` và `httpx-sse` được thay bằng `httpx2` ([chuyển sang httpx2](https://py.sdk.modelcontextprotocol.io/migration/#httpx-and-httpx-sse-replaced-by-httpx2)).
- Nếu luồng stdio của bạn dựa vào sampling, elicitation hoặc roots do server chủ động gửi, hướng dẫn nói hãy truyền `mode="legacy"`. Kết nối 2026-07-28 từ chối chúng bằng `NoBackChannelError`.

## Chạy bản ghi dùng chung

[Bài lõi không lưu trạng thái](../../17-stateless-core/README.md) có một [bản ghi trao đổi](../../../../../03-GettingStarted/17-stateless-core/wire-transcript.json) mà server của mọi ngôn ngữ phải phát lại được. Từ `03-GettingStarted\17-stateless-core\solution\python`:

```powershell
python -m pip install -r requirements.txt
python -W error ..\..\test_transcript.py -- python -W error server.py
```

Kết quả mong đợi: `Ran 1 test` và `OK`. Kết quả này đã được quan sát khi viết thẻ.

Sau đó chạy bộ kiểm thử của bài từ `03-GettingStarted\20-migrate-legacy-peer\solution\python` (xem [README](../solution/python/README.md)):

```powershell
python -W error -m unittest -v test_migration
```

Kết quả mong đợi: `Ran 20 tests` và `OK`.

Quay lại [bài học tổng quan](../README.md).
