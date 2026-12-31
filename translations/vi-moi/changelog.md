# Bản ghi thay đổi: Chương trình giảng dạy MCP cho người mới bắt đầu

Tài liệu này đóng vai trò như một bản ghi chép tất cả những thay đổi quan trọng được thực hiện đối với chương trình học Model Context Protocol (MCP) cho Người mới bắt đầu. Những thay đổi được ghi chép theo thứ tự thời gian ngược (thay đổi mới nhất trước).

## Ngày 10 tháng 12 năm 2026

### Công cụ cập nhật, ví dụ mô hình, và phụ thuộc

- Đã thêm một tùy chọn [bài tập tra cứu mã cục bộ](./03-GettingStarted/02-client/solution/python/code-lookup/README.md) bằng cách sử dụng một kho mã dùng một lần và một client và server tiêu chuẩn (stdinio) bằng Python. Nó giải thích quyền hạn xử lý, bộ nhớ đệm cục bộ, và sự cung cấp dữ liệu mô hình.
- Cập nhật hướng dẫn Inspector và lệnh chạy được hiện thời cho Patched
  [Inspector 2.18.0](./03-GettingStarted/13-mcp-inspector/README.md). Bản phát hành 2.17.0 trước đó bị ảnh hưởng bởi một
  [lời khuyên ngược dòng](https://github.com/modelcontextprotocol/inspector/security/advisories/GHSA-2mr9-588x-f57x). Hồ sơ kiểm định trong quá khứ giữ nguyên các phiên bản đã được kiểm thử.
- Thay thế các ví dụ mô hình đã lạc hậu trong cấu hình Foundry Toolbox và [bài học tạo trực tiếp](./05-AdvancedTopics/mcp-sampling/README.md) bằng `gpt-5.6-sol`. Mẫu thế hệ sử dụng nỗ lực suy luận API Responses thay vì nhiệt độ và giải thích giới hạn mã đầu ra.
- Cập nhật các phụ thuộc OpenAI, httpx2, và Azure Identity trong các mẫu bị ảnh hưởng. Mô-đun 10 hiện đang kiểm tra tính nhất quán của khóa tệp và xác nhận các cài đặt `uv` bị đóng băng và kiểm tra băm `pip` trong CI.
- Môđun được ghim `httpx2` của `2.17.1`, tương thích với môi trường chạy Python 3.13 được ghi lại và thêm `aiohttp`, được yêu cầu bởi async Azure Identity.
- Đã sửa chữa các liên kết [Bài học về client C #](./03-GettingStarted/02-client/README.md) thành các mẫu nhắc nhở và tài nguyên chính thức.

## Ngày 5 tháng 12 năm 2026

### Địa chỉ các kết quả sẵn sàng công khai

- Cập nhật quyền ghi đè `cross-spawn` bất biến tới giao thức phát hành 7.1.1 ngược dòng và làm mới các tệp khóa npm bị ảnh hưởng cho
  [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f). Thay thế mức giảm trừ số liệu giảm trừ số liệu di trú của năm thứ 7.1.0 trước đó bằng tư vấn mới công bố; hồ sơ di trú không thay đổi.
- Đã bỏ qua các thuộc tính hành lý chưa được chấp thuận trước khi gửi yêu cầu nhà cung cấp chuyển tiếp, và từ chối nhiều phương thức xác thực client tại cả hai endpoint token cục bộ. Các trường hợp hồi quy Python và TypeScript bao gồm các sửa chữa.
- Đã thay đổi mẫu báo cáo bảo mật của Microsoft và bỏ qua các biến thể môi trường địa phương, lồng nhau đầu ra xây dựng và bộ nhớ đệm pytest trong khi vẫn giữ lại các mẫu môi trường.
- Đã gỡ bỏ ba tệp MCP Apps đã tạo ra từ nguồn điều khiển. Chỉ lệnh của mẫu bây giờ xây dựng bó giao diện người dùng của nó trước khi khởi động; bản xây dựng sạch và tài nguyên được SDK sao lưu sẽ tái tạo kết xuất cần thiết.
- Tóm tắt tuân thủ hiện tại được sửa chữa, làm mới bằng chứng mẫu CI của README đến hoạt động nhánh chính 37/37 mới nhất, và thay thế hai điểm đến thẻ Sao và Đồng hồ bị hỏng. Kết quả kiểm toán ngày trước đó vẫn không thay đổi.

### Hoàn thiện cổng hợp chuẩn client/server

- Đã thêm trình điều khiển Python SDK chỉ lặp lại cho tất cả 32 kịch bản khách ngược dòng yêu cầu, mà không có đường cơ sở thất bại và giữ lại các bản ghi dây per-scenario.
- Đã thêm một client âm mà chắc chắn không kiểm tra được chính xác dữ liệu bị thiếu. Các kiểm tra chạy bằng Runner từ chối bằng chứng bị thiếu, những lần vượt qua bất thường và những thất bại không liên quan.
- Đã sửa chữa các đáp ứng đăng ký đệm cổng thông tin Python chính tắc, và thêm siêu dữ liệu nhận dạng bản sao. Bốn kiểm tra bây giờ đã qua, giảm đường cơ sở của nó từ 34 xuống còn 30; các khoảng trống còn lại là rõ ràng, không phải là một yêu cầu tuân thủ sạch.
- Sửa chữa lặp ngược tiếp theo-Nguồn gốc giảm đường cơ sở đó xuống còn 29 kiểm tra, mỗi kiểm tra được dán nhãn `not implemented in lesson scope`. Vật cố tham chiếu riêng biệt vượt qua các kịch bản server yêu cầu 37/37 mà không có đường cơ sở; kết quả của nó không xác nhận mẫu bài học giỏ.
- Đã cập nhật bài học kiểm thử [tài liệu cổng](./.github/conformance/README.md), ma trận khả năng và báo cáo thực hiện. Thay thế yêu cầu cổng chỉ dành cho server trước đó; kết quả lịch sử vẫn còn trong lịch sử Git.

### Giữ lại bằng chứng khả năng thao tác từ xa đã ngày tháng

- [Microsoft Học quan sát dây](./03-GettingStarted/20-migrate-legacy-peer/remote-observations/README.md) đã thêm:
  một thăm dò khám phá tháng 7 bị từ chối và một kết nối di sản riêng biệt, rõ ràng đã thương lượng 2025-06-18 và liệt kê các công cụ. Không có lời gọi công cụ hoặc thông tin xác thực.
- Đã thêm một quan sát chọn tham gia và năm kiểm thử ngoại tuyến từ chối hạ cấp im lặng, thất bại ủy quyền riêng biệt, và ngăn chặn một danh mục kế thừa được mô tả như bằng chứng tháng Bảy. Mẫu CI cũng chạy lại chúng khi một sự bắt giữ thay đổi.
- Cập nhật ma trận khả năng và báo cáo thực hiện trong khi vẫn giữ lại các cảnh báo endpoint được lưu trữ của Foundry và quan sát ngày 3 tháng 12.

## Ngày 4 tháng 12 năm 2026

### Thu hẹp khoảng cách sản xuất trong bản tóm tắt quyết định

- Thêm các bài thực hành thực hành, mỗi phòng có thiết bị đo địa phương và các xét nghiệm âm tính:
  - [Nhiệm vụ lâu bền](./05-AdvancedTopics/mcp-tasks/README.md): opt-in, xử lý dai dẳng, nhập `tasks/update`, ý định hủy và một người gọi khác bị từ chối.
  - [Chính sách cổng ra](./05-AdvancedTopics/mcp-gateway-policy/README.md):
    định tuyến và tiêu đề `Mcp-Param-*` được kiểm tra với thân, phạm vi bước lên, và ngữ cảnh vết W3C.
  - [Lựa chọn xác thực doanh nghiệp](./05-AdvancedTopics/mcp-enterprise-auth/README.md):
    ủy quyền người dùng, thông tin đăng nhập client và trao đổi EMA ID-JAG, với ba đối tượng riêng biệt.
  - [Khám phá không phải là tin tưởng](./06-CommunityContributions/discover-vs-trust/README.md):
    Xác nhận `server.json` cục bộ, phần mở rộng Beta được dán nhãn theo giai đoạn và một kỹ năng tự chọn so sánh một kỹ năng đáng tin cậy với một kỹ năng đã thay đổi.
  - [Di chuyển ngang hàng tháng 11](./03-GettingStarted/20-migrate-legacy-peer/README.md):
    các dấu vết cũ và mới, một thất bại trong việc hạ cấp im lặng, và một thẻ di chuyển cho mỗi ngôn ngữ. các giải pháp Python, TypeScript, C #, Rust, và Java điều khiển các đồng nghiệp đông lạnh tương tự với SDK của riêng họ, và mỗi chứng minh rằng một lỗi quyền không bao giờ chọn bản sửa đổi cũ hơn.
  - [Hai bản sao thực sự](./11-MCPServerHandsOnLabs/10-Deployment/two-replicas/README.md) và [thiết kế công cụ](./08-BestPractices/tool-design/README.md).
- Các bài học hiện có mở rộng:
  - 3.18 nhận được một luồng đồng ý chế độ URL.
  - 3.19 có được sự suy diễn cấp ứng dụng và một máy ghi âm.
  - 5.4 bây giờ dẫn dắt với các đối số rõ ràng, URI tài nguyên và uỷ quyền.
  - 5.6 được đổi tên thành "Gọi trực tiếp cho người mẫu".
  - Các bản án vòng đời 3.2 và 3.13 không còn yêu cầu một yêu cầu đầu tiên phổ quát nữa.
- Chuyển bài học lõi không lưu trạng thái sang Java và Rust, và bài học đa vòng sang Java. Tất cả năm ngôn ngữ hiện đang phát lại một bản ghi dây được chia sẻ trong CI mẫu.
- Tìm thấy rằng TypeScript SDK 2.4.0 's `serveStdio` dừng kiểm tra phiên bản giao thức sau yêu cầu hiện đại đầu tiên. TypeScript mẫu lõi không lưu trạng thái thêm một kiểm tra cho mỗi yêu cầu có nhãn trả về `-32022`, và
  [Thẻ di chuyển TypeScript](./03-GettingStarted/20-migrate-legacy-peer/cards/typescript.md) giải thích tại sao.
- Đã cập nhật mẫu C # và các xét nghiệm từ `ModelContextProtocol` 2.4.0 đến 2.4.1.
- Đã thêm một quy trình làm việc phù hợp ngược được ghim vào `@modelcontextprotocol/conformance@0.2.0-alpha.12`. Nó chạy server 3.17 bài học chống lại một đường cơ sở đã ghi lại các lỗi đã biết, yêu cầu một server cố định để vượt qua mọi kịch bản cần thiết và yêu cầu một server bị hỏng có chủ ý để thất bại trong việc kiểm tra phiên bản.
- Cập nhật `AGENTS.md`: phạm vi 00-12, ma trận SDK ngày tháng, và sự khác biệt giữa Inspector viên, khôi phục gói và kết quả phù hợp.
- Thêm cổng TypeScript của
  [bài thực hành bộ nhớ tạm](./04-PracticalImplementation/caching/typescript/README.md), [bài thực hành chính sách gateway](./05-AdvancedTopics/mcp-gateway-policy/README.md), và các hợp đồng cốt lõi của
  [xác thực doanh nghiệp tự chọn](./05-AdvancedTopics/mcp-enterprise-auth/solution/typescript/README.md). Mỗi dòng chạy trong mẫu CI.
- Thêm dấu vết bắt được vào [đang phát trực tiếp](./05-AdvancedTopics/mcp-realtimestreaming/README.md) và [Những chiếc xe hơi đáng tin cậy](./08-BestPractices/reliability-sidecars/README.md):
  "hỏi lại sau", "nói cho tôi biết khi danh mục thay đổi", và "nói cho tôi nghe yêu cầu này đang diễn ra như thế nào", cùng với một dấu vết thất bại cho mỗi người.
- Thêm một [ma trận khả năng](./03-GettingStarted/20-migrate-legacy-peer/capability-matrix.md) đặt tên bằng chứng, hoặc một lý do UNVERIFIED, cho mỗi tế bào ngôn ngữ.

### Thêm đăng ký và phòng nhớ tạm

- Đã thêm [bài học 3.19](./03-GettingStarted/19-subscriptions/README.md) vào Python: một luồng `subscriptions/listen` với một bộ lọc tài nguyên, bộ lọc được thừa nhận và ID đăng ký, xóa bộ nhớ đệm trên `ResourceUpdated`, một server duyên dáng đóng lại, và lắng nghe lại với một sự lấy lại vì các sự kiện bị bỏ lỡ không được phát lại. Tám kiểm thử SDK chạy trong CI, bao gồm EOF vận chuyển đột ngột, kết nối mới, đối chiếu lưu lượng cũ và cập nhật sau phục hồi.
- Thêm [bài thực hành bộ nhớ tạm](./04-PracticalImplementation/caching/README.md) vào mô-đun 4: gợi ý `ttlMs` và `cacheScope`, các chế độ cache `use` / `refresh` / `bypass`, trục xuất tiền thân cũ, và các kho dùng chung được phân vùng. Các phân vùng cache riêng bao gồm thông tin xác thực đã được xác thực và ngữ cảnh uỷ quyền hiệu quả, không chỉ là ID người dùng. Các hồi quy bao gồm giảm phạm vi, quay token, thay đổi chính sách và thay đổi người thuê cho cùng một chủ đề.
- Đã sửa nhật ký thông điệp Inspector (ví dụ tìm hiểu trước, không bắt buộc bắt tay), ghi chú tìm hiểu `ping` và bài học của client, yêu cầu `_meta` của bài học bảo mật và mục cứng OAuth, từ ngữ phục hồi đăng ký và giai đoạn mở rộng của hướng dẫn 2026-07-28. Các thao tác tốt nhất hiện nay liệt kê kiểu kết quả `task` từ phần mở rộng Tasks.

### Chuyển tiếp các yêu cầu đã được phân đoạn qua cổng kết nối mới

- Bài học cố định 3.17 's TypeScript cổng trả về HTTP 500 cho yêu cầu được phân đoạn hợp lệ bằng cách gỡ bỏ phần đầu mã hóa truyền đến trước khi chuyển tiếp thân đã đệm của nó. Các kiểm tra sao chép chéo bây giờ gửi yêu cầu được phân mảnh trực tiếp qua cổng của mỗi ngôn ngữ, không cần ghi thử.

### Đắp vá quan hệ phụ thuộc vào việc tạo tiến trình của mẫu mới

- Được ghim cả hai mới TypeScript ngoại lai của mẫu `cross-spawn` quan hệ phụ thuộc vào ngược dòng đã kiểm tra 7.1.0 nhả xác nhận, khớp mẫu đã có. Sửa chữa này [Windows batch-file injection lệnh](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) và [Bơm đối số Windows](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) mà không thay đổi chân MCP SDK.

### Thêm mẫu gợi nhiều lượt

- Đã thêm [bài học 3.18](./03-GettingStarted/18-multi-round-trip/README.md) vào Python, TypeScript, và C #: chọn kiểu không nhạy với các quyết định người dùng rõ ràng, trạng thái được bảo vệ, ID thử lại mới, và echo trạng thái chính xác.
- Khả năng đã thêm, accept/decline/cancel, đầu vào dạng sai, giả mạo, hết hạn dùng, ràng buộc caller/argument, và kiểm tra lại khi chạy so với server và server SDK thật. Ô xem thử chỉ đọc; sự bảo vệ của nhà nước không phải là sự thực thi một lần.
- Liên kết các bài học gợi lên và ngữ cảnh rõ ràng mới từ
  [Ghi chú thay thế Sampling](./03-GettingStarted/14-sampling/README.md). Các ví dụ về nhà cung cấp trực tiếp vẫn là các thay thế thế hệ được khuyến nghị.

### Thêm các mẫu không lưu trạng thái hiện thời

- Added [bài học 3.17](./03-GettingStarted/17-stateless-core/README.md) in Python, TypeScript, and C #: real discovery, independent request metadata, explicit caller-bound basket handles, allowlisted documents, and two SDK listeners behind a round-robin gateway.
- Các kiểm tra dây và client SDK đã thêm cho việc tiếp tục sao chép chéo, quyền sở hữu, tính nhất quán phần đầu, lỗi phiên bản, và gợi ý bộ nhớ tạm riêng. Ví dụ dùng danh tính dạy vòng ngược và bộ nhớ dùng chung trong tiến trình, không phải xác thực sản xuất hay sự bền bỉ phân tán.

### Đắp vá các quan hệ phụ thuộc chấmenv dễ bị tổn thương

- Cập nhật các giải pháp mô hình-khách và scoped-auth của Python từ `python-dotenv==1.2.1` đến `1.2.2`, bản phát hành được vá đầu tiên cho
  [CVE-2026-28684](https://github.com/advisories/GHSA-mf9w-mj56-hr94). Lời khuyên liên quan đến liên kết mềm theo sau trong quá trình viết lại `.env`; các mẫu này tải các tệp môi trường thay vì gọi các API viết bị ảnh hưởng.
- Hai chấm khác cảnh báo đã tham chiếu bài học 3.14 biểu thức bị xóa trong lớp xóa. GitHub bây giờ báo cáo cảnh báo 1602/1603 đã được cố định sau khi việc xóa đi đến nhánh mặc định; chúng không bị gỡ bỏ bằng tay.

### Gỡ bỏ các mẫu MCP độc lập không hợp lệ

- Đã loại bỏ danh sách client mồ côi Rust: vòng đời di sản của nó và đường dẫn anh chị em không tồn tại được thay thế bằng runnable
  [client Rust hiện đại](./03-GettingStarted/02-client/solution/rust/README.md).
- Đoạn bài 3.14 bị gỡ bỏ có mã Sampling riêng, sự gán sản phẩm, và so sánh trực tiếp. Sampling vẫn còn được khuyến cáo ngừng sử dụng ngay cả trong MRTR; [cái gì thay thế cái này](./03-GettingStarted/14-sampling/README.md) liên kết đến các client cung cấp trực tiếp, tạo trực tiếp, và gợi ra hiện thời.
- Định vị mới và tư cách thành viên của điểm Sampling. Tính toàn vẹn tiếp tục, hết hạn, dấu request/caller, kiểm tra lại vẫn giữ nguyên trong một thiết bị chỉ dò tìm, không cần trọng tải Sampling đã lỗi thời.
- Bảo tồn được [bài học thay đổi gì](./01-CoreConcepts/mcp-2026-07-28.md), mô đun 05 và các bài học ngữ cảnh rõ ràng, thế hệ trực tiếp, các mục nhập lịch sử dưới đây. Không thay đổi phiên bản SDK, không bổ sung mẫu chương trình mới.
- Tệp dịch chưa được biên tập. Việc gỡ bỏ chính xác liên kết thay thế, giới hạn xác thực, và nguồn tái tạo được ghi lại trong
  [sổ cái di chuyển](./working/mcp-2026-07-28-migration.md#removal-ledger).

### Kiểm tra dịch chuyển mẫu MCP 2026-07-28

Một kiểm tra của mỗi mẫu so với [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) đã tìm thấy kho mã đã trên SDK mục tiêu, vì vậy việc di chuyển là nhỏ. Kiểm kê đầy đủ và kết quả là trong
[working/mcp-2026-07-28-migration.md](./working/mcp-2026-07-28-migration.md).

- **Server bài thực hành cơ sở dữ liệu (`11-MCPServerHandsOnLabs/solution`)** không còn gọi trình trợ giúp ghi lưu giao thức đã lạc hậu của SDK. Công cụ báo cáo ghi lại số lượng hàng đã được khử trùng đến stderr thông qua mô-đun `logging` của Python, vì khả năng ghi lưu đã lạc hậu trong 2026-07-28. Các bài kiểm thử dây và văn bản bài thực hành tiếng Anh đã được cập nhật để khớp và bộ hiện đã vượt qua với các cảnh báo phản đối được coi là lỗi.
- Mô tả gói **TypeScript server chuẩn (`03-GettingStarted/05-stdio-server/solution/typescript`)** bây giờ đặt tên đặc tả 2026-07-28 thay vì 2025-11-25. Mã này đã sử dụng điểm vào `serveStdio` hiện đại.
- Không có phiên bản SDK thay đổi; các chân hiện tại đã khớp với mục tiêu hiện tại.

## Ngày 3 tháng 12 năm 2026

Các mục cho ngày này được liệt kê đầu tiên.

### Vùng phủ của hộp công cụ Microsoft Foundry (giai đoạn 1-3)

Sáp nhập vào ngày 3 tháng 12 năm 2026 dưới dạng ba PR xếp chồng lên nhau:
[#1335](https://github.com/microsoft/mcp-for-beginners/pull/1335) (giai đoạn 1),
[#1336](https://github.com/microsoft/mcp-for-beginners/pull/1336) (giai đoạn 2) và
[#1337](https://github.com/microsoft/mcp-for-beginners/pull/1337) (giai đoạn 3), mỗi toà nhà trên toà nhà trước đó.

- **Explained Foundry Toolkit vs Toolbox vs MCP bridge** trong bài học 3.7 và bài học 5.13. Đã thêm các mục chú giải liên kết chéo cho Foundry Toolkit, Foundry Toolbox và MCP bridge, mang lại
  [Chú giải](./00-Introduction/glossary.md) đến 45 số hạng (# 1335).
- Thêm bài học tuỳ chọn 3.16,
  [Foundry Toolbox là gì?](./03-GettingStarted/16-foundry-toolbox/README.md) * *, đánh dấu *Tuỳ chọn - cần đám mây*. Nó liệt kê các công cụ của hộp công cụ với MCP Inspector và một client Python, giải thích rằng `require_approval=always` không chặn một lời gọi tại endpoint, và bao gồm các bước dọn dẹp. Các kiểm thử ngoại tuyến là trong `03-GettingStarted/tests/python/test_toolbox.py`; các chạy trực tiếp so với hộp công cụ thực không được thực hiện (# 1336).
- Thêm bài học tuỳ chọn 5.18,
  [Tác nhân được lưu trữ với Foundry Toolbox](./05-AdvancedTopics/mcp-foundry-toolbox/README.md) * *, đánh dấu *Tuỳ chọn - cần đám mây*, chỉ với các mẫu của Python và.NET. Một người gọi hỏi người dùng trước bất cứ công cụ nào cần chấp thuận, và từ chối khi không ai có thể trả lời. Bài học cũng bao gồm pin phiên bản, tìm kiếm công cụ và đăng nhập thay mặt người dùng, nhãn tính năng Preview và bao gồm các bước dọn dẹp. Thử nghiệm phê duyệt ngoại tuyến chạy trong CI (pytest cho Python và trình chạy khói.NET); chạy trực tiếp chống lại hộp công cụ thực tế đã không được thực hiện (# 1337).
- **Liệt kê cả hai bài học là * Tuỳ chọn - cần thiết đám mây** * trong README gốc, hướng dẫn học tập và danh sách bài học của Mô-đun 03 và Mô-đun số 05. Mỗi danh sách cho biết bài học cần Azure (tài nguyên trả tiền). Nhà đăng ký xác nhận mẫu (`.github/samples.json`) hiện nay bao gồm bài học 3.16 mẫu Python và bài học 5.18.NET dự án, và Dependabot kiểm tra gói NuGet dưới `05-AdvancedTopics`.
- **Xác nhận nhánh chính:** Tại `main` cam kết `8c13e61`, các
  [Chạy thẩm tra mẫu](https://github.com/microsoft/mcp-for-beginners/actions/runs/47199705659) đã vượt qua tất cả 31 công việc (một công việc lựa chọn và 30 công việc dự án mẫu) bao gồm các bài kiểm thử Module 03 Python, bao gồm bài học 3.16, 5.18 Python và.NET. Các bài kiểm thử này bao gồm:
  [Chạy CodeQL](https://github.com/microsoft/mcp-for-beginners/actions/runs/47199704093) đã vượt qua tất cả sáu phân tích ngôn ngữ. Việc kiểm chứng mẫu cho hai cam kết hợp nhất trước đó đã bị hủy bỏ vì quy trình làm việc hủy bỏ một cuộc chạy đang diễn ra khi một sự thúc đẩy mới hơn đến. Các kiểm thử mẫu chạy offline; không sử dụng hộp công cụ trực tiếp, tài nguyên Azure hoặc mô hình triển khai.
- Hộp công cụ tương thích với MCP `2026-07-28` chưa được kiểm thử trong khóa học này. Vấn đề theo dõi,
  [#1334](https://github.com/microsoft/mcp-for-beginners/issues/1334), đã được đóng lại với một lưu ý rằng việc xác thực đang được theo dõi với nhóm Toolbox. Không có kết quả kiểm thử tương thích được ghi lại ở đây.
- Thay đổi nguồn tiếng Anh cần dịch lại tự động, bao gồm cả bài học mới và mẫu README. Các bản dịch đã tạo ra và ảnh đã dịch không được chỉnh sửa.

### Hành trình học tập mới và thực trạng

Hợp nhất trong PR từ [#1318](https://github.com/microsoft/mcp-for-beginners/pull/1318) đến [#1332](https://github.com/microsoft/mcp-for-beginners/pull/1332), một PR cho mỗi khu vực. Đây chủ yếu là một thay đổi tài liệu, nhưng bốn trong số các PR cũng thay đổi mã, sổ tay, hoặc các bài kiểm thử (được liệt kê dưới đây).

- **Tái định vị README gốc** bắt đầu nhanh chóng, mục tiêu học tập, hành trình học tập gồm 5 giai đoạn, mức độ và thời gian ước tính, và nền tảng cần thiết. Tài liệu trạng thái duy trì được chuyển ra khỏi văn bản dành cho người học và vào bản ghi thay đổi này và [báo cáo khắc phục](./REMEDIATION_REPORT.md).
- **Đã thêm một bảng chú giải** của 42 điều khoản cốt lõi trong
  [`00-Introduction/glossary.md`](./00-Introduction/glossary.md) và cập nhật [hướng dẫn học tập](./study_guide.md) với các đường dẫn học tập, bao gồm một lộ trình theo dõi nhanh (00, 01, 03.01, 03.02, 03.13, sau đó 02) với ước tính thời gian.
- **Sửa đổi tất cả 13 mô-đun (00-12)** cho người mới bắt đầu, với mục tiêu rõ ràng hơn, điều kiện tiên quyết và các bước tiếp theo. Mỗi mô-đun PR liệt kê các nguồn tiếng Anh đã thay đổi của nó.
- **Thay đổi mã và kiểm tra cùng với các bài học:**
  - Các lời gọi công cụ được đề xuất theo mô hình hiện cần được phê duyệt trong các giải pháp client LLM cho cả năm ngôn ngữ và bài học MCP Apps ghi nhãn kiểm soát của nó (# 1332).
  - Giải pháp TypeScript đơn giản xử lý các file hiệu bài trong một module chuyên dụng và có các bài kiểm thử hiệu bài (# 1332).
  - Đã thêm một bài kiểm thử tính toán bằng Python (`03-GettingStarted/samples/python/test_calculator.py`, # 1325) và một bài kiểm thử tài liệu cơ sở dữ liệu-lab (`11-MCPServerHandsOnLabs/solution/tests/test_documents.py`, # 1339).
  - Sửa đổi hai sổ ghi chép Module 05 (# 1323) và cập nhật sổ đăng ký xác nhận mẫu (`.github/samples.json`) và các bài kiểm thử của nó (# 1332).
- **Xác nhận nhánh chính:** Tại `main` cam kết `5fea3b7`, các
  [Chạy thẩm tra mẫu](https://github.com/microsoft/mcp-for-beginners/actions/runs/47148374840) đã vượt qua tất cả 29 công việc (một công việc lựa chọn và 28 công việc dự án mẫu), và
  [Chạy CodeQL](https://github.com/microsoft/mcp-for-beginners/actions/runs/47148371357) đã vượt qua tất cả sáu phân tích ngôn ngữ. Những con số này chỉ bao gồm những quy trình công việc đó. Chúng không phải là bằng chứng rằng mỗi đoạn trích bài học chạy, và chúng không bao gồm các nhà cung cấp trực tiếp, công cụ đồ họa hoặc công nghệ hỗ trợ, bảo mật tệp thẻ bài Windows, hoặc đóng bất kỳ cảnh báo bảo mật nào.
- Thay đổi nguồn tiếng Anh cần dịch lại tự động. Không có thay đổi bản dịch nào đã xảy ra kể từ ngày 2 tháng 12, vì thế bản dịch có thể trễ hơn các bản cập nhật này. Bản dịch đã tạo ra và ảnh đã dịch không được chỉnh sửa.

### Di chuyển MCP 2026-07-28, độ bao phủ CI, và cập nhật phụ thuộc

Sáp nhập vào ngày 3 tháng 12 năm 2026 trong PR
[#1277](https://github.com/microsoft/mcp-for-beginners/pull/1277) đến
[#1302](https://github.com/microsoft/mcp-for-beginners/pull/1302).

- Từ **Đã dịch các bài học và mẫu của bên thứ nhất trong mô đun 00-12** đến MCP `2026-07-28`: yêu cầu không lưu trạng thái, `server/discover`, yêu cầu siêu dữ liệu, `resultType`, và hướng dẫn bảo mật và ủy quyền sửa đổi. Module PRs: [#1293](https://github.com/microsoft/mcp-for-beginners/pull/1293) (00),
  [#1302](https://github.com/microsoft/mcp-for-beginners/pull/1302) (01),
  [#1284](https://github.com/microsoft/mcp-for-beginners/pull/1284) (02),
  [#1289](https://github.com/microsoft/mcp-for-beginners/pull/1289) (03),
  [#1301](https://github.com/microsoft/mcp-for-beginners/pull/1301) (04),
  [#1285](https://github.com/microsoft/mcp-for-beginners/pull/1285) (05),
  [#1296](https://github.com/microsoft/mcp-for-beginners/pull/1296) (06),
  [#1298](https://github.com/microsoft/mcp-for-beginners/pull/1298) (07),
  [#1297](https://github.com/microsoft/mcp-for-beginners/pull/1297) (08),
  [#1286](https://github.com/microsoft/mcp-for-beginners/pull/1286) (09),
  [#1290](https://github.com/microsoft/mcp-for-beginners/pull/1290) (10),
  [#1283](https://github.com/microsoft/mcp-for-beginners/pull/1283) (11), và
  [#1288](https://github.com/microsoft/mcp-for-beginners/pull/1288) (12).
- **Thay thế ví dụ lỗi thời hoặc không được hỗ trợ** (phát minh ra API, legacy backchannels, và các tuyên bố tuân thủ và thống kê không được hỗ trợ) với các bản thực thi hiện tại.
- **Đã hợp nhất các cập nhật quan hệ phụ thuộc đã được kích cỡ mô-đun** cho các mô-đun 02, 03, 04, và 10 ([#1278](https://github.com/microsoft/mcp-for-beginners/pull/1278),
  [#1279](https://github.com/microsoft/mcp-for-beginners/pull/1279),
  [#1282](https://github.com/microsoft/mcp-for-beginners/pull/1282), và
  [#1277](https://github.com/microsoft/mcp-for-beginners/pull/1277)). Việc dịch chuyển hoàn toàn Module 04 trong # 1301 thay thế cho cập nhật tối thiểu # 1282.
- **Đã thêm xác nhận mẫu và độ bao phủ cập nhật** in
  [PR # 1281](https://github.com/microsoft/mcp-for-beginners/pull/1281): một sổ đăng ký mẫu, xác thực tự nhiên được lọc đường dẫn, khám phá biểu thức, và phạm vi phụ thuộc vào. Nó cũng thêm [báo cáo khắc phục](./REMEDIATION_REPORT.md). Thiếu lệnh, thoát khác không, và khám phá thử trống thất bại thay vì bỏ qua.
- **Đã hợp nhất các cập nhật tài liệu lịch sử** in
  [PR # 1280](https://github.com/microsoft/mcp-for-beginners/pull/1280).
- **Cập nhật quan hệ phụ thuộc thường xuyên đã được hợp nhất:** `@modelcontextprotocol/node` 2.1.0 trong mẫu CIMD/DCR auth (# 1304), Spring Boot khởi động cha mẹ 4.2.0 (# 1313), và pydantic, httpx, và python-dotenv (# 13 14 đến # 1317).
- Các bản vá được hợp nhất không xác định rằng cảnh báo bảo mật của GitHub đã đóng. Người bảo trì nên xác nhận trạng thái cảnh báo, quét bí mật, và thiết lập CodeQL hiệu quả với quyền truy cập Security-tab. Thông tin chi tiết không được có trong tệp công khai này.

### Định vị đường cơ sở lịch sử và khắc phục hậu quả

- Đánh dấu [Báo cáo kiểm toán](./AUDIT_REPORT.md) là đường cơ sở lịch sử ngày 2 tháng 12 mà không viết lại số lượng ban đầu hoặc kết quả mẫu.
- Liên kết [báo cáo khắc phục](./REMEDIATION_REPORT.md) cho các thay đổi tiếp theo, phạm vi xác minh hiện tại và các trình chặn còn lại. Trình đồng hành này đã được hợp nhất trong
  [PR # 1281](https://github.com/microsoft/mcp-for-beginners/pull/1281).
- Nêu rõ trách nhiệm của server, client, server, và mô hình trong README gốc và hướng dẫn học. Chỉ các phiên bản SDK không thiết lập sự phù hợp.
- Ghi lưu ảnh chụp nhanh cảnh báo Dependabot đã đánh số vào đầu tháng 12 (185 bản ghi trả về, một trong số đó đã được sửa) là trạng thái cảnh báo hiện thời. Các bản vá mở không phải đóng trực tiếp; các cài đặt quét bí mật và bảo mật không thể truy cập vẫn chưa được xác minh.

## Ngày 2 tháng 12 năm 2026

### Đánh giá xác nhận và làm rõ giao thức

- Đã thêm ngày [Báo cáo kiểm toán](./AUDIT_REPORT.md) với một đường cơ sở nguồn chính thức, kiểm kê mẫu, quan sát kết quả lệnh, khoảng cách phủ sóng, và ưu tiên công việc theo dõi. Đây là một kiểm toán từng phần, không phải là giải phóng mặt bằng bảo mật hoặc khiếu nại rằng mọi mẫu đều hoạt động.
- Sửa ví dụ MRTR `2026-07-28`, yêu cầu trường kết quả và bộ nhớ tạm, loại bỏ vận chuyển, yêu cầu phát hiện, và kiểm tra người cấp phát phản hồi ủy quyền. Làm rõ bảo vệ toàn vẹn và ràng buộc người gọi cho trạng thái được lặp lại.
- Phân biệt cố ý giữ lại các ví dụ SDK kế thừa từ tính sẵn có của SDK hiện tại và sửa chữa các nhãn Nhiệm vụ và SSE của hướng dẫn nghiên cứu.
- Sửa lỗi phụ thuộc và tính toán riêng có chuẩn bị; tình trạng xác minh và hợp nhất của chúng được ghi nhận trong báo cáo kiểm toán và để dịch chuyển sau này là [báo cáo khắc phục](./REMEDIATION_REPORT.md).
- Cũng được hợp nhất vào ngày 2 tháng 12: client Python bây giờ theo sau các trang sắp xếp công cụ ([#1270](https://github.com/microsoft/mcp-for-beginners/pull/1270)), các liên kết tài nguyên bảo mật tiên tiến bị hỏng đã được cố định ([#1271](https://github.com/microsoft/mcp-for-beginners/pull/1271)), các ví dụ Python đã được căn chỉnh với các phiên bản SDK MCP được hỗ trợ ([#1272](https://github.com/microsoft/mcp-for-beginners/pull/1272)), và cập nhật quan hệ phụ thuộc thường xuyên đã hạ cánh (# 1257 đến # 1269 và # 1273 đến
  #1276).
- Thay đổi nguồn tiếng Anh cần dịch lại tự động. Các bản dịch đã tạo ra và ảnh đã dịch không được chỉnh sửa.

## Ngày 9 tháng 9 năm 2026

### Định vị đặc tả cuối cùng MCP 2026-07-28

Cập nhật chương trình giảng dạy tiếng Anh từ ứng cử viên phát hành và hướng dẫn cơ bản `2025-11-25` đến đặc tả MCP `2026-07-28` cuối cùng.

- **Đã cập nhật**: Tham khảo phiên bản hiện tại, liên kết đặc tả kỹ thuật, hướng dẫn yêu cầu không lưu trạng thái, tiêu đề `server/discover`, Streamable HTTP và vòng đời phần mở rộng nhiệm vụ trên 38 tệp tài liệu tiếng Anh.
- **Sửa chữa**: Phép gợi ra sử dụng `elicitation/create`, Sampling sử dụng `sampling/createMessage`, và `InputRequiredResult.resultType` sử dụng `"input_required"`.
- **Bị thay thế**: Bài học trạng thái trò chuyện Root Context không chính xác với bài học Gốc chính xác giao thức bao gồm gợi ý hệ thống tệp thông tin, luồng đa vòng hiện tại, ranh giới bảo mật và các tùy chọn di chuyển.
- **Đã làm rõ**: Gốc, Sampling, Logging, và Dynamic Client Registration được khuyến cáo ngừng sử dụng trong `2026-07-28`, với các thay thế được đề xuất và ngày loại bỏ sớm nhất được ghi lại.
- **Gắn nhãn**: Các mẫu vẫn phụ thuộc vào MCP `2025-11-25`, HTTP + SSE, bắt tay khởi tạo hoặc các phiên giao thức được giữ lại như các ví dụ tương thích kế thừa thay vì được trình bày dưới dạng các triển khai hiện tại.
- **Hướng dẫn bảo mật**: Cập nhật hướng dẫn bảo mật độc lập để sử dụng ủy quyền theo yêu cầu và xử lý trạng thái ứng dụng rõ ràng thay vì loại bỏ ID phiên giao thức. Tài liệu siêu dữ liệu ID khách bây giờ là đường dẫn đăng ký ưa thích, với DCR được ghi lại là chỉ tương thích.
- **Tài liệu hỗ trợ**: Cập nhật hướng dẫn nghiên cứu, danh sách đóng góp, nghiên cứu trường hợp Publora và nghiên cứu trường hợp APIM. Hướng dẫn đi bộ APIM hiện nay khuyến cáo endpoint Streamable HTTP `/mcp` thay vì `/sse` được khuyến cáo ngừng sử dụng.
- **Liên kết Canonical**: Thay thế các URL đặc tả đã nghỉ hưu và dự thảo trong Markdown nguồn tiếng Anh bằng các liên kết `2026-07-28` phiên bản, trong khi bảo tồn các liên kết rõ ràng đến các phiên bản kế thừa nơi một mẫu vẫn được ghim vào công cụ cũ hơn.
- **Tên tệp ổn định**: Đổi tên hướng dẫn đặc tả cuối cùng và hai hướng dẫn bảo mật để loại bỏ các hậu tố ứng cử viên phát hành và hậu tố năm, sau đó cập nhật tất cả các siêu liên kết tiếng Anh vào đường dẫn ổn định của chúng.
- **Mẫu ủy quyền mới**: Bổ sung một chỉ tiêu kiểm thử
  [TypeScript MCP server tài nguyên `2026-07-28`](./02-Security/samples/cimd-dcr-auth/README.md) so sánh Tài liệu siêu dữ liệu ID khách ưa thích với dự phòng Đăng ký khách động đã lỗi thời. Mẫu bao gồm khám phá RFC 9728, xác thực JWKS, phạm vi công cụ, mười hai xét nghiệm và hướng dẫn thiết lập Auth0.
- **Phạm vi dịch**: Chỉ chỉnh sửa các tệp nguồn tiếng Anh; bản dịch và ảnh được tạo ra không thay đổi vì chúng được dịch tự động.

## Ngày 29 tháng 7 năm 2026

### Mô-đun mới 08 đồng hành: Sidecars đáng tin cậy và Retries an toàn

Thêm một bài học đồng hành trung lập cho các công cụ MCP tạo ra hiệu ứng thế giới thực, phù hợp với đặc tả `2026-07-28` cuối cùng.

- **Mới**: [bài học đồng hành với xe bên][reliability-sidecar] sử dụng một câu chuyện vé hỗ trợ, hai sơ đồ Nàng tiên cá và một dòng quyết định thử lại để giải thích các khóa hoạt động ổn định, nhập trùng lặp nguyên tử, hoà giải, bằng chứng và ranh giới mở rộng nhiệm vụ.
- **Mới**: Một bài tập Python và SQLite thư viện chuẩn sử dụng thao tác riêng biệt và các cửa hàng bán vé để chứng minh một phản hồi bị mất sau khi một hiệu ứng bên ngoài cam kết. Sáu bài kiểm thử tất định bao gồm sự trùng lặp ngây thơ, bảo vệ sự phục hồi khởi động lại, xung đột tải trọng, kết quả được lưu trữ, tuyên bố chủ động và nhập trùng lặp đồng thời.
- **Đã cập nhật**: Mô-đun 08 hiện liên kết bài học đồng hành, xác định mô hình yêu cầu không lưu trạng thái `2026-07-28` cuối cùng, phân biệt khả năng quan sát OpenTelemetry với tính năng ghi nhật ký MCP đã lỗi thời và giới hạn ví dụ thử lại chung của nó cho các thao tác chỉ đọc.
- **Tự chọn**: Bài học lập bản đồ các khái niệm di động của nó để thực hiện cộng đồng được gắn thẻ mà không làm cho dịch vụ lưu trữ hoặc một lời gọi mạng là một phần của bài tập.

[reliability-sidecar]: ./08-BestPractices/reliability-sidecars/README.md

## Ngày 2 tháng 7 năm 2026

### Bài học mới: Ứng viên phát hành đặc tả MCP 2026-07-28

Thêm tin tức về ứng cử viên phát hành đặc tả `2026-07-28` MCP sắp tới (thông báo ngày 21 tháng 5 năm 2026; bản phát hành cuối cùng dự kiến ngày 28 tháng 7 năm 2027), được tóm tắt từ [bài đăng blog công bố chính thức](https://blog.modelcontextprotocol.io/posts/2026-07-28-release-candidate/). Cơ sở của chương trình học vẫn là **đặc tả MCP 2025-11-25** cho đến khi phiên bản mới xuất xưởng, vì vậy điều này được trình bày như hướng dẫn hướng tới tương lai hơn là viết lại các bài học hiện có.

- **Mới**: [01-CoreConcepts/mcp-2026-07-28.md](./01-CoreConcepts/mcp-2026-07-28.md)  một bài học đầy đủ bao gồm các giao thức lõi không lưu trạng thái (loại bỏ của `initialize` handshake và `Mcp-Session-Id`), các tiêu đề định tuyến `Mcp-Method` / `Mcp-Name` mới, siêu dữ liệu bộ nhớ đệm `ttlMs` / `cacheScope`, W3C Trace Context trong `_meta`, các chính thức mở rộng framework (MCP Apps và mới Mở rộng nhiệm vụ), sáu SEP ủy quyền-thả cứng, sự phản đối của Roots/Sampling/Logging, và chuyển sang JSON Schema 2020-12 đầy đủ cho lược đồ công cụ.
- **Đã cập nhật** với các lời gọi hướng về phía trước liên kết với bài học mới:
  - [01-CoreConcepts/README.md](./01-CoreConcepts/README.md): ghi chú phiên bản giao thức, các phần Sampling/Roots/Logging/Tasks và "Điều gì tiếp theo"
  - [02-Security/README.md](./02-Security/README.md): lệnh gọi cứng lại
  - [03-GettingStarted/06-http-streaming/README.md](./03-GettingStarted/06-http-streaming/README.md): lệnh gọi vận chuyển không lưu trạng thái
  - [03-GettingStarted/14-sampling/README.md](./03-GettingStarted/14-sampling/README.md): Gọi tắt phân biệt Sampling
  - [05-AdvancedTopics/mcp-protocol-features/README.md](./05-AdvancedTopics/mcp-protocol-features/README.md): Phân biệt nhật ký và gọi ra các phần mở rộng tác vụ
  - [05-AdvancedTopics/mcp-transport/README.md](./05-AdvancedTopics/mcp-transport/README.md): stateless/session-routing gọi ra
  - [README.md](./README.md): Ghi chú "Tiếp theo" trong phần đặc tả kỹ thuật và một mục `1.1` mới trong bảng mô-đun chương trình giảng dạy
  - [study_guide.md](./study_guide.md): viên đạn hướng về phía trước theo khái niệm lõi và ghi chú phụ lục ngày tháng
  - [03-GettingStarted/11-simple-auth/README.md](./03-GettingStarted/11-simple-auth/README.md): lời gọi trên bản đồ vận chuyển `mcp-session-id` trước mô hình yêu cầu không lưu trạng thái
  - [05-AdvancedTopics/README.md](./05-AdvancedTopics/README.md): lời gọi tổng quan mô-đun về phản đối Root Contexts/Sampling và phần mở rộng Tasks
  - [05-AdvancedTopics/mcp-security/README.md](./05-AdvancedTopics/mcp-security/README.md): lệnh gọi cứng lại

## Ngày 24 tháng 6 năm 2026

### Bài học mới: Sử dụng MCP trong ứng dụng Copilot

- [Phần công cụ](./12-tooling/README.md) Phần công cụ đã thêm.
- [MCP trong ứng dụng Copilot](./12-tooling/01-copilot-app/README.md)

## Ngày 16 tháng 6 năm 2026

### MCP Định vị đặc tả và Xác nhận mẫu

Xác nhận chương trình giảng dạy so với **đặc tả MCP 2025-11-25** hiện tại và SDK chính thức mới nhất, sau đó sửa các tài liệu tham khảo đặc điểm kỹ thuật cũ còn lại và xác nhận các mẫu cốt lõi vẫn được xây dựng và chạy.

#### Sửa phiên bản đặc tả (2025-06-18 / 2025-03-26 → 2025-11-25)

Nội dung tiếng Anh cập nhật nơi nó vẫn tuyên bố một sửa đổi spec cũ hơn là tiêu chuẩn *current/latest*, và các liên kết được chỉ định đến các đường dẫn spec `modelcontextprotocol.io` chính tắc:
- **05-AdvancedTopics/mcp-security/README.md**: Cập nhật băng cờ, giới thiệu, tiêu đề nguyên tắc bảo mật cốt lõi, tiêu đề yêu cầu bắt buộc, phần Microsoft Entra ID, liên kết Tài liệu tham khảo và Tài nguyên, và thông báo bảo mật đóng (8 tham khảo) cho 2025-11-25
- **05-AdvancedTopics/mcp-transport/README.md**: Cập nhật liên kết Tài nguyên bổ sung và biểu ngữ "Tiêu chuẩn hiện hành" thành 2025-11-25
- **05-AdvancedTopics/mcp-realtimesearch/README.md**: Thay thế đường dẫn tin cậy và bảo mật `2025-03-26` đã lỗi thời bằng trang thực hành tốt nhất về bảo mật 2025-11-25 hiện nay
- **03-GettingStarted/14-sampling/README.md**: Cập nhật các tài liệu Sampling chính thức liên kết với 2025-11-25
- **03-GettingStarted/05-stdio-server/README.md**: Cập nhật tham chiếu "đặc tả MCP hiện tại" với cường độ hiện tại và liên kết đặc tả Tài nguyên bổ sung cho 2025-11-25 (các ghi chú lịch sử về SSE còn nguyên vẹn để chính xác)

#### Xác nhận mẫu đối với SDK hiện tại

- **TypeScript ( 03-GettingStarted/01-first-server/solution/typescript )**: `npm install` phân giải `@modelcontextprotocol/sdk@1.29.0`; `tsc --noEmit` được thông qua mà không có lỗi kiểu  API `McpServer` / `StdioServerTransport` hiện tại vẫn hợp lệ
- **Python (03-GettingStarted/01-first-server/solution/python)**: Xác nhận trong một `.venv` cô lập với `mcp[cli]` (1.27.2), `py_compile` đã qua và `FastMCP.list_tools()` trả lại đúng các công cụ `add` và `subtract`
- Xác nhận tất cả các phạm vi phiên bản `@modelcontextprotocol/sdk` mẫu (`>=1.26.0` / `^1.26.0` / `^1.27.0`) giải quyết sạch sẽ với `1.29.0` hiện tại mà không có thay đổi API phá vỡ

#### Pin quan hệ phụ thuộc Sắp hàng (đóng khoảng trống phiên bản)

Làm nổ chân SDK lỗi thời để mọi bài hát mẫu phát hành MCP hiện tại, phù hợp với quy ước repo toàn diện:
- **03-GettingStarted/05-stdio-server/solution/typescript/package.json**: Đột biến `@modelcontextprotocol/sdk` từ `^1.8.0` → `>=1.26.0` và cập nhật mô tả gói `"updated for MCP 2025-06-18"` cũ thành `"aligned with MCP Specification 2025-11-25"`
- **10-StreamliningAIWorkflows.../lab3/code/weather_mcp/pyproject.toml** và **lab4/code/github_mcp_server/pyproject.toml**: Bumped pin chính xác `mcp==1.23.0` → `mcp>=1.26.0`; tái tạo cả hai tệp `uv.lock` (`uv lock`) để các tệp khóa giải quyết để `mcp 1.27.2` hiện tại và ở lại đồng bộ với manifold

#### Phân tích khoảng cách chương trình giảng dạy  Phạm vi đặc điểm mới nhất

Xác nhận chương trình giảng dạy đã bao gồm tất cả các nguyên thuỷ introduced/expanded trong MCP 2025-11-25, vì vậy không có khoảng trống nội dung nào còn lại:
- **Sampling**: Bài học 03-GettingStarted/14-sampling cộng với 05-AdvancedTopics/mcp-sampling
- **Tạo ra (chế độ. URL)**: Ghi chép trong 01-khái niệm lõi và 05-AdvancedTopics/mcp-protocol-features
- **Roots**: Ghi chép theo 00-Giới thiệu, 01-Khái niệm lõi và 05-AdvancedTopics/mcp-root-contexts
- **Nhiệm vụ (thử nghiệm, kéo dài)**: Ghi chép trong 01-khái niệm lõi và 05-AdvancedTopics/mcp-protocol-features
- **Chú giải công cụ** (`readOnlyHint` / `destructiveHint`): Được ghi trong 01-khái niệm lõi và 05-AdvancedTopics/mcp-protocol-features

### Khắc phục tổn thương bảo mật làm cứng và quan hệ phụ thuộc

Chạy một đường truyền an ninh đầy đủ qua mọi biểu đồ phụ thuộc và mã nguồn mẫu, sau đó khắc phục tất cả các báo cáo khuyến cáo npm và một phát hiện cấp mã. Sau khi khắc phục, `npm audit` báo cáo **0 lỗ hổng** trong mọi thư mục được kiểm toán.

#### npm Mối nguy quan hệ phụ thuộc (tương đương)  Được cố định

Đã kiểm toán tất cả 15 tệp `package-lock.json` đã cam kết. Các lỗ hổng đã được giới hạn trong các phụ thuộc ngoại lai được kéo vào bởi công cụ dev MCP Inspector, client OpenAI, và SDK MCP; tất cả bây giờ được giải quyết mà không phá vỡ các mẫu:
- **10-StreamliningAIWorkflows.../lab4/code/github_mcp_server/inspector** và **lab3/code/weather_mcp/inspector**: `@modelcontextprotocol/inspector` (`0.16.6` / `0.14.1` → `0.22.0`), đã xoá các khuyến cáo `ajv`, `brace-expansion`, `diff`, `path-to-regexp` và `ws`. Thêm một mục npm `overrides` buộc `shell-quote@1.8.4` được vá để loại bỏ các lời khuyên quan trọng còn lại mang theo bởi `concurrently`; tái tạo cả hai tệp khoá (bây giờ 0 lỗ hổng)
- **03-GettingStarted/samples/typescript**: `npm audit fix` cập nhật `qs` bắc cầu (vừa phải) thành một bản phát hành có vá
- **03-GettingStarted/samples/javascript**: `npm audit fix` cập nhật `hono` bắc cầu (vừa phải) thành một bản phát hành có vá
- **03-GettingStarted/03-llm-client/solution/typescript**: `npm audit fix` cập nhật `form-data` bắc cầu (cao) thành một bản phát hành vá
- **03-GettingStarted/11-simple-auth/solution/typescript**: Tạo ra `package-lock.json` còn thiếu để dự án có thể tái tạo và có thể kiểm tra được (0 lỗ hổng)

#### Bộ sửa chữa bảo mật cấp mã (OWASP A03: Injection)

- **10-StreamliningAIWorkflows.../lab4/code/github_mcp_server/src/server.py**: Xóa `shell=True` khỏi công cụ `open_in_vscode`. `subprocess.run(["start", "", vscode_path, folder_path], shell=True)` trước đây cho phép các ký tự vỏ trong đường dẫn thư mục được giải thích bằng `cmd.exe` (vector chỉ huy-tuồn). Nó bây giờ khởi chạy `Code.exe` được giải quyết trực tiếp với thư mục như một đối số " no shell " mà là chức năng tương đương và an toàn

#### Kiểm tra quan hệ phụ thuộc Python

- Kiểm tra tất cả các yêu cầu của Python được đặt với `pip-audit`. `05-AdvancedTopics` và `03-GettingStarted/samples/python` báo cáo **không có lỗ hổng đã biết** (phạm vi `mcp` / `httpx` / `pydantic` / `python-dotenv` của chúng giải quyết cho các bản phát hành có vá hiện tại)
- **09-CaseStudy/docs-mcp/solution/python/requirements.txt**: `pip-audit` đã gắn cờ phụ thuộc bắc cầu **`werkzeug` 3.1.1** với ba `safe_join` Tên thiết bị Windows Lời khuyên DoS `CVE-2025-66221`, `CVE-2026-21860`, và `CVE-2026-27199` (tất cả được cố định trong 3.1.6 ). Thêm một pin bảo mật `werkzeug>=3.1.6` rõ ràng để giải quyết bản phát hành vá; xác minh ràng buộc giải quyết sạch sẽ với ngăn xếp `chainlit` / `mcp` / `semantic-kernel`

### Đổi tên sản phẩm

Cập nhật tất cả nội dung chương trình giảng dạy để phản ánh việc đổi thương hiệu sản phẩm của Microsoft:

#### Nhà đúc Azure AI → Microsoft Foundry
- **SUPPORT.md**: Liên kết cộng đồng Discord mới cập nhật
- **AGENTS.md**: Đã cập nhật tham chiếu server Discord
- **README.md**: Tài liệu tham khảo hệ sinh thái công nghệ mới nhất
- **study_guide.md**: Cập nhật tài liệu tham khảo nghiên cứu trường hợp
- **05-AdvancedTopics/README.md**: Cập nhật tên và mô tả của mô-đun 5.13
- **05-AdvancedTopics/mcp-integration/README.md**: Phần đầu và phần mô tả đã cập nhật
- **05-AdvancedTopics/mcp-foundry-agent-integration/README.md**: Cập nhật tên mô-đun và nội dung đầy đủ
- **05-AdvancedTopics/mcp-security-entra/README.md**: Cập nhật liên kết tham chiếu chéo
- **07-LessonsfromEarlyAdoption/README.md**: Cập nhật tài liệu tham khảo nghiên cứu trường hợp
- **07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md**: Cập nhật tiêu đề Mục 9, phù hiệu, năng lực
- **08-BestPractices/README.md**: Liên kết cộng đồng Discord mới cập nhật
- **09-CaseStudy/docs-mcp/solution/scenario3/README.md**: Đã cập nhật kênh tham chiếu Discord
- **09-CaseStudy/docs-mcp/solution/python/README.md**: Tham chiếu triển khai mô hình đã cập nhật
- **11-MCPServerHandsOnLabs/00-Introduction/README.md**: Bảng dịch vụ AI đã cập nhật
- **11-MCPServerHandsOnLabs/03-Setup/README.md**: Tài liệu tham khảo cập nhật

#### Bộ công cụ AI / AITK → Microsoft Foundry Toolkit Phần mở rộng cho VS Code
- **README.md**: Cập nhật tài liệu tham khảo chương trình chính
- **10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md**: Cập nhật tên mô-đun, tổng quan và tất cả các tiêu đề mô-đun
- **10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab1/README.md**: Cập nhật tiêu đề, mục tiêu học tập, hướng dẫn thiết lập, nguồn lực
- **10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab2/README.md**: Cập nhật tiêu đề, mục tiêu học tập, bảng host MCP, và tham chiếu chéo
- **10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/README.md**: Cập nhật chức danh, phù hiệu, điều kiện tiên quyết và nguồn lực
- **10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/code/weather_mcp/README.md**: Cập nhật tham chiếu Builder tác nhân và liên kết phản hồi
- **10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/README.md**: Cập nhật điều kiện tiên quyết và tài liệu tham khảo mở rộng

---

## Ngày 11 tháng 4 năm 2026

### Bài học mới, Bản sửa lỗi tài liệu và Cập nhật quan hệ phụ thuộc

#### Thêm nội dung chương trình giảng dạy mới

**Mô-đun 05 - Chủ đề nâng cao**
- **Bài học 5.17: Lý luận đa cấp đối lập với MCP** (`05-AdvancedTopics/mcp-adversarial-agents/README.md`): Hướng dẫn toàn diện mới bao gồm các mô hình tranh luận đối lập cho các hệ thống đa tác nhân
  - Sơ đồ kiến trúc nàng tiên cá: hai tác nhân → chia sẻ server MCP → tranh luận bảng điểm → thẩm phán → phán quyết
  - Server công cụ MCP dùng chung (`web_search` + `run_python`) được triển khai trong Python và TypeScript
  - Ngang prompt hệ thống (HOẶC / TỪ / Thẩm phán) với rõ ràng công cụ sử dụng yêu cầu
  - Tranh luận về dàn nhạc trong Python, TypeScript, và C # quản lý vòng và đối số định tuyến
  - MCP `ClientSession` kết nối cho các dàn nhạc để thực sự công cụ lời gọi
  - Bảng tình huống sử dụng (phát hiện ảo giác, mô hình hóa mối đe dọa, đánh giá thiết kế API, xác minh thực tế, lựa chọn công nghệ)
  - Cân nhắc bảo mật: thực hiện bằng cát, xác nhận gọi công cụ, giới hạn tỷ lệ, ghi nhật ký kiểm toán
  - Bài tập có cấu trúc với ba kịch bản thực tế (xem xét mã, quyết định kiến trúc, kiểm duyệt nội dung)

#### Bản khắc phục tài liệu

**Mô-đun 03 - Bắt đầu**
- **05-stdio-server/README.md**: Cố định ví dụ server stdio TypeScript không hoàn chỉnh  thêm hiện thực vận chuyển thiếu (`new StdioServerTransport()`) và lời gọi `server.connect(transport)` để khớp với các ví dụ Python và.NET trong cùng một phần
- **14-sampling/README.md**: Lỗi đánh máy đã sửa → `"Sampling is an davanced features"`  `"Sampling is an advanced feature"`

#### Cập nhật chương trình giảng dạy

**README.md chính**
- Đã thêm mục 5.17 (Đối địch đa tác giả Lý luận với MCP) vào bảng chương trình giảng dạy với một liên kết trực tiếp đến bài học mới

**05-AdvancedTopics/README.md**
- Thêm bài học 5.17 vào bảng bài học

**study_guide.md**
- Thêm chủ đề Lý luận Đa tác chiến đối lập vào bản đồ tư duy và mô tả văn xuôi của các chủ đề nâng cao

#### Bản sửa lỗi mã và bảo mật

**Mô-đun 05 - tác nhân đối kháng (`mcp-adversarial-agents`)**
- **Sửa bảo mật  lệnh tiêm**: Thay thế nội suy vỏ `execSync` bằng `execFile` + `promisify` trong công cụ TypeScript `run_python`, loại bỏ bề mặt phun lệnh (mã điều khiển LLM hiện được chuyển thành phần tử argv mà không có sự tham gia của vỏ)
- **Công cụ MCP vòng dây**: Cập nhật các dàn nhạc tranh luận Python để sử dụng `AsyncAnthropic` client (thay thế chặn đồng bộ `Anthropic`), chuyển một live `ClientSession` trực tiếp đến mỗi lượt tác nhân, lấy các định nghĩa công cụ thông qua `session.list_tools()` mỗi lượt, và gửi các khối `tool_use` thông qua `session.call_tool()` trong một vòng lặp cho đến khi mô hình phát ra một phản hồi văn bản cuối cùng

#### Cập nhật quan hệ phụ thuộc

- Biến `hono` thành 4.12.12 qua nhiều gói (03-Được kích hoạt, 04-Thực hiện, 10-Trình bày AI luồng công việc)
- `@hono/node-server` bị đột biến từ 1.19.11 sang 1.19.13 trong gói TypeScript
- Bumped `cryptography` từ 46.0.5 sang 46.0.7 trong gói phần mềm Python (10-StreamliningAIWorkflows labs 3 và 4)
- Bị đột biến `lodash` từ 4.17.23 sang 4.18.1 trong 10-Trình ghi lưu AI-Inspector luồng công việc

#### Dịch

- Bản dịch đồng bộ hoá cho hơn 48 ngôn ngữ với các thay đổi nguồn mới nhất (bản cập nhật i 18n)

---

## Ngày 5 tháng 2 năm 2026

### Cải thiện việc kiểm tra và điều hướng trong toàn bộ kho mã

#### Thêm nội dung chương trình giảng dạy mới

**Mô-đun 03 - Bắt đầu**
- **12-mcp-hosts/README.md**: Hướng dẫn toàn diện mới để thiết lập host MCP
  - Claude Desktop, VS Code, Cursor, Cline, Windsurf configuration examples
  - Các mẫu cấu hình JSON cho mọi host chính
  - Bảng so sánh các loại vận chuyển (stdio, SSE/HTTP, WebSocket)
  - Khắc phục các vấn đề kết nối phổ biến
  - Các phương pháp bảo mật tốt nhất cho cấu hình host

- **13-mcp-inspector/README.md**: Hướng dẫn gỡ lỗi mới cho MCP Inspector
  - Phương pháp cài đặt (npx, npm toàn cục, từ nguồn)
  - Kết nối tới server qua chuẩn (stdio) và HTTP/SSE
  - Kiểm tra các công cụ, tài nguyên và thúc đẩy quy trình làm việc
  - VS Code tích hợp với MCP Inspector
  - Các kịch bản gỡ lỗi phổ biến với các giải pháp

**Mô-đun 04 - Thực hành**
- **pagination/README.md**: Hướng dẫn thực hiện cách đánh số trang mới
  - Mẫu sắp chữ dựa vào con trỏ trong Python, TypeScript, Java
  - Xử lý cách sắp thứ tự bên khách
  - Chiến lược thiết kế con trỏ (không gian và có cấu trúc)
  - Đề xuất tối ưu hoá hiệu suất

**Mô-đun 05 - Chủ đề nâng cao**
- **mcp-protocol-features/README.md**: Giao thức mới có tính năng đào sâu
  - Tiến trình thực hiện thông báo
  - Yêu cầu mẫu hủy
  - Các mẫu tài nguyên có mẫu URI
  - Quản lý vòng đời server
  - Điều khiển cấp nhật ký
  - Mẫu xử lý lỗi với mã JSON-RPC

#### Khắc phục định vị (24 tệp cập nhật)

**README MÔ-ĐUN** Now liên kết đến cả bài học đầu tiên và mô-đun tiếp theo

**02-tệp phụ bảo mật**
- Tất cả 5 tài liệu an ninh bổ sung hiện có định hướng "What 's Next":

**09-tệp nghiên cứu vụ án**
- Tất cả các file nghiên cứu trường hợp hiện có định hướng tuần tự:

**10. bài thực hành AI** Thêm phần Tiếp theo vào Mô-đun 10 tổng quan và Mô-đun

#### Bản sửa lỗi mã và nội dung

**Cập nhật quan hệ phụ thuộc và SDK** Phiên bản openai rỗng cố định tới `^4.95.0` SDK cập nhật từ `^1.8.0` tới `>=1.26.0` Cập nhật các chân phiên bản mcp tới `>=1.26.0`

**Khắc phục mã** Cố định mô hình không hợp lệ từ `gpt-4o-mini` đến `gpt-4.1-mini`

**Khắc phục nội dung** Liên kết cố định bị hỏng `READMEmd` → `README.md`, tiêu đề chương trình cố định `Module 1-3` → `Module 0-3`, đường dẫn phân biệt trường hợp cố định Nội dung Case Study 5 bị hỏng

**Các cải tiến hướng dẫn cho người mới bắt đầu** Thêm phần giới thiệu thích hợp, mục tiêu học tập, và điều kiện tiên quyết cho người mới bắt đầu

#### Cập nhật chương trình giảng dạy

**README.md chính**
- Thêm mục 3.12 (MCP host), 3.13 (MCP Inspector), 4.1 (Pagination), 5.16 (Protocol Features) vào bảng chương trình

**README Mô-đun** Thêm bài 12 và 13 vào danh sách bài Thêm phần Hướng dẫn thực hành với liên kết sắp xếp thứ tự Added bài 5.15 (Hàng hoá vận chuyển) và 5.16 (Chính sách giao thức)

**study_guide.md**
- Bản đồ tư duy cập nhật với tất cả các chủ đề mới: MCP Setup, MCP Inspector, Chiến lược trang trí, Các tính năng giao thức Sâu Lặn

## 28 tháng 1 năm 2026

### Đánh giá tuân thủ đặc tả MCP 2025-11-25

#### Tăng cường khái niệm lõi (01-CoreConcepts/)
- **Client mới Gốc nguyên thuỷ**: Thêm tài liệu toàn diện về client gốc nguyên thủy, cho phép các server hiểu ranh giới hệ thống tệp và quyền truy cập
- **Chú giải công cụ**: Tài liệu bổ sung về chú thích hành vi công cụ (`readOnlyHint`, `destructiveHint`) để ra quyết định thực hiện công cụ tốt hơn
- **Công cụ gọi trong Sampling**: Tài liệu Sampling cập nhật bao gồm các tham số `tools` và `toolChoice` cho việc gọi công cụ theo mô hình trong quá trình yêu cầu Sampling
- **Tạo ra chế độ**: Tài liệu đã thêm về gợi ý dựa trên URL cho các tương tác web bên ngoài do server khởi xướng
- **Tác vụ (thử nghiệm)**: Bổ sung phần mới ghi lại các tác vụ thử nghiệm Đặc điểm tác vụ để bọc thực thi lâu bền và thu hồi kết quả chậm
- **Hỗ trợ biểu tượng**: Ghi chú rằng các công cụ, tài nguyên, tài nguyên mẫu, và nhắc bây giờ có thể bao gồm các biểu tượng như siêu dữ liệu bổ sung

#### Cập nhật tài liệu
- **README.md**: Đã thêm MCP Specification 2025-11-25 version reference và ngày tháng phiên bản giải thích
- **study_guide.md**: Bản đồ chương trình học cập nhật để bao gồm Chú giải Nhiệm vụ và Công cụ trong phần Core Concepts; dấu thời gian tài liệu cập nhật

#### Xác minh tuân thủ đặc tả
- **Phiên bản giao thức**: Đã thẩm tra tất cả tài liệu tham khảo đến Đặc tả MCP hiện thời 2025-11-25
- **Sắp hàng kiến trúc**: Xác nhận độ chính xác tài liệu kiến trúc hai lớp (Lớp dữ liệu + Lớp vận chuyển)
- **Tài liệu sở hữu sẵn**: Các từ gốc server đã xác thực (Nguồn, Thử thách, Công cụ) và từ gốc client (Sampling, Tạo, Ghi nhật ký, Gốc)
- **Cơ chế vận tải**: Xác nhận tính chính xác của STDIO và Streamable HTTP trong hồ sơ vận chuyển
- **Hướng dẫn bảo mật**: Xác nhận liên kết với tài liệu hiện hành về thực tiễn tốt nhất của bảo mật MCP

#### Ghi chép các đặc điểm MCP 2025-11-25 chính
- **Khám phá Kết nối MởID**: Phát hiện server xác thực thông qua OIDC
- **Tài liệu siêu dữ liệu khách OAuth**: Cơ chế đăng ký client được đề xuất
- **JSON Schema 2020-12**: Phương ngữ mặc định cho các định nghĩa lược đồ MCP
- **Hệ thống cấp SDK**: Yêu cầu chính thức cho việc hỗ trợ và bảo trì tính năng SDK
- **Cấu trúc quản trị**: Các nhóm làm việc chính thức và các nhóm lợi ích trong quản trị Đảng Cộng sản Trung Quốc

### Tài liệu bảo mật Cập nhật chính (02-Bảo mật/)

#### Hội thảo Hội nghị Thượng đỉnh An ninh MCP (Sherpa)
- **Tài nguyên đào tạo thực hành mới**: Bổ sung tích hợp toàn diện với [Hội thảo Hội nghị Thượng đỉnh An ninh MCP (Sherpa)](https://azure-samples.github.io/sherpa/) trong tất cả các tài liệu bảo mật
- **Thám hiểm Con đường Phủ sóng**: Lập hồ sơ hoàn chỉnh quá trình từ trại chính đến trại thành trại cao cấp
- **Sắp hàng OWASP**: Tất cả hướng dẫn bảo mật hiện nay ánh xạ tới các rủi ro Hướng dẫn bảo mật Azure MCP OWASP

#### Tích hợp 10 MCP OWASP
- **Phần mới**: Thêm bảng OWASP MCP Top 10 Rủi ro An ninh với Azure mitigations vào README chính
- **Tài liệu dựa trên rủi ro**: Cập nhật mcp-security-controls-2025.md với tham chiếu rủi ro MCP OWASP cho mỗi miền bảo mật
- **Kiến trúc Tham chiếu**: Được liên kết với OWASP MCP Azure Security Guide kiến trúc tham khảo và các mẫu triển khai

#### Tệp bảo mật đã cập nhật
- **README.md**: Bổ sung phần tổng quan hội thảo Sherpa, bảng tuyến đường thám hiểm, OWASP MCP Top 10 rủi ro, và phần đào tạo thực hành
- **mcp-security-controls-2025.md**: Cập nhật phần đầu đến tháng 2 năm 2026, thêm tham chiếu rủi ro OWASP (MCP01-MCP08), mâu thuẫn phiên bản đặc tả cố định
- **mcp-security-best-practices-2025.md**: Bổ sung phần tài nguyên Sherpa và OWASP, dấu thời gian đã cập nhật
- **mcp-best-practices.md**: Bổ sung phần huấn luyện thực hành với liên kết Sherpa và OWASP
- **azure-content-safety-implementation.md**: Bổ sung tham chiếu OWASP MCP06, liên kết Sherpa Camp 3, và phần tài nguyên bổ sung

#### Thêm liên kết tài nguyên mới
- [Hội thảo Hội nghị Thượng đỉnh An ninh MCP (Sherpa)](https://azure-samples.github.io/sherpa/)
- [Hướng dẫn bảo mật Azure MCP OWASP](https://microsoft.github.io/mcp-azure-security-guide/)
- [Top 10 MCP OWASP](https://owasp.org/www-project-mcp-top-10/)
- Trang rủi ro MCP OWASP cá nhân (MCP01-MCP10)

### Trình biên soạn-Wide MCP Đặc tả 2025-11-25 Sắp hàng

#### Mô-đun 03 - Bắt đầu
- **Tài liệu SDK**: Thêm Go SDK vào danh sách SDK chính thức; cập nhật tất cả các tham chiếu SDK để căn chỉnh với Đặc tả MCP 2025-11-25
- **Làm rõ giao thông**: Mô tả truyền phát trực tuyến STDIO và HTTP cập nhật với tham chiếu đặc tả rõ ràng

#### Mô-đun 04 - Thực hành
- **Cập nhật SDK**: Bổ sung SDK Go; cập nhật danh sách SDK với tham chiếu phiên bản đặc tả
- **Spec ủy quyền**: MCP cập nhật Liên kết đặc tả cấp phép tới phiên bản 2025-11-25 hiện thời

#### Mô-đun 05 - Chủ đề nâng cao
- **Tính năng mới**: Ghi chú đã thêm về đặc tả MCP mới Các tính năng 2025-11-25 (Tasks, Tool Annotations, URL Mode Elicitation, Roots)
- **Tài nguyên bảo mật**: Added OWASP MCP Top 10 và Sherpa workshop links to additional references

#### Module 06 - Đóng góp của cộng đồng
- **Danh sách SDK**: Thêm SDK Swift và Rust; cập nhật liên kết đặc tả tới 2025-11-25
- **Tham chiếu đặc tả**: Cập nhật liên kết MCP tới URL đặc tả trực tiếp

#### Mô-đun 07 - Bài học từ việc Tiếp nhận sớm
- **Cập nhật tài nguyên**: Added MCP Specification 2025-11-25 link and OWASP MCP Top 10 to additional resources

#### Module 08 - Thực tiễn tốt nhất
- **Phiên bản Spec**: Cập nhật đặc tả MCP tham chiếu đến 2025-11-25
- **Tài nguyên bảo mật**: Bổ sung hội thảo OWASP MCP Top 10 và Sherpa vào tài liệu tham khảo bổ sung

#### Mô-đun 10 - Hợp nhất quy trình AI
- **Cập nhật phù hiệu**: Thay đổi huy hiệu phiên bản MCP từ phiên bản SDK (1.9.3) sang phiên bản đặc tả (2025-11-25)
- **Liên kết tài nguyên**: Cập nhật liên kết MCP; thêm OWASP MCP Top 10

#### Mô-đun 11 - bài thực hành Hands-On của server MCP
- **Tham chiếu đặc tả**: Cập nhật liên kết MCP tới phiên bản 2025-11-25
- **Tài nguyên bảo mật**: Thêm OWASP MCP Top 10 vào tài nguyên chính thức

## Ngày 18 tháng 12 năm 2025

### Cập nhật tài liệu bảo mật - Đặc tả MCP 2025-11-25

#### Thực tiễn tốt nhất về bảo mật MCP (02-Security/mcp-best-practices.md) - Cập nhật phiên bản đặc tả
- **Cập nhật phiên bản giao thức**: Cập nhật lên MCP Specification 2025-11-25 (phát hành ngày 25 tháng 11 năm 2025)
  - Đã cập nhật mọi tham chiếu phiên bản đặc tả từ 2025-06-18 đến 2025-11-25
  - Cập nhật ngày tài liệu tham khảo từ ngày 18 tháng 8 năm 2025 đến ngày 18 tháng 12 năm 2026
  - Đã thẩm tra mọi URL đặc tả chỉ tới tài liệu hướng dẫn hiện thời
- **Xác nhận nội dung**: Đánh giá toàn diện các biện pháp an ninh tốt nhất theo các tiêu chuẩn mới nhất
  - **Các giải pháp bảo mật của Microsoft**: Xác nhận thuật ngữ và liên kết hiện tại cho Prompt Shields (trước đây là "phát hiện rủi ro Jambreak"), Azure Content Safety, Microsoft Entra ID, và Azure Key Vault
  - **Bảo mật OAuth 2.1**: Xác nhận liên kết với các thực tiễn tốt nhất về an ninh OAuth mới nhất
  - **Tiêu chuẩn OWASP**: OWASP Top 10 đã xác nhận cho các tham chiếu LLM vẫn còn hiện tại
  - **Dịch vụ Azure**: Xác nhận tất cả các liên kết tài liệu Microsoft Azure và các cách thực hành tốt nhất
- **Hường dẫn tiêu chuẩn**: Tất cả các tiêu chuẩn bảo mật được tham chiếu được xác nhận hiện thời
  - Khung Quản lý Rủi ro AI của NIST
  - ISO 27001: 2022
  - Các cách thức bảo mật tốt nhất OAuth 2.1
  - Khung bảo mật và tuân thủ Azure
- **Tài nguyên thực hiện**: Đã thẩm tra tất cả các liên kết và tài nguyên hướng dẫn thực hiện
  - Các mẫu xác thực Azure API Management
  - Hướng dẫn tích hợp Microsoft Entra ID
  - Quản lý bí mật kho mã khoá Azure
  - Các pipeline DevSecOps và các giải pháp giám sát

### ĐẢM BẢO CHẤT LƯỢNG TÀI LIỆU
- **Tuân thủ đặc tả**: Đảm bảo tất cả các yêu cầu bảo mật MCP bắt buộc (MUST/MUST KHÔNG) khớp với các đặc tả mới nhất
- **Tiền tệ tài nguyên**: Xác nhận tất cả các liên kết bên ngoài tới tài liệu Microsoft, tiêu chuẩn bảo mật, và hướng dẫn thực hiện
- **Phạm vi thực tiễn tốt nhất**: Xác nhận phạm vi toàn diện về xác thực, ủy quyền, các mối đe dọa cụ thể về AI, an ninh chuỗi cung ứng và mô hình doanh nghiệp

## Ngày 6 tháng 10 năm 2025

### Bắt đầu phần mở rộng - Sử dụng server nâng cao & xác thực đơn giản

#### Sử dụng server nâng cao (03-GettingStarted/10-advanced)
- **Thêm chương mới**: Giới thiệu một hướng dẫn toàn diện cho việc sử dụng server MCP tiên tiến, bao gồm cả kiến trúc server cấp thấp và thông thường.
  - **Server thường xuyên và cấp thấp**: So sánh chi tiết và ví dụ mã trong Python và TypeScript cho cả hai cách tiếp cận.
  - **Thiết kế dựa trên bộ điều khiển**: Giải thích quản lý tool/resource/prompt dựa trên người điều khiển cho việc triển khai server linh hoạt, có thể mở rộng.
  - **Các mô hình thực hành**: Kịch bản thế giới thực nơi các mẫu server cấp thấp có lợi cho các tính năng và kiến trúc nâng cao.

#### Xác thực đơn giản (03-GettingStarted/11-simple-auth)
- **Thêm chương mới**: Hướng dẫn từng bước thực hiện xác thực đơn giản trên server MCP.
  - **Khái niệm xác thực**: Giải thích rõ về xác thực, ủy quyền và xử lý thông tin xác thực.
  - **Thực hiện xác thực cơ bản**: Các mẫu xác thực dựa trên middleware trong Python (Starlette) và TypeScript (Express), với các mã mẫu.
  - **Tiến tới bảo mật nâng cao**: Hướng dẫn bắt đầu với xác thực đơn giản và tiến tới OAuth 2.1 và RBAC, với tham chiếu đến các mô-đun bảo mật tiên tiến.

Những bổ sung này cung cấp hướng dẫn thực tế, thực hành để xây dựng các triển khai server MCP mạnh mẽ hơn, an toàn và linh hoạt hơn, bắc cầu các khái niệm nền tảng với các mô hình sản xuất tiên tiến.

## Ngày 29 tháng 9 năm 2025

### Bài thực hành tích hợp cơ sở dữ liệu server MCP - Đường dẫn học tập toàn diện

#### 11-MCPServerHandsOnLabs-Chương trình giảng dạy tích hợp cơ sở dữ liệu hoàn chỉnh mới
- **Hoàn thành 13-Con đường học tập của lao động**: Bổ sung chương trình đào tạo thực hành toàn diện để xây dựng các server MCP sẵn sàng sản xuất với tích hợp cơ sở dữ liệu PostgreSQL
  - **Thực hiện trong thế giới thực**: Phân tích bán lẻ Zava sử dụng trường hợp thể hiện mô hình cấp doanh nghiệp
  - **Tiến trình học tập có cấu trúc**:
    - **Bài thực hành 00-03: Nền tảng** - Giới thiệu, Kiến trúc lõi, Bảo mật & Đa tài liệu, Thiết lập môi trường
    - **Bài thực hành 04-06: Xây dựng server MCP** - Thiết kế và sơ đồ cơ sở dữ liệu, thực thi server MCP, phát triển công cụ  
    - **Labs 07-09: Các tính năng nâng cao** - Tích hợp tìm kiếm ngữ nghĩa, kiểm thử & gỡ lỗi, Tích hợp VS Code
    - **Bài thực hành 10-12: Sản xuất và thực tiễn tốt nhất** - Chiến lược triển khai, Giám sát và quan sát, Thực tiễn tốt nhất và Tối ưu hoá
  - **Công nghệ doanh nghiệp**: khung FastMCP, PostgreSQL với hàm pgvector, nhúng OpenAI Azure, Azure Container Apps, Thông tin về Ứng dụng
  - **Các tính năng nâng cao**: Bảo mật cấp hàng (RLS), tìm kiếm ngữ nghĩa, truy cập dữ liệu đa phần, nhúng vector, giám sát thời gian thực

#### Tiêu chuẩn hoá thuật ngữ - Mô-đun chuyển đổi bài thực hành
- **Cập nhật tài liệu toàn diện**: Cập nhật có hệ thống tất cả các tệp README trong 11-MCPServerHandsOnLabs để sử dụng thuật ngữ "Lab" thay vì "Module"
  - **Tiêu đề mục**: Cập nhật "What This Module Covers" thành "What This Lab Covers" trên tất cả 13 bài thực hành
  - **Mô tả nội dung**: Thay đổi "Mô-đun này cung cấp..." thành "bài thực hành này cung cấp... "trong suốt tài liệu
  - **Mục tiêu bài học**: Cập nhật từ "Tới cuối mô - đun này..." thành "Tới cuối bài thực hành này..."
  - **Liên kết di chuyển**: Chuyển đổi tất cả các tham chiếu "Module XX:" thành "Lab XX:" trong việc tham chiếu chéo và điều hướng
  - **Theo dõi gõ xong**: Cập nhật từ "Sau khi hoàn thành mô-đun này..." thành "Sau khi kết thúc bài thực hành này..."
  - **Tài liệu tham khảo kỹ thuật đã lưu trữ**: Duy trì tham chiếu mô-đun Python trong các tệp cấu hình (v. d. `"module": "mcp_server.main"`)

#### Tăng cường hướng dẫn nghiên cứu (study_guide.md)
- **Sơ đồ trình biên soạn trực quan**: Bổ sung phần "11. bài thực hành tích hợp cơ sở dữ liệu" mới với hình ảnh hoá cấu trúc bài thực hành toàn diện
- **Cấu trúc kho lưu**: Cập nhật từ 10 đến 11 phần chính với mô tả chi tiết 11-MCPServerHandsOnLabs
- **Hướng dẫn đường học tập**: Hướng dẫn định vị tăng cường để bao phủ các phần 00-11
- **Bảo vệ công nghệ**: Bổ sung các chi tiết về tích hợp dịch vụ Azure cho FastMCP, PostgreSQL
- **Kết quả học tập**: Nhấn mạnh việc phát triển server sản xuất sẵn có, mô hình tích hợp cơ sở dữ liệu và bảo mật doanh nghiệp

#### Tăng cường cấu trúc README chính
- **Thuật ngữ dựa trên bài thực hành**: Cập nhật README.md chính trong 11-MCPServerHandsOnLabs để sử dụng liên tục cấu trúc "Lab"
- **Tổ chức lộ trình học**: Tiến triển rõ ràng từ các khái niệm nền tảng thông qua việc triển khai nâng cao đến triển khai sản xuất
- **TẬP TRUNG THỰC TẾ**: Tập trung vào học tập thực tiễn, thực hành với mô hình và công nghệ cấp doanh nghiệp

### Cải thiện tính nhất quán và chất lượng tài liệu
- **Nhấn mạnh việc học bằng tay**: Phương pháp tiếp cận thực hành cốt lõi, dựa trên bài thực hành xuyên suốt tài liệu
- **Tập trung vào các mô hình doanh nghiệp**: Các số sản xuất đã sẵn sàng thực hiện và cân nhắc an ninh doanh nghiệp
- **Tích hợp công nghệ**: Phạm vi phủ sóng toàn diện các dịch vụ Azure hiện đại và các mô hình tích hợp AI
- **Tiến trình học tập**: Đường dẫn rõ ràng, có cấu trúc từ các khái niệm cơ bản đến triển khai sản xuất

## Ngày 26 tháng 9 năm 2025

### Tăng cường nghiên cứu tình huống - Tích hợp đăng ký MCP GitHub

#### Nghiên cứu điển hình (09-Nghiên cứu vụ án/) - Tập trung phát triển hệ sinh thái
- **README.md**: Mở rộng lớn với nghiên cứu trường hợp đăng ký MCP GitHub toàn diện
  - **Nghiên cứu trường hợp đăng ký MCP GitHub**: Nghiên cứu trường hợp toàn diện mới kiểm tra việc ra mắt MCP Registry của GitHub vào tháng 9 năm 2025
    - **Phân tích vấn đề**: Kiểm tra chi tiết các thách thức phát hiện và triển khai server MCP phân mảnh
    - **Kiến trúc giải pháp**: Cách tiếp cận đăng ký tập trung của GitHub với cài đặt VS Code một lần bấm chuột
    - **Ảnh hưởng của doanh nghiệp**: Cải thiện có thể đo lường trong tiếp nhận và năng suất của nhà phát triển
    - **Giá trị chiến lược**: Tập trung vào việc triển khai tác nhân mô đun và khả năng tương tác công cụ chéo
    - **Phát triển hệ sinh thái**: Xác định vị trí làm nền tảng cho hội nhập tác nhân
  - **Cấu trúc nghiên cứu ca tăng cường**: Cập nhật tất cả bảy nghiên cứu trường hợp với định dạng phù hợp và mô tả toàn diện
    - Tác nhân du lịch Azure AI: nhấn mạnh phối hợp đa tác nhân
    - Tích hợp DevOps Azure: Tập trung tự động hoá quy trình
    - Truy xuất tài liệu thời gian thực: triển khai client giao tiếp bằng Python
    - Trình tạo kế hoạch học tập tương tác: Ứng dụng web đàm thoại chuỗi
    - Tài liệu trong biên tập: tích hợp VS Code và GitHub Copilot
    - Azure API Management: Các mô hình tích hợp API doanh nghiệp
    - Cơ quan đăng ký MCP GitHub: Nền tảng phát triển hệ sinh thái và cộng đồng
  - **KẾT LUẬN CHUNG**: Phần kết luận viết lại nêu bật bảy nghiên cứu trường hợp trải rộng nhiều chiều thực hiện MCP
    - Hội nhập doanh nghiệp, Dàn nhạc đa phương thức, Năng suất nhà phát triển
    - Phát triển hệ sinh thái, Ứng dụng giáo dục
    - Tăng cường hiểu biết về các mô hình kiến trúc, chiến lược thực hiện và thực tiễn tốt nhất
    - Nhấn mạnh vào MCP khi trưởng thành, giao thức sản xuất sẵn sàng

#### Cập nhật Hướng dẫn Nghiên cứu (study_guide.md)
- **Sơ đồ trình biên soạn trực quan**: Bản đồ tư duy cập nhật để bao gồm GitHub MCP Registry trong phần Nghiên cứu trường hợp
- **Mô tả nghiên cứu trường hợp**: Tăng cường từ mô tả chung chung đến phân tích chi tiết của bảy trường hợp nghiên cứu toàn diện
- **Cấu trúc kho lưu**: Cập nhật mục 10 phản ánh toàn diện phạm vi nghiên cứu trường hợp với các nội dung thực hiện cụ thể
- **Tích hợp bản ghi thay đổi**: Bổ sung vào ngày 26 tháng 9 năm 2025 tài liệu bổ sung và cải tiến trường hợp đăng ký MCP GitHub
- **Cập nhật ngày**: Dấu thời gian chân trang cập nhật để phản ánh sửa đổi mới nhất (26 tháng 9 năm 2025)

### Cải tiến chất lượng tài liệu
- **Tăng cường tính nhất quán**: Định dạng và cấu trúc nghiên cứu tình huống chuẩn hóa cho cả bảy ví dụ
- **Bao phủ toàn diện**: Các nghiên cứu tình huống bao gồm các kịch bản về doanh nghiệp, năng suất nhà phát triển và phát triển hệ sinh thái
- **Xác định vị trí chiến lược**: Tăng cường tập trung vào MCP như nền tảng nền tảng cho triển khai hệ thống tác nhân
- **Tích hợp tài nguyên**: Cập nhật tài nguyên bổ sung bao gồm liên kết đăng ký MCP GitHub

## Ngày 15 tháng 9 năm 2025

### Chủ đề nâng cao Mở rộng - Vận chuyển tuỳ chỉnh & Kỹ thuật ngữ cảnh

#### MCP Custom Transports (05-AdvancedTopics/mcp-transport /) - Hướng dẫn thực hiện nâng cao mới
- **README.md**: Hoàn thiện hướng dẫn thực hiện cơ chế vận chuyển MCP tự động
  - **Vận chuyển lưới sự kiện Azure**: Triển khai vận tải theo hướng sự kiện không cần server một cách toàn diện
    - Các ví dụ C #, TypeScript, và Python với tích hợp Hàm Azure
    - Các mẫu kiến trúc hướng sự kiện cho các giải pháp MCP có thể mở rộng
    - Trình nhận Webhook và xử lý tin nhắn dựa trên đẩy
  - **Vận chuyển Hệ thống quan sát sự kiện Azure**: Triển khai vận chuyển truyền tải dòng điện có công suất lớn
    - Khả năng phát trực tiếp thời gian thực cho các kịch bản có độ trễ thấp
    - Chiến lược phân vùng và quản lý trạm kiểm soát
    - Thu thập tin nhắn và tối ưu hoá hiệu suất
  - **Các mô hình tích hợp doanh nghiệp**: Ví dụ kiến trúc đã sản xuất
    - Phân tán xử lý MCP trên nhiều chức năng Azure
    - Kiến trúc giao thông kết hợp kết hợp nhiều loại giao thông
    - Chiến lược độ bền thông điệp, độ tin cậy và xử lý lỗi
  - **& Theo dõi & bảo mật**: Tích hợp kho mã khoá Azure và các mẫu quan sát được
    - Quản lý xác thực danh tính và truy cập đặc quyền ít nhất
    - Đo lường thông tin ứng dụng từ xa và giám sát hiệu suất
    - Bộ ngắt mạch và mô hình chịu lỗi
  - **Khung kiểm thử**: Chiến lược kiểm thử toàn diện phương tiện vận tải theo yêu cầu riêng
    - Kiểm thử đơn vị với khung kiểm tra đôi và nhại
    - Kiểm thử tích hợp với các container kiểm thử Azure
    - Cân nhắc hiệu suất và kiểm tra tải

#### Kỹ thuật ngữ cảnh (05-AdvancedTopics/mcp-contextengineering /) - Ngành AI mới nổi
- **README.md**: Thăm dò toàn diện kỹ thuật ngữ cảnh như một lĩnh vực mới nổi
  - **Các nguyên tắc cốt lõi**: Chia sẻ hoàn chỉnh ngữ cảnh, nhận thức quyết định hành động và quản lý cửa sổ ngữ cảnh
  - **Sắp hàng giao thức MCP**: Thiết kế MCP giải quyết các thách thức trong kỹ thuật ngữ cảnh như thế nào
    - Giới hạn cửa sổ ngữ cảnh và chiến lược tải tiến bộ
    - Xác định sự liên quan và truy xuất ngữ cảnh động
    - Xử lý ngữ cảnh đa phương thức và cân nhắc bảo mật
  - **Phương pháp tiếp cận thực hiện**: Kiến trúc một luồng so với đa tác nhân
    - Các kỹ thuật phân tách ngữ cảnh và ưu tiên hoá
    - Chiến lược nạp và nén ngữ cảnh tiến bộ
    - Cách tiếp cận ngữ cảnh các lớp và tối ưu hoá truy xuất
  - **Khung đo lường**: Các chỉ số mới nổi để đánh giá hiệu quả ngữ cảnh
    - Hiệu suất đầu vào, hiệu suất, chất lượng và cân nhắc kinh nghiệm người dùng
    - Các phương pháp thử nghiệm để tối ưu hoá ngữ cảnh
    - Phương pháp phân tích thất bại và cải tiến

#### Cập nhật trình điều khiển chương trình giảng dạy (README.md)
- **Cấu trúc mô-đun nâng cao**: Bảng giáo trình cập nhật bao gồm các chủ đề mới nâng cao
  - Mục nhập Ngữ cảnh Kỹ thuật (5.14) và Vận tải Tùy chỉnh (5.15)
  - Định dạng và liên kết điều hướng nhất quán trên mọi mô-đun
  - Mô tả đã cập nhật để phản ánh phạm vi nội dung hiện tại

### Cải tiến cấu trúc thư mục
- **Tiêu chuẩn hoá đặt tên**: Đổi tên "mcp transport" thành "mcp-transport" để phù hợp với các thư mục chủ đề nâng cao khác
- **Tổ chức nội dung**: Tất cả các thư mục 05-AdvancedTopics bây giờ theo mẫu đặt tên nhất quán (mcp - [chủ đề])

### Cải tiến chất lượng tài liệu
- **Hường dẫn đặc tả MCP**: Mọi nội dung mới tham chiếu đến Đặc tả MCP hiện thời 2025-06-18
- **Ví dụ đa ngôn ngữ**: Các ví dụ mã toàn diện trong C #, TypeScript, và Python
- **Tập trung vào doanh nghiệp**: Các mẫu sản xuất sẵn sàng và tích hợp đám mây Azure trong suốt quá trình
- **Tài liệu dạng trực quan**: Sơ đồ nàng tiên cá cho kiến trúc và hình ảnh hoá dòng chảy

## Ngày 18 tháng 8 năm 2025

### Tài liệu cập nhật toàn diện - Tiêu chuẩn MCP 2025-06-18

#### Thực tiễn tốt nhất về bảo mật MCP (02-Bảo mật/) - Hiện đại hóa hoàn toàn
- **MCP-SECURITY-BEST-PRACTICES-2025.md**: Hoàn thành viết lại đã căn chỉnh với Đặc tả MCP 2025-06-18
  - **Yêu cầu bắt buộc**: Thêm yêu cầu MUST/MUST rõ ràng KHÔNG từ đặc tả chính thức với chỉ thị trực quan rõ ràng
  - **Chương 12: Thực tiễn an ninh cốt lõi**: Cơ cấu lại từ danh sách 15 mục thành các lĩnh vực an ninh toàn diện
    - Bảo mật & xác thực tiền ảo với tích hợp nhà cung cấp nhận dạng bên ngoài
    - Quản lý phiên chạy & An ninh vận chuyển với các yêu cầu mật mã
    - AI-Specific Threat Protection với Microsoft Prompt Shields tích hợp
    - Kiểm soát truy cập và quyền hạn theo nguyên tắc đặc quyền tối thiểu
    - An toàn nội dung và giám sát với tích hợp An toàn nội dung Azure
    - An ninh chuỗi cung ứng với xác minh thành phần toàn diện
    - Bảo mật OAuth & Phó phòng ngừa nhầm lẫn với triển khai PKCE
    - Ứng phó và phục hồi sự cố với khả năng tự động
    - Tuân thủ & Quản trị với sự liên kết theo quy định
    - Kiểm soát bảo mật nâng cao với kiến trúc tin tưởng bằng không
    - Hội nhập hệ sinh thái bảo mật Microsoft với các giải pháp toàn diện
    - Tiến hoá bảo mật liên tục với các phương pháp thích ứng
  - **Các giải pháp bảo mật của Microsoft**: Hướng dẫn tích hợp nâng cao cho Prompt Shields, Azure Content Safety, Entra ID, và GitHub Advanced Security
  - **Tài nguyên thực hiện**: Phân loại các liên kết tài nguyên toàn diện theo Tài liệu chính thức MCP, Giải pháp bảo mật Microsoft, Tiêu chuẩn bảo mật và Hướng dẫn thực hiện

#### Kiểm soát an ninh nâng cao (02-Bảo mật/) - Thực hiện doanh nghiệp
- **MCP-SECURITY-CONTROLS-2025.md**: Sửa chữa lớn hoàn chỉnh theo khung an ninh cấp doanh nghiệp
  - **9 Lĩnh vực An ninh Toàn diện**: Mở rộng từ kiểm soát cơ bản sang khung kiểm soát chi tiết
    - Xác thực & Uỷ quyền tiên tiến với sự tích hợp Microsoft Entra ID
    - Bảo mật Token & Kiểm soát Anti-Passthrough với sự xác nhận toàn diện
    - Kiểm soát an ninh phiên chạy với khả năng ngăn chặn không tặc
    - Kiểm soát an ninh AI cụ thể với việc ngăn ngừa ngộ độc dụng cụ và tiêm kịp thời
    - Phòng chống tấn công phó bị nhầm lẫn với bảo mật proxy OAuth
    - Công cụ thực thi An ninh với cát và cách ly
    - Kiểm soát an ninh chuỗi cung ứng với xác minh phụ thuộc
    - Giám sát & Kiểm soát Phát hiện với tích hợp SIEM
    - Ứng phó và phục hồi sự cố với khả năng tự động
  - **Ví dụ thực hiện**: Bổ sung các khối cấu hình YAML và các ví dụ mã chi tiết
  - **Microsoft Solutions Integration**: Bao phủ toàn diện các dịch vụ bảo mật Azure, bảo mật GitHub nâng cao và quản lý nhận dạng doanh nghiệp

#### Bảo mật chủ đề nâng cao (05-AdvancedTopics/mcp-security /) - Sản xuất-Tiến hành sẵn sàng
- **README.md**: Viết lại toàn bộ nội dung thực hiện bảo mật doanh nghiệp
  - **Hường dẫn đặc tả hiện tại**: Cập nhật lên MCP Specification 2025-06-18 với các yêu cầu bảo mật bắt buộc
  - **Xác thực tăng cường**: Microsoft Entra ID với các ví dụ về bảo mật toàn diện.NET và Java Spring
  - **Tích hợp bảo mật AI**: Microsoft Prompt triển khai Shields và Azure Content Safety với các ví dụ Python chi tiết
  - **Giảm thiểu mối đe doạ tiên tiến**: Các ví dụ triển khai toàn diện
    - Phòng chống tấn công phó bị nhầm lẫn với PKCE và xác nhận sự đồng ý của người dùng
    - Token Passthrough Ngăn chặn với xác nhận khán giả và quản lý token an toàn
    - Phòng chống cướp phiên với liên kết mật mã và phân tích hành vi
  - **Tích hợp an ninh doanh nghiệp**: Ứng dụng Azure Giám sát thông tin chi tiết, pipeline phát hiện mối đe doạ và bảo mật chuỗi cung ứng
  - **Danh mục thực hiện**: Kiểm soát bảo mật bắt buộc và khuyến nghị rõ ràng với các lợi ích hệ sinh thái bảo mật của Microsoft

### Liên kết chất lượng và tiêu chuẩn tài liệu
- **Tham chiếu đặc tả**: Cập nhật mọi tham chiếu tới Đặc tả MCP 2025-06-18 hiện tại
- **Hệ sinh thái an ninh Microsoft**: Tăng cường hướng dẫn tích hợp trong tất cả các tài liệu bảo mật
- **Ứng dụng thực tế**: Thêm các ví dụ mã chi tiết trong.NET, Java, và Python với các mẫu doanh nghiệp
- **Tổ chức tài nguyên**: Phân loại toàn diện tài liệu chính thức, tiêu chuẩn an ninh và hướng dẫn thực hiện
- **Chỉ thị trực quan**: Đánh dấu rõ ràng các yêu cầu bắt buộc so với các thực hành được khuyến nghị


#### Khái niệm lõi (01-CoreConcepts/) - Hiện đại hóa hoàn toàn
- **Cập nhật phiên bản giao thức**: Cập nhật lên MCP Specification 2025-06-18 với phiên bản dựa trên ngày tháng (YYYY-MM-DD format)
- **Mịn hoá kiến trúc**: Mô tả nâng cao của server, client, và server để phản ánh các mẫu kiến trúc MCP hiện tại
  - Máy bây giờ được định nghĩa rõ ràng là ứng dụng AI điều phối nhiều kết nối client MCP
  - Client được mô tả như là các kết nối giao thức duy trì các mối quan hệ server một-một
  - Server được tăng cường với các kịch bản triển khai cục bộ và từ xa
- **Tái cấu trúc nguyên thủy**: Đại tu hoàn toàn các server và client gốc
  - Điều có sẵn server: Tài nguyên (nguồn dữ liệu), Thử thách (mẫu), Công cụ (các hàm có thể thực hiện) với giải thích chi tiết và ví dụ
  - Điều có sẵn của khách: Sampling (các từ hoàn thành LLM), Tạo (đầu vào của người dùng), Ghi nhật ký (debugging/monitoring)
  - Cập nhật với các mẫu phương pháp hiện hành (`*/list`), truy xuất (`*/get`), và thực thi (`*/call`)
- **Kiến trúc giao thức**: Giới thiệu mô hình kiến trúc 2 lớp
  - Lớp dữ liệu: nền tảng JSON-RPC 2.0 với quản lý vòng đời và nguyên thuỷ
  - Tầng vận chuyển: STDIO (cục bộ) và Streamable HTTP với cơ chế vận chuyển SSE (từ xa)
- **Khung bảo mật**: Nguyên tắc bảo mật toàn diện bao gồm sự đồng ý rõ ràng của người dùng, bảo vệ quyền riêng tư dữ liệu, an toàn thực thi công cụ, bảo mật lớp vận chuyển
- **CÁC MÔ HÌNH TRONG LIÊN QUA**: Thông điệp giao thức đã cập nhật để hiển thị các luồng khởi tạo, khám phá, thực thi và thông báo
- **Ví dụ về mã**: Các ví dụ đa ngôn ngữ thay đổi trạng thái (.NET, Java, Python, JavaScript) để phản ánh các mẫu SDK MCP hiện tại

#### An ninh (02-An ninh/) - Đại tu an ninh toàn diện  
- **Hường dẫn tiêu chuẩn**: Xếp hàng đầy đủ với các yêu cầu bảo mật theo Đặc tả kỹ thuật 2025-06-18
- **Tiến hóa xác thực**: Ghi nhật ký tiến hóa từ các server OAuth tùy chỉnh đến các ủy quyền cung cấp nhận dạng bên ngoài (Microsoft Entra ID)
- **Phân tích mối đe dọa đặc trưng cho AI**: Tăng cường độ bao phủ của các vector tấn công AI hiện đại
  - Kịch bản tấn công tiêm nhanh chi tiết với ví dụ trong thế giới thực
  - Cơ chế ngộ độc công cụ và mô hình tấn công "thuốc kéo"
  - Trình bày ngộ độc cửa sổ và tấn công nhầm lẫn mô hình
- **Giải pháp bảo mật AI của Microsoft**: Bao phủ toàn diện hệ sinh thái bảo mật Microsoft
  - AI Prompt Shields với kỹ thuật phát hiện tiên tiến, chiếu sáng và phân định
  - Các mô hình tích hợp an toàn nội dung Azure
  - Bảo mật nâng cao GitHub để bảo vệ chuỗi cung ứng
- **Giảm thiểu mối đe doạ tiên tiến**: Chi tiết về kiểm soát an ninh đối với
  - Chiếm phiên chạy với các kịch bản tấn công MCP riêng và yêu cầu mã hóa phiên chạy
  - Gặp vấn đề phó lộn xộn trong kịch bản ủy nhiệm MCP với yêu cầu đồng ý rõ ràng
  - Tiền mặt đi qua các lỗ hổng với các điều khiển xác thực bắt buộc
- **An ninh chuỗi cung ứng**: Phạm vi bao phủ chuỗi cung ứng AI mở rộng bao gồm các mô hình nền tảng, dịch vụ nhúng, nhà cung cấp ngữ cảnh và API bên thứ ba
- **An ninh nền tảng**: Tăng cường tích hợp với các mô hình bảo mật doanh nghiệp bao gồm kiến trúc không tin tưởng và hệ sinh thái bảo mật của Microsoft
- **Tổ chức tài nguyên**: Phân loại các liên kết tài nguyên toàn diện theo loại (Official Docs, Standards, Research, Microsoft Solutions, Implementation Guides)

### Cải tiến chất lượng tài liệu
- **Mục tiêu học tập có cấu trúc**: Tăng cường các mục tiêu học tập với các kết quả cụ thể, có thể thực hiện được
- **Tham chiếu chéo**: Thêm liên kết giữa các chủ đề về bảo mật và khái niệm cốt lõi có liên quan
- **Thông tin hiện thời**: Cập nhật tất cả các tham chiếu ngày tháng và các liên kết đặc tả tới các tiêu chuẩn hiện hành
- **Hướng dẫn thực hiện**: Các hướng dẫn thực hiện cụ thể, có thể thực hiện được đã được thêm vào xuyên suốt cả hai phần

## Ngày 16 tháng 7 năm 2025

### Cải tiến đọc và di chuyển
- Thiết kế lại hoàn toàn mục tiêu chương trình giảng dạy trong README.md
- Đã thay thẻ `<details>` bằng định dạng bảng dễ tiếp cận hơn
- Tạo tùy chọn bố trí thay thế trong thư mục " alternative_layouts " mới
- Các ví dụ điều hướng dựa trên thẻ, kiểu tab và kiểu accordion đã thêm
- Phần cấu trúc kho đã cập nhật để bao gồm tất cả các tệp mới nhất
- Tăng cường phần "How to Use This Curriculum" với các khuyến nghị rõ ràng
- Đã cập nhật các liên kết đặc tả MCP để chỉ tới các URL đúng
- Thêm phần Ngữ cảnh Kỹ thuật (5.14) vào cấu trúc chương trình giảng dạy

### Cập nhật hướng dẫn học tập
- Sửa đổi hoàn toàn hướng dẫn nghiên cứu để phù hợp với cấu trúc kho hiện tại
- Thêm mục mới cho các client và công cụ MCP, và server MCP phổ biến
- Cập nhật bản đồ Chương trình giảng dạy trực quan để phản ánh chính xác tất cả các chủ đề
- Mô tả nâng cao của các chủ đề nâng cao để bao quát tất cả các lĩnh vực chuyên ngành
- Cập nhật các nghiên cứu tình huống để phản ánh các ví dụ thực tế
- Đã thêm bản ghi thay đổi toàn diện này

### Cộng đồng đóng góp (06-Cộng đồng đóng góp/)
- Đã thêm thông tin chi tiết về server MCP để tạo ảnh
- Đã thêm phần toàn diện về việc sử dụng Claude trong VSCode
- Đã thêm hướng dẫn thiết lập và sử dụng client thiết bị cuối Cline
- Phần client MCP đã cập nhật để bao gồm mọi tùy chọn client phổ biến
- Tăng cường ví dụ đóng góp với các mã mẫu chính xác hơn

### Chủ đề Nâng cao (05-AdvancedTopics/)
- Có tổ chức mọi thư mục chủ đề chuyên dụng với tên nhất quán
- Các tài liệu kỹ thuật ngữ cảnh và ví dụ được thêm vào
- Tài liệu tích hợp tác nhân đúc đã thêm
- Tài liệu tích hợp bảo mật ID Entra nâng cao

## Ngày 11 tháng 6 năm 2025

### Tạo ban đầu
- Phiên bản đầu tiên của chương trình học MCP cho Beginners
- Tạo cấu trúc cơ bản cho tất cả 10 phần chính
- Đã thực hiện sơ đồ trình bày trực quan để điều hướng
- Đã thêm các dự án mẫu ban đầu bằng nhiều ngôn ngữ lập trình

### Đang bắt đầu (03-Nhận-đẩy/)
- Tạo các ví dụ triển khai server đầu tiên
- Đã thêm hướng dẫn phát triển cho client
- Đầy đủ các chỉ lệnh tích hợp client LLM
- Tài liệu tích hợp VS Code đã thêm
- Thực hiện các ví dụ server sự kiện gửi server (SSE)

### Khái niệm lõi (01-Khái niệm lõi/)
- Đã thêm giải thích chi tiết về kiến trúc server khách
- Đã tạo tài liệu hướng dẫn về các thành phần giao thức chính
- Các mẫu tin nhắn được vẽ trong MCP

## Ngày 23 tháng 5 năm 2025

### Cấu trúc kho lưu
- Đã khởi tạo kho lưu với cấu trúc thư mục cơ bản
- Tạo tệp README cho mỗi phần chính
- Thiết lập cơ sở hạ tầng dịch thuật
- Tài sản ảnh và sơ đồ đã thêm

### Tài liệu
- Tạo README.md ban đầu với tổng quan chương trình học
- Đã thêm CODE_OF_CONDUCT.md và SECURITY.md
- Thiết lập SUPPORT.md với hướng dẫn để nhận trợ giúp
- Tạo cấu trúc hướng dẫn nghiên cứu sơ bộ

## Ngày 15 tháng 4 năm 2025

### Quy hoạch và khuôn khổ
- Lập kế hoạch ban đầu cho chương trình MCP cho người mới bắt đầu
- Mục tiêu học tập xác định và đối tượng mục tiêu
- Cấu trúc 10 phần của chương trình đào tạo
- Phát triển khung khái niệm cho các ví dụ và nghiên cứu trường hợp
- Tạo các ví dụ nguyên mẫu ban đầu cho các khái niệm chính
