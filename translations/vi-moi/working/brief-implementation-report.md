# Tóm tắt sản xuất-khoảng trống: báo cáo thực hiện

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Ngày báo cáo:** 2026-12-05.
**Tóm tắt:** "MCP cho Người mới bắt đầu: nơi khoá học hiện tại ngừng sản xuất", được kiểm tra tại `063e064` so với bản sửa đổi ổn định 2026-07-28.
**Cơ sở nhánh:** `063e06425d9eebc2074ab2c85810ecd13ea32140`.
**Phạm vi:** Các nguồn tiếng Anh trong các mô-đun 00-12, tài liệu gốc và CI. Không có tệp nào dưới `translations/` hoặc `translated_images/` được chỉnh sửa.

> [!NOTE]
> Báo cáo này thay thế các tuyên bố khoảng trống trong [bản kiểm kê di chuyển 2026-07-28](mcp-2026-07-28-migration.md) khi hai bên không đồng ý. Hàng tồn kho đó được giữ nguyên như lịch sử kiểm toán có ngày.

## Cách đọc kết quả

Sự đối chiếu của **Cổng client/server bị thiếu bây giờ được thực hiện.** Plan vào ngày 5/12 cho thấy các server cổng ban đầu chỉ được kiểm tra. Theo dõi thêm tất cả 32 kịch bản khách ngược dòng yêu cầu và một khách âm, với bằng chứng được giữ lại. 36 hàng ma trận là OK theo các tiêu chí teaching/fixture dưới đây, không phải là chứng nhận độ sẵn sàng sản xuất. Năm lỗi chính tắc của server đã được sửa chữa; **29 vẫn được ghi rõ ràng là được gạch chân vì không được thực hiện trong phạm vi bài học**.

- **Đã thử** là một bài kiểm thử có kiểm tra thực hành hành vi và được thông qua trong môi trường bên dưới.
- **Giảng** có nghĩa là một bài học giải thích quy tắc, nhưng không có mẫu khóa nào có bề mặt thực thi cho nó. Lý do được nêu ra.
- **UNVERIFIED** nghĩa là một tấm séc không được kiểm tra, với lý do.
- Trạng thái OK trong ma trận khoảng trống có nghĩa là hành động được khuyến nghị của tóm tắt đã được thực hiện và việc cố định hoặc kiểm thử của nó đã được thông qua. Nó không xác nhận mọi lần thực hiện trong khóa học.

## Môi trường

