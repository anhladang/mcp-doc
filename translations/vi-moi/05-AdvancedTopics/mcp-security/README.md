# Bảo mật ứng dụng MCP nâng cao

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Các ví dụ Python dùng **3.13.17** và `mcp` **2.3.0**. Ví dụ Java được bảo vệ dùng Java **25.0.5.1+2**, Spring AI **2.1.0** và MCP Java SDK **2.2.0**. Xem [các gói Python cố định](../../../../05-AdvancedTopics/requirements.txt) và [ví dụ OAuth](../mcp-oauth2-demo/README.md) để biết cách thiết lập đầy đủ.

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Trước tiên hãy học xong [bảo mật ở module 02](../../02-Security/README.md), [xác thực đơn giản](../../03-GettingStarted/11-simple-auth/README.md), cùng các bài [OAuth](../mcp-oauth2-demo/README.md) và [Entra ID](../mcp-security-entra/README.md) ở giai đoạn 3.

Quyết định phân quyền trả lời: bên gọi đã xác thực có được thực hiện thao tác này không. Sự đồng ý ghi lại sự cho phép của một người; nó không thay kiểm tra quyền ở server. Giả mạo yêu cầu phía server (SSRF) xảy ra khi kẻ tấn công khiến server truy cập một đích mạng ngoài ý muốn. Giả mạo yêu cầu xuyên trang (CSRF) lừa trình duyệt gửi yêu cầu không mong muốn bằng thông tin xác thực sẵn có của người dùng. Yêu cầu nhiều lượt (MRTR) cho phép server hỏi thêm trước khi client gửi lại thao tác kèm câu trả lời.

## Mục tiêu bài học

- Tách biệt xác thực, phân quyền, sự đồng ý và an toàn của mô hình.
- Áp dụng các yêu cầu hiện hành về OAuth discovery và token gắn với tài nguyên.
- Ngăn lỗi ủy quyền nhầm (confused deputy), chuyển tiếp token, SSRF và lạm dụng mã tham chiếu.
- Giới hạn việc chạy công cụ và coi chỉ dẫn lấy về là dữ liệu không đáng tin.
- Lập kế hoạch giám sát vận hành và kiểm soát chuỗi cung ứng mà không nói quá phạm vi.

## Xác định ranh giới tin cậy

MCP host chứa các client giao tiếp với server. Mô hình có thể đề nghị lời gọi công cụ, nhưng host và server vẫn chịu trách nhiệm về chính sách. Mô tả công cụ, prompt và chú thích kết quả không phải phân quyền. Hãy xác thực bên gọi, kiểm tra quyền của thao tác, kiểm tra đối số, lấy sự đồng ý cần thiết, rồi mới thực hiện.

Với stdio, host khởi chạy một tiến trình trên máy và cung cấp thông tin xác thực qua môi trường hoặc cơ chế secret. Luồng OAuth qua HTTP không phải cách xác thực của stdio. Tiến trình trên máy vẫn cần cô lập hệ thống tệp, quyền tối thiểu và cấu hình khởi chạy đã được xem xét.

## Danh sách kiểm tra phân quyền HTTP

Dùng [đặc tả phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) mang tính quy phạm cùng với [các thực hành bảo mật tốt nhất](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices).

| Ranh giới | Hành vi bắt buộc |
| --- | --- |
| Tìm hiểu tài nguyên | Siêu dữ liệu RFC 9728 và phản hồi 401 công khai |
| Tìm hiểu issuer | Kiểm tra siêu dữ liệu issuer theo RFC 8414/OpenID Connect |
| Luồng trình duyệt | PKCE S256, state và redirect URI đăng ký chính xác |
| Đích của token | `resource` theo RFC 8707 cho tài nguyên MCP chuẩn |
| Phản hồi phân quyền | Gắn với issuer mong đợi; kiểm tra `iss` nếu có |
| Có khai báo hỗ trợ `iss` | Từ chối khi thiếu `iss` nếu đã khai báo hỗ trợ |
| Kiểm tra token | Chữ ký, issuer, audience, thời hạn, scope hoặc role |
| Lưu thông tin xác thực | Tách theo issuer của máy chủ phân quyền |
| Đăng ký client | CIMD hoặc đăng ký trước; DCR đã bị khuyến cáo ngừng dùng |

