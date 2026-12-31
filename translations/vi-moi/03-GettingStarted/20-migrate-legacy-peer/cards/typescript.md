# Thẻ chuyển đổi TypeScript

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng thẻ này để chuyển MCP server và client TypeScript từ gói v1 `@modelcontextprotocol/sdk` (2025-11-25 và trước đó) sang các gói tách rời v2.4.0 (2026-07-28). Mọi tên API ở đây đã được đối chiếu với [thẻ v2.4.0](https://github.com/modelcontextprotocol/typescript-sdk/tree/v2.4.0) của mã nguồn SDK.

> [!IMPORTANT]
> Bước 5 đã được chạy với Node.js 26.14.0 và Python 3.13.14 (2026-12-04). Các đoạn mã khác không được chạy riêng. Tên API và hành vi được nêu lấy từ mã nguồn theo thẻ phiên bản và tài liệu liên kết trong từng phần.

Hai hướng dẫn chính thức:

- [Nâng cấp từ v1.x lên v2](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/docs/migration/upgrade-to-v2.md): chuyển gói.
- [Hỗ trợ phiên bản 2026-07-28](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/docs/migration/support-2026-07-28.md): chuyển giao thức. Số dòng bên dưới thuộc tệp này, trừ khi có ghi chú.

## Bước 1: Rời gói v1 nguyên khối

v1 đặt mọi thứ trong `@modelcontextprotocol/sdk`. v2 tách ra:

| Gói | Phiên bản | Import gì từ gói |
| --- | --- | --- |
| `@modelcontextprotocol/client` | 2.4.0 | `Client`, `StreamableHTTPClientTransport`. Stdio nằm ở đường dẫn con `./stdio`: `StdioClientTransport`. |
| `@modelcontextprotocol/server` | 2.4.0 | `McpServer`, `createMcpHandler`. Stdio nằm ở đường dẫn con `./stdio`: `serveStdio`, `StdioServerTransport`. |
| `@modelcontextprotocol/core` | 2.4.0 | Các hằng `*Schema` của Zod. |
| `@modelcontextprotocol/node` | 2.1.2 | `toNodeHandler`. Node adapter có chuỗi phiên bản riêng. |

Chạy codemod ở thư mục gốc của gói, không phải `./src`, vì nó còn sửa `package.json` (`skills/mcp-typescript-sdk-upgrade-to-v2/SKILL.md` L21-26):

```bash
npx @modelcontextprotocol/codemod@latest v1-to-v2 .
grep -rn '@mcp-codemod-error' .
```

Codemod xử lý phần lớn việc đổi tên. Những thay đổi bạn sẽ nhận thấy:

- **Import stdio chuyển sang đường dẫn con** ([imports-transports.md](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/skills/mcp-typescript-sdk-upgrade-to-v2/references/imports-transports.md) L14-30). `@modelcontextprotocol/sdk/client/stdio.js` thành `@modelcontextprotocol/client/stdio`.
- **`server.tool()` nhận số đối số tùy ý đã bị bỏ** ([server-registration.md](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/skills/mcp-typescript-sdk-upgrade-to-v2/references/server-registration.md) L3-17). Dùng `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`.
- **`McpError` nay là `ProtocolError`** ([errors.md](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/skills/mcp-typescript-sdk-upgrade-to-v2/references/errors.md) L5-9, L33-35). Lỗi phía máy là `SdkError`, lỗi HTTP là `SdkHttpError` có `.status` kèm kiểu.

## Bước 2: Chỉ nâng cấp thì vẫn dùng 2025-11-25

Chuyển gói không thay đổi nội dung trao đổi. Bước 7 của hướng dẫn nâng cấp nói rõ (`SKILL.md` L38-44): server vẫn gọi `server.connect(new StdioServerTransport())` chỉ phục vụ client thời 2025, và client cố định 2026-07-28 không kết nối được. Phía client, `Client.connect()` mặc định thực hiện cùng bước bắt tay `initialize` năm 2025 như v1.x, giống đến từng byte (L43-44).

Vì vậy client mặc định tự viết vẫn là client cũ:

```typescript
// Still 2025-11-25 after the upgrade: no versionNegotiation option
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const client = new Client({ name: 'migration-lab', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: ['build/server.js'] }));
```

## Bước 3: Bật giao thức mới ở client

Thêm `versionNegotiation` vào tùy chọn client (L47-58; `packages/client/src/client/client.ts` L234):

```typescript
const client = new Client(
    { name: 'migration-lab', version: '1.0.0' },
    { versionNegotiation: { mode: 'auto', probe: { timeoutMs: 5000 } } }
);
await client.connect(transport);
client.getProtocolEra(); // 'modern' | 'legacy'
client.getNegotiatedProtocolVersion(); // '2026-07-28' against a modern server
```

`VersionNegotiationMode` là `'legacy' | 'auto' | { pin: string }` (`packages/client/src/client/versionNegotiation.ts` L90). `getProtocolEra()` và `getNegotiatedProtocolVersion()` nằm ở `client.ts` L1397 và L1386.

| `mode` | Điều xảy ra với bên chỉ hỗ trợ 2025 |
| --- | --- |
| không đặt hoặc `'legacy'` (mặc định) | Không dò. Dùng `initialize` như v1. |
| `'auto'` | Dò `server/discover`, rồi lùi về `initialize`. `getProtocolEra()` trả `'legacy'`. |
| `{ pin: '2026-07-28' }` | Không lùi. `connect()` báo lỗi `SdkError(EraNegotiationFailed)` (L57-58; "no fallback in pin mode" ở `versionNegotiation.ts` L528-530). |

Dòng pin chính là quy tắc “hạ phiên bản ngầm phải báo lỗi” của bài, có sẵn trong SDK.

### `'auto'` coi gì là bằng chứng về giao thức

Chính sách dò trong hướng dẫn (L68-89) khớp với quy tắc tương thích ngược của đặc tả cho [stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility) và [Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#backward-compatibility), và chặt hơn Python SDK 2.3.0 về xác thực:

- **Lỗi xác thực không bao giờ quyết định giao thức.** HTTP `401` hoặc `403` khi dò không phải bằng chứng về giao thức. `connect()` báo `SdkHttpError` với mã `ClientHttpAuthentication` hoặc `ClientHttpForbidden` và không lùi (L75-82). Trong mã nguồn, bước dò phân loại nó là `'auth-required'` (`versionNegotiation.ts` L410).
- **5xx cũng không phải bằng chứng.** Client báo `SdkHttpError(EraNegotiationFailed)` (L82-83).
- **Hết thời gian chờ tùy theo kênh truyền.** Qua stdio, không trả lời trong `timeoutMs` nghĩa là giao thức cũ nên client lùi. Qua HTTP, client báo `SdkError(RequestTimeout)` (L83-87). `timeoutMs` nằm ở `versionNegotiation.ts` L53.
- **Bước dò stdio chạy trong một tiến trình song song.** Với `StdioClientTransport`, SDK dò từ một tiến trình thứ hai tồn tại ngắn. Tiến trình của phiên chính không bao giờ thấy `server/discover` (L91-98). Lý do trong hướng dẫn: server rmcp thoát khi có yêu cầu đến trước `initialize`. Vì vậy bản ghi trao đổi khi lùi của TypeScript không hiện bước dò như bản ghi Python của bài. Hãy ghi tiến trình song song đó, hoặc kiểm tra `getProtocolEra()`.

Hướng dẫn cũng nói ai không nên mặc định dùng `'auto'`: công cụ dòng lệnh và gỡ lỗi khởi động tiến trình mới cho mỗi lần gọi, vì bước dò làm thay đổi bản ghi (L118-123).

## Bước 4: Phục vụ cả hai giao thức ở server

Server dựng trên `McpServer` không đổi. Điểm vào của nó thì đổi.

**Stdio.** Thay `await server.connect(new StdioServerTransport())` bằng `serveStdio(() => buildServer())` từ `@modelcontextprotocol/server/stdio` (L197-213). Truyền `{ legacy: 'reject' }` để từ chối cách mở kết nối thời 2025. Tùy chọn được khai báo là `legacy?: 'serve' | 'reject'` ở `packages/server/src/server/serveStdio.ts` L98, còn `serveStdio` ở L375.

```typescript
// Before: v1 stdio entry point
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
await server.connect(new StdioServerTransport());

// After: one factory, both eras (or legacy: 'reject' for 2026-07-28 only)
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
await serveStdio(() => buildServer());
```

**HTTP.** Dùng `createMcpHandler(factory)` từ `@modelcontextprotocol/server` (L138-155; `createMcpHandler.ts` L682). Mặc định `legacy: 'stateless'` phục vụ yêu cầu thời 2025 không có phiên, còn `'reject'` từ chối chúng (`createMcpHandler.ts` L168). Trên Node, bọc một lần bằng `toNodeHandler(handler)` từ `@modelcontextprotocol/node` (L176; `packages/middleware/node/src/toNodeHandler.ts` L129). Nếu bạn có HTTP server v1 dùng phiên, chuyển lưu lượng 2025 đến đó bằng `isLegacyRequest(request)` đặt trước một handler `{ legacy: 'reject' }` (L157-174).

[Ví dụ hỗ trợ cả hai giao thức](https://github.com/modelcontextprotocol/typescript-sdk/tree/v2.4.0/examples/dual-era) của SDK minh họa cả hai: `serveStdio(buildServer)` (`server.ts` L47) và `createMcpHandler(buildServer)` (`server.ts` L50), với một client kết nối một lần bằng `mode: 'legacy'` và một lần bằng `mode: 'auto'` (`client.ts` L24-43).

## Bước 5: Chạy bản ghi dùng chung

[Lời giải TypeScript của bài lõi không lưu trạng thái](../../17-stateless-core/solution/typescript/README.md) đã dùng `serveStdio(..., { legacy: 'reject' })` và `createMcpHandler(..., { legacy: 'reject' })` với các gói cố định ở 2.4.0 và Node adapter 2.1.2. Dùng Node.js 26.14.0 và Python 3.13.17. Từ `03-GettingStarted\17-stateless-core\solution\typescript`:

```powershell
npm ci
npm run build
python -W error ..\..\test_transcript.py -- node build\server.js
```

Kết quả mong đợi: `Ran 1 test` và `OK`. `npm test` chạy bản ghi này sau `test_protocol.py` của bài, và CI chạy `npm test`. Bài kiểm thử phát lại [bản ghi trao đổi](../../../../../03-GettingStarted/17-stateless-core/wire-transcript.json) dùng chung, giống mọi ngôn ngữ khác.
<a id="known-issue-sdk-240-stdio-checks-the-version-only-while-opening"></a>


### Lỗi đã biết: stdio của SDK 2.4.0 chỉ kiểm tra phiên bản lúc mở kết nối

Đặc tả nói nếu server không triển khai phiên bản được yêu cầu, nó **PHẢI** (MUST) trả `UnsupportedProtocolVersionError`, và chấp nhận hay từ chối từng yêu cầu một cách độc lập ([Thỏa thuận phiên bản giao thức](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)).

Trong SDK 2.4.0, `serveStdio` chỉ phân loại các thông điệp mở đầu. Sau yêu cầu đầu tiên theo giao thức mới không phải `server/discover`, kết nối bị cố định và các yêu cầu sau đi thẳng đến server mà không kiểm tra phiên bản. Bước `unsupported-version` của bản ghi đã phát hiện điều này: sau `tools/list` ở `2026-07-28`, một `tools/list` khai `1900-01-01` nhận được kết quả thay vì `-32022`. Phần xử lý HTTP không bị ảnh hưởng vì nó kiểm tra mọi yêu cầu.

Server của bài khắc phục bằng một kênh truyền nhỏ tên `VersionCheckedStdio`, truyền qua tùy chọn `transport` của `serveStdio`. Kênh này trả `-32022` kèm giá trị `supported` và `requested` cho mọi yêu cầu khai phiên bản không được hỗ trợ, và chuyển tiếp phần còn lại. Hãy bỏ nó khi có bản SDK kiểm tra mọi yêu cầu stdio. **UNVERIFIED** (chưa kiểm chứng): bản SDK sau này có sửa hay không. Khóa học chưa báo lỗi này cho dự án gốc.

## Bước 6: Chạy bài tập với bên cũ

[Lời giải TypeScript với bên cũ](../solution/typescript/README.md) chạy `@modelcontextprotocol/client` 2.4.0 với cùng các bên giả lập Python cố định như lời giải Python, và ghi mọi thông điệp trao đổi. Dùng Node.js 26.14.0 và Python 3.10 trở lên. Từ `03-GettingStarted\20-migrate-legacy-peer\solution\typescript`:

```powershell
npm ci
npm run build
npm test
```

Kết quả mong đợi: `tests 30` và `pass 30`. Các bài kiểm thử xác nhận bảng chế độ ở Bước 3: `'auto'` giữ giao thức mới với bên 2026-07-28, lùi về `initialize` với mọi câu trả lời dò kiểu cũ, và `{ pin: '2026-07-28' }` báo `EraNegotiationFailed` trước `initialize`. Chúng còn cho thấy những chi tiết chưa nêu ở Bước 3:

- **Bước dò song song che mất giao thức trong bản ghi của bạn.** Với `StdioClientTransport`, bản ghi của phiên không có `server/discover`, nên cũng không chứng minh được `2026-07-28`. Một lớp con rỗng của `StdioClientTransport` sẽ dò ngay trên tiến trình của phiên, nơi bạn ghi lại được.
- **403 có thể xuất hiện dưới dạng `InsufficientScopeError`.** 403 trơn cho `SdkHttpError(ClientHttpForbidden)`, nhưng 403 có `error="insufficient_scope"` mà không có OAuth provider cho `InsufficientScopeError`, vốn không phải `SdkError`. Cả hai đều không gửi `initialize`.
- **Qua stdio, lỗi quyền khi dò lại quyết định giao thức.** Nếu bước dò nhận `-32010`, `'auto'` coi là giao thức cũ và gửi `initialize`. Hãy dùng chế độ pin, hoặc tự từ chối việc lùi như `refusePermissionFallback()` của lời giải. Chốt chặn này là cách làm của bài, không phải quy tắc của đặc tả.
- **Kiểm tra đầu ra cần gọi `listTools()` trước.** `callTool()` từ chối nội dung có cấu trúc sai `outputSchema` ở cả hai giao thức, nhưng chỉ khi trước đó `listTools()` đã lưu lược đồ.

Quay lại [bài học tổng quan](../README.md).
