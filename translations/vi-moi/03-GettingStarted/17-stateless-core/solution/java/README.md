# Lõi không lưu trạng thái với Java

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Tìm hiểu discovery, siêu dữ liệu trong từng yêu cầu, mã tham chiếu tường minh và phân quyền giữa các bản sao server bằng MCP Java SDK chính thức. Đọc [bài học và cảnh báo về danh tính chỉ dùng trên máy](../../README.md) trước khi chạy chế độ HTTP.

Bản này chỉ dùng API mới của SDK là `io.modelcontextprotocol.modern`. Nó không dùng các package cũ `io.modelcontextprotocol.server` và `io.modelcontextprotocol.client`, cũng không dùng Spring. Nó hoạt động giống lời giải Python, TypeScript, C# và đạt cùng bộ kiểm thử không phụ thuộc ngôn ngữ.

## Chuẩn bị và thiết lập

Dùng Eclipse Temurin JDK 25.0.5.1+2, Apache Maven 3.9.x và Python 3.13.17 để chạy bộ kiểm thử chỉ dùng thư viện chuẩn. Trong thư mục này:

```powershell
mvn -B -ntp clean verify
```

Lệnh này biên dịch với `--release 25`, chạy ba bài JUnit và tạo hai tệp jar chạy được: `target\server.jar` và `target\client.jar`. Khi biên dịch, cảnh báo được coi là lỗi.

Các phiên bản cố định:

- `io.modelcontextprotocol.sdk:mcp` 2.2.0 (`mcp-core` cùng bộ xử lý JSON Jackson 3).
- `tomcat-embed-core` 11.0.29, servlet container chạy `HttpServletMcpTransport` của SDK.
- `slf4j-simple` 2.0.20, ghi nhật ký ra stderr để STDIO không bị lẫn.
- JUnit 6.1.3.

SDK kéo theo `reactor-core` 3.9.0-RC1, đúng phiên bản mà `mcp-core` 2.2.0 khai báo. Ví dụ này không thay đổi nó.

Mã nguồn nằm trong `src\main\java\com\microsoft\mcp\sample\stateless\`:

- `BasketTools.java` chứa hai công cụ và kho giỏ dùng chung: mã do server cấp gắn với bên gọi, hết hạn sau 300 giây, tối đa 100 giỏ.
- `StatelessServer.java` chạy một `McpServer` của SDK qua STDIO, hoặc với `--http` thì chạy hai bản sao Tomcat sau một gateway.
- `LocalBoundary.java` là servlet filter kiểm tra Origin, Host và token dạy học. Nó chuyển danh tính bên gọi cho SDK qua ngữ cảnh của kênh truyền.
- `Gateway.java` là gateway HTTP chia yêu cầu luân phiên, thêm header `X-Replica` vào mỗi phản hồi.
- `StatelessClient.java` là client SDK: discovery, thử phiên bản không được hỗ trợ, gợi ý lưu đệm và một mã tham chiếu được dùng tiếp trên bản sao khác.

## Chạy

```powershell
java -jar target\client.jar
```

Client khởi chạy `target\server.jar` qua STDIO và in:

```text
Discovered 2026-07-28: complete
Unsupported version rejected: -32022
Cache hints: ttlMs=0, cacheScope=private
Created on stdio; continued on stdio
Documents: guide
```

Client cố định phiên bản và thực hiện discovery thật, không chuyển về giao thức cũ.

Với HTTP, giữ server này chạy:

```powershell
java -jar target\server.jar --http
```

Lệnh in `{"url":"http://127.0.0.1:8017/mcp"}`. Dùng `--port 0` để chọn cổng trống. Trong terminal khác:

```powershell
java -jar target\client.jar --url http://127.0.0.1:8017/mcp
```

Kết quả mong đợi: `Created on A; continued on B` (hoặc `B` rồi `A`) và `Documents: guide`. Dừng server bằng Ctrl+C.

## Kiểm chứng

```powershell
mvn -B -ntp clean verify
python -W error ..\..\test_protocol.py -- java -jar target\server.jar
python -W error ..\..\test_transcript.py -- java -jar target\server.jar
$inspector = "@modelcontextprotocol/inspector@2.18.0"
npx --yes $inspector --cli --protocol-era modern --transport stdio `
  --method tools/list java -jar target\server.jar
npx --yes $inspector --cli --protocol-era modern --transport stdio `
  --method tools/call --tool-name create_basket java -jar target\server.jar