| Công cụ | Phiên bản đã dùng | Đích kho thư |
| --- | --- | --- |
| Python | 3.13.14 | 3.13.17 (không có sẵn trên máy build; UNVERIFIED trên bản vá chính xác) |
| `mcp` (Python SDK) | 2.3.0 | 2.3.0 |
| pytest | 9.2.0 | 9.2.0 |
| Node.js | 26.14.0 | 26.14.0 |
| SDK.NET | 10.0.404 | 10.0.404 |
| `ModelContextProtocol` (C #) | 2.4.1 | 2.4.1 |
| Java (Temurin) / Maven | 25.0.5.1 / 3.9.11 | 25.0.5.1 +2 |
| Rust (`rustc`, `cargo`) / `rmcp` | 1.100.1 / 3.12.1 | 1.100.1 / 3.12.1 |
| Sự phù hợp ngược dòng | `@modelcontextprotocol/conformance@0.2.0-alpha.12` tại `c37eec8` | Xem [pin phù hợp](#open-decisions-and-defaults) |

Tất cả các chạy cục bộ đều trên Windows 11. phục hồi gói sử dụng gương nội bộ, vì vậy một npm hoặc PyPI phục hồi công khai là UNVERIFIED.

Môi trường cục bộ ở trên khác với
[đã quan sát GitHub Actions chạy](#observed-github-actions). Các
[ngày quan sát từ xa](../03-GettingStarted/20-migrate-legacy-peer/remote-observations/README.md) sử dụng cùng một chương client Python, không có thông tin xác thực hoặc các lời gọi công cụ.

## Tái sản xuất phần 10

| Lệnh | Kết quả |
| --- | --- |
| `python ./03-GettingStarted/17-stateless-core/test_protocol.py -- python ./03-GettingStarted/17-stateless-core/solution/python/server.py` | 5 kiểm thử OK, bao gồm localhost/127.0.0.1 Chấp nhận xuất xứ và từ chối xuất xứ bên ngoài |
| `python ./03-GettingStarted/18-multi-round-trip/test_protocol.py -- python ./03-GettingStarted/18-multi-round-trip/solution/python/server.py` | 5 bài kiểm thử OK |
| `python -m pytest -q -p no:cacheprovider ./03-GettingStarted/samples/python/test_calculator.py ./03-GettingStarted/tests/python/test_mrtr.py` | 8 lần qua |
| `python -m pytest -q -p no:cacheprovider ./03-GettingStarted/tests/python/test_protocol.py` | 18 đã qua |
| `python -m pytest -q -p no:cacheprovider ./06-CommunityContributions/samples/python/test_csv_server.py` | 6 đã qua |

Tất cả năm lệnh đã được chạy lại vào ngày 5 tháng 12 sau khi quan sát từ xa thay đổi. Sau sự thay đổi nguồn gốc lặp lại, các kiểm tra giao thức 3.17 và cả hai chạy server ngược dòng đều được chạy lại: server bài học có 29 kiểm tra cơ sở đã biết, 0 kiểm tra cơ sở bất ngờ và 0 kiểm tra cũ, và vật cố tham chiếu vượt qua tất cả 37 kịch bản yêu cầu mà không có cơ sở. Bộ di chuyển mở rộng riêng biệt đã vượt qua **25 bài kiểm thử, 21 bài kiểm thử**; năm kiểm thử quan sát của nó chỉ sử dụng các khung lặp lại hoặc đóng băng.

Đầu dò sẵn sàng HTTP 3.18 không còn số lần trong lần chạy đầu tiên lạnh. Sửa chữa nằm trong [`readiness.py`](../../../03-GettingStarted/18-multi-round-trip/readiness.py); không có khẳng định bị suy yếu.

### Bộ CI mẫu và bộ ngôn ngữ

Trình chạy mẫu là [`samples_ci.py`](../../../.github/scripts/samples_ci.py), được điều khiển bởi [`samples.json`](../../../.github/samples.json). Các bài kiểm thử đơn vị riêng của nó vượt qua (55 OK, bao gồm lựa chọn bộ dịch chuyển ngoại tuyến khi một sự thay đổi chụp từ xa).

| Hệ sinh thái | Kết quả | Không chạy, và tại sao |
| --- | --- | --- |
| npm (TypeScript) | Chuyển | Không có |
| pip (Python) | Chuyển | `10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit` UNVERIFIED (cần host Bộ công cụ AI). lệnh bộ của Module 05 được chuyển qua (33 được chuyển qua), nhưng cài đặt CI của nó là UNVERIFIED vì gương chậm `openai==3.61.0`, một chân Dependabot ngược dòng |
| NuGet (.NET) | Chuyển | Không có |
| Maven (Java) | Chuyển | Không có |
| Hàng hoá (Chân) | Chuyển | `03-llm-client` và server HTTP `06-http-streaming` cần trình biên dịch C cho `ring` / `aws-lc-sys`; UNVERIFIED trên máy này |
| Sự phù hợp ngược dòng | Theo dõi chạy cục bộ: 32 kịch bản khách yêu cầu vượt qua (402 kiểm tra); 37 yêu cầu cố định-server kịch bản vượt qua; cả hai điều khiển tiêu cực đều thất bại chính xác như mong đợi; server kinh điển có 29 đã biết, 0 bất ngờ, 0 thất bại cũ | Trước đó GitHub Actions tại `def2bac38` chỉ bao gồm các server và 34 lỗi kinh điển; nó không chứng thực tiếp theo |

Một `pytest` trần trong `05-AdvancedTopics` được sử dụng để thu thập các thư mục bài thực hành đệ quy, nơi các tên `client.py` và `server.py` va chạm.
[`05-AdvancedTopics/pytest.ini`](../../../05-AdvancedTopics/pytest.ini) giới hạn nó trong bộ mô-đun, phù hợp với lệnh CI. Các bài thực hành giữ các lệnh `unittest` riêng của họ.

<a id="observed-github-actions"></a>

### GitHub Actions quan sát được

[chạy theo chuẩn](https://github.com/microsoft/mcp-for-beginners/actions/runs/47464520711) đã hoàn thành thành công trên **2026-12-05 lúc 01:5 8:02 UTC** cho `def2bac38bfe60a1c4e59e6d28f708eaef134846`.

- Canonical server: 34 lỗi được ghi lại, 0 bất ngờ, 0 cũ.
- Server thiết bị: không có kiểm tra bắt buộc bị lỗi.
- Âm fixture: thoát 1 trên chính xác ba lần kiểm tra phiên bản dự kiến.

[chạy CI mẫu](https://github.com/microsoft/mcp-for-beginners/actions/runs/47464520813) cho cùng một sửa đổi đã hoàn thành thành công trên **2026-12-05 lúc 02:08:12 UTC**:
Tất cả các công việc của **58 việc làm** đều thành công (chọn lựa cộng với 57 công việc mẫu). Các công việc này bao gồm các bài kiểm thử xác thực của TypeScript, trình điều khiển dây, hợp đồng Python/.NET và các bộ Java/Rust. Quy trình làm việc được chạy trên `ubuntu-24.04`; năm bài kiểm thử ngôn ngữ 3.20, bao gồm cả các bài kiểm thử quan sát từ xa ngoại tuyến mới, đều được thông qua. Đây là các kết quả của quy trình làm việc, không phải là tỷ lệ thông qua các trường hợp kiểm tra toàn khóa học.

Các chạy này thay thế bằng chứng trước đó tại `da9ffd081`, bao gồm cảnh báo kiểm chứng Linux đang chờ xử lý trước đây của báo cáo. Chúng chỉ chứng thực bản sửa đổi đã nêu; không có công việc xếp hàng hay vượt qua bản sửa đổi trước đó xác nhận một cam kết mới hơn.

<a id="conformance-follow-up-december-5"></a>

### Theo dõi sự phù hợp, ngày 5 tháng 12

[cổng khách](../.github/conformance/README.md#sdk-client-and-negative-client) mới không có đường cơ sở thất bại. Tất cả 32 kịch bản cần thiết đều được thông qua, bao gồm các trường hợp âm tính của người cấp, tăng phạm vi, siêu dữ liệu, phản chiếu tiêu đề và MRTR. Bảy kịch bản thông tin bổ sung rõ ràng không được trình điều khiển này hỗ trợ, với các thất bại ngược dòng của chúng được giữ lại riêng biệt.

Client chứa siêu dữ liệu bị mất chỉ thất bại ở `request-metadata:sep-2575-client-populates-meta`. Bảy bài kiểm thử chạy bao gồm các kết quả bị mất, các lần vượt qua bất ngờ và các lần thất bại sai. Hai bài kiểm thử cửa-thực bao gồm luồng đăng ký đã sửa và siêu dữ liệu nhận dạng. Cả năm lệnh 10 vẫn giữ lại số lần vượt qua đã ghi lại sau khi thay đổi.

Đường cơ sở kinh điển giảm từ 34 xuống còn 29 sau khi sửa các phản hồi lắng nghe đệm, thêm siêu dữ liệu phiên bản bản sao và cho phép Origins chỉ lặp lại trong các cổng ngôn ngữ HTTP 3.17. Mỗi mục còn lại được dán nhãn `not implemented in lesson scope`; mẫu giỏ hai công cụ không hiển thị các khả năng cố định ngược dòng đó. Riêng, vật cố tham chiếu đầy đủ vượt qua tất cả 37 kịch bản server cần thiết mà không có đường cơ sở. Kết quả vật cố đó không xác nhận mẫu bài học.

Client `json-schema-ref-no-deref` ghim giả định đòi hỏi một vòng đời cũ được chọn rõ ràng. Pass của nó chứng minh xử lý `$ref` an toàn, chứ không phải hỗ trợ dây tháng Bảy. Trình điều khiển ghi lại ngoại lệ cùng với bằng chứng dây khác của nó.

<a id="updated-gap-matrix"></a>

## Ma trận khoảng cách đã cập nhật

Mỗi dòng giữ lại từ ngữ của tóm tắt cho khu vực. Số dòng trong tóm tắt tham khảo cam kết được kiểm toán.

| Vùng đặc | Đã | Bây giờ | Bằng chứng | Phần còn lại hoặc trình chặn |
| --- | --- | --- | --- | --- |
| Phong bì yêu cầu hiện đại và lỗi phiên bản | OK | OK | Phong bì được chú thích trong [server đầu tiên](../03-GettingStarted/01-first-server/README.md); [`test_protocol.py`](../../../03-GettingStarted/17-stateless-core/test_protocol.py) kiểm tra `-32022` với `supported` / `requested` | Không có |
| Client phải phát hiện ra trước? | INCORRECT | OK | [Inspector](../03-GettingStarted/13-mcp-inspector/README.md) bây giờ nói "client này phát hiện trước" và hiển thị hai yêu cầu đầu tiên hợp lệ; [`test_transcript.py`](../../../03-GettingStarted/17-stateless-core/test_transcript.py) gửi `tools/list` là yêu cầu hiện đại đầu tiên bằng năm ngôn ngữ | Không có |
| Trường nhận dạng so với xác thực | INCONSISTENT | OK | [Bảo mật](../02-Security/README.md) và [Các khái niệm cốt lõi](../01-CoreConcepts/README.md) đồng ý: đồng nhất thức là một THƯỜNG XUYÊN và một quy ước mẫu. [`test_gateway.py`](../../../05-AdvancedTopics/mcp-gateway-policy/solution/python/test_gateway.py) `test_identity_comes_from_token_not_client_info_or_headers` | Không có |
| Tương thích Stdio và dự phòng | SHALLOW | OK | Các ngang hàng bị đóng băng trong [bài học 3.20](../03-GettingStarted/20-migrate-legacy-peer/README.md); [`test_migration.py`](../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/test_migration.py) (25 thử, bao gồm bảo vệ quan sát từ xa) cộng với các cổng TypeScript, C #, Rust và Java. Lỗi quyền hạn được giữ riêng biệt với fallback | Quan sát từ xa không chứng nhận hỗ trợ tháng 7 được lưu trữ |
| Không có phiên chạy; các xử lý do server phát hành | OK | OK | Từ "Vé hoan nghênh" trong [3.17](../03-GettingStarted/17-stateless-core/README.md); xử lý của người gọi A bị từ chối cho người gọi B trong [`test_advanced.py`](../../../05-AdvancedTopics/tests/test_advanced.py) | Không có |
| Yêu cầu phần đầu HTTP và GET lỗi thời | OK | OK | Các trường hợp tiêu cực được tái sử dụng trong [`test_gateway.py`](../../../05-AdvancedTopics/mcp-gateway-policy/solution/python/test_gateway.py), bao gồm `test_tools_list_without_mcp_name_passes` | Không có |
| Tham số tự chọn phản chiếu và chính sách cổng | SHALLOW | OK | [Bài thực hành Gateway](../05-AdvancedTopics/mcp-gateway-policy/README.md): chú thích không bí mật `region`, valid/invalid, không khớp thân; Python (44 bài kiểm thử) và [TypeScript](../../../05-AdvancedTopics/mcp-gateway-policy/solution/typescript/test/gateway.test.ts) (27) | Chính sách APIM tùy chọn không được áp dụng cho một cổng trực tiếp (UNVERIFIED; không có tài nguyên trả tiền) |
| Phản hồi SSE bị đặt sai, hãy thử lại | SHALLOW | OK | Các kiểm tra phản hồi đã bỏ của cổng (một ID yêu cầu mới không lặp lại việc ghi); [`test_subscriptions.py`](../../../03-GettingStarted/19-subscriptions/solution/python/test_subscriptions.py); [vết thời gian thực](../../../05-AdvancedTopics/mcp-realtimestreaming/traces/test_traces.py) | Vết thời gian thực dùng sự vận chuyển trong bộ nhớ |
| Thông báo về cước phí so với yêu cầu | SHALLOW | OK | [Bài học 3.19](../03-GettingStarted/19-subscriptions/README.md): ack, lọc, ID thuê bao, server và nghe lại, `test_graceful_close_then_relisten_and_refetch`; [máy ghi âm dây](../../../03-GettingStarted/19-subscriptions/solution/python/wire_recorder.py) | Chỉ Python |
| Thứ tự các trường nhớ tạm và các công cụ ổn định | OK | OK | Séc 3.17; [`test_tool_design.py`](../../../08-BestPractices/tool-design/solution/python/test_tool_design.py) | Không có |
| Bộ nhớ tạm cá nhân, sắp thứ tự, kinh tế bộ nhớ nhanh | SHALLOW | OK | [Bài thực hành bộ nhớ tạm](../04-PracticalImplementation/caching/README.md); [`test_caching.py`](../../../04-PracticalImplementation/samples/python/tests/test_caching.py) (13: đếm cold/warm/expired, con trỏ khác biệt, công tắc bộ gọi, một `listChanged` mất hiệu lực, MRTR không bao giờ được lưu trữ, tính ổn định tiền tố nhắc được đo riêng); [Cổng TypeScript](../../../04-PracticalImplementation/caching/typescript/test/cache.test.ts) (8) | Độ ổn định Prompt-prefix được đo bằng byte, không phải là lần cập nhật bộ nhớ tạm nhà cung cấp |
| Tài nguyên và lỗi dành riêng | OK | OK | Gặp lỗi khi tham chiếu nhanh trong [hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md) bao gồm `-32021`, server cũ `-32002` và vùng dành riêng | Không có |
| Phương pháp đã gỡ bỏ và ghi lưu được khuyến cáo ngừng sử dụng | OK | OK | Ghi chú cấp nhật ký trên thẻ tham chiếu; `ping` và `logging/setLevel` trả lại `404` với `-32601` trong [`test_advanced.py`](../../../05-AdvancedTopics/tests/test_advanced.py) | Không có |
| Truyền theo dõi trên hop MCP | SHALLOW | OK | Xác nhận W3C `traceparent` / `tracestate` / `baggage` trong các bài kiểm thử cổng; dấu vết tương quan giữa hai quy trình trong [`test_two_replicas.py`](../../../11-MCPServerHandsOnLabs/10-Deployment/two-replicas/solution/python/test_two_replicas.py) | Chưa chạy hậu phương xuất ra |
| MRTR và `resultType` | OK | OK | [`test_result_type.py`](../../../03-GettingStarted/18-multi-round-trip/solution/python/test_result_type.py) từ chối một giá trị chưa biết và phạm vi "không có nghĩa là hoàn thành" cho các đồng nghiệp trước đó | Không có |
| Tạo ra chế độ | SHALLOW | OK | [`test_url_mode.py`](../../../03-GettingStarted/18-multi-round-trip/solution/python/test_url_mode.py) (22): đích chính xác, chấp thuận, không lấy trước, không bí mật trong khung, thử lại cho kết quả, không có `elicitation/complete`; tính chẵn lẻ của Java [`UrlClientTest`](../../../03-GettingStarted/18-multi-round-trip/solution/java/src/test/java/com/microsoft/mcp/sample/mrtr/UrlClientTest.java) | Chưa khởi chạy trình duyệt; đích đến là một sự lặp lại cố định |
| Roots/Sampling là khái niệm tương thích | OK | OK | [3.14](../03-GettingStarted/14-sampling/README.md) giữ URL của nó và chuyển hướng; [5.4](../05-AdvancedTopics/mcp-root-contexts/README.md) dẫn với các đối số rõ ràng; [5.6](../05-AdvancedTopics/mcp-sampling/README.md) là "Gọi trực tiếp một mô hình" | Không có |
| Đàm phán mở rộng chung | SHALLOW | OK | Yêu cầu tương tự có và không có phần mở rộng trong [`test_tasks.py`](../../../05-AdvancedTopics/mcp-tasks/solution/python/test_tasks.py) và [`test_events.py`](../../../05-AdvancedTopics/mcp-beta-extensions/solution/python/test_events.py); dự phòng không hỗ trợ EMA | Không có |
| Chính sách phát hành phần mở rộng | OUTDATED | OK | Thử nghiệm, Beta và Ổn định, và hỗ trợ gói vs dây vs host, trong [hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md) | Không có |
| Các tác vụ đồng bộ hóa | SHALLOW | OK | [Bài thực hành tác phẩm](../05-AdvancedTopics/mcp-tasks/README.md): opt-in, immediate vs task, restart, poll with jitter, `tasks/update`, terminal result, cancel intent, wrong caller; Python (21 test) và C # [`SelfTest.cs`](../../../05-AdvancedTopics/mcp-tasks/solution/csharp/SelfTest.cs) | Các tác vụ được ghim tại `ext-tasks@cc9aaac`; không có TypeScript hoặc Rust bài thực hành tác vụ |
| MCP Apps | OK | OK | So sánh Host-without-UI trong [3.15](../03-GettingStarted/15-mcp-apps/README.md) | Không có |
| Enterprise quản lý phần mở rộng xác thực và M2M | MISSING | OK | [Doanh nghiệp tự chọn](../05-AdvancedTopics/mcp-enterprise-auth/README.md): bảy bản sao HTTP, Python (33 bài kiểm thử) và TypeScript (13); ba khán giả riêng biệt, từ chối khán giả sai và một dự phòng không hỗ trợ | Chỉ các nhà phát hành cục bộ: Entra và Okta thực, xác nhận SAML và `server/discover` của vật cố định là UNVERIFIED |
| KỸ THUẬT, SỔ SÁT VIỄN THÔNG, THỂ T | MISSING | OK | [Trang so sánh](../06-CommunityContributions/discover-vs-trust/extensions-comparison.md) với giai đoạn và ngày; một môn tự chọn bị chặn trong [`mcp-beta-extensions`](../05-AdvancedTopics/mcp-beta-extensions/README.md) (17 bài kiểm thử); thẻ và kiểm tra kỹ năng trong [`test_discover_vs_trust.py`](../../../06-CommunityContributions/discover-vs-trust/solution/python/test_discover_vs_trust.py) | Kỹ năng chỉ được kiểm tra ở phía host |
| OAuth, siêu dữ liệu tài nguyên, CIMD/DCR | OK | OK | Thứ tự đăng ký theo quy định tại [Bảo mật](../02-Security/README.md); lưu mẫu xét nghiệm dự phòng DCR | Không có |
| Kiểm tra lẫn lộn RFC 9207 | OK | OK | Bài học liên kết vụ `flow.test.ts` và tên ba người phát hành | Không có |
| Phạm vi và bước tiến | SHALLOW | OK | Liên hợp các phạm vi, thử lại bị chặn, từ chối giữ cho truy cập hiện có: các kiểm thử đẩy mạnh cổng | Không có luồng trình duyệt PKCE (UNVERIFIED) |
| Cập nhật các thẻ bài và phát hiện nhà phát hành dựa trên đường dẫn | SHALLOW | OK | Thứ tự phát hiện nhà phát hành sai và thẻ nhớ làm mới bị từ chối trong các kiểm thử doanh nghiệp; cả hai đều không mở rộng quyền truy cập | Không có |
| Token passthrough, phó, SSRF, xử lý hành vi trộm cắp | OK | OK | "Kẻ cướp xử lý nhà nước" cho các endpoint hiện đại trong [Bảo mật](../02-Security/README.md) | Không có |
| Ngộ độc công cụ, đầu ra công cụ tiêm, chuỗi cung ứng | SHALLOW | OK | Cổng ngoại tuyến trong [Khám phá so với tin tưởng](../06-CommunityContributions/discover-vs-trust/README.md): mô tả đã thay đổi cần phê duyệt mới, dữ liệu đầu ra vẫn còn; kiểm tra thiết kế công cụ | Không có |
| Registry/discovery/publishing | SHALLOW | OK | `server.json` cục bộ được xác nhận đối với lược đồ ghim; đồng nhất nhận dạng gói và miền tên; không gửi công khai | Không có |
| Inspector, hợp đồng và hồi quy | SHALLOW | OK | [`conformance.yml`](../../../.github/workflows/conformance.yml) hiện bao gồm 32 kịch bản client SDK bắt buộc và 37 kịch bản server cố định bắt buộc, hồ sơ dây được giữ lại và các điều khiển âm chính xác thất bại cho cả hai vai trò; [kết quả theo](#conformance-follow-up-december-5) | Server Canonical giữ lại 29 kiểm tra có nhãn `not implemented in lesson scope`; kết quả sạch của thiết bị không chứng nhận nó. Một client ngược dòng giả định là di sản rõ ràng; bảy kịch bản thông tin không được trình điều khiển này hỗ trợ. Inspector 2.17.0 vẫn là UNVERIFIED |
| Phóng-ra, không có server và cost/latency | SHALLOW | OK | [Bài thực hành hai bản sao](../11-MCPServerHandsOnLabs/10-Deployment/two-replicas/README.md): các quy trình riêng biệt, kho chung, bản sao tái chế, độ trễ và dấu vết tương quan (7 kiểm thử) | Triển khai ACA là một lựa chọn tự chọn, không phải chạy (UNVERIFIED; trả tiền) |
| Thiết kế công cụ và kết quả được cấu trúc | SHALLOW | OK | [Thiết kế công cụ](../08-BestPractices/tool-design/README.md) (37 thử): kết xuất mảng và vô hướng, lỗi lược đồ, thành phần bị chặn, `$ref` chỉ cục bộ | Lựa chọn công cụ mô hình sử dụng một mẩu tất định, không phải là một mô hình sống |
| Con chạy sắp chữ trống | OK | OK | Kiểm tra riêng con trỏ trống và bỏ qua trong [`test_pagination.py`](../../../04-PracticalImplementation/samples/python/tests/test_pagination.py) | Không có |
| Di chuyển qua các ngôn ngữ | INCONSISTENT | OK | Một [bản ghi dây dùng chung](../../../03-GettingStarted/17-stateless-core/wire-transcript.json); [thẻ bài](../../../03-GettingStarted/20-migrate-legacy-peer/cards) cho mỗi ngôn ngữ; [ma trận khả năng](../03-GettingStarted/20-migrate-legacy-peer/capability-matrix.md) với [ngày chụp học tập](../03-GettingStarted/20-migrate-legacy-peer/remote-observations/README.md) và một dự kiến đầu dò hiện đại không được hỗ trợ | Go và Ruby chỉ là ghi chú tham chiếu; Các bản sửa đổi được lưu trữ tại Foundry vẫn là UNVERIFIED |
| Hướng dẫn cộng tác viên và bằng chứng tươi mới | OUTDATED | OK | [AGENTS.md](../AGENTS.md) sử dụng 00-12, hàng C # 2.4.1 và quy tắc thay thế rõ ràng | Không có |

<a id="coverage-of-the-normative-checklist"></a>

## Phạm vi của Danh mục quy phạm

| Mục danh mục | Bài học | Kiểm thử | Kết quả |
| --- | --- | --- | --- |
| M1 Không có phiên chạy; xử lý không phải là ủy quyền | [3.17](../03-GettingStarted/17-stateless-core/README.md), [Bảo mật](../02-Security/README.md) | [`test_advanced.py`](../../../05-AdvancedTopics/tests/test_advanced.py) (người gọi B từ chối xử lý của người gọi A); [`test_protocol.py`](../../../03-GettingStarted/17-stateless-core/test_protocol.py) | Đã thử |
| M2 Không khởi tạo; theo yêu cầu `_meta`; `-32022` | [3.17](../03-GettingStarted/17-stateless-core/README.md), [server đầu tiên](../03-GettingStarted/01-first-server/README.md) | [`test_protocol.py`](../../../03-GettingStarted/17-stateless-core/test_protocol.py); [`test_transcript.py`](../../../03-GettingStarted/17-stateless-core/test_transcript.py) | Đã thử |
| M3 `server/discover`; quy tắc thăm dò stdio | [3.20](../03-GettingStarted/20-migrate-legacy-peer/README.md), [3.13](../03-GettingStarted/13-mcp-inspector/README.md) | [`test_migration.py`](../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/test_migration.py) và cổng | Đã thử |
| M4 `subscriptions/listen` | [3.19](../03-GettingStarted/19-subscriptions/README.md) | [`test_subscriptions.py`](../../../03-GettingStarted/19-subscriptions/solution/python/test_subscriptions.py) | Đã thử (Python) |
| M5 No `ping` / `logging/setLevel`; mỗi yêu cầu `logLevel` | [Hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md) | [`test_advanced.py`](../../../05-AdvancedTopics/tests/test_advanced.py); [`test_protocol.py`](../../../03-GettingStarted/tests/python/test_protocol.py) | Đã thử |
| M6 Việc chọn tham gia; get/update/cancel | [Bài thực hành tác phẩm](../05-AdvancedTopics/mcp-tasks/README.md) | [`test_tasks.py`](../../../05-AdvancedTopics/mcp-tasks/solution/python/test_tasks.py); [`SelfTest.cs`](../../../05-AdvancedTopics/mcp-tasks/solution/csharp/SelfTest.cs) | Đã thử |
| M7 MRTR `input_required`, ID mới, trạng thái ràng buộc mờ đục | [3.18](../03-GettingStarted/18-multi-round-trip/README.md) | [`test_protocol.py`](../../../03-GettingStarted/18-multi-round-trip/test_protocol.py); [`test_mrtr.py`](../../../03-GettingStarted/tests/python/test_mrtr.py) | Đã thử |
| M8 `resultType`; không rõ bị từ chối; chỉ vắng mặt cho các đồng nghiệp cũ | [3.18](../03-GettingStarted/18-multi-round-trip/README.md) | [`test_result_type.py`](../../../03-GettingStarted/18-multi-round-trip/solution/python/test_result_type.py) | Đã thử |
| M9 Không nối lại SSE; ID mới; an toàn phát lại cấp ứng dụng | [Bài thực hành Gateway](../05-AdvancedTopics/mcp-gateway-policy/README.md), [rượu vang](../08-BestPractices/reliability-sidecars/README.md) | [`test_gateway.py`](../../../05-AdvancedTopics/mcp-gateway-policy/solution/python/test_gateway.py); [`test_subscriptions.py`](../../../03-GettingStarted/19-subscriptions/solution/python/test_subscriptions.py) | Đã thử |
| m1 Đàm phán mở rộng | [Bài thực hành tác phẩm](../05-AdvancedTopics/mcp-tasks/README.md), [Beta tự chọn](../05-AdvancedTopics/mcp-beta-extensions/README.md) | [`test_tasks.py`](../../../05-AdvancedTopics/mcp-tasks/solution/python/test_tasks.py); [`test_events.py`](../../../05-AdvancedTopics/mcp-beta-extensions/solution/python/test_events.py) | Đã thử |
| m2 W3C dấu vết các phím trong `_meta` | [Bài thực hành Gateway](../05-AdvancedTopics/mcp-gateway-policy/README.md), [hai bản sao](../11-MCPServerHandsOnLabs/10-Deployment/two-replicas/README.md) | [`test_gateway.py`](../../../05-AdvancedTopics/mcp-gateway-policy/solution/python/test_gateway.py); [`test_two_replicas.py`](../../../11-MCPServerHandsOnLabs/10-Deployment/two-replicas/solution/python/test_two_replicas.py) | Đã thử |
| m3 Thứ tự `tools/list` mang tính xác định | [3.17](../03-GettingStarted/17-stateless-core/README.md) | [`test_protocol.py`](../../../03-GettingStarted/17-stateless-core/test_protocol.py) | Đã thử |
| m4 `Mcp-Method`, `Mcp-Name`, `Mcp-Param-*`; `400` / `-32020`; không phải thông tin xác thực | [Bài thực hành Gateway](../05-AdvancedTopics/mcp-gateway-policy/README.md) | [`test_gateway.py`](../../../05-AdvancedTopics/mcp-gateway-policy/solution/python/test_gateway.py); [`gateway.test.ts`](../../../05-AdvancedTopics/mcp-gateway-policy/solution/typescript/test/gateway.test.ts) | Đã thử |
| m5 `ttlMs` / `cacheScope`; bộ nhớ đệm riêng; TTL không bỏ phiếu | [Bài thực hành bộ nhớ tạm](../04-PracticalImplementation/caching/README.md) | [`test_caching.py`](../../../04-PracticalImplementation/samples/python/tests/test_caching.py); [`cache.test.ts`](../../../04-PracticalImplementation/caching/typescript/test/cache.test.ts) | Đã thử |
| m6 Thiếu tài nguyên `-32602`; chấp nhận `-32002` cũ | [Hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md) | [`test_protocol.py`](../../../03-GettingStarted/tests/python/test_protocol.py); [`test_migration.py`](../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/test_migration.py) | `-32602` đã được thử; chấp nhận `-32002` được dạy (không có tài nguyên server cố định cũ) |
| m7 RFC 9207 `iss` | [Bảo mật](../02-Security/README.md) | `02-Security/samples/cimd-dcr-auth/test/flow.test.ts`; Thử nghiệm doanh nghiệp | Đã thử |
| m8 DCR `application_type` | [Bảo mật](../02-Security/README.md), [bảng điểm doanh nghiệp 07](../05-AdvancedTopics/mcp-enterprise-auth/transcripts/07-client-registration.md) | Xét nghiệm DCR `cimd-dcr-auth`; [`test_enterprise_auth.py`](../../../05-AdvancedTopics/mcp-enterprise-auth/solution/python/test_enterprise_auth.py) | Đã thử |
| m9 Thông tin xác thực được khóa bởi nhà phát hành | [Bảo mật](../02-Security/README.md) | `flow.test.ts`; các kiểm thử Python và TypeScript doanh nghiệp | Đã thử |
| m10 JSON Schema 2020-12; giá trị JSON bất kỳ; không có mạng `$ref`; thành phần bị chặn | [Thiết kế công cụ](../08-BestPractices/tool-design/README.md) | [`test_tool_design.py`](../../../08-BestPractices/tool-design/solution/python/test_tool_design.py); Kiểm tra tính toán kết quả 3.20 | Đã thử |
| m11 Không có `elicitation/complete`; chế độ URL cho đầu vào nhạy | [3.18](../03-GettingStarted/18-multi-round-trip/README.md) | [`test_url_mode.py`](../../../03-GettingStarted/18-multi-round-trip/solution/python/test_url_mode.py) | Đã thử |
| m12 Phân bổ lỗi | [Hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md) | Cửa `-32020`, `-32021` Tác vụ, `-32022` 3.17 | Đã thử; " không bao giờ phát ra `-32002` hoặc `-32042` " được dạy |
| Gốc D1, Sampling, Ghi lưu giao thức | [3.14](../03-GettingStarted/14-sampling/README.md), [5.4](../05-AdvancedTopics/mcp-root-contexts/README.md), [5.6](../05-AdvancedTopics/mcp-sampling/README.md) | Thay thế được kiểm tra: xử lý từ chối rõ ràng trong `test_advanced.py`; mỗi yêu cầu `logLevel` trong [`test_protocol.py`](../../../03-GettingStarted/tests/python/test_protocol.py) | Thay thế đã kiểm tra; ngày đủ điều kiện 2027-07-28 được dạy, không phải lời hứa loại bỏ |
| D2 HTTP+SSE cũ | [Hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md) | Thừa kế `404` trần trong `05-AdvancedTopics/tests/conftest.py` | Đã thử |
| D3 Mẫu `includeContext` | [5.6](../05-AdvancedTopics/mcp-sampling/README.md) | Không có | Giảng dạy: không có mẫu hiện thời gửi Sampling |
| Chỉ tương thích DCR D4 | [Bảo mật](../02-Security/README.md) | Giữ lại kiểm tra dự phòng DCR | Đã thử |
| Giới hạn số PR 2710 | [Hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md) | Không có | Taught: một bộ tạo giản đồ sửa chữa không có bề mặt chạy |
| Vòng đời SEP-2596, quy trình SEP-1850 | [Hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md) | Không có | Giảng như một quy trình, không phải RPC |
| Đổi mới thẻ bài SEP-2207 | [Doanh nghiệp tự chọn](../05-AdvancedTopics/mcp-enterprise-auth/README.md) | Không chấp nhận kiểm tra hiệu bài làm mới | Đã thử |
| Tích lũy phạm vi SEP-2350 | [Bài thực hành Gateway](../05-AdvancedTopics/mcp-gateway-policy/README.md) | Thử nghiệm từng bước | Đã thử |
| Thứ tự siêu dữ liệu SEP-2351 AS | [Doanh nghiệp tự chọn](../05-AdvancedTopics/mcp-enterprise-auth/README.md) | Kiểm thử kẻ tạo không đúng | Đã thử |
| Danh sách PR 2463 = tập hợp được ủy quyền, có thể là trống | [Hướng dẫn 2026-07-28](../01-CoreConcepts/mcp-2026-07-28.md), [bài thực hành bộ nhớ tạm](../04-PracticalImplementation/caching/README.md) | Chuyển đổi người gọi trong `test_caching.py` | Giảng dạy: danh sách mỗi người gọi được luyện tập, còn danh sách ủy quyền trống không được luyện |
| Chèn ảnh: con trỏ trống, một phạm vi, jitter/backoff | [Trang trí](../04-PracticalImplementation/pagination/README.md) | [`test_pagination.py`](../../../04-PracticalImplementation/samples/python/tests/test_pagination.py); `test_poll_delay_adds_bounded_jitter_and_backs_off_without_a_suggestion` | Đã thử |
| Hủy và đóng khung HTTP | [Đặc điểm giao thức](../05-AdvancedTopics/mcp-protocol-features/README.md) | `test_http_request_contract_and_boundary` (`404` + `-32601`, `202` trống) | Đã thử |
| SSE keep-alives, `X-Accel-Buffering: no` | [Đặc điểm giao thức](../05-AdvancedTopics/mcp-protocol-features/README.md) | `test_progress_commits_an_unbuffered_sse_response_and_plain_results_stay_json` | Đã thử |
| stdio suốt đời, tắt máy, duy nhất ID yêu cầu | [3.18](../03-GettingStarted/18-multi-round-trip/README.md), [thời gian thực](../05-AdvancedTopics/mcp-realtimestreaming/README.md) | stdin-close tests; yêu cầu kiểm tra ID trong [`test_traces.py`](../../../05-AdvancedTopics/mcp-realtimestreaming/traces/test_traces.py) | Đã thử |
| Không có bí mật trong các hình thức; Gốc không thực thi; các hoàn thành giới hạn ở 100 | [3.18](../03-GettingStarted/18-multi-round-trip/README.md), [5.4](../05-AdvancedTopics/mcp-root-contexts/README.md) | Thử bí mật trong khung trong `test_url_mode.py` | Mẫu kiểm thử; mũ 100 được giảng dạy (không hoàn thành thực hiện mẫu khoá học) |
| SEP-2484 là cổng SEP | [README ĐIỀU HÀNH](../.github/conformance/README.md) | Không có | Giảng |
| Phần mở rộng: Ứng dụng (Bảng) | [3.15](../03-GettingStarted/15-mcp-apps/README.md) | Dự án host ứng dụng hiện có | Giảng dạy với host không có so sánh giao diện người dùng |
| Phần mở rộng: EMA, thông tin xác thực của client (Bảng) | [Doanh nghiệp tự chọn](../05-AdvancedTopics/mcp-enterprise-auth/README.md) | [`test_enterprise_auth.py`](../../../05-AdvancedTopics/mcp-enterprise-auth/solution/python/test_enterprise_auth.py) | Đã kiểm tra (tổ chức phát hành địa phương) |
| Phần mở rộng: Tác vụ (Beta) | [Bài thực hành tác phẩm](../05-AdvancedTopics/mcp-tasks/README.md) | `Mcp-Name` là ID tác vụ; hủy bỏ không phải là hoàn thành | Đã thử |
| Phần mở rộng: Kỹ năng, Thẻ server, Sự kiện (Beta) | [Trang so sánh](../06-CommunityContributions/discover-vs-trust/extensions-comparison.md) | `test_discover_vs_trust.py`; `test_events.py` | Đã kiểm tra (tự chọn) |
| Mở rộng: Thử nghiệm | [Trang so sánh](../06-CommunityContributions/discover-vs-trust/extensions-comparison.md) | Không có | Giảng: sửa đổi pin, chỉ học môn tự chọn |

## Tóm tắt các thay đổi

| Tóm tắt | Mục | Những thay đổi | Các tệp trong ví dụ | Kiểm thử | Kết quả |
| --- | --- | --- | --- | --- | --- |
| §1, § 6.1 | Khoảng cách 1: bộ nhớ tạm riêng | Client bộ nhớ tạm hai phần chính; một `listChanged` bị hỏng; MRTR không bao giờ được lưu tạm | [`caching/`](../04-PracticalImplementation/caching/README.md) | `test_caching.py` (13), `cache.test.ts` (8) | Chuyển |
| §1, § 6.2 | Cách 2: lắng nghe và phục hồi | Bài học 3.19 với hai luồng được ghi lại, nghe lại và một khoá thao tác | [`19-subscriptions/`](../03-GettingStarted/19-subscriptions/README.md) | `test_subscriptions.py` (14) | Chuyển |
| §1, § 6.3 | Khoảng trống 3: Công việc bền | Bài thực hành tác vụ trong Python và C # (2.4.1 Gói tác vụ) | [`mcp-tasks/`](../05-AdvancedTopics/mcp-tasks/README.md) | `test_tasks.py` (21), `SelfTest.cs` | Chuyển |
| §1, § 6.5 | Khoảng cách 4: cổng | Phản chiếu `x-mcp-header`, chính sách xác thực, bước lên và theo dõi W3C | [`mcp-gateway-policy/`](../05-AdvancedTopics/mcp-gateway-policy/README.md) | Python 44, TypeScript 27 | Chuyển |
| §1, § 6.7 | Khoảng cách 5: cổng di chuyển | Bài học 3.20 với các bạn học đông lạnh trong năm ngôn ngữ | [`20-migrate-legacy-peer/`](../03-GettingStarted/20-migrate-legacy-peer/README.md) | Python 25; TypeScript 30; C # 7; Rust 13; Java 19 | Chuyển |
| §2 | Thẻ dịch SDK | Thẻ TypeScript, Python, C #, Rust và Java; nốt tham chiếu Go/Ruby; nốt tầng và công cụ | [`cards/`](../../../03-GettingStarted/20-migrate-legacy-peer/cards) | Các bộ bài 3.20 | Chuyển |
| §2, §4 | C # 2.4.1 | Kẹp di chuyển từ 2.4.0 sau khi chạy hồi quy; Gói nhiệm vụ được thêm vào | Tệp `.csproj` theo mô-đun 03-05 | Bộ NuGet | Chuyển |
| §3 | Dãy ma trận khoảng cách | Tất cả 36 dòng bây giờ OK với nốt nhạc còn lại | Xem [ma trận khoảng cách](#updated-gap-matrix) | Theo danh sách | Chuyển |
| §4 | Thăm dò sẵn sàng 3.18 | Thăm dò chờ đợi một phản ứng thực tế; không có khẳng định nào bị suy yếu | [`readiness.py`](../../../03-GettingStarted/18-multi-round-trip/readiness.py) | Chạy 10 | Chuyển |
| §4 | Tính chẵn lẻ của Java và Rust | Bản đồ chỉ lõi của Java 3.17 / 3.18 và cổng cũ Java 3.20; Rust 3.17 với lựa chọn Discover | `17-stateless-core/solution/{java,rust}`, `18-multi-round-trip/solution/java`, `20-migrate-legacy-peer/solution/java` | Phòng Maven và khoang hàng | Chuyển |
| §4 | Những cảnh báo bị lưu trữ | Trang Foundry ghi rõ rằng một bản sửa đổi của endpoint đã lưu trữ không được chứng thực | [`16-foundry-toolbox`](../03-GettingStarted/16-foundry-toolbox/README.md), [`mcp-foundry-toolbox`](../05-AdvancedTopics/mcp-foundry-toolbox/README.md) | Không có (chính xác) | Đã xong |
| §5 | 3.14, 5.4, 5.6, 3.2, 3.13 | Các nhãn điều hướng cũ đã nghỉ hưu, các URL được giữ lại; câu vòng đời được viết lại | Bài học README | Không có (chính xác) | Đã xong |
| §5 | Thời gian thực và rượu vang | 'Hỏi lại sau', 'nói cho tôi biết khi nào nó thay đổi', 'nói tôi biết nó đang diễn ra như thế nào' bên cạnh nhau, mỗi người một dấu vết thất bại | [`traces/`](../../../05-AdvancedTopics/mcp-realtimestreaming/traces/test_traces.py) | `test_traces.py` (20) | Chuyển |
| § 6.4 | Sự chấp thuận chế độ | Chế độ biểu mẫu và URL, đích chính xác, sự đồng ý, không lấy trước, thử lại cho kết quả | `18-multi-round-trip/solution/{python,java}` | `test_url_mode.py` (22), `UrlClientTest` | Chuyển |
| § 6.6 | Khám phá không phải là tin tưởng | Sổ đăng ký, thẻ server, so sánh `server/discover` và `tools/list`; `server.json` cục bộ | [`discover-vs-trust/`](../06-CommunityContributions/discover-vs-trust/README.md) | `test_discover_vs_trust.py` (37) | Chuyển |
| § 6.8 | Doanh nghiệp tự chọn | Phái đoàn người dùng, M2M, EMA ID-JAG, ba khán giả, fallback | [`mcp-enterprise-auth/`](../05-AdvancedTopics/mcp-enterprise-auth/README.md) | Python 33, TypeScript 13 | Chuyển |
| § 6.9 | Hai bản sao | Các quy trình riêng biệt, kho mã chung, bản sao tái chế, độ trễ và dấu vết | [`two-replicas/`](../11-MCPServerHandsOnLabs/10-Deployment/two-replicas/README.md) | `test_two_replicas.py` (7) | Đạt; ACA UNVERIFIED |
| §3 | Thiết kế công cụ | Kết quả có cấu trúc và an toàn giản đồ | [`tool-design/`](../08-BestPractices/tool-design/README.md) | `test_tool_design.py` (37) | Chuyển |
| §3 | Phần mở rộng beta | So sánh được dán nhãn sân khấu và một Sự kiện tự chọn | [`mcp-beta-extensions/`](../05-AdvancedTopics/mcp-beta-extensions/README.md) | `test_events.py` (17) | Chuyển |
| §3, §7 | Cổng phù hợp | Bộ client được ghim và bộ server; điều khiển âm; sửa chữa streaming/identity/origin trong server canonical | [`conformance.yml`](../../../.github/workflows/conformance.yml), [`client.py`](../../../.github/conformance/client.py), [cổng](../../../03-GettingStarted/17-stateless-core/solution/python/server.py) | 32 kịch bản client, 37 kịch bản server cố định, cả hai điều khiển tiêu cực và kiểm tra hồi quy cổng | Thiết bị được thông qua sạch sẽ; mẫu bài học vẫn giữ lại 29 kiểm tra đường cơ sở đã được kiểm tra một cách rõ ràng |
| 7 Sau | Các quan sát từ xa đã phân ngày | Bắt giữ một cuộc thăm dò khám phá tháng 7 bị từ chối và một kết nối di sản được lựa chọn độc lập đàm phán 2025-06-18; không có thông tin đăng nhập hoặc lời kêu gọi công cụ | [`remote-observations/`](../03-GettingStarted/20-migrate-legacy-peer/remote-observations/README.md), [`observe_learn.py`](../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/observe_learn.py) | Năm `RemoteObservationTests` trong bộ di chuyển 25 kiểm thử; các đồng nghiệp địa phương và chỉ giữ lại khung hình | Đã qua; không xác nhận hỗ trợ tháng bảy từ xa |
| §8 | Phủ sóng | Mọi mục danh sách đã được ánh xạ | Xem [độ bao phủ](#coverage-of-the-normative-checklist) | Theo danh sách | Đã xong |
| § 0.7 | Định hướng cộng tác viên | Phạm vi 00-12, bảng SDK ngày tháng, quy tắc thay thế | [AGENTS.md](../AGENTS.md), [bản ghi thay đổi](../changelog.md) | Không có (chính xác) | Đã xong |
| §10 | Sửa bộ sưu tập | Bare `pytest` trong mô-đun 05 chỉ chạy bộ mô-đun | [`pytest.ini`](../../../05-AdvancedTopics/pytest.ini) | 33 đã qua | Chuyển |

## Định nghĩa lộ trình của việc hoàn thành

| Giai đoạn | Định nghĩa của việc hoàn thành | Trạng thái |
| --- | --- | --- |
| Bây giờ | Không có bắt tay chung chung hay yêu cầu gọi trước trên lộ trình học | Met: Các bài học của Inspector và client được viết lại; bảng điểm chung gửi `tools/list` trước |
| Bây giờ | Thử bộ nhớ tạm gặp lỗi nếu các phím chính chéo | Met: kiểm tra phân vùng `test_caching.py` và chuyển đổi người gọi |
| Bây giờ | CI đặt tên cho phiên bản, sửa đổi và kịch bản ngược dòng chính xác; một cố định âm làm cho công việc bị lỗi | Met: `conformance.yml` pin phiên bản, sửa đổi và yêu cầu đặt; `broken_server.py` không thành `sep-2575`. [Bằng chứng GitHub Actions](#observed-github-actions) tại phiên bản đã nêu |
| Bây giờ | Đã đánh giá bản vá.NET | Met: 2.4.1 đã được xem xét và cập nhật pin |
| Bài tiếp theo | Hai luồng riêng biệt được chụp | Met: Máy ghi âm 3.19 |
| Bài tiếp theo | Tác vụ vẫn còn chạy sau khi client khởi động lại; Tác vụ không dùng mà không có tùy chọn | Met: `test_tasks.py` |
| Bài tiếp theo | Đã kiểm tra tính đồng nhất và nhận dạng Header/body | Met: kiểm tra cửa ngõ |
| Bài tiếp theo | Không cần xác thực sản xuất | Met: các nhà phát hành địa phương, các peers vòng ngược và chỉ dữ liệu đóng băng |
| Để sau | Ma trận khả năng với bằng chứng hoặc lý do UNVERIFIED cho mỗi ô | Met: [ma trận khả năng](../03-GettingStarted/20-migrate-legacy-peer/capability-matrix.md) |
| Để sau | Các quan sát từ xa đã phân ngày | Met for the public endpoint Tìm hiểu: [Khung định giờ UTC và sự tái tạo](../03-GettingStarted/20-migrate-legacy-peer/remote-observations/README.md) tách thăm dò tháng 7 không được hỗ trợ dự kiến khỏi danh mục 2025-06-18. Foundry và các host tương tác vẫn là UNVERIFIED |
| Để sau | Recheck Phần mở rộng Beta và mục tiêu tháng 3 năm 2027 sau khi xuất bản | Deferred cho đến khi một thẻ ổn định sửa đổi tồn tại, như brief yêu cầu |

### Chấp nhận thực hiện đã đối chiếu

Cổng khói server pha Now không phải là đề xuất toàn bộ?? 3. Theo dõi cung cấp client SDK nhận biết kịch bản, tất cả 32 kịch bản client cần thiết, một công việc CI client riêng biệt và giữ lại kết quả. Trình đơn này cho phép bạn tìm kiếm các client SD K.
[giới hạn tuân thủ](../.github/conformance/README.md#read-the-results-with-care) vẫn tách biệt phạm vi toàn pha từ server giỏ canonical, và các kịch bản thông tin không được hỗ trợ từ các lỗi bắt buộc.

Các mục thực hiện mở trước đây đã được hoà giải với các cam kết và bằng chứng thực hiện của họ. Theo dõi bản dịch bị loại trừ theo yêu cầu của người dùng vì bản dịch được tạo tự động.

<a id="open-decisions-and-defaults"></a>

## Mở quyết định và mặc định

Người bảo trì sẽ xác nhận những giá trị mặc định này.

1. **Cổng khả năng thao tác với nhau cần thiết:** Python cộng với TypeScript. Đích tuân thủ chuẩn là server 3.17 Python bài học.
2. **Phần mở rộng được đảm bảo:** Apps (ổn định) và Tasks (beta). Các nội dung còn lại đều là tự chọn.
3. **Triển khai đám mây trả phí:** là một lựa chọn tự chọn, không phải là một kết quả được đánh giá.
4. Giới hạn mở rộng của Java **Không có lời hứa nào cho mỗi tế bào:**, hai cảnh báo lưu trữ và mô-đun Go bị thiếu được nêu trong ma trận khả năng.
5. **Pin phù hợp:** bản tóm tắt có tên v0. 1.16, có trước yêu cầu tháng 7 được đặt. Các cổng chốt `0.2.0-alpha.12` tại `c37eec8` với `--requirements 2026-07-28`. Thay thế nó bằng bản phát hành ổn định đầu tiên mang thiết lập tháng 7.

### Ghi chú của người bảo trì

- TypeScript, C # và Rust `Auto` rơi trở lại `initialize` sau một stdio `-32010`. bài thực hành bảo vệ chống lại sự hạ cấp đó; bảo vệ này là thực hành, không phải là một quy tắc đặc tả. Chưa có vấn đề ngược dòng nào được đệ trình.
- Trình ủy nhiệm npm nội bộ xuất hiện trong một số URL `resolved` của tệp khóa.
- Các mẫu Aspire và Foundry vẫn kéo các gói MCP cũ hơn một cách bắc cầu.
- `openai==3.61.0` (một chân Dependabot ngược dòng) không có trên gương của máy build; cài đặt CI của module 05 không thể được sao chép cục bộ.
- markdownlint (quy tắc mặc định) cho thấy không có quy tắc mới được truy cập so với cơ sở cam kết ngoại trừ chiều dài dòng (MD013, đường cơ sở hiện có) và một MD034 trong `08-BestPractices/tool-design/README.md`.Thư trần đó được giữ có mục đích:
  `test_lesson_readme_lists_every_fixture_request` kiểm tra rằng README chứa mỗi yêu cầu cố định nguyên văn.

## Mục UNVERIFIED

| Mục | Lý do |
| --- | --- |
| Windows cục bộ chạy trên Python 3.13.17 | Chỉ có 3.13.14 sẵn sàng cục bộ; quy trình làm việc Linux quan sát được cấu hình cho 3.13.17 |
| Npm và PyPI công cộng phục hồi | Phục hồi bằng gương trong |
| Kịch bản thông tin cổng khách | Bảy trường hợp extension/post-release chưa được thực hiện được giữ lại như không được hỗ trợ, không được ghi điểm cho tháng Bảy. Các kịch bản yêu cầu được thực hiện |
| Inspector 2.17.0 | Yêu cầu một phiên trình duyệt tương tác |
| Chính sách APIM | Không được áp dụng; sẽ cần một cổng kết nối trả phí |
| Triển khai hai bản sao ACA | Tự chọn trả phí |
| Real Entra hay Okta, SAML, dòng duyệt PKCE | Chỉ các tổ chức phát hành địa phương, theo thiết kế |
| Windows cục bộ Mẫu Rust cần trình biên dịch C | Không có trình biên dịch trên máy cục bộ; công việc CI mẫu của họ được chuyển qua Linux tại bản sửa đổi đã nêu |
| Mô-đun 10 Bộ công cụ AI lưu trữ sự tích hợp | Công việc CI mẫu offline của nó được thông qua; điều đó không thực hiện bộ công cụ AI thực sự |
| Các sửa đổi được lưu trữ bởi nhà Foundry và khả năng tương tác với server | Quan sát từ xa ngày chỉ bao gồm endpoint Learn công khai và client SDK Python; không có endpoint thuê, thông tin xác thực thực, Inspector viên hoặc VS Code đã được sử dụng |
| Java 3.20: Spring AI `protocol: MODERN`; `-32022`, `-32020`, `-32021` từ một ngang hàng thực | Bộ sử dụng SDK trực tiếp; không có đồng đẳng đông lạnh gửi những lỗi đó, vì vậy một vận chuyển mẩu bao phủ chúng |
| Các tác vụ đặc tả nằm ngoài `ext-tasks@cc9aaac` | Phần mở rộng Beta có thể thay đổi |
| TypeScript hoặc Rust Tasks; Rust 3.18; đăng ký phi Python | Không có ngôn ngữ cần thiết trong tóm tắt |

## Theo dõi dịch thuật

Người dùng yêu cầu loại trừ: bản dịch được tạo ra tự động. Không thay đổi tệp đã dịch hay cấu hình dịch.
