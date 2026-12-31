<!-- markdownlint-configure-file { "MD013": { "tables": false } } -->

# Báo cáo khắc phục chương trình đào tạo MCP

## Kết luận và phạm vi

**Trạng thái được làm mới vào ngày 3 tháng 12 năm 2026, so với `main` tại `5fea3b7f8d0919dd089a52c916daa0c89d44602c`.** Các PR di chuyển được mô tả dưới đây (# 1277 đến # 1302) và các PR hành trình bắt đầu (# 1318 đến # 1332) được sáp nhập vào `main`; không có PR nào khác được mở khi tình trạng này được kiểm tra. Các ví dụ của bên thứ nhất nhắm vào MCP `2026-07-28`, với bằng chứng thực hiện ngoại tuyến tự nhiên cho phạm vi bên dưới. Đây là **không phải là một giải phóng mặt bằng bảo mật hoặc chứng nhận của mỗi SDK, triển khai, tích hợp bên ngoài, hoặc đoạn trích tài liệu**.

Cuộc kiểm toán ban đầu bắt đầu tại `216c2875c2d0a25e51d9d7e7b8b3ad262d34559b`. Sửa đổi kiểm chứng nguồn kết hợp là `a76d99d1aab0efa8b4cfeb7089c8808d2970fd81`. Bằng chứng theo mô đun dưới đây được ghi lại so với các sửa đổi trước khi giao dịch và là **lịch sử**; bằng chứng lưu trữ hiện tại là [CI, cập nhật phạm vi phủ sóng và tái tạo](#ci-update-coverage-and-reproduction). Báo cáo này thay thế các tuyên bố về tình trạng di chuyển trong ngày [kiểm toán lịch sử](AUDIT_REPORT.md); nó không viết lại kết quả ban đầu của kiểm toán đó.

Các mô-đun **00 đến 12** được bao phủ. `translations/` và `translated_images/` được tạo ra không được chỉnh sửa cũng không được tính là chương trình bên thứ nhất. Xuất khẩu bảo mật xác thực thô, thanh ghi cảnh báo hoàn chỉnh, bằng chứng bảo mật nguồn và nhật ký lệnh chi tiết vẫn nằm trong các tạo tác phiên bị hạn chế, không phải kho mã công cộng này.

## Đường cơ sở chính thức

Các nguồn release/specification chính thức đã được kiểm tra vào ngày 2-3 tháng 12 năm 2026. Lịch sử phát hành đặc tả hoàn chỉnh không chứa bản sửa đổi ổn định mới hơn hoặc RC mới hơn. `2026-07-28-RC` cũ hơn không phải là bản sửa đổi cuối cùng.

| Thành phần                            | Mục tiêu quan sát được                                          | Bằng chứng chính thức                                                                          |
| ------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| MCP                                  | `2026-07-28`, cuối cùng                                      | [Đặc tả][spec], [phát hành][spec-release], [bản ghi thay đổi][spec-changelog]                |
| SDK Python                           | `mcp==2.3.0`                                             | [Bấm máy][python-release]                                                                  |
| SDK TypeScript                       | Mô-đun client/server/core `2.4.0`; Nút điều khiển `2.1.2` | [Bấm máy][typescript-release]                                                              |
| Gói TypeScript nguyên khối thừa tự | `@modelcontextprotocol/sdk` phát hành `1.32.2`             | [Bấm máy][legacy-typescript-release]; không phải là một SDK `2.4.0` nguyên khối                         |
| C # SDK                               | `ModelContextProtocol` `2.4.0`                           | [Bấm máy][csharp-release]                                                                  |
| Java SDK / Spring AI                 | `2.2.0` / `2.1.0`                                        | [Java][java-release], [Spring AI][spring-release]                                          |
| Rust SDK                             | `rmcp` `3.12.1`                                          | [Bấm máy][rust-release]                                                                    |
| Go                                   | Không thể áp dụng                                           | Không có nguồn Go đã theo dõi hay `go.mod` trong phạm vi                                                  |
| MCP Inspector                        | Phát hành nguồn chính thức `2.17.0`                         | [Bấm máy][inspector-release]; thực hiện nguồn, không phải cài đặt npm-artifact thành công |
| An ninh / uỷ quyền             | Bản sửa đổi `2026-07-28`                                    | [Hướng dẫn bảo mật][security-spec], [phân quyền][authorization-spec]                    |

Các chuỗi công cụ được kiểm thử là Node `26.14.0`, CPython `3.13.17`,.NET SDK `10.0.404` / môi trường chạy `10.0.15`, Temurin `25.0.5.1+2`, Maven `3.9.16` và Rust `1.100.1`. Đây là **phiên bản đã thử**, không phải bằng chứng cho thấy mọi công việc trong môi trường chạy tối thiểu được khai báo. Các công cụ và môi trường được cách ly; không thay đổi môi trường chạy toàn cục, thông tin xác thực, cài đặt bảo mật hoặc xác nhận chứng chỉ.

<a id="historical-security-alert-snapshot-and-local-applicability"></a>

## Bảo mật lịch sử-ảnh chụp nhanh được cảnh báo và khả năng áp dụng cục bộ

> **Mốc đối chiếu trong quá khứ.** Dữ liệu trong phần này được thu thập từ khoảng 02:00 đến 02:32 UTC ngày 3 tháng 12 năm 2026, trước khi hợp nhất các PR chuyển đổi. Báo cáo chưa truy vấn lại tình trạng cảnh báo hiện tại. Việc hợp nhất thay đổi chưa đủ để kết luận GitHub đã đóng cảnh báo nào. Người bảo trì có quyền truy cập nên xem thẻ Security và chạy lại các truy vấn phân trang (xem [phần việc còn lại của người vận hành](#documentation-and-remaining-operator-work)).

Bộ sưu tập API được đánh số cuối cùng trên **Ngày 3 tháng 12 năm 2026, khoảng 02:00 UTC**, ban đầu trả về cùng **185 ID hồ sơ** như bộ sưu tập ban đầu. Tất cả các trang đều được thu thập. Quan trọng là, endpoint được hỏi với `state=open` bao gồm **một kỷ lục đã được đánh dấu cố định vào ngày 23 tháng 10**. Một câu hỏi lặp đi lặp lại độc lập đã xác nhận sự khác biệt này. Đếm các trạng thái ghi nhớ thực tế cho **184 cảnh báo mở**, không phải 185. Xuất lịch sử được giữ lại mà không âm thầm xóa hồ sơ cố định. Một truy vấn cuối cùng tại **02:32 UTC** trả về **182 bản ghi mở cộng với bản ghi đã được cố định**. Đọc API riêng lẻ trực tiếp xác nhận hai hồ sơ quan trọng cũ cơ bản khác đã được cố định lúc 02: 28 UTC. Không có đóng cửa được quy cho các PR di chuyển, vẫn còn chưa bị nhấn chìm vào thời điểm đó.

| Độ & nặng  | Mở trước | Mở cuối cùng | Mới nằm ngoài phạm vi gốc cục bộ | Các tiêu chuẩn-giá trị cơ bản cố định trong quá trình kiểm toán | Vẫn còn trong phạm vi gốc cục bộ |
| --------- | -----------: | ---------: | -----------------------------------: | --------------------------------: | ------------------------------: |
| Tới hạn  |           21 |         19 |                                   19 |                                 2 |                               0 |
| Cao      |           45 |         45 |                                   45 |                                 0 |                               0 |
| Vừa    |           96 |         96 |                                   96 |                                 0 |                               0 |
| Thấp       |           22 |         22 |                                   22 |                                 0 |                               0 |
| **Tổng** |      **184** |    **182** |                              **182** |                             **2** |                           **0** |

Đây là **số đếm cảnh báo-khiến**, không phải là những tư vấn duy nhất hoặc các con đường khai thác đã được chứng minh. Tối đối so sánh phạm vi cung cấp của mỗi tư vấn với các tệp khoá tích hợp gốc và cam kết:

- Các thể hiện **75** đã giữ lại các gói bên ngoài phạm vi ban đầu của chúng.
- Các trường hợp **98** có các gói không có mặt trên cây phụ thuộc tái sinh.
- Các trường hợp **9** liên quan đến việc loại bỏ các biểu thức phụ thuộc đi kèm đã lỗi thời.
- **2 mục ghi mở đầu tiên** đã rõ ràng trong đường cơ sở và được GitHub cố định trong quá trình chụp nhanh.
- **1 bản ghi cố định bổ sung** cũng đã rõ ràng trong đường cơ sở.

Sự vắng mặt không phải là kết quả kiểm tra: bằng chứng của chương trình thay thế được ghi lại riêng biệt. Một so sánh phạm vi cục bộ không phải là một lần quét toàn bộ thông tin, một lần cảnh báo bỏ việc, hay đóng GitHub. Các số đếm Push-banner phù hợp với các trạng thái mở thực tế tương ứng, chứ không phải các số đếm hàng trả về chưa được lọc.

| Nguồn hoặc thiết lập                  | Kết quả quan sát (chụp ảnh)                   | Hành động còn lại                                                                          |
| ---------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Dependabot mở / bãi bỏ        | `182` / `0`; một bản ghi cố định thêm được trả về | Chạy lại truy vấn đã sắp xếp và kiểm tra trạng thái bây giờ mà các PR được hợp nhất                  |
| Cảnh báo mở quét mã          | `0`                                          | Đừng suy luận cấu hình trình quét hoàn chỉnh từ danh sách trống                            |
| Kho thư điện tử              | `0`                                          | Không phải là bằng chứng về sự vắng mặt của các khuyết tật không được tiết lộ                                               |
| Cảnh báo quét bí mật             | **UNVERIFIED**, HTTP `404`                   | Quản trị viên phải phân biệt truy cập không sẵn có với việc quét bị tắt                  |
| PR phụ thuộc vào Open dependabot       | `0`                                          | Các PR khắc phục được chuẩn bị thủ công, không phải là PR bot                                   |
| Cấu hình cài đặt mặc định CodeQL | **UNVERIFIED**, HTTP `403`                   | Quản trị viên phải kiểm tra các thiết lập hiệu quả                                             |
| Cập nhật / cảnh báo bảo mật thiết lập | **UNVERIFIED**, HTTP `404`                   | Không thay đổi thiết lập nào                                                                  |
| Báo cáo riêng                  | API trả về `enabled: false`                | Theo [SECURITY.md](SECURITY.md) và MSRC; đừng bật một thay thế mà không được chấp thuận |

**Sổ đăng ký báo động 185 hàng** riêng giữ lại tất cả 182 hồ sơ đã được mở tại ảnh chụp và ba hồ sơ cố định cơ sở cũ. Nó bao gồm source/ID, GHSA/CVE, CVSS, package/ecosystem, biểu thị và đường cơ sở, mẫu, phạm vi ảnh hưởng, phiên bản vá đầu tiên, mối quan hệ phụ thuộc, trạng thái bot-PR, tuổi UTC, phiên bản baseline/current, trạng thái GitHub, nhóm sửa chữa và bố trí. Thiếu dữ liệu API là **UNVERIFIED**. Ba mục cơ sở cũ không được ghi nhận cho những thay đổi này và không bị loại bỏ. Không có kết thúc trực tiếp nào được ghi nhận cho công việc này.

### Nhóm-hồi phục quan hệ phụ thuộc

Tất cả tám PR dưới đây đã được sáp nhập vào `main` vào ngày 3 tháng 12 năm 2026.

| Phạm vi                     | Các trường hợp gốc mới được giải quyết | PR bảo mật     | Di chuyển hiện thời |
| ------------------------- | ---------------------------------: | --------------- | ----------------- |
| Mô-đun 02                 |                                 14 | [#1278][pr1278] | [#1284][pr1284]   |
| Mô-đun 03, bao gồm Rust |                                156 | [#1279][pr1279] | [#1289][pr1289]   |
| Mô-đun 04                 |                                  3 | [#1282][pr1282] | [#1301][pr1301]   |
| Mô-đun 10                 |                                  9 | [#1277][pr1277] | [#1290][pr1290]   |

Việc di chuyển hoàn toàn mô-đun 04 (# 1301) thay thế cho cập nhật phụ thuộc di sản tối thiểu (# 1282); cả hai đều được hợp nhất. Số lượng trường hợp là sự đối chiếu phạm vi ban đầu được ghi lại trong ảnh chụp ở trên và không phải là số lượng cảnh báo hiện tại.

## Di chuyển và theo dõi hành quyết bản địa

Tất cả các PR trong bảng này được hợp nhất vào `main` (3/12/2026). Bằng chứng cục bộ được ghi lại trên mỗi nguồn trước khi hòa giải của PR, chứ không phải trên `main`; lần chạy được lưu trữ sau đó trên `main` được mô tả theo [CI, cập nhật phạm vi phủ sóng và tái tạo](#ci-update-coverage-and-reproduction). **PASS** có nghĩa là kiểm tra cục bộ được đặt tên được truyền qua nguồn được ghi lại của nó. Nhà cung cấp giả vờ thực hiện tích hợp SDK mà không chứng minh quyền truy cập trực tiếp của nhà cung cấp. Không được thêm các bộ chia sẻ và kiểm tra native/Inspector chồng chéo vào nhau để tính số lượng ứng dụng độc lập.

| Mô-đun | Hành động và bằng chứng                                                                                                                                                                                                                   | PR đã nhập       | Giới hạn rõ ràng                                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 00     | Sửa chữa các vai trò host/client/model, khám phá, MRTR, liên đoàn và tuyên bố kiểm soát dữ liệu; bốn tham chiếu cục bộ và duyệt qua xơ Markdown đã được duyệt                                                                                           | [#1293][pr1293] | Ba sơ đồ đã xem lại nguồn, không hiển thị                                                                                  |
| 01     | Thay thế các API bốn ngôn ngữ fabricated/obsolete; Biên dịch C #/Java, Python/JS load/syntax pass; 36 sàn giao dịch real-wire bị chặn; kiểm tra giản đồ JSON cuối cùng                                                                                | [#1302][pr1302] | Thử nghiệm riêng các ví dụ trực tiếp; chưa chứng nhận hợp chuẩn toàn phần ngược dòng                                                    |
| 02     | Bài học OAuth/security hiện tại và mẫu SDK chính thức được bảo vệ; sạch npm install/build, 21 bài kiểm thử, các lời gọi Inspector list/two được bảo vệ riêng biệt                                                                                      | [#1284][pr1284] | Chưa xác thực việc tích hợp Browser/provider/CIMD/cloud và làm mới lời khuyên cuối cùng                                          |
| 03     | Tất cả 14 npm root restore; 13 builds cộng với cú pháp JS, sáu suite tập trung và 14 central protocol checks; seven.NET builds/shared smoke; six Java roots/19 tests; six Rust native groups; 46 Python checks                              | [#1289][pr1289] | Một thời hạn khởi chạy con Python đã xảy ra; chạy lại hoàn toàn không thay đổi được thông qua; Live models/identity/editor/deployment chưa được xác minh |
| 04     | JS/TS bốn kiểm thử giao thức thực; Python/pagination năm kiểm thử và cả hai client được ghi nhận; khói HTTP độc lập.NET và được quản lý bằng Aspire; Java ba kiểm thử và kiểm tra sạch; tám hoạt động của Inspector                                | [#1301][pr1301] | Dữ liệu hoàn chỉnh được mô phỏng một cách rõ ràng; triển khai đám mây và làm tươi npm-audit cuối cùng chưa được xác minh                              |
| 05     | Đã thay thế các kênh backchannel cũ bằng các luồng hiện tại rõ ràng, các lời gọi thuộc sở hữu của nhà cung cấp và các ví dụ thực thi; 31 kiểm tra Python, bốn kiểm tra Java, kiểm tra ngoại tuyến sổ tay và năm hoạt động Inspector                                      | [#1285][pr1285] | Chưa kiểm tra quét Live Azure/Foundry/search/brokers/quality và NVD                                                             |
| 06     | Thay thế các API standard-library/contribution phát minh bằng server CSV thực bị chặn; sáu bài kiểm thử, client có tài liệu và thẻ gọi list/filter của Inspector                                                                                   | [#1296][pr1296] | Không có quyền truy cập URL/file; xuất bản và các nền tảng khác chưa được xác minh                                                                 |
| 07     | Đã thay thế các yêu cầu APIs/statistics/compliance không được hỗ trợ bằng ba kịch bản tổng hợp, có cơ sở nguồn; chín kiểm thử, client và Inspector list/decimal-loss                                                                  | [#1298][pr1298] | Không có tính hợp lệ lâm sàng hay yêu cầu sống EHR/finance/provider; chưa xác minh hỗ trợ sửa đổi server bên ngoài                          |
| 08     | Thay thế mã giả không hoàn chỉnh bằng tra cứu tài liệu hiện tại và quy trình làm việc của client; bảy kiểm thử mới, sáu kiểm thử SQLite-sidecar được giữ lại và thẻ gọi Inspector list/lookup                                                               | [#1297][pr1297] | Sidecar là một trình trợ giúp Python thông thường, không phải là một endpoint MCP                                                                     |
| 09     | Trình chặn Chainlit/Semantic Kernel `mcp<2` đã gỡ bỏ; CLI học-kế hoạch stdio/HTTP mặc định và bị chặn hiện tại; 11 kiểm tra, biên dịch và thông qua các lệnh không được gửi                                                           | [#1286][pr1286] | Endpoint Tìm kiếm chung từ chối khám phá hiện đại; tùy chọn khả năng tương tác rõ ràng với legacy là riêng biệt                        |
| 10     | Các bài thực hành SDK hiện tại thống nhất và loại bỏ cây Inspector đi kèm lỗi thời; 17 kiểm thử trong môi trường pip khóa băm và uv đông lạnh; listener thực, Chromium, Git tạm thời và khởi chạy trình soạn thảo bị bắt; CLI và chứng minh GUI Inspector thực tế | [#1290][pr1290] | Suy luận trực tiếp, giao diện người dùng Toolkit/Copilot xác thực, bản sao bên ngoài và trình soạn thảo GUI thực tế chưa được xác minh                             |
| 11     | Đã thêm một ứng dụng database/RAG kinh điển cho 13 bài học; 39 bài kiểm thử vượt qua, một cơ sở dữ liệu sống bỏ qua; hồi quy khám phá thực tế và kiểm tra công cụ Inspector                                                                                 | [#1283][pr1283] | Live PostgreSQL/RLS, đồng nhất, nhúng, triển khai và tải chưa được xác minh                                                     |
| 12     | Thiết lập công cụ được sửa chữa và ranh giới compatibility/security; điểm đến cục bộ và bên ngoài vượt qua; máy tính hiện có và kiểm tra hiện đại thô vượt qua                                                                                   | [#1288][pr1288] | Chưa thực hiện bước UI/OAuth/cloud ứng dụng hiện thời                                                                                 |

Kho hàng hiện tại bị hạn chế bổ sung cho 77 gốc ứng cử viên ban đầu bằng các bộ chia sẻ mới được giới thiệu và các ví dụ thay thế. Nó ghi lại các phụ thuộc được khai báo riêng biệt với môi trường chạy được kiểm tra và hành vi dây được quan sát. Các bài học tài liệu, gốc tổng hợp, sổ tay, người trợ giúp, client và các bó khởi động bị loại bỏ không được báo cáo là server chạy độc lập. Các khai báo SDK và các tệp khóa hiện tại được giữ lại để tái lập bằng chứng gốc đã ghi lại, không phải là đảm bảo tương thích lâu dài. Ràng buộc `mcp<2` cũ của Mô-đun 09 mặc định đã bị gỡ bỏ. Không có khai báo được giữ lại để sửa chữa cho phạm vi cảnh báo ban đầu; kết luận đó không thay thế cho các quét tư vấn mới bị chặn. Hàng tồn kho quyết định pin riêng biệt các tuyên bố SDK thực tế với các truy vấn tìm kiếm rộng về tên hoặc thuộc tính của dự án.

## Thay đổi giao thức và hướng dẫn an ninh

| Yêu cầu             | Đã thực hiện hoặc thực hiện                                                                                                             | Giới hạn                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Lõi không lưu trạng thái          | Khám phá thật; yêu cầu `_meta`, nhận diện server, kết quả hoàn tất; không có phần đầu handshake/session cũ trong các đường dẫn hiện đại đã thử        | Không phải bộ thích hợp SDK ngược dòng đầy đủ                                                            |
| Kênh truyền               | Tiêu chuẩn gốc và Streamable HTTP clients/servers; kiểm tra HTTP routing/result hiện đại                                                  | Proxy sản xuất, trình duyệt, triển khai và chính sách nguồn gốc cần xác nhận môi trường cụ thể              |
| MRTR                    | Tích hợp resolution/provider đầu vào thực tế của client, các câu trả lời được đánh máy và trạng thái bảo vệ trong các mẫu áp dụng                 | Liêm chính không phải là tiêu dùng đơn lẻ hoặc hiệu ứng không ổn định; phát lại chính xác có thẩm quyền có thể lặp lại một hiệu ứng |
| Bằng chứng khám phá      | Client Python gửi phát hiện một cách rõ ràng, xác thực `DiscoverResult`, sau đó chấp nhận nó                                                   | Chỉ riêng chế độ cưỡng bức `discover()` cũng có thể trả về dữ liệu bộ nhớ tạm tổng hợp, và không phải là chứng minh bằng dây                       |
| Ứng xử Result/cache   | Kiểm tra thô bao gồm các trường `resultType`, vùng nhớ tạm, nhận dạng server, liệt kê tất định và các đầu vào invalid/missing trong các bộ có tên       | Chuẩn hóa Inspector không phải là bằng chứng cho mọi trường thô                                                 |
| Trang trí              | Danh mục 12 nguồn bất biến, trang bốn mục, xác thực con trỏ, mục có thể đọc và lỗi con trỏ stale/invalid                  | Không có tuyên bố về ngữ nghĩa chụp nhanh đa người viết sản xuất                                                      |
| Các tính năng được khuyến cáo ngừng sử dụng     | Phân biệt Sampling/Roots/Logging, thay thế hiện tại, opt-in subscriptions/progress và nhãn mở rộng nhiệm vụ                | Không có yêu cầu rằng mọi phần mở rộng tùy chọn đã được triển khai hay thực hiện                                            |
| OAuth và uỷ quyền | Trách nhiệm của resource-server so với client/provider, kiểm tra audience/issuer/scope, không có thông báo qua thẻ bài, hướng dẫn CIMD/PKCE/SSRF | Tích hợp nhà phát hành tương tác và điều khiển đa nhiệm sản xuất chưa được xác minh                              |
| Niềm tin và tác dụng phụ  | Quyền truy cập giới hạn người gọi, đầu vào bị giới hạn, đặc quyền tối thiểu, nội dung công cụ không đáng tin cậy và hướng dẫn hoà giải                      | Không có yêu cầu chung chung mà xử lý, chú thích hoặc bộ lọc nội dung thực thi ủy quyền                         |

Một tìm kiếm mẫu cũ nguồn theo dõi tạo ra các kết quả **19**, được phân loại thay vì loại bỏ mù quáng: bốn lời gọi người xây dựng C # stdio hợp lệ, sáu khẳng định rằng các tiêu đề phiên không có, một khẳng định phương pháp Sampling MRTR nhúng, một khởi tạo bộ tạo khóa RSA và bảy uses/tests của lớp SDK `ClientSession`. Những điều này không thiết lập hành vi dây kế thừa. So sánh lịch sử, chế độ tương thích bên ngoài rõ ràng, bí danh CLI và giải thích tính năng đã lỗi thời vẫn được cố tình dán nhãn.

Một đánh giá tĩnh độc lập tập trung về ranh giới niềm tin sản xuất đã thay đổi đã báo cáo **không có lỗ hổng nguồn tin cậy cao mới trong phạm vi đã xem xét của nó**. Nó không phải là đánh giá bảo mật chính thức, toàn bộ đường cơ sở, môi trường chạy, phụ thuộc, triển khai hoặc đánh giá bảo mật. Bằng chứng bị hạn chế vẫn giữ các giới hạn trường hợp cạnh của SDK; không có phát hiện nhạy cảm nào được công bố dưới dạng tư vấn công khai.

## Bằng chứng máy quét và khoảng trống

| Kiểm tra                           | Bằng chứng hiện tại                                                                                                              | Trình độ chuyên môn                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Phạm vi cảnh báo GitHub gốc    | Tất cả 185 ID gốc được đối chiếu tại ảnh chụp nhanh ngày 3 tháng 12: 182 mở và ba cơ sở cũ cố định; 182 mới được rõ ràng tại địa phương       | Lịch sử, không phải trạng thái cảnh báo hiện tại; không bao phủ giám sát mới hoặc đóng cửa trực tiếp ghi nhận cho công việc này         |
| kiểm tra npm                      | Một số kiểm tra đã được kiểm tra đã được thông qua; nhiều lần chỉnh sửa cuối cùng đã trả về HTTP `429`; các lỗi TLS endpoint trực tiếp được bảo tồn            | **UNVERIFIED** gặp lỗi; đồ thị chỉ-bảo-trật-trước đây không phải là kết quả kiểm tra di trú-hiện-đại             |
| NuGet                           | Mười hai lần quét dự án đã báo cáo không có lỗ hổng đã biết trong các kiểm tra của người sở hữu đã biên dịch                                           | Không phải là bằng chứng về mọi tính năng bảo mật ứng dụng                                                                        |
| Hàng hóa                           | Sáu kiểm tra tự động được thông qua sau khi khắc phục; cảnh báo bảo trì thông tin được giữ lại                                       | Các kết quả tư vấn và số lượng cảnh báo GitHub là các biện pháp khác nhau                                     |
| Kiểm tra quan hệ phụ thuộc Java           | Truy cập NVD database/API không đầy đủ                                                                                            | **UNVERIFIED**, không quét sạch                                                                             |
| Python                          | Bằng chứng kiểm tra gốc trước đó được giữ lại; môi trường ghim mới phục hồi và vượt qua `pip check`                                  | Tính nhất quán quan hệ phụ thuộc không phải là quét lỗ hổng; kết quả trước không chứng nhận mọi môi trường cuối cùng |
| Kiểm tra xây dựng nguồn tùy chọn | Mô-đun 10 đã ghi đè rõ ràng: kiểm tra root, web và launcher trả về số không; việc làm mới tiểu dự án CLI riêng lẻ gặp lỗi `429` / TLS | Phát hành nguồn, xuất bản npm, CLI, GUI và kiểm tra toàn bộ cây là những yêu cầu riêng biệt                           |
| CodeQL                          | Module 03 PR kiểm tra đã vượt qua năm phân tích ngôn ngữ; [`main` chạy tại `5fea3b7`][main-codeql] đã vượt qua tất cả sáu (hành động bổ sung)   | Các chạy được quan sát không phải là bằng chứng cấu hình toàn kho mã; thiết lập cài đặt mặc định là **UNVERIFIED**       |
| Bí mật                         | Quét cây làm việc đã biên tập cuối cùng tìm thấy một không thay đổi, bài thực hành JWT hết hạn; không có giấy xác nhận trực tiếp; API không thể truy cập được         | Không phải là một live credential-validity hoặc hoàn toàn quét lịch sử; không quay hoặc viết lại lịch sử                      |

Inspector CLI kiểm tra sử dụng mã nguồn chính thức cam kết `2069a1a4d8c777360621f4c90c04017012bd5fae`. Việc thực thi phiên bản `2.17.0` được thiết lập từ nguồn đó. tính chẵn lẻ xuất bản npm vẫn không sẵn sàng. Mô-đun 10 tài liệu hẹp, có thể tái tạo tùy chọn-công cụ đè lên và chứng minh GUI riêng biệt; những kết quả đó không xác nhận cây CLI nguyên sơ được sử dụng ở nơi khác.

<a id="ci-update-coverage-and-reproduction"></a>

## CI, cập nhật phạm vi phủ sóng và tái tạo

[PR # 1281][pr1281] thêm xác thực tự nhiên đã lọc đường dẫn, phát hiện biểu thức, các cạnh phụ thuộc dùng chung, và độ bao phủ Dependabot. Nó được hợp nhất vào `main`.

### Bằng chứng lưu trữ hiện tại trên `main`

Tại `main` cam kết `5fea3b7f8d0919dd089a52c916daa0c89d44602c`, bao gồm tất cả các hành trình di cư và bắt đầu:

- [Chạy thẩm tra mẫu][main-ci] (sự kiện đẩy; [định nghĩa tiến trình công việc](../../.github/workflows/samples-ci.yml)) **thành công: 29/29 việc làm được thông qua**. Chúng bao gồm công việc chọn cộng với **28 đơn vị thi hành bản địa** (6 Cargo, 8 Maven, 3 npm, 2 NuGet và 9 pip). Không bỏ qua.
- [Chạy CodeQL][main-codeql] đã vượt qua tất cả các công việc phân tích **Chương 6**: Rust, Actions, Python, JavaScript/TypeScript, Java/Kotlin và C #. GitHub báo cáo sự kiện của nó là `dynamic`; cấu hình cài đặt mặc định hiệu quả vẫn còn
  **UNVERIFIED** (xem [bảng thiết lập](#historical-security-alert-snapshot-and-local-applicability)).
- Một chạy lại cục bộ tại cùng một commit đã vượt qua hồi quy cơ sở hạ tầng **50** (ảnh chụp nhanh trước đó dưới đây được ghi lại 49) Báo cáo lựa chọn đầy đủ một lần nữa phát hiện ra các mục **71** ecosystem/directory bao gồm các tệp danh sách theo dõi **99** và khóa, các đơn vị thực thi **28** và các thành viên **43** được bao phủ bởi một bộ chia sẻ.

Những hành trình bắt đầu sau này chủ yếu là tài liệu, nhưng bốn trong số chúng (# 1323, # 1325, # 1339 và # 1332) cũng thay đổi sổ tay, mã hoặc kiểm tra, và PR # 1331 thay đổi đăng ký mẫu. Những thay đổi ngày tháng của người theo dõi mô-đun bằng chứng trước chuyến đi; cuộc chạy được tổ chức thành công trên `main` bao gồm chúng. Việc chạy đó không thiết lập quyền truy cập nhà cung cấp trực tiếp, công cụ đồ họa hoặc hành vi công nghệ hỗ trợ, bảo mật tệp thẻ bài Windows hoặc mọi ví dụ tài liệu trực tuyến. Các mô-đun 00, 01 và 12 không có đơn vị thực thi được lưu trữ; bằng chứng của chúng là các kiểm tra cục bộ và nội tuyến trước đó được ghi lại ở trên, không phải ma trận được lưu trữ.

### Bằng chứng lịch sử trước cuộc giao tranh

Tại ảnh chụp nhanh nguồn tích hợp trước đó (`a76d99d1…`):

- Các ứng viên kiểm toán ban đầu **77** vẫn giữ các phân loại rõ ràng.
- **71** phát hiện ra các mục ecosystem/directory bao gồm các danh sách theo dõi **99** và các tệp khoá.
- Các đơn vị thực thi **28** tự bao gồm chính họ và các thành viên bộ phận chia sẻ **43**; không có mục nào trong số 71 mục đó được âm thầm loại bỏ.
- Các hồi quy cơ sở hạ tầng **49** đã được thông qua, bao gồm phạm vi bảo hiểm thực tế Dependabot-YAML, định tuyến standalone-client/pagination/helper và các đường dẫn giải pháp được theo dõi.
- Kho mã tĩnh được tái tạo tìm thấy các khai báo phụ thuộc **72** và các tệp Python **96** đã phân tích cú pháp. Phân tích cú pháp không phải là thực thi chương trình.

Các số đếm sử dụng các mẫu số rõ ràng khác nhau. Một bộ chia sẻ không được lặp lại cho mỗi dự án sản xuất. Các ví dụ Markdown trực tuyến không được thực hiện bởi quy trình làm việc; Bằng chứng bốn ngôn ngữ riêng biệt của Module 01 không được thể hiện dưới dạng độ bao phủ ma trận lưu trữ.

Các mảng đối số install/build/test chính xác trên mỗi đơn vị được duy trì trong
[sổ đăng ký mẫu](../../.github/samples.json) và giải thích trong
[tài liệu người chạy](.github/scripts/README.md). Thiếu lệnh, thoát khác không và phát hiện thử trống rỗng thất bại thay vì trở thành trượt.

```powershell
python -m unittest discover -s .github/scripts -p "test_*.py" -v
python .github/scripts/samples_ci.py --full --report sample-selection.json
python .github/scripts/samples_ci.py --run 03-GettingStarted/tests/python
```

Lệnh trên tạo một báo cáo chọn cục bộ; đừng cam kết nhật ký đã tạo hay xuất khẩu đã xác thực. Biên dịch cú pháp Python không phải là một bản xây dựng đóng gói, và một bộ chọn thành công không phải là một ma trận ứng dụng thành công.

Các [lần chạy hợp nhất đầu tiên][initial-ci] gặp lỗi khi giải quyết mô-đun 04 không đúng và mô-đun trước đó còn thiếu 08/10 Một cuộc chạy thử thứ hai đã xác nhận lỗi đường-giải pháp. Nó đã được sửa trong PR # 1281, với một hồi quy thất bại trước khi sửa. Lần chạy thứ hai đã vượt qua 28 công việc khác, bao gồm cả các thay thế Mô-đun 08/10. [đã sửa chạy nguồn kết hợp][final-ci] xác nhận sửa đổi trước thời gian dịch `a76d99d1…`: **THÀNH PHẦN, 29 trong số 29 công việc đã được thông qua**. Chúng bao gồm công việc khám phá và cơ sở hạ tầng cộng với tất cả **28 đơn vị thi hành bản địa**. Không có công việc nào bị treo, bị hủy, bị lỗi hoặc bị bỏ qua khi đọc kết quả cuối cùng. Ghi chép các trường hợp kiểm thử bỏ qua, như trường hợp cơ sở dữ liệu sống, vẫn còn áp dụng được; các công việc thành công không thiết lập phạm vi tích hợp sống hoặc mọi ví dụ tài liệu trực tiếp.

### Lịch sử hợp nhất

Các mô-đun PR được chuẩn bị dưới dạng các chồng gốc và các PR độc lập, sau đó được sáp nhập vào `main` vào ngày 3 tháng 12 năm 2026. Thứ tự đánh giá trước đây được giữ lại để tham khảo:

- Ngăn xếp gốc **1287**: [#1278][pr1278] rồi [#1284][pr1284].
- Ngăn xếp gốc **1299**: [#1279][pr1279], [#1289][pr1289], sau đó [#1301][pr1301]; Bộ.NET của Mô-đun 04 sử dụng trình hỗ trợ của Mô-đu-la 03.
- Ngăn xếp gốc **1300**: [#1277][pr1277] rồi [#1290][pr1290].
- Các mô-đun PR còn lại là độc lập. Cập nhật tài liệu lịch sử gốc nằm trong [#1280][pr1280]; báo cáo này và cơ sở hạ tầng CI nằm trong
  [#1281][pr1281].

Đống base/order/head/queue Bộ bảo vệ đã được kiểm tra trước khi đăng ký và điều kiện sau chính xác được kiểm tra sau đó. Đăng ký ngăn xếp đã làm **không** tự hợp nhất PR, cho phép tự động thay đổi, loại bỏ cảnh báo, giảm bớt các nhánh của chủ sở hữu khác hoặc thay đổi cài đặt. Các lần hợp nhất tiếp theo được ghi lại trong lịch sử PR.

<a id="documentation-and-remaining-operator-work"></a>

## Tài liệu và công việc điều hành còn lại

Các tham chiếu địa phương bị thiếu và điểm đến đã nghỉ hưu đã được sửa chữa hoặc gỡ bỏ thông qua các PR mô-đun sở hữu. Các liên kết thay thế đã được kiểm tra, không được đoán. Điểm đến Access-restricted/conditional vẫn chưa được xác minh rõ ràng. Bằng chứng xơ đã được kiểm duyệt không phải là một tuyên bố sạch toàn bộ: các phát hiện định dạng được giữ lại, đáng chú ý là các dòng dài trong Mô-đun 01/02/04 và một số vật liệu tiên tiến, được tiết lộ trong các PR riêng lẻ. Một đường chuyền liên kết Markdown trước khi hòa giải hoàn chỉnh được giải quyết **818 tham chiếu cục bộ** trong **174 tài liệu**. Trong số **449 mục tiêu bên ngoài**, **441** trả về thành công; tám trang vẫn chưa được xác minh vì phản hồi của denied/conditional, thời gian chờ mạng hoặc hai trang điều hướng xã hội của GitHub trả về HTTP 404 ẩn danh. Neo, HTML thô, URL môi trường chạy và hành vi giao diện người dùng đã đăng nhập không được chứng nhận. Một bản chuyển riêng chỉ dành cho địa phương trên các tài liệu tiếng Anh khi làm mới này (bên ngoài `translations/` và `translated_images/`) tìm thấy **1.520 tham chiếu tệp cục bộ** trong **175 tài liệu** và không thực sự thiếu mục tiêu; mục được đánh dấu duy nhất của nó là một dương tính giả hàng rào mã trong `03-GettingStarted/10-advanced/README.md`. Nó sử dụng một phương pháp đếm khác với các số liệu lịch sử ở trên, vì vậy hai bộ không thể so sánh được, và nó không kiểm tra lại các liên kết bên ngoài, vẫn là **UNVERIFIED** cho trạng thái được hợp nhất.

Mỗi nguồn Markdown tiếng Anh đã thay đổi yêu cầu dịch lại sau khi xem xét. Mỗi mô-đun và PR bắt đầu hành trình liệt kê chính xác đường đi nguồn của nó; `retranslation-paths.json` bị hạn chế cuối cùng cung cấp sự kết hợp cho các PR di cư. Việc làm mới này cũng thay đổi `README.md`, `changelog.md` và `REMEDIATION_REPORT.md`. Đừng chỉnh sửa bằng tay các bản dịch được tạo ra. Tại `main` commit `5fea3b7`, không có cam kết nào chạm `translations/` kể từ ngày 2 tháng 12 năm 2026, vì vậy các bản dịch bị trễ các thay đổi tiếng Anh được hợp nhất. Chỉ `samples-ci.yml` được theo dõi dưới `.github/workflows/`; quy trình dịch mà `AGENTS.md` tham khảo không có trong thanh toán này. Người bảo trì phải xác nhận quy trình Co-op Translator được duy trì thay vì giả định tái tạo được chạy.

Các hành động còn lại yêu cầu một nhà duy trì được uỷ quyền hoặc môi trường được phê duyệt:

1. Giờ đây khi các PR đã được hợp nhất, hãy chạy lại tất cả các bản xuất cảnh báo đã đánh số thứ tự và bản quét tư vấn mới, và so sánh chúng với ảnh chụp lịch sử ở trên. Đừng coi các bản vá đã được hợp nhất là cảnh báo đóng. Hòa hợp ba hồ sơ cơ sở cũ trước khi loại bỏ bất kỳ bản sao nào.
2. Xác nhận quét bí mật, bảo vệ đẩy, cài đặt cập nhật bảo mật và độ bao phủ CodeQL có hiệu lực. Theo dõi MSRC để báo cáo nhạy cảm.
3. Hoàn tất kiểm tra live issuer/PKCE/CIMD, database/RLS, model, cloud/proxy, giao diện người dùng và triển khai với tài nguyên đã được phê duyệt và thông tin xác thực. Đừng xử lý đồ chơi nhảm nhí hay đồ chơi lặp lại như là những tích hợp đó.
4. Kiểm tra các giới hạn SDK ngược dòng và bằng chứng máy quét bị chặn, và xác minh bộ phù hợp hoàn chỉnh trước khi đưa ra yêu cầu hợp lệ đầy đủ.
5. Regenerate các bản dịch thông qua quy trình duy trì và xác nhận rằng nó đã chạy, bởi vì những thay đổi tiếng Anh được hợp nhất vẫn chưa được phản ánh.

**Tóm lại:** những thay đổi về di cư và hành trình khởi đầu được hợp nhất thành `main`. Tại `5fea3b7`, việc xác nhận mẫu được tổ chức (29 trong số 29 công việc) và CodeQL (sáu trong sáu phân tích) đã chạy thành công, các ví dụ giảng dạy của bên thứ nhất có các thay thế ngoại tuyến hoạt động hiện tại và những khoảng trống còn lại được ghi lại. Tình trạng hiện tại của thẻ an ninh chưa được kiểm tra lại cho báo cáo này: 182 cảnh báo mở trong ảnh chụp lịch sử có trước khi sáp nhập và không phải là một số hiện tại. Triển khai hoàn thành máy quét và chứng nhận giao thức là **chưa được thiết lập**.

[spec]: https://modelcontextprotocol.io/specification/2026-07-28
[phát hành đặc tả]:
  https://github.com/modelcontextprotocol/modelcontextprotocol/releases/tag/2026-07-28
[spec-changelog]:
  https://modelcontextprotocol.io/specification/2026-07-28/changelog
[phát hành python]:
  https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.3.0
[bản - phát - dạng - chữ]:
  https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/v2.4.0
[bản-kiểu-kiểu-phát hành]:
  https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/1.32.2
[phát hành bằng Sharp]:
  https://github.com/modelcontextprotocol/csharp-sdk/releases/tag/v2.4.0
[phát hành Java]:
  https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0
[Thả lò xo]:
  https://github.com/spring-projects/spring-ai/releases/tag/v2.1.0
[giải phóng gỉ]:
  https://github.com/modelcontextprotocol/rust-sdk/releases/tag/rmcp-v3.12.1
[phát hành Inspector]:
  https://github.com/modelcontextprotocol/inspector/releases/tag/2.17.0
[yêu cầu bảo mật]:
  https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices
[ĐTCP]:
  https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
[Ci-ban-đầu]:
  https://github.com/microsoft/mcp-for-beginners/actions/runs/47016674150
[cuối cùng - ci]:
  https://github.com/microsoft/mcp-for-beginners/actions/runs/47019905957
[main-ci]:
  https://github.com/microsoft/mcp-for-beginners/actions/runs/47148374840
[main-codeql]:
  https://github.com/microsoft/mcp-for-beginners/actions/runs/47148371357
[pr1277]: https://github.com/microsoft/mcp-for-beginners/pull/1277
[pr1278]: https://github.com/microsoft/mcp-for-beginners/pull/1278
[pr1279]: https://github.com/microsoft/mcp-for-beginners/pull/1279
[pr1280]: https://github.com/microsoft/mcp-for-beginners/pull/1280
[pr1281]: https://github.com/microsoft/mcp-for-beginners/pull/1281
[pr1282]: https://github.com/microsoft/mcp-for-beginners/pull/1282
[pr1283]: https://github.com/microsoft/mcp-for-beginners/pull/1283
[pr1284]: https://github.com/microsoft/mcp-for-beginners/pull/1284
[pr1285]: https://github.com/microsoft/mcp-for-beginners/pull/1285
[pr1286]: https://github.com/microsoft/mcp-for-beginners/pull/1286
[pr1288]: https://github.com/microsoft/mcp-for-beginners/pull/1288
[pr1289]: https://github.com/microsoft/mcp-for-beginners/pull/1289
[pr1290]: https://github.com/microsoft/mcp-for-beginners/pull/1290
[pr1293]: https://github.com/microsoft/mcp-for-beginners/pull/1293
[pr1296]: https://github.com/microsoft/mcp-for-beginners/pull/1296
[pr1297]: https://github.com/microsoft/mcp-for-beginners/pull/1297
[pr1298]: https://github.com/microsoft/mcp-for-beginners/pull/1298
[pr1301]: https://github.com/microsoft/mcp-for-beginners/pull/1301
[pr1302]: https://github.com/microsoft/mcp-for-beginners/pull/1302