```

Kết quả mong đợi:

- **Maven:** `Tests run: 3, Failures: 0, Errors: 0, Skipped: 0`.
- **Kiểm thử giao thức:** năm bài đạt.
- **Kiểm thử bản ghi trao đổi:** một bài đạt, phát lại đủ chín bước của bản ghi dùng chung.
- **Inspector:** hai công cụ theo thứ tự `create_basket` rồi `add_document`.

Bộ kiểm thử tự khởi động và dừng server. Nguồn API và giới hạn của bằng chứng nằm trong [bài học](../../README.md#inspector-and-source-provenance).

## Java SDK làm gì và không làm gì ở đây

SDK xử lý phần cốt lõi của giao thức. Ví dụ dựa vào SDK cho:

- `server/discover` và `_meta` trong từng yêu cầu. Yêu cầu thiếu `_meta` nhận lỗi Invalid Params (`-32602`). Phiên bản không được hỗ trợ nhận `-32022`, với danh sách phiên bản hỗ trợ trong `data.supported`.
- Gợi ý lưu đệm. `ToolsFeature.ofSync` mặc định cho `tools/list` là `ttlMs=0` và `cacheScope=private`. Repository trả công cụ theo thứ tự cố định.
- Kiểm tra header `Mcp-Method` và `Mcp-Name` có khớp nội dung không, trả `-32020` nếu lệch.
- Kiểm tra đối số và kết quả có cấu trúc theo lược đồ đầu vào, đầu ra của từng công cụ.
- Kiểm tra header Host qua `DefaultServerTransportSecurityValidator`.
- Qua HTTP, không có header phiên. Mỗi yêu cầu được xử lý độc lập nên gateway gửi đến bản sao nào cũng được.

Ví dụ tự bổ sung một số phần, và một số phần chưa được triển khai:

- **Kiểm tra Origin.** Bài học chỉ chấp nhận Origin dạng `http` cho `localhost` hoặc `127.0.0.1`. Origin rỗng hoặc ngoài loopback nhận 403.
- **Danh tính bên gọi.** Việc ánh xạ bearer token sang bên gọi là mã của ví dụ, chỉ chấp nhận hai token dạy học đã nêu. SDK cung cấp điểm móc `contextExtractor` để chuyển danh tính cho công cụ. Qua STDIO không có header, nên bên gọi là `local-process`.
- **Thử phiên bản không được hỗ trợ.** Client SDK luôn gửi phiên bản của chính nó. Client trong ví dụ tự tạo yêu cầu `1900-01-01` và gửi qua phương thức `exchange` của kênh truyền SDK.
- **Bản sao và gateway.** Hai bản sao chạy trong một JVM, dùng chung kho giỏ và khóa niêm phong trạng thái của yêu cầu nhiều lượt. Nhiều tiến trình riêng sẽ cần cơ sở dữ liệu và khóa dùng chung được cấu hình. Gateway là mã của ví dụ, không thuộc SDK.
- **Chưa dùng đến.** SDK hỗ trợ yêu cầu nhiều lượt (`input_required`), `subscriptions/listen` và tài nguyên, nhưng bài này không dùng nên kiểm thử không kiểm tra.
- **Không hỗ trợ.** Java SDK 2.2.0 không hỗ trợ phần mở rộng Tasks ([server](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/docs/server-modern.md#not-yet-supported), [client](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/docs/client-modern.md#not-yet-supported)). Ví dụ không khẳng định có hỗ trợ phần mở rộng nào.
- **Độ ổn định của API.** API mới có thể thay đổi trong các bản phát hành nhỏ cho đến 3.0.
- **Thư mục tạm.** Tomcat tạo các thư mục tạm rỗng trong `%TEMP%\mcp-for-beginners-17-java`. Bạn có thể xóa sau khi chạy.

## Khác biệt khi chuyển đổi

Dưới đây là những thay đổi so với server Java viết cho phiên bản 2025-11-25. Nguồn: [ghi chú phát hành Java SDK 2.2.0](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0), [CHANGELOG](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/CHANGELOG.md), [MCP Server (2026-07-28)](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/docs/server-modern.md), [MCP Client (2026-07-28)](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/docs/client-modern.md) và [nhật ký thay đổi của đặc tả](https://modelcontextprotocol.io/specification/2026-07-28/changelog). Về thay đổi API trong dòng 2.x, xem [MIGRATION-2.0.md](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/MIGRATION-2.0.md).

- **Chọn API.** Server thời 2025-11-25 dùng lớp cũ `io.modelcontextprotocol.server.McpServer`. Server này dùng `io.modelcontextprotocol.modern.server.McpServer`. Bạn chọn giao thức bằng cách chọn package, không có gì tự chuyển.
- **Bắt tay.** Bước trao đổi `initialize` và `notifications/initialized` đã bị bỏ. Server mới từ chối `initialize` bằng lỗi phiên bản không được hỗ trợ. Client gọi `server/discover` hoặc gửi thẳng yêu cầu.
- **Khả năng và phiên bản.** Trước đây được thỏa thuận một lần cho mỗi kết nối. Nay mọi yêu cầu đều mang chúng trong `_meta` (`io.modelcontextprotocol/protocolVersion`, `clientCapabilities` và `clientInfo`).
- **Phiên.** Không có header `Mcp-Session-Id` và không có trạng thái theo phiên. Server không gửi header phiên. Trạng thái nằm trong mã tham chiếu do server cấp, gắn với bên gọi.
- **Header HTTP.** Client gửi `Mcp-Method` và `Mcp-Name`, server đối chiếu với nội dung.
- **Danh mục.** Các khai báo đăng ký trên server được thay bằng repository do bạn triển khai, như `McpSyncToolRepository`, có kèm gợi ý lưu đệm.
- **Yêu cầu từ server đến client.** Sampling, elicitation, roots và ping được thay bằng kết quả `input_required`. Roots, sampling và logging bị khuyến cáo ngừng dùng.

Tùy chọn không lưu trạng thái kiểu cũ (`McpStatelessSyncServer` với `HttpServletStatelessServerTransport`) không phải giao thức 2026-07-28. Nó vẫn dùng 2025-11-25 và các phiên bản trước. Ghi chú phát hành 2.2.0 nói package mới tồn tại "to differentiate this 'modern, stateless' protocol from the 'legacy, stateless' implementation", tức là để phân biệt giao thức “mới, không lưu trạng thái” với bản “cũ, không lưu trạng thái”. Nếu dùng Spring AI 2.1.0, hãy chọn rõ chế độ `MODERN`, vì chế độ cũ mặc định không làm server tuân thủ 2026-07-28.