Dùng luồng authorization code với PKCE S256 cho client có người dùng. Gửi `resource` của RFC 8707 trong cả yêu cầu phân quyền lẫn yêu cầu token. Ghi issuer mong đợi cùng giao dịch PKCE và so chính xác chuỗi `iss` trong phản hồi (nếu có) trước khi đổi code. Nếu siêu dữ liệu đặt `authorization_response_iss_parameter_supported: true`, từ chối cả khi thiếu `iss`. Kiểm tra token và quyền theo thao tác ở mọi yêu cầu tài nguyên, không chỉ khi discovery.

Ưu tiên Client ID Metadata Documents (CIMD) khi được hỗ trợ, hoặc đăng ký trước. Đừng dùng lại thông tin xác thực của client sau khi issuer thay đổi.

CIMD không làm cho siêu dữ liệu HTTPS tùy ý trở nên an toàn. Giới hạn kích thước và thời gian tải, kiểm tra chuyển hướng, phân giải và kiểm tra lại địa chỉ đích, và chặn địa chỉ riêng, loopback, link-local cùng địa chỉ siêu dữ liệu đám mây, trừ khi có chính sách phát triển trên máy cho phép rõ ràng. Áp dụng cùng biện pháp chống SSRF cho siêu dữ liệu tài nguyên, siêu dữ liệu issuer và URL do công cụ tải.

Public client không giữ được client secret. Confidential client phải bảo vệ thông tin xác thực, tốt nhất bằng managed identity hoặc kho bảo mật. Đừng dùng việc mô hình lặp lại được một chuỗi bí mật làm cách xác thực.

## Không chuyển tiếp token

MCP server phải từ chối token không được cấp cho audience là tài nguyên của chính nó. Đừng nhận token dành cho Microsoft Graph hay Foundry rồi chuyển tiếp nguyên vẹn. Hãy lấy thông tin xác thực riêng cho phía sau, qua cơ chế đổi token được cho phép rõ ràng, luồng ủy quyền hoặc danh tính của workload. Áp dụng cả phân quyền của thao tác MCP lẫn phân quyền của API phía sau.

Khi đóng vai trò OAuth proxy, lấy **sự đồng ý cho từng client trước khi** bắt đầu luồng phía trên. Gắn sự đồng ý với người dùng, client ID, scope và redirect URI chính xác. Cookie đồng ý có sẵn của nhà cung cấp không cho phép một MCP client mới đăng ký. Dùng chống CSRF, state một lần, cookie an toàn và chống nhúng khung cho bước đồng ý trên trình duyệt.

## Không lưu trạng thái không có nghĩa là không cần quyền

Phần lõi hiện hành không có phiên giao thức hay bắt tay khởi tạo. Mỗi yêu cầu mang phiên bản và khả năng trong `_meta`; định tuyến HTTP dùng `Mcp-Method` và `Mcp-Name` khi bắt buộc. Các trường này là siêu dữ liệu không đáng tin, không phải danh tính. Không bao giờ phân quyền theo tên client, ID kết nối hay một phiên được ghi nhớ.

[Ví dụ ngữ cảnh](../../../../05-AdvancedTopics/samples/advanced_server.py) minh họa mã tham chiếu do server cấp, có thời hạn, thu hồi và kiểm tra chủ sở hữu. Việc gắn với người dùng hệ điều hành chỉ dành cho stdio trên máy. Server từ xa phải gắn mã với danh tính đã xác thực và kiểm tra lại quyền ở mỗi lần dùng, trên kho dùng chung. Khó đoán không phải là phân quyền.

`requestState` của MRTR nằm trong tay kẻ tấn công khi client gửi lại. Hãy bảo vệ trạng thái ảnh hưởng nghiệp vụ bằng kiểm tra toàn vẹn, và gắn với danh tính, thao tác, tham số cùng thời hạn. Thêm cơ chế dùng một lần ở server cho thao tác chỉ được làm một lần. Đừng coi biểu mẫu elicitation là xác thực hay phê duyệt tác dụng phụ.

