# Nghiên cứu tình huống: đăng bài lên mạng xã hội từ một tác nhân với MCP server từ xa

> **Lưu ý:** Có nhiều dịch vụ và dự án mã nguồn mở đăng được bài lên mạng xã hội, và một nhóm cũng có thể tích hợp thẳng API của từng mạng. Tình huống dưới đây là một ví dụ về cách thiết kế và sử dụng một **MCP server từ xa có quyền ghi**. Publora là dịch vụ thương mại có gói miễn phí; các mẫu ở đây áp dụng cho mọi MCP server thực hiện hành động không hoàn tác được thay cho người dùng.

## Tổng quan

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian:** 20–40 phút, chưa tính tạo tài khoản. Học xong [tình huống tài liệu](./docs-mcp/README.md) và ôn lại [bảo mật](../02-Security/README.md). Đây là bài tập trên giấy; không cần tài khoản Publora hay quyền truy cập mạng xã hội.

Công cụ *có quyền ghi* thay đổi dữ liệu hoặc thực hiện hành động bên ngoài. Bản nháp không giống cổng phê duyệt được bắt buộc. *Chống lặp* (idempotency) nghĩa là lặp lại cùng yêu cầu chỉ có tác dụng một lần, theo giao ước đã ghi rõ. OAuth là cách để người dùng cấp quyền truy cập giới hạn cho ứng dụng mà không chia sẻ mật khẩu. PKCE (Proof Key for Code Exchange) giúp bảo vệ OAuth authorization code khỏi bị chặn lấy.

## Mục tiêu bài học

- Phân biệt bản nháp với ranh giới phê duyệt do server bắt buộc.
- Xác định cách xử lý an toàn khi chưa rõ kết quả của yêu cầu đăng bài.

