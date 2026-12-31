# Bảng khả năng: mỗi ngôn ngữ chứng minh được gì

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Trang này cho biết khóa học chứng minh được những hành vi MCP `2026-07-28` nào ở từng ngôn ngữ, và chứng minh bằng cách nào. Mỗi ô thuộc một trong các loại:

- **Đã kiểm thử**: có bài kiểm thử trong CI chạy hành vi đó và báo lỗi đúng lý do khi sai. Ô ghi tên bài kiểm thử.
- **Dự kiến không hỗ trợ**: bản SDK cố định không có tính năng này. Đây là giới hạn đã biết, không phải lỗi.
- **Chưa xây dựng**: khóa học không có ví dụ cho cặp này. Ô ghi lý do.
- **UNVERIFIED** (chưa kiểm chứng): có ví dụ hoặc đoạn mã, nhưng không có bài kiểm thử nào trong kho mã chạy hành vi đó. Ô ghi lý do.

Go chỉ là cột tham khảo. Khóa học không có phần Go nên không đánh giá ô nào của Go. Xem [ghi chú tham khảo Go và Ruby](cards/reference-go-ruby.md).

Kiểm tra lần cuối ngày 2026-12-05 với các phiên bản cố định trong [AGENTS.md](../../AGENTS.md): Python `mcp` 2.3.0, TypeScript 2.4.0 cùng Node adapter 2.1.2, C# 2.4.1, Java 2.2.0 và Rust `rmcp` 3.12.1. Mọi ô “Đã kiểm thử” đều đạt trong lần chạy CI trên máy ngày 2026-12-04 và 2026-12-05.

> [!IMPORTANT]
> Bảng này không hứa hẹn cho mọi ô. API mới của Java 2.2.0 không hỗ trợ Tasks, hai endpoint Foundry được lưu trữ không xác nhận phiên bản giao thức, và khóa học không có module Go. Chỉ lập lại mốc so sánh của trang này theo một phiên bản MCP ổn định đã gắn thẻ.

## Giao thức cốt lõi

