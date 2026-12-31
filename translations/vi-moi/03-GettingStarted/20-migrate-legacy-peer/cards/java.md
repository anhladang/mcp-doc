# Thẻ chuyển đổi Java

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng thẻ này để chuyển một bên MCP viết bằng Java từ phiên bản 2025-11-25 sang 2026-07-28. Thẻ chỉ nói về tính năng cốt lõi, không có bài tập về phần mở rộng.
<a id="choose-the-library"></a>


## Chọn thư viện

- **SDK chính thức.** Dùng MCP Java SDK 2.2.0 (`io.modelcontextprotocol.sdk:mcp`). API cho 2026-07-28 nằm trong `io.modelcontextprotocol.modern.server` (điểm vào `McpServer`) và `io.modelcontextprotocol.modern.client` (điểm vào `McpClient`). Các package cũ `io.modelcontextprotocol.server` và `io.modelcontextprotocol.client` không thay đổi và vẫn dùng các phiên bản trước. Bạn chọn giao thức bằng cách chọn package. Xem [ghi chú phát hành 2.2.0](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0) và [hướng dẫn server mới](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/docs/server-modern.md).
- **Spring AI 2.1.0.** Hãy chọn rõ giao thức mới. Nếu thiếu thiết lập, server hoặc kết nối vẫn dùng giao thức cũ:
  - Server: `spring.ai.mcp.server.protocol=MODERN`. Xem [server MCP 2026-07-28 ("Modern")](https://github.com/spring-projects/spring-ai/blob/v2.1.0/spring-ai-docs/src/main/antora/modules/ROOT/pages/api/mcp/mcp-modern-server-boot-starter-docs.adoc).
  - Client: đặt `protocol: MODERN` cho từng mục `spring.ai.mcp.client.streamable-http.connections.<name>`. Xem [kết nối MCP 2026-07-28 ("Modern")](https://github.com/spring-projects/spring-ai/blob/v2.1.0/spring-ai-docs/src/main/antora/modules/ROOT/pages/api/mcp/mcp-client-boot-starter-docs.adoc).
- **LangChain4j** không phải MCP SDK chính thức. [Danh sách SDK](https://modelcontextprotocol.io/docs/sdk) ghi `modelcontextprotocol/java-sdk` cho Java. Một ví dụ LangChain4j không chứng minh tuân thủ 2026-07-28.

## Không lưu trạng thái kiểu cũ không phải kiểu tháng 7

Server không lưu trạng thái kiểu cũ của SDK (`McpStatelessSyncServer` với `HttpServletStatelessServerTransport`) dùng 2025-11-25 và các phiên bản trước. Chạy nó không có phiên không biến nó thành server 2026-07-28. Ghi chú phát hành 2.2.0 đặt giao thức mới trong package riêng "to differentiate this 'modern, stateless' protocol from the 'legacy, stateless' implementation", tức là để phân biệt giao thức “mới, không lưu trạng thái” với bản “cũ, không lưu trạng thái”.

## Những gì thay đổi

- Không còn bắt tay `initialize`. Server mới từ chối `initialize` bằng lỗi phiên bản không được hỗ trợ. Client gọi `server/discover` hoặc gửi thẳng yêu cầu.
- Mọi yêu cầu mang phiên bản giao thức, khả năng và thông tin của client trong `_meta`. Thiếu phần này sẽ nhận Invalid Params (`-32602`), phiên bản không được hỗ trợ nhận `-32022`.
- Không có header `Mcp-Session-Id`. Trạng thái nằm trong mã tham chiếu do server cấp, gắn với bên gọi.
- HTTP client gửi `Mcp-Method` và `Mcp-Name`, server đối chiếu với nội dung (`-32020` nếu lệch).
- Yêu cầu do server chủ động gửi được thay bằng yêu cầu nhiều lượt: server trả kết quả có `resultType: "input_required"`. Roots, sampling và logging [bị khuyến cáo ngừng dùng](https://modelcontextprotocol.io/specification/2026-07-28/deprecated). Xem [nhật ký thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog).
<a id="tier-and-extensions"></a>


## Hạng và phần mở rộng

Java thuộc hạng 2 trong [danh sách SDK](https://modelcontextprotocol.io/docs/sdk). [Trang về hạng SDK](https://modelcontextprotocol.io/community/sdk-tiers) nói SDK hạng 2 được duy trì tích cực và đang hướng đến hỗ trợ đầy đủ đặc tả. Hạng không bao giờ hứa hẹn có phần mở rộng: cùng trang đó nói các phần mở rộng như Tasks không bắt buộc với hạng nào. Java SDK 2.2.0 liệt kê Tasks trong mục "Not Yet Supported" của [server](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/docs/server-modern.md#not-yet-supported) và "Extensions, including Tasks" của [client](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/docs/client-modern.md#not-yet-supported). Đừng dựa vào thẻ này để khẳng định Java có hỗ trợ phần mở rộng.

## Chạy kiểm tra tương đương

Bản Java của [bài lõi không lưu trạng thái](../../17-stateless-core/solution/java/README.md) chạy cùng bộ kiểm thử không phụ thuộc ngôn ngữ với lời giải Python, TypeScript và C#. Dùng Temurin JDK 25.0.5.1+2, Maven 3.9.x và Python 3.13.17. Từ `03-GettingStarted\17-stateless-core\solution\java`:

```powershell
mvn -B -ntp clean verify
python -W error ..\..\test_protocol.py -- java -jar target\server.jar
python -W error ..\..\test_transcript.py -- java -jar target\server.jar
```

Kết quả mong đợi:

- **Maven:** `Tests run: 3, Failures: 0, Errors: 0, Skipped: 0`.
- **Kiểm thử giao thức:** `Ran 5 tests` và `OK`.
- **Kiểm thử bản ghi trao đổi:** `Ran 1 test` và `OK`. Bài này phát lại đủ chín bước của bản ghi dùng chung.

Các kiểm tra này bao gồm discovery, siêu dữ liệu từng yêu cầu và lỗi phiên bản, gợi ý lưu đệm với thứ tự công cụ cố định, và mã tham chiếu gắn với bên gọi giữa hai bản sao. Chúng không bao gồm yêu cầu nhiều lượt, `subscriptions/listen`, tài nguyên hay phần mở rộng nào.

## Chạy bài tập với bên cũ

[Bài tập Java với bên cũ](../solution/java/README.md) kết nối client mới và client cũ của SDK 2.2.0 đến cùng các bên giả lập Python cố định như lời giải Python, rồi kiểm tra nội dung trao đổi. Dùng cùng JDK và Maven, với Python 3.10 trở lên là `python`. Từ `03-GettingStarted\20-migrate-legacy-peer\solution\java`:

```powershell
mvn -B -ntp verify
```

Kết quả mong đợi: `Tests run: 19, Failures: 0, Errors: 0, Skipped: 0`. Các bài kiểm thử ghi nhận về SDK 2.2.0:

- **Không tự lùi phiên bản.** Client mới không bao giờ gửi `initialize`, client cũ luôn gửi. Chọn package là chọn giao thức, nên lời giải chỉ lùi khi bạn bật rõ ràng.
- **Client mới không tự dò.** Hãy gọi `discover()` trước. Nếu không, `tools/call` đến một bên 2025-11-25 vẫn thành công mà không báo lỗi, vì client coi `resultType` vắng mặt là hoàn tất. Chỉ chốt kiểm tra bản ghi mới phát hiện được.
- **Client mới không kiểm tra `structuredContent`** theo `outputSchema`. Lời giải kiểm tra bằng `JsonSchemaValidator` của SDK. Client cũ chỉ kiểm tra khi bạn gọi `enableCallToolSchemaCaching(true)`.
- **HTTP 401 và 403 đến dưới dạng `McpHttpStatusException`** kèm mã trạng thái, header và nội dung, nên vẫn giữ được yêu cầu xác thực trong `WWW-Authenticate`. Lời giải không bao giờ gửi `initialize` sau các lỗi này.
