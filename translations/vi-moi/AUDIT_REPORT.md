# Báo cáo đánh giá giáo trình MCP

> **Mốc đối chiếu ban đầu, ngày 2 tháng 12 năm 2026:** Báo cáo này chỉ ghi lại một phần kết quả đánh giá ban đầu và kết quả chạy các ví dụ. Báo cáo không xác nhận trạng thái chuyển đổi hiện tại hay mức độ an toàn bảo mật. Xem [báo cáo khắc phục](./REMEDIATION_REPORT.md) để biết các thay đổi sau đó, phạm vi đã kiểm tra và những vướng mắc còn lại. Báo cáo bổ sung được gửi riêng trong [PR # 1281](https://github.com/microsoft/mcp-for-beginners/pull/1281); liên kết tương đối chỉ hoạt động sau khi hợp nhất PR.
>
> **Sửa chữa, ngày 3 tháng 12 năm 2026:** Kiểm tra thực tế của kiểm toán viên điều phối cho thấy cả 185 hồ sơ xuất khẩu đều chứa
> **184 cảnh báo mở** (21 điểm tới hạn, 45 điểm cao, 96 điểm trung bình, 22 điểm thấp) và một cảnh báo trung bình đã được cố định vào ngày 23 tháng 10, trước cuộc kiểm toán này. Một truy vấn được đánh số độc lập đã xác nhận những trạng thái này. Biểu ngữ đẩy 184 số đếm là chính xác; 185 hồ sơ được trả về không có nghĩa là 185 cảnh báo mở. Không có đóng cửa trực tiếp nào được ghi nhận cho các bản vá được đề xuất. Các số đếm ban đầu dưới đây được giữ lại như là báo cáo lịch sử, không phải là tổng trạng thái hiện tại đã được sửa chữa; xem [báo cáo khắc phục](./REMEDIATION_REPORT.md) để tìm sự hòa giải cuối cùng. Cảnh báo về Dependabot bị giải tán, cảnh báo quét mã mở, và khuyến cáo kho mỗi lần trả về 0; các số đếm này không thiết lập phạm vi quét. Quét bí mật trả về HTTP 404, và thiết lập bảo mật trả về HTTP 403/404, nên chúng vẫn còn là **UNVERIFIED**. Bản vá trong PR chưa hợp nhất không đồng nghĩa với việc cảnh báo đã được đóng.

## Tóm tắt điều hành

**Trạng thái: một phần; không phải là một giải phóng mặt bằng.** Cuộc kiểm toán này bắt đầu từ `main` tại `216c2875c2d0a25e51d9d7e7b8b3ad262d34559b` vào ngày 2 tháng 12,
2026. Các bản dịch đã tạo ra và ảnh đã dịch bị loại trừ. Mô tả sửa chữa tham chiếu đến yêu cầu kéo đã chuẩn bị, không phải thay đổi đã được hợp nhất vào `main`.

Đặc tả hiện thời vẫn là **2026-07-28**. Một vài ví dụ đã thử dùng bản sửa đổi đó; tám server JavaScript/TypeScript đã thử vẫn thương lượng với 2025-11-25. Đó là những ví dụ tương thích cũ, không phải là sự hiện thực giao thức hiện thời.

Cả hai ảnh chụp nhanh GitHub đã sắp xếp đều chứa **185 cảnh báo của Dependabot mở**. Không cảnh báo nào bị bỏ qua, không yêu cầu kéo nào được hợp nhất, và không có bí mật nào được xoay vòng. Không thể truy cập quét bí mật; phản hồi cảnh báo quét mã rỗng không xác định rằng CodeQL bao gồm kho mã.

| Độ & nặng | Sống trước | Sống sau | Mới nằm ngoài phạm vi gốc cục bộ | Đã rõ ràng trong phần chính đã kiểm toán | Vẫn bị ảnh hưởng hoặc không được nâng cấp cục bộ |
|---|---:|---:|---:|---:|---:|
| Tới hạn | 21 | 21 | 4 | 2 | 15 |
| Cao | 45 | 45 | 36 | 0 | 9 |
| Vừa | 97 | 97 | 89 | 1 | 7 |
| Thấp | 22 | 22 | 20 | 0 | 2 |
| Tổng | 185 | 185 | 149 | 3 | 33 |

Đây là **số đếm cảnh báo-khiến**, không phải lỗ hổng duy nhất. So sánh phạm vi cục bộ không phải là nghị quyết GitHub, quét tư vấn toàn diện mới, hoặc bằng chứng về khả năng khai thác. Số lượng GitHub không thay đổi cho đến khi các nhà duy trì hợp nhất các thay đổi có thể áp dụng và tính toán lại cảnh báo của GitHub.

Báo cáo đồng hành bị hạn chế chứa Sổ đăng ký cảnh báo 185 hàng, so sánh phiên bản gốc và cuối cùng, định danh tư vấn, nhóm sửa chữa, trình chặn cá nhân và hàng tồn kho hoàn chỉnh. Xuất cảnh báo có chứng thực thô và các ứng cử viên quét bí mật được biên tập lại là **chưa cam kết tới kho công cộng này**, phù hợp với [SECURITY.md](./SECURITY.md). Bằng chứng đồng hành và lệnh được giữ lại với phiên kiểm toán.

## Các tiêu chuẩn

Các nguồn chính thức đã được kiểm tra trên **2026-12-02 UTC**. Một phiên bản gói không phải là một phiên bản giao thức, và một thông báo phát hành không chứng minh một bản dựng mẫu.

| Thành phần | Ổn định mới nhất được quan sát | Nguồn và trình độ chuyên môn |
|---|---|---|
| Đặc tả MCP | 2026-07-28 | [Đặc tả](https://modelcontextprotocol.io/specification), [phát hành](https://github.com/modelcontextprotocol/modelcontextprotocol/releases/tag/2026-07-28), [bản ghi thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog). Lịch sử phát hành được đánh số hoàn chỉnh không chứa bản phát hành mới hơn hoặc RC; 2026-07-28- RC có trước bản phát hành cuối cùng. |
| Python `mcp` | 2.3.0 | [Bản phát hành chính thức](https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.3.0); Python 3.10 trở về sau. |
| SDK chia TypeScript | 2.4.0 | [Bản phát hành chính thức](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/v2.4.0); client, server, lõi, và server cũ có các gói riêng. Trình phát hành nút điều khiển là 2.1.2. |
| TypeScript nguyên khối `@modelcontextprotocol/sdk` | 1.32.2 | [Bản phát hành chính thức](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/1.32.2). Không được cài đặt một SDK 2.4.0 nguyên khối không tồn tại. |
| C # `ModelContextProtocol` | 2.4.0 | [Bản phát hành chính thức](https://github.com/modelcontextprotocol/csharp-sdk/releases/tag/v2.4.0). Ở đây vẫn chưa xác minh việc thực hiện trong môi trường chạy. |
| SDK Java | 2.2.0 | [Bản phát hành chính thức](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0). |
| Spring AI | 2.1.0 | [Bản phát hành chính thức](https://github.com/spring-projects/spring-ai/releases/tag/v2.1.0). Spring AI và Java SDK cơ bản có số phiên bản khác nhau. |
| Rust `rmcp` | 3.12.1 | [Bản phát hành chính thức](https://github.com/modelcontextprotocol/rust-sdk/releases/tag/rmcp-v3.12.1). |
| Go | Không có | Không có biểu thức phụ thuộc theo dõi Go được tìm thấy trong các mô-đun tiếng Anh đã kiểm tra. |
| MCP Inspector | Bản phát hành 2.17.0 | [Bản phát hành chính thức](https://github.com/modelcontextprotocol/inspector/releases/tag/2.17.0). Gương npm đã cấu hình báo cáo 2.16.0; tính chẵn lẻ xuất bản và thực thi Inspector 2.17.0 là **UNVERIFIED**. |
| Phân quyền | 2026-07-28 | [Yêu cầu ủy quyền chính thức](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization). |
| Các biện pháp an ninh tốt nhất | 2026-07-28 | [Hướng dẫn bảo mật chính thức](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices). |

## Sổ đăng ký cảnh báo

Thanh ghi bị hạn chế có một hàng cho mỗi cảnh báo sống, bao gồm nguồn, số, GHSA/CVE, mức độ nghiêm trọng và điểm CVSS được cung cấp, gói, hệ sinh thái, biểu thị, mô-đun, phạm vi bị ảnh hưởng, phiên bản vá, quan hệ phụ thuộc và phạm vi, Phụ thuộc PR, tuổi trong ngày UTC, phiên bản cơ sở, phiên bản cuối cùng, và cách bố trí. Thiếu trường được dán nhãn **UNVERIFIED**, không suy ra.

Việc xuất khẩu bao gồm tất cả các trang cảnh báo Dependabot mở và bị loại bỏ, cảnh báo quét mã mở và tư vấn kho.

| Nguồn | Kết quả quan sát được |
|---|---|
| Mở cảnh báo của Dependabot | 185: 179 npm, 2 pip, 4 Rust |
| Cảnh báo về phụ thuộc bị bỏ qua | 0 |
| Mở cảnh báo quét mã | 0; chưa xác minh được khả năng hỗ trợ máy quét và phạm vi phủ sóng ngôn ngữ |
| Cảnh báo quét bí mật mở | **UNVERIFIED: HTTP 404**, bị tắt hay không thể truy cập |
| Kho mã | 0 |
| PR phụ thuộc mở | 0; không có PR phụ thuộc (dependabot PRs) để xem xét hay hợp nhất |

Có ba cảnh báo trực tiếp cũ kỹ liên quan đến các tệp khóa `main` đã được kiểm tra. Phụ lục bị hạn chế ghi lại bằng chứng chính xác và khuyến nghị tính toán lại trước khi xem xét sa thải `inaccurate`. Chúng không được ghi nhận cho các bản sửa lỗi này. Các nhóm chưa được giải quyết khác có vai trò chủ sở hữu được đặt tên, một trình chặn rõ ràng và một giảm nhẹ tạm thời; không có chủ sở hữu riêng lẻ nào được kho mã chỉ định.

### Đã chuẩn bị yêu cầu kéo

| Phạm vi | Yêu cầu kéo | Các trường hợp cảnh báo ban đầu mới được giải quyết | Giới hạn |
|---|---|---:|---|
| Mô-đun 02 npm | [#1278](https://github.com/microsoft/mcp-for-beginners/pull/1278) | 13 | Tất cả 12 bài kiểm thử xác thực đều vượt qua; đây không phải là một tuyên bố kiểm tra cuối kỳ sạch. |
| Mô-đun 03 phút và máy tính | [#1279](https://github.com/microsoft/mcp-for-beginners/pull/1279) | 129 | Hai lệnh thử giữ chỗ thất bại; cài đặt sạch basic-host bị chặn; di chuyển SDK legacy không đầy đủ. |
| Khóa Module 10 trong bài thực hành | [#1277](https://github.com/microsoft/mcp-for-beginners/pull/1277) | 7 | Hai mục khóa mồ côi đã được vá cũng đã được gỡ bỏ; các hành động Git/desktop bên ngoài không được thực hiện. |

Độ phân giải quản lý gói gốc đã được dùng. Giá trị toàn vẹn SHA512 sẵn có được giữ lại cho các tạo tác npm không thay đổi. Khóa Python bảo tồn các URL tạo tác công cộng gốc và băm; đồ thị phụ thuộc của chúng khớp với tái tạo `uv` tự nhiên. Không có địa chỉ URI registry đặc trưng cho gương được đưa ra một cách có chủ ý. Module 04 không có thay đổi phụ thuộc ròng: bản cập nhật cố gắng đã không giải quyết các cảnh báo còn lại của nó.

## Hàng tồn kho

Hàng tồn kho tĩnh chứa **Gốc sample/lab ứng cử viên 77** và **46 biểu thức phụ thuộc** qua các mô-đun 00 đến 12. Một số gốc là các bài học ô hoặc bài thực hành mã nhúng; đây không phải là một tuyên bố của 77 ứng dụng chạy độc lập hoặc liệt kê đầy đủ của mỗi đoạn trích có rào chắn.

<!-- audit:inventory-summary -->

| Phát hiện kiểu | Gốc ứng cử viên |
|---|---|
| C# | 10 |
| C #, Java, Python, Rust, TypeScript | 1 |
| Java | 8 |
| JavaScript | 2 |
| Markdown/embedded đoạn | 16 |
| Máy tính xách tay | 1 |
| Python | 19 |
| Rust | 6 |
| TypeScript | 14 |

<!-- /audit:inventory-summary -->

Kiểm kê bị hạn chế cung cấp các trường được yêu cầu cho mỗi người dùng chính: mô-đun, đường dẫn, ngôn ngữ, môi trường chạy được khai báo, khai báo MCP SDK và phiên bản được giải quyết khi có sẵn, các phiên bản giao thức được đề cập và quan sát, tín hiệu vận chuyển, trạng thái đánh giá xác thực, phát hiện kiểm thử, trạng thái đánh xét README/run-step và số lượng cảnh báo theo mức độ nghiêm trọng. Khớp từ khoá một cách rõ ràng không phải là bằng chứng về việc ủy quyền chính xác hoặc hành vi vận chuyển.

### Sự cân nhắc và quyết định tương thích

- Các gói mô-đun TypeScript hiện tại trong mẫu xác thực phân giải thành SDK 2.4.0; phạm vi hiển thị của nó tương thích với dòng ổn định đó.
- Các ví dụ SDK 1.x nguyên khối đã được kiểm tra vẫn còn tồn tại. Giữ nhãn của chúng cho đến khi nhập khẩu, API, biểu đồ, client và kiểm tra giao thức di chuyển cùng nhau; một bản dựng TypeScript đã vượt qua là không đủ.
- Nghiên cứu trường hợp mũ Python `<2` bảo vệ khả năng tương thích hạt nhân Chainlit/Semantic. Một độ phân giải giới hạn mới đã vượt qua `pip-audit`. Gỡ bỏ mũ mà không thực hiện tích hợp là **UNVERIFIED**.
- Rust `rmcp` 2.1.0 khai báo lag ổn định 3.12.1. Ví dụ Java sử dụng Spring AI 2.0.2 lag 2.1.0. Tương thích và sửa chữa theo những ràng buộc yêu cầu các chuỗi công cụ bị thiếu của chúng; không có nâng cấp lớn chưa được kiểm thử đã được áp dụng.
- Các khai báo C # tại 2.4.0 khớp với đường cơ sở SDK quan sát được, nhưng việc khôi phục gói, xây dựng, kiểm thử và thực thi giao thức vẫn là **UNVERIFIED**.
- Phụ thuộc Inspector bao gồm các thành phần SDK cũ hơn và phát hành trước. Sự khác biệt gương ngăn cản việc khẳng định rằng Inspector mới nhất đã được cài đặt.

Phụ lục hạn chế bao gồm chỉ mục pin dòng nguồn và các quyết định. Đề cập văn xuôi không được tự động coi là các mức giới hạn phụ thuộc được ép buộc.

## Sự phù hợp về đặc tả

Trạng thái bên dưới áp dụng cho **bằng chứng đã trích dẫn**, không phải mọi lần xuất hiện trong kho lưu. Tài liệu đúng khác với sự phù hợp về môi trường chạy.

<!-- audit:conformance -->

| Yêu cầu | Đánh giá | Bằng chứng File/line | Trình độ chuyên môn |
|---|---|---|---|
| Lõi không lưu trạng thái và yêu cầu siêu dữ liệu | Sửa trong hướng dẫn; mã cũ vẫn còn | `01-CoreConcepts/mcp-2026-07-28.md:73` | Bảy kiểm tra khám phá Python hiện đại đã được thông qua; tám mục tiêu JS/TS đã được kiểm tra vẫn sử dụng bắt tay kế thừa. |
| Khám phá và lỗi phiên bản | Sửa trong hướng dẫn và tập con hiện đại đã kiểm tra | `01-CoreConcepts/mcp-2026-07-28.md:73` | Bảy mục tiêu đã từ chối một phiên bản không được hỗ trợ với -32022. |
| Định tuyến các phần đầu và gỡ bỏ GET/resumability | Sửa trong hướng dẫn; các mẫu HTTP UNVERIFIED khác | `01-CoreConcepts/mcp-2026-07-28.md:59`; `01-CoreConcepts/mcp-2026-07-28.md:147` | Thử nghiệm HTTP xác thực đã vượt qua; không có khẳng định sự phù hợp HTTP toàn kho. |
| Yêu cầu và phản hồi đầu vào MRTR | Sai ví dụ đã sửa | `01-CoreConcepts/mcp-2026-07-28.md:106` | Ví dụ bây giờ sử dụng method/params và một giản đồ đối tượng; InputRequiredResult xác nhận so với các loại MCP 2.3.0. |
| Kiểu kết quả cần thiết | Thiếu lời giải thích đã thêm; tập con đã kiểm tra là đúng | `01-CoreConcepts/mcp-2026-07-28.md:135` | Tất cả các phản ứng khói hiện đại thành công được quan sát đều mang đầy đủ. |
| Lỗi ping đã gỡ bỏ và logging/setLevel | Thiếu lời giải thích được thêm vào | `01-CoreConcepts/mcp-2026-07-28.md:151` | Mức độ ghi nhật ký theo yêu cầu được ghi lại; sự vắng mặt của các phương pháp này không được kiểm tra toàn diện. |
| Tác vụ và phần mở rộng | Sửa chữa trong tài liệu hướng dẫn; sửa nhãn tài liệu hướng dẫn học tập | `01-CoreConcepts/mcp-2026-07-28.md:170` | Các tích hợp Nhiệm vụ thử nghiệm không được thực hiện đầy đủ. |
| Các trường nhớ tạm và danh sách tất định | Giải thích không đầy đủ đã được sửa chữa; tập con đã kiểm thử đã quan sát | `01-CoreConcepts/mcp-2026-07-28.md:144` | Các phản ứng khói có thể lưu trữ hiện đại được kiểm tra; các danh sách công cụ lặp đi lặp lại được giữ lại thứ tự trong mỗi quy trình. |
| Lỗi thiếu tài nguyên -32602 | Sửa trong hướng dẫn; vùng phủ lỗi lúc chạy UNVERIFIED | `01-CoreConcepts/mcp-2026-07-28.md:225` | Không có tuyên bố rằng mọi nhánh tài nguyên còn thiếu của server đều được thực thi. |
| Sampling 3.14 | Thông báo lỗi và thay thế chính xác | `03-GettingStarted/14-sampling/README.md:4` | Nhà cung cấp đã hỗ trợ lời gọi thay thế UNVERIFIED mà không có thông tin xác thực. |
| Gốc 5.4 | Thông báo lỗi và thay thế chính xác | `05-AdvancedTopics/mcp-root-contexts/README.md:4` | Rễ rõ ràng không phải là một cơ chế kiểm soát truy cập. |
| Sampling 5.6 | Thông báo lỗi và thay thế chính xác | `05-AdvancedTopics/mcp-sampling/README.md:4` | Tuning/provider ví dụ không được thực hiện toàn bộ. |
| Hiển nhiên xử lý gọi chéo | Sửa trong hướng dẫn; thêm làm rõ quyền | `01-CoreConcepts/mcp-2026-07-28.md:93` | Ràng buộc người gọi, ủy quyền mỗi hoạt động, hết hạn và thu hồi tài liệu. |
| Thuật ngữ Host/client/server/model | Sửa trong các định nghĩa lõi đã Sampling; xem xét toàn cục UNVERIFIED | `01-CoreConcepts/README.md:91`; `01-CoreConcepts/README.md:109` | Host tạo ra các thành phần client; ý định mô hình không tự tạo thành một thực hiện vận chuyển MCP. |

<!-- /audit:conformance -->

Bảy mục tiêu Python chấp nhận phát hiện 2026-07-28 và từ chối một phiên bản không được hỗ trợ với `-32022`; tám mục tiêu JavaScript/TypeScript thương lượng với phiên bản tương đương cũ. Các yêu cầu `tools/list` lặp đi lặp lại có thứ tự ổn định trong mỗi tiến trình được kiểm thử. Điều này không chứng minh thứ tự chéo hoặc tất cả các kịch bản cung cấp sự phù hợp.

## Kết quả mẫu

Dưới đây **PASS** có nghĩa là cái kiểm tra đã được đặt tên đã được thông qua, không phải mọi kịch bản kết thúc được yêu cầu đã được thông qua. **FIXED** xác định một lỗi được sao chép và sửa chữa. **FAIL** có nghĩa là một kiểm tra đã thực hiện bị lỗi. **BLOCKED** có nghĩa là độ bao phủ cần thiết không đầy đủ. Ma trận đầy đủ cho mỗi gốc theo sau.

<!-- audit:sample-results -->

| Người chủ | Kiểm tra đã thực hiện | Trạng thái | Trình độ chuyên môn |
|---|---|---|---|
| `02-Security/samples/cimd-dcr-auth` | npm bundle PASS | BLOCKED | Build/install đã được thông qua; phạm vi sample/integration đầy đủ vẫn chưa đầy đủ |
| `03-GettingStarted/01-first-server/solution/dotnet` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/01-first-server/solution/java` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/01-first-server/solution/python` | PASS tiêu chuẩn (2026-07-28) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `03-GettingStarted/01-first-server/solution/rust` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/01-first-server/solution/typescript` | npm bundle PASS; stdio PASS (2025-11-25) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `03-GettingStarted/02-client` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/02-client/solution/dotnet` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/02-client/solution/java` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/02-client/solution/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/02-client/solution/rust` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/02-client/solution/server` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/02-client/solution/typescript` | npm bundle PASS; stdio PASS (2025-11-25) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `03-GettingStarted/03-llm-client/solution/dotnet` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/03-llm-client/solution/java` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/03-llm-client/solution/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/03-llm-client/solution/rust` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/03-llm-client/solution/typescript` | npm bundle PASS; stdio PASS (2025-11-25) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `03-GettingStarted/05-stdio-server/solution/dotnet` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/05-stdio-server/solution/python` | PASS tiêu chuẩn (2026-07-28) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `03-GettingStarted/05-stdio-server/solution/typescript` | npm bundle PASS; stdio PASS (2025-11-25) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `03-GettingStarted/06-http-streaming/solution/dotnet` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/06-http-streaming/solution/java/calculator-client` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/06-http-streaming/solution/java/calculator-server` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/06-http-streaming/solution/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/06-http-streaming/solution/rust/calculator-httpclient` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/06-http-streaming/solution/rust/calculator-httpserver` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/10-advanced/code/python` | PASS tiêu chuẩn (2026-07-28) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `03-GettingStarted/10-advanced/code/typescript` | npm bó KHÔNG THỂ THỰC HIỆN | FAIL | Xây dựng đã qua; thử đã khai báo là một bộ giữ chỗ thất bại |
| `03-GettingStarted/11-simple-auth/code/basic/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/11-simple-auth/code/basic/typescript` | npm bundle PASS | BLOCKED | Build/install đã được thông qua; phạm vi sample/integration đầy đủ vẫn chưa đầy đủ |
| `03-GettingStarted/11-simple-auth/code/jwt-lab/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/11-simple-auth/code/jwt-lab/typescript` | npm bundle PASS | BLOCKED | Build/install đã được thông qua; phạm vi sample/integration đầy đủ vẫn chưa đầy đủ |
| `03-GettingStarted/11-simple-auth/solution/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/11-simple-auth/solution/typescript` | npm bundle PASS | BLOCKED | Build/install đã được thông qua; phạm vi sample/integration đầy đủ vẫn chưa đầy đủ |
| `03-GettingStarted/14-sampling/code/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/14-sampling/solution/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/15-mcp-apps/assignment/typescript` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/15-mcp-apps/code/typescript/my-app` | npm bó KHÔNG THỂ THỰC HIỆN | FAIL | Xây dựng đã qua; thử đã khai báo là một bộ giữ chỗ thất bại |
| `03-GettingStarted/15-mcp-apps/ext-apps/examples/basic-host` | npm bó KHÔNG THỂ THỰC HIỆN | BLOCKED | Làm sạch cài đặt bị chặn bởi tạo tác gương không sẵn có |
| `03-GettingStarted/samples/csharp/src` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/samples/java/calculator` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/samples/javascript` | npm bundle PASS; stdio PASS (2025-11-25) | FIXED | Sửa lỗi giao thức đầu ra chuẩn đã được sửa; số học và hồi quy division-by-zero đã được chuyển qua |
| `03-GettingStarted/samples/python` | stdio PASS (2026-07-28); 2 phép thử pytest và protocol/function trực tiếp kiểm tra PASS | PASS | Máy tính kiểm tra stdio đã được thông qua; không phải là chứng nhận hợp chuẩn chung |
| `03-GettingStarted/samples/rust` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `03-GettingStarted/samples/typescript` | npm bundle PASS; stdio PASS (2025-11-25) | FIXED | Sửa lỗi giao thức đầu ra chuẩn đã được sửa; số học và hồi quy division-by-zero đã được chuyển qua |
| `04-PracticalImplementation/samples/csharp/src/AppHost` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `04-PracticalImplementation/samples/csharp/src/Calculator` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `04-PracticalImplementation/samples/csharp/src/ServiceDefaults` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `04-PracticalImplementation/samples/java/containerapp` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `04-PracticalImplementation/samples/javascript` | npm bundle PASS; stdio PASS (2025-11-25) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `04-PracticalImplementation/samples/python` | PASS tiêu chuẩn (2026-07-28) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `04-PracticalImplementation/samples/typescript` | npm bundle PASS; stdio PASS (2025-11-25) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `05-AdvancedTopics` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `05-AdvancedTopics/mcp-foundry-agent-integration` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `05-AdvancedTopics/mcp-oauth2-demo` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `05-AdvancedTopics/web-search-mcp` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `08-BestPractices/reliability-sidecars/python` | 6 trường hợp không được nhận | PASS | Bài tập độ tin cậy địa phương được kiểm tra; không tuyên bố tích hợp dịch vụ lưu trữ |
| `09-CaseStudy/docs-mcp/solution/python` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab2/code` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/code/weather_mcp` | PASS tiêu chuẩn (2026-07-28) | BLOCKED | Luồng khói Stdio đã qua; không phải là một xác thực README/cloud/HTTP đầy đủ |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/code/weather_mcp/inspector` | npm bundle PASS | BLOCKED | Build/install đã được thông qua; phạm vi sample/integration đầy đủ vẫn chưa đầy đủ |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/code/github_mcp_server` | stdio ĐÃ KHÓA (2026-07-28) | BLOCKED | Thời tiết Discovery/mock đã qua; Git bên ngoài và các công cụ VS Code cố tình không được gọi |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/code/github_mcp_server/inspector` | npm bundle PASS | BLOCKED | Build/install đã được thông qua; phạm vi sample/integration đầy đủ vẫn chưa đầy đủ |
| `11-MCPServerHandsOnLabs/00-Introduction` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/01-Architecture` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/02-Security` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/03-Setup` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/04-Database` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/05-MCP-Server` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/06-Tools` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/07-Semantic-Search` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/08-Testing` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/09-VS-Code` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/10-Deployment` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/11-Monitoring` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |
| `11-MCPServerHandsOnLabs/12-Best-Practices` | Môi trường chạy UNVERIFIED; chỉ kiểm kê tĩnh | BLOCKED | Yêu cầu thiết lập chỉ-đọc-lấy sạch, lời gọi runtime/tool, hoặc tích hợp không được thực hiện đầy đủ |

<!-- /audit:sample-results -->

### Lệnh và kết xuất được quan sát

| Kiểm tra | Lệnh | Bằng chứng quan sát được |
|---|---|---|
| kiểm tra dự án npm | Trong mỗi 17 dự án: `npm ci --ignore-scripts --no-audit --no-fund`, xây dựng khai báo, kiểm thử khai báo có mặt | 14 bó lệnh được thông qua, 3 lỗi. Đa số dự án không có kiểm thử. Kịch bản vòng đời bị tắt có chủ ý, nên không thực hiện đúng mọi thủ tục thiết lập README. |
| Hồi quy máy tính | JavaScript `npm test`; TypeScript `npm test` sau đó chạy kiểm thử chia sẻ | Cả hai đều được thông qua. Trước khi sửa chữa, văn bản khởi chạy đầu ra chuẩn đã làm cho phân tích cú pháp JSON bị lỗi. Cả bốn công cụ số học và phép chia cho số không đều được kiểm tra. |
| Xác thực TypeScript | `npm run build` và `npm test` | Xây dựng và 12 kiểm thử đã vượt qua. Đăng nhập người cung cấp ủy quyền bên ngoài không được thực hiện. |
| Máy tính Python | `python -m pytest -q`; `test_calculator.py` đã có | Hai xét nghiệm pytest và kiểm tra protocol/function trực tiếp đã được thông qua. |
| Xe phụ độ tin cậy | `python -m unittest discover` trong thư mục ví dụ của nó | Sáu xét nghiệm đã được thông qua, bao gồm cả trường hợp failure/restart/concurrency. |
| Khói giao thức Stdio | Session-local `smoke-stdio.py` khởi chạy mỗi server và gửi JSON-RPC | 14 PASS, 1 BLOCKED. Việc khám phá hay khởi tạo kế thừa, việc liệt kê công cụ lặp lại, các lời gọi công cụ an toàn đã xem xét, resources/templates phơi bày và các gợi ý được thực hiện. Các trường `resultType` hiện đại và bộ nhớ tạm cần thiết được kiểm tra. |
| Cú pháp Python | Phân tích mọi tệp tiếng Anh Python đã theo dõi bằng `ast.parse` | 39 tệp đã được phân tích cú pháp. Việc này không thiết lập độ chính xác của môi trường chạy. |
| Phục hồi khoá bài thực hành | `python -m uv sync --project <lab> --frozen --offline --no-dev --python <audit-python>` | Cả hai ổ khóa kinh điển cuối cùng đều được phục hồi; mỗi ổ 38 gói. Kiểm tra khói sử dụng chính xác môi trường bài thực hành này. |

Các dự án ứng dụng tôi TypeScript và MCP Apps nâng cao xây dựng, nhưng các kịch bản kiểm thử đã khai báo của chúng là các bộ giữ chỗ thất bại. Máy cơ bản không thể hoàn thành cài đặt sạch, vì gương được cấu hình trả về 404 cho một tạo tác cần thiết. Đừng âm thầm gỡ bỏ những lỗi này, hoặc gọi mẫu thử hoàn toàn.

Node 24.23.0 và Python 3.13.14 được dùng trong công cụ kiểm toán cô lập. host có môi trường chạy. NET nhưng không có SDK.NET, và không có chuỗi công cụ Java/Maven hay Rust/Cargo. Những bản dựng, kiểm thử, máy quét gốc, và kiểm tra giao thức trực tiếp là **UNVERIFIED**. Không thay đổi môi trường chạy toàn cục nào được thực hiện trên máy dùng chung.

Mã được hỗ trợ đám mây, sẵn có mô hình retirement/deployment, cấu hình Azure, luồng cung cấp OAuth sống, cô lập cơ sở dữ liệu RLS, tương tác VS Code và hành vi HTTP bên ngoài các kiểm thử xác thực vẫn là **UNVERIFIED**. Không có thông tin xác thực nào được cung cấp. Bí danh triển khai không được giả định là ID mô hình chính tắc. Không phải tất cả các đoạn trích README đều được biên dịch hoặc so sánh với việc thực hiện nó, và các kiểm thử khói thiếu không được thêm vào trên tất cả các bài thực hành.

## Phát hiện bảo mật

### Xem xét nội dung

[hướng dẫn bảo mật nguồn](./02-Security/mcp-security-best-practices.md) đã bao gồm xác nhận đối tượng token, không passthrough, xử lý giới hạn người gọi, đặc quyền tối thiểu, ranh giới đầu vào, thay đổi định nghĩa công cụ và đồng ý proxy. [mẫu xác thực](./02-Security/samples/cimd-dcr-auth/README.md) phân biệt xác thực server tài nguyên từ trách nhiệm client/authorization-server, thích CIMD, tài liệu PKCE và SSRF điều khiển, và đã thực hiện JWT và kiểm tra phạm vi. Những quan sát này không phải là một đánh giá đầy đủ của mỗi đoạn trích bảo mật.

<!-- audit:security-coverage -->

| Chủ đề | Đánh giá | Bằng chứng File/line |
|---|---|---|
| OAuth 2.1 / PKCE | Hiện tại trong thiết lập xác thực; dòng nhà cung cấp trực tiếp UNVERIFIED | `02-Security/samples/cimd-dcr-auth/README.md:88` |
| Siêu dữ liệu và chỉ báo tài nguyên được bảo vệ | Hiện ra trong hướng dẫn xác thực; khả năng tương tác chéo của nhà cung cấp UNVERIFIED | `02-Security/samples/cimd-dcr-auth/README.md:25`; `02-Security/samples/cimd-dcr-auth/README.md:160` |
| Xác nhận khán giả / không vượt qua | Có mặt; Xét nghiệm JWT/scope đạt trong mẫu xác thực | `02-Security/mcp-security-best-practices.md:42` |
| Xác nhận nhà phát hành RFC 9207 | Điều kiện thiếu quy tắc-issuer đã sửa chữa; luồng trình duyệt khách UNVERIFIED | `01-CoreConcepts/mcp-2026-07-28.md:184` |
| Ưu tiên CIMD / DCR đã lỗi thời | Hiện trạng; phân loại cơ chế đã được kiểm tra | `02-Security/samples/cimd-dcr-auth/README.md:7` |
| Phó phát ngôn lộn xộn | Hiện; thực hiện ủy nhiệm hoàn tất UNVERIFIED | `02-Security/mcp-security-best-practices.md:124` |
| SSRF | Ghi nhận là trách nhiệm ủy quyền-server; bề rộng thực hiện UNVERIFIED | `02-Security/samples/cimd-dcr-auth/README.md:263` |
| Phiên chạy và xử lý việc không tặc | Hiện để xử lý; tất cả các phiên kế thừa được giữ lại UNVERIFIED | `02-Security/mcp-security-best-practices.md:56` |
| Tiêm chích tức thì, ngộ độc và lột thảm | Boundaries/metadata-change đối chứng; hiệu quả UNVERIFIED | `02-Security/mcp-security-best-practices.md:76` |
| Đặc quyền ít nhất và xác thực đầu vào | Hiện tại; không phải bằng chứng mọi ví dụ nhúng đều củng cố chúng | `02-Security/mcp-security-best-practices.md:83` |
| Loopback / Origin / DNS rebinding | UNVERIFIED trên mọi ví dụ HTTP | `03-GettingStarted/11-simple-auth/README.md:235` |
| Xử lý bí mật và ghi nhật ký token/PII | Phạm vi quét một phần; lịch sử và mọi đường dẫn ghi nhật ký UNVERIFIED | `02-Security/mcp-security-best-practices.md:45` |
| Mã số Entra và RLS cơ sở dữ liệu | Đoạn đã chọn được kiểm tra; cách ly người thuê nhà và luồng nhận dạng sống UNVERIFIED | `05-AdvancedTopics/mcp-security-entra/README.md:85`; `11-MCPServerHandsOnLabs/02-Security/README.md:80` |

<!-- /audit:security-coverage -->

Văn bản dạy học được sửa chữa giải thích tình trạng thiếu điều kiện-từ chối `iss`, trạng thái MRTR được bảo vệ toàn vẹn, và sự ủy quyền trên mọi thao tác xử lý. Cơ sở dữ liệu, OAuth nâng cao, ID Entra, và các ví dụ nhúng lớn khác vẫn cần xem xét môi trường chạy và ngữ nghĩa từng dòng. Không có tuyên bố nào cho rằng mọi sự ủy quyền, shell, SQL, đường dẫn tệp, Origin, ghi nhật ký thẻ bài, hoặc xử lý PII đều an toàn.

### Phạm vi xem xét mã

Trình trợ giúp xem xét bảo mật sẵn có trong môi trường này chỉ chấp nhận các tệp đã thay đổi và từ chối xem xét cơ sở khi khác biệt ban đầu trống. Do đó phản hồi khác biệt trống của nó là **không** một đánh giá lỗ hổng cơ sở. Không có lỗ hổng nguồn cơ sở mới được xác nhận độc lập nào được khẳng định ở đây.

| # | Độ & nặng | Tệp | Dòng | Tổn thương | Sự tự tin |
|---|----------|------|-------|---------------|------------|

Một bảng trống ghi lưu **xem lại đường cơ bản chưa hoàn tất**, không phải rủi ro kho 0. Các cảnh báo phụ thuộc đã biết được liệt kê đầy đủ trong Sổ cảnh báo bị hạn chế. Các phát hiện nguồn có khả năng nhạy cảm phải theo MSRC, không phải vấn đề chung.

### Sự phụ thuộc và máy quét bí mật

| Máy quét | Kết quả | Giới hạn phạm vi |
|---|---|---|
| `npm audit --package-lock-only --json` | Đã cố cho tất cả 17 biểu thức chính quy npm; bị chặn rộng rãi bởi HTTP 429 tại dịch vụ kiểm toán đã cấu hình | Một cuộc kiểm toán dự án xác thực thành công sau đó vẫn báo cáo một lời khuyên chưa được giải quyết. Truy cập đăng ký trực tiếp thất bại TLS. Thất bại không phải là kết quả không có khả năng gây tổn thương; phạm vi giám sát mới vẫn chưa được xác minh. |
| `pip-audit` | Không có lỗ hổng đã biết trong cả năm mục tiêu Python manifest/resolution đã xem xét | Môi trường máy tính, các yêu cầu nâng cao, các yêu cầu nghiên cứu trường hợp bị hạn chế, và cả hai môi trường bài thực hành đông lạnh chính xác. Ống công cụ lỗi thời ban đầu được nâng cấp bên trong môi trường cô lập và kiểm tra lại. Đây là các độ phân giải mới hoặc kiểm tra môi trường chính xác như đã xác định, không phải quét tất cả các khóa lịch sử. |
| Quét NuGet tự nhiên | **UNVERIFIED** | `dotnet list package --vulnerable --include-transitive` yêu cầu SDK vắng mặt. |
| OWASP dependency-check | **UNVERIFIED** | Java/Maven dụng cụ vắng mặt. |
| `cargo audit` | **UNVERIFIED** | Không có dụng cụ Rust/Cargo. Bốn cảnh báo gỉ vẫn còn được ghi nhận. |
| `govulncheck` | Không thể áp dụng | Không tìm thấy biểu đồ Go. |
| Gitleaks 8.30.1 | Ba ứng cử viên cây làm việc bị gạch bỏ | Phân loại riêng đã xác định một sự thay thế hệ vỏ không bí mật và hai JWT tài liệu đã hết hạn. Giá trị chữ ký và sự chấp nhận hiện tại của các thẻ đó vẫn chưa được xác minh; không có thẻ nào được xác nhận là một thông tin xác thực trực tiếp. Các bản dịch được tạo ra, phụ thuộc và xây dựng bị loại trừ. Lịch sử Git không được quét. |

Không có tư vấn ứng dụng mới nào được xác nhận được thiết lập ngoài sổ đăng ký trực tiếp bằng cách quét bổ sung hoàn tất. Các quét gốc không hoàn thiện có nghĩa là không phải bằng chứng cho thấy GitHub tìm thấy mọi vấn đề. Nếu ứng viên là một thông tin xác thực, hãy xử lý nó như bị tổn hại: người sở hữu phải xoay nó ngay lập tức và quyết định viết lại lịch sử. Đừng sao chép giá trị hiệu bài vào vấn đề, PR, hay báo cáo này.

### Thiết lập bảo mật

Thiết lập chỉ được kiểm tra; không có thay đổi nào.

| Đang đặt | Quan sát | Hành động được đề xuất |
|---|---|---|
| Cảnh báo của Dependabot | Đang đọc truy cập tới 185 cảnh báo trực tiếp; endpoint thiết lập HTTP 404 | Quản trị viên nên xác nhận thiết lập và cho phép tính toán lại sau khi hợp nhất. |
| Cập nhật bảo mật | **UNVERIFIED: HTTP 404** | Yêu cầu xác minh quản trị viên; không có PR Dependabot mở không phải là bằng chứng cho thấy các bản cập nhật bị vô hiệu hóa. |
| Cập nhật phiên bản | Không tìm thấy `.github/dependabot.yml` hay `.yaml` theo dõi | Thêm vùng phủ sóng cho mọi thư mục biểu thị và hệ sinh thái sau khi người duy trì xem xét. |
| Mã QL mặc định setup/languages | **UNVERIFIED: HTTP 403**, cần thiết quyền quản trị; không tìm thấy tiến trình công việc CodeQL theo dõi | Xác nhận cấu hình và vùng phủ thực tế cho ngôn ngữ có mặt. |
| Bảo vệ scanning/push bí mật | **UNVERIFIED**: endpoint cảnh báo 404, cài đặt bảo mật kho không có trong phản hồi | Quản trị viên phải phân biệt các tính năng bị tắt với truy cập không đủ. |
| Báo cáo lỗ hổng riêng | API trả về `enabled: false` một cách rõ ràng | Xác nhận chính sách với người duy trì; MSRC là lộ trình báo cáo được ghi lại. Đừng bật một đường dẫn báo cáo cạnh tranh mà không được chấp thuận. |

## Các vấn đề tài liệu

Trình kiểm tra liên kết đã phân tích **158 tệp Đánh dấu bằng tiếng Anh**, tìm **599 lần gặp liên kết cục bộ** và **601 mục tiêu bên ngoài duy nhất** trước khi báo cáo mới. Nó tìm thấy 583 đường dẫn cục bộ hiện có và 16 lần xuất hiện đường dẫn thiếu. Kết quả bên ngoài là 530 có thể tiếp cận, 34 ứng cử viên HTTP 404/410 được xác nhận bằng GET, 27 câu trả lời HTTP chưa được xác minh, 9 lỗi mạng và 1 URL example/local bỏ qua. Một 404 xác thực hoặc phụ thuộc vào ngữ cảnh có thể không chỉ ra một tài nguyên đã nghỉ hưu.

<!-- audit:links -->

| Nguồn | Đích | Đang tìm |
|---|---|---|
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/code/weather_mcp/README.md` | `.vscode/tasks.json` | Thiếu đường dẫn (4 lần xuất hiện) |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/code/weather_mcp/README.md` | `.vscode/launch.json` | Thiếu đường dẫn (2 lần xuất hiện) |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/code/weather_mcp/README.md` | `.aitk/mcp.json` | Thiếu đường dẫn (2 lần xuất hiện) |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/code/github_mcp_server/README.md` | `.vscode/tasks.json` | Thiếu đường dẫn (4 lần xuất hiện) |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/code/github_mcp_server/README.md` | `.vscode/launch.json` | Thiếu đường dẫn (2 lần xuất hiện) |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/code/github_mcp_server/README.md` | `.aitk/mcp.json` | Thiếu đường dẫn (2 lần xuất hiện) |
| `02-Security/azure-content-safety.md` | https://learn.microsoft.com/azure/ai-services/content-safety/concepts/prompt-shield | GET 404; thay thế UNVERIFIED |
| `02-Security/azure-content-safety.md` | https://learn.microsoft.com/rest/api/contentsafety/ | GET 404; thay thế UNVERIFIED |
| `02-Security/azure-content-safety.md` | https://learn.microsoft.com/azure/ai-services/content-safety/quickstart-csharp | GET 404; thay thế UNVERIFIED |
| `02-Security/azure-content-safety.md` | https://learn.microsoft.com/azure/ai-services/content-safety/quickstart-client-libraries-rest-api | GET 404; thay thế UNVERIFIED |
| `02-Security/azure-content-safety.md` | https://learn.microsoft.com/azure/ai-services/content-safety/concepts/best-practices | GET 404; thay thế UNVERIFIED |
| `02-Security/mcp-best-practices.md` | https://learn.microsoft.com/azure/architecture/example-scenario/confidential/end-to-end-encryption | GET 404; thay thế UNVERIFIED |
| `02-Security/mcp-best-practices.md` | https://learn.microsoft.com/azure/architecture/guide/responsible-ai/responsible-ai-overview | GET 404; thay thế UNVERIFIED |
| `02-Security/mcp-best-practices.md` | https://learn.microsoft.com/security/engineering/devsecops | GET 404; thay thế UNVERIFIED |
| `02-Security/mcp-best-practices.md` | https://learn.microsoft.com/security/engineering/infrastructure-security | GET 404; thay thế UNVERIFIED |
| `03-GettingStarted/01-first-server/README.md`; `03-GettingStarted/README.md` | https://learn.microsoft.com/samples/azure-samples/mcp-container-ts/mcp-container-ts/ | GET 404; thay thế UNVERIFIED |
| `03-GettingStarted/01-first-server/README.md`; `03-GettingStarted/README.md` | https://learn.microsoft.com/samples/azure-samples/openai-mcp-agent-dotnet/openai-mcp-agent-dotnet/ | GET 404; thay thế UNVERIFIED |
| `03-GettingStarted/02-client/README.md` | https://github.com/modelcontextprotocol/csharp-sdk/blob/main/src/ModelContextProtocol/Client/ | GET 404; thay thế UNVERIFIED |
| `03-GettingStarted/03-llm-client/README.md` | https://platform.openai.com/docs/libraries/rust#rust | GET 404; thay thế UNVERIFIED |
| `04-PracticalImplementation/README.md` | https://github.com/orgs/modelcontextprotocol/discussions/246 | GET 404; thay thế UNVERIFIED |
| `05-AdvancedTopics/README.md` | https://learn.microsoft.com/en-us/ai-services/ | GET 404; thay thế UNVERIFIED |
| `05-AdvancedTopics/mcp-contextengineering/README.md` | https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/context-window | GET 404; thay thế UNVERIFIED |
| `05-AdvancedTopics/mcp-contextengineering/README.md` | https://www.microsoft.com/en-us/research/blog/retrieval-augmented-generation-rag-and-frontier-models/ | GET 404; thay thế UNVERIFIED |
| `06-CommunityContributions/README.md`; `11-MCPServerHandsOnLabs/README.md`; `11-MCPServerHandsOnLabs/README.md`; `12-tooling/README.md`; `12-tooling/README.md`; `README.md` | https://github.com/orgs/modelcontextprotocol/discussions | GET 404; thay thế UNVERIFIED |
| `07-LessonsfromEarlyAdoption/README.md`; `07-LessonsfromEarlyAdoption/README.md`; `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab2/README.md` | https://github.com/microsoft/files-mcp-server | GET 404; thay thế UNVERIFIED |
| `07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md`; `07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md` | https://code.visualstudio.com/docs/copilot/copilot-mcp | GET 404; thay thế UNVERIFIED |
| `07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md` | https://devblogs.microsoft.com/azure-sql/introducing-mssql-mcp-server/ | GET 404; thay thế UNVERIFIED |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md`; `11-MCPServerHandsOnLabs/09-VS-Code/README.md` | https://modelcontextprotocol.io/docs/best-practices | GET 404; thay thế UNVERIFIED |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/README.md` | https://modelcontextprotocol.io/docs/sdk/python | GET 404; thay thế UNVERIFIED |
| `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab3/README.md` | https://code.visualstudio.com/docs/ai/ai-toolkit | GET 404; thay thế UNVERIFIED |
| `11-MCPServerHandsOnLabs/02-Security/README.md`; `11-MCPServerHandsOnLabs/04-Database/README.md`; `11-MCPServerHandsOnLabs/06-Tools/README.md` | https://www.postgresql.org/docs/current/security.html | GET 404; thay thế UNVERIFIED |
| `11-MCPServerHandsOnLabs/02-Security/README.md`; `11-MCPServerHandsOnLabs/04-Database/README.md` | https://docs.microsoft.com/azure/architecture/patterns/multitenancy | GET 404; thay thế UNVERIFIED |
| `11-MCPServerHandsOnLabs/07-Semantic-Search/README.md` | https://platform.openai.com/docs/guides/embeddings/what-are-embeddings | GET 404; thay thế UNVERIFIED |
| `11-MCPServerHandsOnLabs/07-Semantic-Search/README.md` | https://www.pinecone.io/learn/vector-search-optimization/ | GET 404; thay thế UNVERIFIED |
| `11-MCPServerHandsOnLabs/07-Semantic-Search/README.md` | https://weaviate.io/blog/vector-search-best-practices | GET 404; thay thế UNVERIFIED |
| `11-MCPServerHandsOnLabs/07-Semantic-Search/README.md` | https://blog.vespa.ai/hybrid-search/ | GET 404; thay thế UNVERIFIED |
| `11-MCPServerHandsOnLabs/11-Monitoring/README.md` | https://cloud.google.com/architecture/framework/reliability/monitoring-alerting-logging | GET 404; thay thế UNVERIFIED |
| `11-MCPServerHandsOnLabs/12-Best-Practices/README.md`; `12-tooling/01-copilot-app/README.md` | https://github.com/microsoft/MCP-Server-and-PostgreSQL-Sample-Retail/discussions | GET 404; thay thế UNVERIFIED |
| `README.md` | https://GitHub.com/microsoft/mcp-for-beginners/watchers | GET 404; thay thế UNVERIFIED |
| `README.md` | https://GitHub.com/microsoft/mcp-for-beginners/stargazers | GET 404; thay thế UNVERIFIED |

<!-- /audit:links -->

Liên kết HTML thô, neo header, địa chỉ Mạng được tạo động, và địa chỉ Mạng bên trong ví dụ rào cản không được kiểm tra hết sức. Bằng chứng bị hạn chế giữ lại mọi ánh xạ URL/source. Không có địa chỉ Mạng thay thế nào được đoán chỉ để tắt kiểm tra.

README gốc và hướng dẫn học tập giờ đây liên kết cuộc kiểm tra này và phân biệt các mẫu kế thừa với tính sẵn có của SDK hiện tại. Bản ghi thay đổi ghi lại những sửa chữa này. Hai READmE máy tính ghi lại giao thức kế thừa thực tế, các yêu cầu kiểm thử và stderr. Các đoạn khác và bảng chương trình học đầy đủ chưa được đối chiếu hết mức với mọi phụ thuộc đã thay đổi.

PR # 1279 nâng mức tối thiểu TypeScript README server đầu tiên, client, và LLM-client lên Node.js 20, khớp với bộ điều hợp Hono bị khóa thay vì hứa hẹn tương thích Node.js 18. Tất cả các phạm vi động cơ Node bị khóa trong các dự án này chấp nhận 20.0.0; đây là một kiểm tra siêu dữ liệu, không thực hiện trên Node.js 20.

## Ưu tiên khắc phục hậu quả

| Ưu tiên | Hành động | Chủ module/role | Nỗ lực |
|---|---|---|---|
| Tới hạn | Xem lại và hợp nhất ba PR đã lọc, rồi hỏi lại một lần nữa; đừng giả định đóng tự động | Mô-đun 02,03,10 bộ bảo dưỡng | M |
| Tới hạn | Giải quyết các nhóm tư vấn còn lại và xác thực mọi đường dẫn bị ảnh hưởng; các trình chặn nằm trong thanh ghi bị hạn chế | Mô-đun 03, 04, 10 và bộ bảo trì mẫu Rust | L |
| Cao | Phân loại riêng các ứng viên bí mật và cảnh báo quét bí mật không thể truy cập; chỉ luân chuyển khi xác định được giấy tờ thực sự | Kho mã | M |
| Cao | Xem xét an ninh nguồn cơ sở hoàn chỉnh, quét hệ sinh thái bản địa, kiểm tra HTTP, kiểm tra cloud/database và cài đặt sạch chỉ đọc | Tất cả các chủ mẫu | L |
| Cao | Đi qua các mẫu SDK cũ với các kiểm tra hồi quy cấp giao thức; bảo tồn các nhãn cũ rõ ràng cho đến khi được kiểm tra | Mô-đun 03,04,09,10 | L |
| Vừa | Thay thế các kiểm thử giữ chỗ thất bại và thêm các kiểm thử khói còn thiếu; hoàn thành bằng chứng thực thi cho mỗi mẫu | Mô-đun 03 và các bài thực hành còn lại | L |
| Vừa | Hoà giải ba cảnh báo cũ với biểu đồ phụ thuộc nhánh mặc định trước khi có bất kỳ sự sa thải hợp lý nào | Quản trị bảo mật kho lưu | S |
| Vừa | Xác nhận cài đặt bảo mật và thêm phạm vi cập nhật phiên bản khi xem xét người duy trì | Quản trị viên kho mã | M |
| Thấp | Sửa chữa các liên kết cục bộ đã xác nhận và xác minh các thay thế cho các ứng cử viên 404 bên ngoài | Mô-đun từ 02 đến 12 và điều hướng gốc | M |
| Thấp | Tái tạo các bản dịch sau khi thay đổi nguồn tiếng Anh được chấp thuận hợp nhất | Chủ sở hữu tự động dịch | S |

## Quyết định của con người

- Giao trách nhiệm cho chủ sở hữu có trách nhiệm đối với các nhóm cảnh báo chưa được giải quyết và thực hiện mẫu không đầy đủ; vai trò của chủ sở hữu trong báo cáo này không phải là nhiệm vụ của người đứng tên.
- Quyết định có nên giữ lại các bài học di sản hay tài trợ cho việc di cư SDK được xác nhận đầy đủ hay không.
- Phục hồi quyền truy cập vào đồ tạo tác đã vá không sẵn có, hoặc chọn thay thế được hỗ trợ sau khi xem xét khả năng tương thích. Đừng bỏ qua kiểm tra chứng nhận.
- Chỉ quyết định sa thải cảnh báo sau khi kiểm tra bằng chứng áp dụng hạn chế; không có gì được thực hiện ở đây.
- Nếu bất kỳ ứng cử viên bí mật nào là thật, xoay nó và quyết định xem lịch sử có cần viết lại hay không. Không xoay vòng giấy tờ hay phá hoại lịch sử.
- Nhờ quản trị viên kiểm tra thiết lập trình quét không thể truy cập và quyết định xem việc vô hiệu hóa báo cáo riêng có phải là cố ý theo chính sách MSRC hay không.
- Cung cấp môi trường kiểm thử cloud/database đã được phê duyệt và thông tin đăng nhập thông qua các kênh an toàn cho các xác nhận trực tiếp còn lại.

## Bằng chứng và phán quyết

Phiên kiểm tra vẫn giữ các bản xuất cảnh báo before/after, lỗi API, siêu dữ liệu phát hành chính thức, hàng tồn kho và pin JSON, nhật ký lệnh npm, kết xuất `pip-audit`, kết quả kiểm tra yêu cầu stdio chính xác, kết quả liên kết và báo cáo Gitleaks đã biên tập lại. Người bạn đồng hành bị hạn chế tham chiếu các hiện vật này mà không cam kết thông tin xác thực hoặc hồ sơ bảo mật xác thực thô.

* * Hiện tại với đặc tả MCP mới nhất: một phần. Tất cả các mẫu đều hoạt động:
chưa được thiết lập. Secure: chưa được thiết đặt. ** Đường cơ sở là hiện tại và giảng dạy cụ thể và các lỗi máy tính được sửa chữa, nhưng tám server quan sát vẫn trên giao thức cũ và phạm vi execution/security đáng kể vẫn chưa được xác minh. Câu hỏi trực tiếp cuối cùng vẫn có ** cảnh báo Dependabot mở:
21 trường hợp nguy cấp, 45 trường hợp cao, 97 trường hợp trung bình và 22 trường hợp thấp. Ba PRs mới di chuyển 149 trường hợp cảnh báo ban đầu ra khỏi phạm vi báo cáo của chúng tại địa phương; ba cảnh báo trực tiếp khác đã rõ ràng ở khu vực chính được kiểm tra, và 33 trường hợp vẫn bị ảnh hưởng hoặc không được xử lý tại địa phương. Số lượng quét bí mật không được biết, không phải là 0.