| Hành vi | Python | TypeScript | C# | Java | Rust | Go (tham khảo) |
| --- | --- | --- | --- | --- | --- | --- |
| Bản ghi trao đổi chín bước dùng chung: discovery, `_meta`, `-32022`, `tools/list` là yêu cầu đầu tiên theo giao thức mới, danh tính không bắt buộc | Đã kiểm thử: [`test_transcript.py`](../../../../03-GettingStarted/17-stateless-core/test_transcript.py) với `solution/python` | Đã kiểm thử: `npm test` chạy `test_transcript.py` với `solution/typescript` | Đã kiểm thử: `test_transcript.py` với `solution/dotnet` | Đã kiểm thử: `test_transcript.py` với `solution/java` | Đã kiểm thử: `test_transcript.py` với `solution/rust` | Chỉ tham khảo |
| Mã tham chiếu không lưu trạng thái, gắn với bên gọi giữa các bản sao (M1) | Đã kiểm thử: [`17 test_protocol.py`](../../../../03-GettingStarted/17-stateless-core/test_protocol.py) `test_http_two_replicas_and_boundaries` | Đã kiểm thử: cùng script qua `npm test` | Đã kiểm thử: cùng script với `solution/dotnet` | Đã kiểm thử: `StatelessServerTest.handleIsBoundToTheCallerAcrossReplicas` | Đã kiểm thử: `tests/wire.rs` `http_gateway_spreads_calls_and_binds_handles_to_callers` | Chỉ tham khảo |
| Kiểm tra phiên bản ở từng yêu cầu qua stdio (M2) | Đã kiểm thử: `17 test_protocol.py` | Đã kiểm thử, có cách khắc phục được ghi chú rõ: `serveStdio` của SDK 2.4.0 chỉ kiểm tra yêu cầu đầu tiên. Xem [thẻ TypeScript](cards/typescript.md#known-issue-sdk-240-stdio-checks-the-version-only-while-opening). | Đã kiểm thử: `17 test_protocol.py` | Đã kiểm thử: `17 test_protocol.py` | Đã kiểm thử: `17 test_protocol.py` | Chỉ tham khảo |
| Client SDK cố định phiên bản (`ProtocolVersion`, kết quả có cấu trúc cho phép null, nội dung có chú thích) | Đã kiểm thử: [`test_migration.py`](../../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/test_migration.py) `test_sdk_pinned_mode_skips_the_probe_so_the_trace_guard_catches_it` | Đã kiểm thử: [`protocol.test.mjs`](../../../../03-GettingStarted/tests/javascript/protocol.test.mjs) | Đã kiểm thử: [`SdkContractSmoke.cs`](../../../../03-GettingStarted/tests/dotnet/SdkContractSmoke.cs) `ProtocolVersionPinAsync`, `NullableStructuredOutputAsync`, `AnnotatedContentAsync` | UNVERIFIED: thẻ Java có trình bày client mới, nhưng chỉ server và client dạng URL có bài kiểm thử | Đã kiểm thử: `tests/wire.rs` `stdio_client_discovers_and_completes_the_flow` | Chỉ tham khảo |
| Lùi phiên bản với bên cũ, chặn hạ phiên bản ngầm, phân biệt không hỗ trợ và thất bại (bài 3.20) | Đã kiểm thử: [`test_migration.py`](../../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/test_migration.py), 25 bài, gồm cả kiểm tra bằng chứng từ xa có ghi ngày | Đã kiểm thử: [`solution/typescript`](solution/typescript/README.md), 30 trường hợp `node --test`, gồm lỗi quyền không bao giờ gây hạ phiên bản và `structuredContent` sai | Đã kiểm thử: [`solution/csharp`](solution/csharp/README.md) `SelfTest.cs`, 7 kiểm tra; SDK lùi phiên bản khi dò qua stdio gặp lỗi `-32010`, nên lớp bọc của bài từ chối việc đó | Đã kiểm thử: [`solution/java`](solution/java/README.md), 19 bài JUnit trên API mới của SDK 2.2.0; không tự lùi, nên hạ phiên bản phải được bật rõ ràng và client nghiêm ngặt báo lỗi rõ | Đã kiểm thử: [`solution/rust`](solution/rust/README.md), 13 trường hợp `cargo test`; `Discover` từ chối `-32010`, `Auto` thì lùi | Chỉ tham khảo |
| Bộ tuân thủ chính thức, `0.2.0-alpha.12` tại `c37eec8` | Đã kiểm thử: 32 kịch bản bắt buộc cho client SDK và các ca kiểm chứng âm cho cả hai vai trò trong [`conformance.yml`](../../../../.github/workflows/conformance.yml). Server mẫu tham chiếu đạt 37/37 kịch bản server bắt buộc mà không cần danh sách lỗi chấp nhận trước. Điều này không chứng nhận server giỏ tài liệu chính, vốn còn 29 kiểm tra mang nhãn `not implemented in lesson scope`. [Một server giả lập trong bộ kiểm thử client được ghi rõ là dùng giao thức cũ](../../.github/conformance/README.md#sdk-client-and-negative-client) | Chưa xây dựng: chủ ý chỉ dùng một ngôn ngữ chính | Chưa xây dựng: chủ ý chỉ dùng một ngôn ngữ chính | Chưa xây dựng: chủ ý chỉ dùng một ngôn ngữ chính | Chưa xây dựng: chủ ý chỉ dùng một ngôn ngữ chính | Chỉ tham khảo |

## Các mô hình tương tác

| Hành vi | Python | TypeScript | C# | Java | Rust | Go (tham khảo) |
| --- | --- | --- | --- | --- | --- | --- |
| MRTR `input_required`, ID yêu cầu mới, trạng thái kín có ràng buộc (M7) | Đã kiểm thử: [`18 test_protocol.py`](../../../../03-GettingStarted/18-multi-round-trip/test_protocol.py) | Đã kiểm thử: `npm test` chạy `18 test_protocol.py` | Đã kiểm thử: `18 test_protocol.py` với `solution/dotnet` | Chưa xây dựng: ví dụ Java của bài 3.18 chỉ là client dạng URL | Chưa xây dựng: không có ví dụ Rust cho bài 3.18; [thẻ Rust](cards/rust.md) nêu các kiểu phản hồi có tính đến MRTR | Chỉ tham khảo |
| Từ chối `resultType` lạ; vắng mặt chỉ được coi là hoàn tất với bên dùng phiên bản cũ (M8) | Đã kiểm thử: [`test_result_type.py`](../../../../03-GettingStarted/18-multi-round-trip/solution/python/test_result_type.py) | Chưa xây dựng | Chưa xây dựng | Đã kiểm thử: [`parity_check.py`](../../../../03-GettingStarted/18-multi-round-trip/solution/java/parity_check.py) sửa một `resultType` | Chưa xây dựng | Chỉ tham khảo |
| Elicitation dạng URL: đích chính xác, đồng ý, không tải trước, gửi lại để biết kết quả (m11) | Đã kiểm thử: [`test_url_mode.py`](../../../../03-GettingStarted/18-multi-round-trip/solution/python/test_url_mode.py) | Chưa xây dựng | Chưa xây dựng | Đã kiểm thử (tương đương phía client): `UrlClientTest` và `parity_check.py` | Chưa xây dựng | Chỉ tham khảo |
| `subscriptions/listen`: xác nhận, lọc, đăng ký lại, không phát lại; tiến độ trên luồng của lời gọi (M4, M9) | Đã kiểm thử: [`test_subscriptions.py`](../../../../03-GettingStarted/19-subscriptions/solution/python/test_subscriptions.py) | Chưa xây dựng: yêu cầu ban đầu là TS hoặc Python | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |
| Bộ nhớ đệm riêng tư giữa các ngữ cảnh phân quyền; `listChanged` xóa bộ nhớ đệm một lần (m5) | Đã kiểm thử: [`test_caching.py`](../../../../04-PracticalImplementation/samples/python/tests/test_caching.py) | Đã kiểm thử: [`cache.test.ts`](../../../../04-PracticalImplementation/caching/typescript/test/cache.test.ts) | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |

## Phần mở rộng

| Hành vi | Python | TypeScript | C# | Java | Rust | Go (tham khảo) |
| --- | --- | --- | --- | --- | --- | --- |
| MCP Apps (Stable) có văn bản thay thế | Chưa xây dựng | Đã kiểm thử: [`server.test.mjs`](../../../../03-GettingStarted/15-mcp-apps/code/typescript/my-app/server.test.mjs) | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |
| Tasks (Beta): khai báo hỗ trợ, hỏi định kỳ, `tasks/update`, hủy, gắn với bên gọi, khởi động lại (M6) | Đã kiểm thử: [`test_tasks.py`](../../../../05-AdvancedTopics/mcp-tasks/solution/python/test_tasks.py) | Chưa xây dựng | Đã kiểm thử: [`SelfTest.cs`](../../../../05-AdvancedTopics/mcp-tasks/solution/csharp/SelfTest.cs) với `ModelContextProtocol.Extensions.Tasks` | Dự kiến không hỗ trợ: API mới của Java SDK 2.2.0 không có Tasks | Chưa xây dựng | Chỉ tham khảo |
| Thỏa thuận phần mở rộng khi có và không có phần mở rộng (m1) | Đã kiểm thử: `test_tasks.py` `test_without_opt_in_same_call_returns_complete_result_and_creates_no_task`; [`test_events.py`](../../../../05-AdvancedTopics/mcp-beta-extensions/solution/python/test_events.py) `test_core_is_unchanged_when_the_extension_is_not_offered` | Chưa xây dựng | Đã kiểm thử: `SelfTest.cs` | Dự kiến không hỗ trợ: không có bài tập phần mở rộng cho Java | Chưa xây dựng | Chỉ tham khảo |
| Events (Beta), tự chọn | Đã kiểm thử: `test_events.py` | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |
| Phân quyền do doanh nghiệp quản lý và client credentials (Stable) | Đã kiểm thử: [`test_enterprise_auth.py`](../../../../05-AdvancedTopics/mcp-enterprise-auth/solution/python/test_enterprise_auth.py) | Đã kiểm thử: [`enterprise-auth.test.ts`](../../../../05-AdvancedTopics/mcp-enterprise-auth/solution/typescript/test/enterprise-auth.test.ts), chỉ giao ước cốt lõi | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |

## Kênh truyền, gateway và phân quyền

| Hành vi | Python | TypeScript | C# | Java | Rust | Go (tham khảo) |
| --- | --- | --- | --- | --- | --- | --- |
| `Mcp-Method`, `Mcp-Name`, `Mcp-Param-*` khớp nội dung; `400` với `-32020` (m4) | Đã kiểm thử: [`test_gateway.py`](../../../../05-AdvancedTopics/mcp-gateway-policy/solution/python/test_gateway.py) | Đã kiểm thử: [`gateway.test.ts`](../../../../05-AdvancedTopics/mcp-gateway-policy/solution/typescript/test/gateway.test.ts) | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |
| Header sao chép từ nội dung không bao giờ cấp quyền; từ chối do thiếu scope và xin thêm quyền | Đã kiểm thử: `test_gateway.py` | Đã kiểm thử: `gateway.test.ts` | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |
| Ngữ cảnh truy vết W3C đi qua chặng trung gian (m2) | Đã kiểm thử: `test_gateway.py`; [`test_two_replicas.py`](../../../../11-MCPServerHandsOnLabs/10-Deployment/two-replicas/solution/python/test_two_replicas.py) | Đã kiểm thử: `gateway.test.ts` | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |
| Kiểm tra `iss` theo RFC 9207 trước khi xin token (m7) | Đã kiểm thử: các bài xin thêm quyền trong `test_gateway.py`; `test_enterprise_auth.py` | Đã kiểm thử: [`flow.test.ts`](../../../../02-Security/samples/cimd-dcr-auth/test/flow.test.ts); `enterprise-auth.test.ts` `rejects an iss mismatch before any token request` | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |
| Ưu tiên CIMD, DCR là phương án tương thích dự phòng (D4, m8) | Đã kiểm thử: các bài đăng ký trong `test_enterprise_auth.py` | Đã kiểm thử: [`registration.test.ts`](../../../../02-Security/samples/cimd-dcr-auth/test/registration.test.ts), [`dcr.test.ts`](../../../../02-Security/samples/cimd-dcr-auth/test/dcr.test.ts) | Chưa xây dựng | Chưa xây dựng | Chưa xây dựng | Chỉ tham khảo |

## Quan sát từ xa

Ngày **2026-12-05 lúc 01:47 UTC**, Python `mcp==2.3.0` đã quan sát endpoint công khai của Microsoft Learn. [Các bản thu có ghi ngày và cách làm lại](remote-observations/README.md) tách riêng lần dò thất bại theo giao thức mới với kết nối kiểu cũ được chọn rõ ràng.

| Hành vi từ xa | Bằng chứng và trạng thái |
| --- | --- |
| `server/discover` của phiên bản tháng 7 | Quan sát thấy không hỗ trợ: HTTP 200 mang `-32601`. Client nghiêm ngặt từ chối hạ phiên bản. Chưa xác lập được là có hỗ trợ phiên bản tháng 7. |
| Khởi tạo kiểu cũ và liệt kê danh mục | Đã quan sát: một kết nối riêng thỏa thuận **2025-06-18** và liệt kê ba công cụ công khai. Không gọi công cụ nào. |
| Phân quyền, đăng ký nhận thông báo, phần mở rộng và chạy công cụ | UNVERIFIED: chỉ có siêu dữ liệu, các khả năng được khai báo chưa được chạy thử. |
| Endpoint Foundry Toolbox được lưu trữ | UNVERIFIED: không dùng endpoint dự án hay thông tin xác thực. [Bài 3.16](../16-foundry-toolbox/README.md) và [bài Foundry toolbox trong module 5](../../05-AdvancedTopics/mcp-foundry-toolbox/README.md) giữ nguyên các lưu ý; client của chúng dùng dữ liệu giả lập trên máy trong CI. |
| Inspector, VS Code và các host tương tác khác | UNVERIFIED trong lần quan sát này: nó dùng client Python SDK, không dùng các host đó. |

`RemoteObservationTests` kiểm tra các bản thu này ngay trên máy, không liên hệ Microsoft Learn, và có cả khẳng định rằng không bản nào chứng minh có hỗ trợ phiên bản tháng 7. Endpoint được lưu trữ có thể thay đổi độc lập với SDK và các bản thu này, nên đừng biến một lần quan sát thành bảo đảm về giao thức.

## Cách cập nhật trang này

1. Chỉ thêm hoặc đổi một ô khi có bài kiểm thử được CI chạy, hoặc có lý do UNVERIFIED rõ ràng.
2. Ghi ngày và các phiên bản SDK bạn đã kiểm tra.
3. Nếu SDK thêm tính năng trước đây **Dự kiến không hỗ trợ**, chỉ đổi ô sau khi có bài kiểm thử đạt.