## Kiểm soát kênh truyền trên máy

[HTTP server mẫu](../../../../05-AdvancedTopics/samples/http_server.py) lắng nghe ở `127.0.0.1` và bật danh sách Host, Origin được phép. Nó chỉ cung cấp phép tính và **không phải** endpoint đã được bảo vệ cho hệ thống thật. Kiểm tra loopback và Origin giảm nguy cơ DNS rebinding, không thay cho xác thực.

Dùng [lời chào OAuth](../mcp-oauth2-demo/README.md) cho luồng máy-với-máy được bảo vệ trên máy. Kiểm thử của nó chạy việc cấp token thật, từ chối sai tài nguyên, kiểm tra issuer và audience, và lời gọi công cụ qua SDK chính thức. Nó không phải máy chủ phân quyền cho hệ thống thật hay phần đăng nhập qua trình duyệt.

## An toàn của mô hình và công cụ

Coi đoạn trích tìm kiếm, tài liệu, kết quả công cụ và đối số của tác nhân là dữ liệu không đáng tin. Để riêng chỉ dẫn, giữ thông tin nguồn gốc, chỉ cho phép công cụ và đích trong danh sách, và yêu cầu phê duyệt rõ ràng cho hành động nhạy cảm. Giới hạn kích thước đầu vào, đầu ra, số yêu cầu đồng thời, thời gian chạy và chi phí nhà cung cấp. Cô lập bằng tiến trình/container cho mã thực thi; đừng đưa công cụ shell hay ghi tệp không giới hạn làm ví dụ cho người mới.

Microsoft Prompt Shields và Azure AI Content Safety có thể bổ sung tín hiệu phát hiện; chúng không miễn nhiễm với chèn chỉ dẫn và không phải ranh giới phân quyền. Hãy thử cảnh báo nhầm, bỏ sót, lúc ngừng hoạt động và yêu cầu lưu giữ dữ liệu trước khi bật. Bài này không khẳng định có tích hợp Content Safety thật.

## Giám sát và chuỗi cung ứng

Ghi nhật ký stdio ra stderr, và dùng OpenTelemetry hoặc hệ thống đo đã được phê duyệt khi triển khai. Che token, API key trong query string, nội dung cá nhân và ngoại lệ thô của nhà cung cấp. Ghi tên thao tác, mã trạng thái an toàn, thời lượng, mã liên kết và quyết định chính sách. Giới hạn quyền xem dữ liệu đo và đặt thời hạn lưu có chủ đích.

Cố định gói phụ thuộc, xem xét bản phát hành của dự án gốc, chạy công cụ quét gói của hệ sinh thái và giữ lockfile đã kiểm thử khi có. Kiểm thử đơn vị đạt không nói lên phạm vi của việc quét gói. Xử lý phát hiện bảo mật qua quy trình bảo mật riêng của kho mã.

## Bài tập và bằng chứng

Từ `05-AdvancedTopics`, chạy:

```powershell
python -m pytest tests -q
```

Xem các bài kiểm thử về mã sai chủ/hết hạn, Host và Origin không hợp lệ, lỗi phiên bản giao thức, lỗi nhà cung cấp và phê duyệt Foundry. Chạy riêng kiểm thử của ví dụ Java từ thư mục của nó theo tài liệu. Đây là kiểm tra hành vi, không phải kiểm thử xâm nhập hay chứng nhận bảo mật. Chúng không chạy Entra thật, OAuth bên ngoài, triển khai Azure hay lời gọi dịch vụ bảo mật; những phần đó cần tài nguyên và thông tin xác thực.

## Tự kiểm tra và tóm tắt

OAuth token của một API khác có đủ để gọi tài nguyên MCP này không? Không. Hãy kiểm tra audience dự kiến của token và quyền cho từng thao tác. Siêu dữ liệu discovery và mã tham chiếu do client gửi không chứng minh danh tính.

## Học tiếp

**Bài trước:** [mở rộng quy mô](../mcp-scaling/README.md) ·
**Bài tiếp theo:** [tìm kiếm web](../web-search-mcp/README.md).