Các khả năng của sản phẩm nêu dưới đây lấy từ [README ở phiên bản baa17aa7](https://github.com/publora/mcp-server/blob/baa17aa7e3ad103abb08973022b6cef752cd84a6/README.md) của nhà cung cấp. Bản mã nguồn và dịch vụ đang vận hành khác nhau. Hành vi về giao thức, đăng bài, thử lại và kiểm thử của dịch vụ chưa được kiểm chứng ở đây; cũng chưa xác nhận phiên bản nào triển khai MCP 2026-07-28.

Một tác nhân có thể soạn bài cho nhiều mạng, mỗi mạng có API và quy định về media riêng. Công cụ đăng bài thực hiện được bước tiếp theo, nhưng một lời gọi nhầm có thể công khai nội dung. Tình huống này tập trung vào các biện pháp bảo vệ cho thao tác ghi đó.

## Tình huống

Một nhóm quan hệ nhà phát triển nhỏ soạn bài trong một tác nhân (Claude, VS Code, Cursor, client nào cũng được). Họ muốn tác nhân:

- xem nhóm đã kết nối tài khoản mạng xã hội nào,
- soạn bài và giữ ở dạng nháp để con người phê duyệt,
- đính kèm ảnh,
- hẹn giờ đăng lên nhiều mạng vào thời điểm đã chọn,
- và sau đó báo cáo hiệu quả của bài.

Quan trọng nhất, họ muốn tác nhân *không thể* vô tình đăng bài khi họ còn đang thử nghiệm.

## Công cụ sử dụng

- [Publora MCP Server](https://github.com/publora/mcp-server): theo tài liệu của nhà cung cấp, đây là dịch vụ Streamable HTTP có công cụ đăng bài, hẹn giờ, media và tài khoản. README hiện tại nói số liệu LinkedIn có qua REST API, **không** qua MCP của dịch vụ. Có tên trong danh mục và tên công cụ không chứng minh tuân thủ giao thức hay an toàn về phân quyền.

## Quy trình khái niệm

Trình tự dưới đây mô tả quy trình dự kiến, không phải lần chạy đã kiểm chứng trên dịch vụ. Hãy kiểm tra lược đồ công cụ và quyền hiện tại trước khi dựa vào thao tác nào. Trong bài này, đừng kết nối tài khoản hay đăng bài.

1. **Kết nối server.** Tài liệu của nhà cung cấp mô tả đăng nhập qua trình duyệt cho OAuth client được hỗ trợ và API key cho môi trường khác. Chạy không có giao diện không mặc nhiên nghĩa là không hỗ trợ OAuth. Hãy kiểm tra khả năng thật của client và server; giữ thông tin xác thực ngoài cấu hình đã commit.
2. **Liệt kê kết nối.** Tác nhân gọi `list_connections` và nhận các tài khoản đã kết nối cùng định danh.
3. **Soạn nháp.** Tác nhân gọi `create_post` mà *không* có thời gian hẹn. Bài được lưu dạng nháp, chưa đăng gì.
4. **Đính kèm media.** URL ảnh công khai được truyền trong cùng lời gọi; server tải về và kiểm tra.
5. **Hẹn giờ.** Sau khi con người phê duyệt, `update_post` đặt trạng thái hẹn giờ với thời điểm ISO 8601.
6. **Đo lường.** Tìm các công cụ thống kê có cho mạng của bạn. Tài liệu của nhà cung cấp có `post_stats` cho tài khoản Mastodon và Bluesky được hỗ trợ; với số liệu LinkedIn, hãy dùng tài liệu REST API thay vì cho rằng công cụ MCP cũ `linkedin_post_stats` vẫn còn trên dịch vụ.

## Prompt mẫu

```text
Which social accounts do I have connected?
Draft a post announcing our new changelog page, attach the screenshot at
https://example.com/changelog.png, and keep it as a draft — do not publish it.
Once I approve, schedule it to LinkedIn and Bluesky for tomorrow at 09:00 UTC.
```

## Sơ đồ Mermaid

```mermaid
flowchart TD
    A[User prompt in an MCP client] --> B[Client authenticates with the server]
    B --> C[list_connections]
    C --> D{Target networks connected?}
    D -- No --> E[Agent reports which ones are missing]
    D -- Yes --> F[create_post without scheduledTime -> draft]
    F --> G[Human reviews the draft]
    G -- Approved --> H[update_post: status=scheduled]
    G -- Rejected --> I[Stop without scheduling]
    H --> J[Server publishes at the scheduled time]
    J --> K[Use supported statistics tool or documented REST API]
```

## Triển khai kỹ thuật

Các bài học dưới đây là yêu cầu thiết kế cần đánh giá trong một tích hợp có quyền ghi, không khẳng định hành vi chưa chạy của nhà cung cấp đã được kiểm chứng.

### Discovery mở, thực thi có xác thực

Một bản triển khai có thể công khai lược đồ công cụ nhưng yêu cầu quyền khi thực thi, hoặc bảo vệ cả hai. Đừng cho rằng Publora cho phép `tools/list` ẩn danh: bản mã nguồn đã công bố kiểm tra API key trước khi xử lý yêu cầu MCP ([mã nguồn](https://github.com/publora/mcp-server/blob/baa17aa7e3ad103abb08973022b6cef752cd84a6/src/index.js#L411-L434)).

Với bản triển khai giao thức hiện hành, dùng siêu dữ liệu từng yêu cầu và `server/discover`, không dùng bắt tay `initialize`. Với thao tác được bảo vệ bằng OAuth, theo yêu cầu của đặc tả hiện hành về phản hồi `401`, siêu dữ liệu tài nguyên được bảo vệ và việc tìm máy chủ phân quyền. Discovery mở là lựa chọn triển khai, không phải quyền gọi công cụ.

### Đăng ký: dynamic client registration và thứ thay thế

Tài liệu của nhà cung cấp mô tả đăng nhập OAuth qua trình duyệt, nhưng siêu dữ liệu, PKCE, hành vi refresh token và cơ chế đăng ký của dịch vụ chưa được kiểm chứng ở đây. Hãy xem siêu dữ liệu tài nguyên được bảo vệ thật và máy chủ phân quyền tương ứng trước khi chọn luồng đăng ký.

Dynamic client registration (DCR) cho phép client đăng ký với máy chủ phân quyền. Trong MCP 2026-07-28, hãy coi nó là hành vi tương thích đã bị khuyến cáo ngừng dùng. Phương án được khuyên dùng là Client ID Metadata Document (CIMD): client đặt siêu dữ liệu ở một URL HTTPS và dùng URL đó làm `client_id`. Đăng ký trước cũng được hỗ trợ. Client kiểm tra issuer trong phản hồi phân quyền, dùng PKCE và xin token cho đúng tài nguyên dự kiến. Kiểm tra server thật trước khi cho rằng nó hỗ trợ CIMD.

### Chú thích công cụ không phải để trang trí

Trong bản triển khai của bạn, đặt tiêu đề hữu ích cho công cụ và các gợi ý phù hợp: `readOnlyHint`, `destructiveHint`, `idempotentHint` và `openWorldHint`.

Client có thể dùng các gợi ý này khi hiện lựa chọn xác nhận. Chúng là gợi ý không đáng tin, không phải phân quyền hay cơ chế bắt buộc phê duyệt; server phải tự áp dụng quy tắc của mình. Kiểm tra yêu cầu xét duyệt hiện hành của từng danh mục kết nối thay vì cho rằng có một chính sách chung.

### Làm cho định danh không thể bịa được

Sao chép định danh nền tảng từ `list_connections` thay vì đoán. Trong server của bạn, kiểm tra các định danh và quyền sở hữu trước khi sửa hoặc đăng bài. Việc nhà cung cấp có từ chối hay không chưa được kiểm chứng ở đây.

Hãy từ chối định danh lạ hoặc không được phép, thay vì hành động theo một giá trị đoán mò.

### Báo lỗi trước khi đăng, với thông báo giúp sửa được

Một số mạng bắt buộc có media. Kiểm tra yêu cầu riêng của nền tảng trước khi hẹn giờ và trả lỗi nêu rõ thứ còn thiếu.

Ví dụ, "Instagram bắt buộc có media, hãy đính kèm ảnh hoặc video" hữu ích hơn lỗi `400` chung chung.

### Làm cho việc thử lại an toàn

Đừng cho rằng `create_post` hay `update_post` nhận hoặc áp dụng khóa chống lặp: hành vi của dịch vụ chưa được kiểm chứng. Hãy xem lược đồ hiện tại và đọc giao ước thử lại của nhà cung cấp. Nếu hết thời gian chờ khiến chưa rõ bài đã đăng chưa, hãy xem bài có sẵn trước khi thử lại thay vì tạo bài khác.

Với server bạn kiểm soát, hãy nhận khóa chống lặp, gắn nó với bên gọi và yêu cầu, từ chối khi dùng lại mà nội dung khác, và trả lại kết quả đã ghi cho lần thử lại giống hệt. Kiểm thử yêu cầu trùng và đồng thời với một nhà cung cấp đăng bài giả lập trước khi dựa vào bảo đảm đó.

### Có cách kiểm thử mà không đăng gì

Dùng môi trường thử có trong tài liệu của nhà cung cấp, hoặc thành phần đăng bài giả lập, khi kiểm thử thao tác ghi. Một chuỗi đích tự nghĩ ra không phải ranh giới an toàn; đừng cho rằng nó ngăn được việc đăng.

Với server bạn kiểm soát, tách thông tin xác thực và đích kiểm thử khỏi hệ thống thật, kiểm thử việc phê duyệt và xử lý yêu cầu trùng, và xác nhận thành phần đăng bài không nhận yêu cầu nào đến tài khoản thật. Đừng chạy thử thao tác ghi chỉ để dò xem có chế độ không tác dụng nào chưa ghi trong tài liệu.

## Thực hành và tự kiểm tra

Dựa vào tình huống trên, viết đề xuất ba bước: cho con người xem bản nháp và đích đăng, ghi nhận phê duyệt, rồi hẹn giờ nội dung đã duyệt. Giờ giả sử lời gọi hẹn giờ hết thời gian chờ. Đừng gửi thao tác ghi thứ hai một cách mù quáng: trước tiên xem bài có sẵn và giao ước thử lại của nhà cung cấp. Chỉ một prompt không bắt buộc được phê duyệt; phải có lớp chính sách hoặc thông tin xác thực riêng.

Nếu yêu cầu discovery chỉ đọc thất bại, xem tài liệu về xác thực và giao thức của nhà cung cấp. Đừng dò quyền bằng cách đăng lên tài khoản thật. Khi không có môi trường thử trong tài liệu, hãy giữ bài tập này trên giấy.

## Tóm tắt

- Bước đăng bài chuyển từ trình duyệt vào chính cuộc trò chuyện nơi viết nội dung, và thói quen soạn nháp trước giữ con người trong quy trình. Hãy nói cho chính xác: bản nháp là quy ước, không phải ranh giới. Cùng một thông tin xác thực có thể hẹn giờ hoặc đăng, nên ai cần cổng phê duyệt thật phải áp dụng nó bên ngoài bộ công cụ, bằng thông tin xác thực riêng hoặc lớp chính sách trước server.
- Khác biệt giữa các mạng (yêu cầu media, chuỗi bài, kiểm soát trả lời) được xử lý một lần ở server thay vì trong từng tác nhân.
- Nhà cung cấp có tài liệu cho nhiều client. Một tích hợp cụ thể có hỗ trợ discovery của giao thức hiện hành hay CIMD không thì phải kiểm tra riêng; ở đây chưa kiểm chứng cả hai.

## Tài liệu tham khảo

- [Publora MCP Server (mã nguồn)](https://github.com/publora/mcp-server)
- [Tài liệu API và MCP của Publora](https://docs.publora.com)
- [Mục trong MCP Registry: `com.publora/mcp-server`](https://registry.modelcontextprotocol.io/v0/servers?search=com.publora/mcp-server)
- [Đặc tả MCP: phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Đặc tả MCP: công cụ và chú thích](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

## Học tiếp

- Tình huống tự chọn trước: [API Management](./apimsample.md)
- Quay lại: [Tổng quan các tình huống](./README.md)
- Sau các tình huống: [Chủ đề nâng cao](../05-AdvancedTopics/README.md)
