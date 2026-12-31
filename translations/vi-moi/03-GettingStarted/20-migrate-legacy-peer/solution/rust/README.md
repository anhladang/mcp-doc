# Bài tập với bên cũ bằng Rust

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dự án Cargo này chạy bài tập bên cũ/bên mới với Rust SDK chính thức `rmcp` 3.12.1. Các bài kiểm thử khởi động các bên giả lập Python cố định trong [`../python`](../python/), kết nối bằng từng chế độ vòng đời của rmcp và ghi mọi thông điệp JSON-RPC. Chúng chứng minh phiên bản nào đã chạy, báo lỗi khi hạ phiên bản ngầm, và báo tính năng không hỗ trợ khác với tính năng thất bại. Đọc [bài học](../../README.md) và [thẻ chuyển đổi Rust](../../cards/rust.md) trước.

## Chuẩn bị

- Rust 1.100.1 (edition 2024, `rust-version = "1.100"`). Crate cố định `rmcp = "=3.12.1"`, và `Cargo.lock` đã commit, nên luôn truyền `--locked`.
- Python 3.13 trong `PATH` với tên `python`. Các bên giả lập chỉ dùng thư viện chuẩn nên không cần cài gì. Để dùng trình thông dịch khác, đặt biến môi trường `PYTHON` là đường dẫn của nó.

Các bài HTTP dùng kênh reqwest của rmcp không có TLS, nên không cần trình biên dịch C. Với Windows GNU toolchain, làm theo [ghi chú về Windows GNU toolchain](../../../17-stateless-core/solution/rust/README.md#windows-gnu-toolchain-notes) của bài 17.

## Chạy kiểm thử

Từ thư mục này:

```powershell
cargo test --locked
```

Bạn sẽ thấy bốn dòng kết quả, mỗi dòng cho một tệp kiểm thử:

```text
test result: ok. 2 passed; 0 failed; ... (src\lib.rs unit tests)
test result: ok. 2 passed; 0 failed; ... (tests\http.rs)
test result: ok. 4 passed; 0 failed; ... (tests\outcomes.rs)
test result: ok. 5 passed; 0 failed; ... (tests\selection.rs)
```

`tests\selection.rs` mất khoảng 13 giây, vì `Auto` chờ bên im lặng 10 giây trước khi lùi. Mọi lần khởi động đều có giới hạn thời gian, nên bên hỏng làm bài kiểm thử thất bại chứ không treo.

## Có gì trong dự án

- [`src/lib.rs`](../../../../../../03-GettingStarted/20-migrate-legacy-peer/solution/rust/src/lib.rs) chứa các hàm hỗ trợ, tương ứng với [`probe_client.py`](../../../../../../03-GettingStarted/20-migrate-legacy-peer/solution/python/probe_client.py):
  - `Recording` bọc kênh truyền client bất kỳ của rmcp và ghi từng thông điệp vào `Trace`, cùng dạng `{"dir", "message"}` như bản ghi Python.
  - `connect` gọi `serve_with_lifecycle` trong `tokio::time::timeout`.
  - `refuse_downgrade` báo lỗi trừ khi rmcp đã chọn 2026-07-28.
  - `prove_revision` và `require_modern` chỉ dựa vào bản ghi để xác định phiên bản đã chạy.
  - `try_tool` và `try_resources` trả về `ok`, `unsupported` hoặc `failed`.
  - `check_output` đối chiếu `structuredContent` với `outputSchema` của công cụ. Nó xử lý `type`, `properties`, `required` và `items`, đủ cho công cụ trong bài. Trong hệ thống thật, hãy dùng bộ kiểm tra JSON Schema đầy đủ.
- [`tests/selection.rs`](../../../../../../03-GettingStarted/20-migrate-legacy-peer/solution/rust/tests/selection.rs) kiểm tra cách `Discover` và `Auto` chọn phiên bản.
- [`tests/http.rs`](../../../../../../03-GettingStarted/20-migrate-legacy-peer/solution/rust/tests/http.rs) kiểm tra các phản hồi Streamable HTTP.
- [`tests/outcomes.rs`](../../../../../../03-GettingStarted/20-migrate-legacy-peer/solution/rust/tests/outcomes.rs) kiểm tra kết quả không hỗ trợ, thất bại và lược đồ đầu ra.

Các bên giả lập:

| Bên giả lập | Hành vi |
| --- | --- |
| `auth_error_peer.py` với `WEATHER_TOKEN=let-me-in` | Server 2026-07-28 nghiêm ngặt. Từ chối `initialize` bằng `-32022`. Không có token thì `get_forecast` trả `-32010`. |
| `legacy_peer.py --discover-error <reply>` | Server 2025-11-25 cố định, chỉ có khả năng `tools`. `<reply>` quyết định cách trả lời `server/discover`. |
| `broken_peer.py --mode silent` | Đọc yêu cầu và không bao giờ trả lời. |
| `http_peer.py --discover-status <status>` | Server Streamable HTTP 2025-11-25 cố định, trả lời `server/discover` bằng `<status>`. |

## Mỗi bài kiểm thử chứng minh gì

| Bài kiểm thử | Chứng minh gì | Quy tắc của đặc tả |
| --- | --- | --- |
| `discover_runs_2026_07_28_against_a_modern_peer` | `Discover` chọn 2026-07-28. Nội dung trao đổi là `server/discover`, `tools/list`, `tools/call`, không có `initialize`. `get_forecast` trả `structuredContent` khớp `outputSchema`, và `require_modern` chấp nhận bản ghi. | Client hỗ trợ cả hai giao thức **NÊN** (SHOULD) dò bằng `server/discover` trước mọi yêu cầu khác ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)). |
| `auto_falls_back_where_discover_fails_loudly` | Với `-32601`, `-32602` và `-32000`, `Discover` trả lỗi của bên kia sau khi chỉ gửi `server/discover`. `Auto` gửi `initialize` ở 2025-11-25, chọn 2025-11-25, và `refuse_downgrade` phát hiện ra. Kết quả `{}` dừng cả hai chế độ với `ExpectedInitResult`. Với bên mới, `Auto` cũng chọn 2026-07-28. | Việc lùi **KHÔNG ĐƯỢC** (MUST NOT) dựa vào một mã lỗi cụ thể ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)). Client chỉ dùng giao thức mới sẽ thất bại với server cũ: qua stdio, client **NÊN** (SHOULD) gửi `server/discover` trước để thất bại ổn định, rồi cho người dùng một lỗi có thể xử lý ([quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#backward-compatibility-with-initialization-based-versions)). |
| `unpinned_auto_asks_initialize_for_2026_07_28` | Khi không có `legacy_version`, `initialize` lúc lùi yêu cầu 2026-07-28, tức phiên bản trong `ClientConfig`. Bên cũ vẫn trả lời 2025-11-25. | Hành vi của SDK. Xem [thẻ](../../cards/rust.md#how-discover-and-auto-select-a-revision). |
| `require_modern_rejects_a_legacy_trace` | Chốt chặn từ chối bản ghi 2025-11-25 dù lời gọi công cụ chạy được. `Discover` thất bại để lại bản ghi chưa chứng minh được, và cũng bị từ chối. | Cùng quy tắc phiên bản: báo lỗi có thể xử lý, không lặng lẽ chạy tiếp. |
| `silent_peers_are_bounded` | `Auto` lùi sau 10 giây im lặng. `Discover` không bao giờ tự trả về, nên giới hạn của bên gọi (ở đây là 3 giây) dừng nó. Sau khi `Auto` lùi, nó chờ `initialize` mà không có giới hạn riêng, nên bên hỏng chỉ bị dừng bởi giới hạn của bên gọi (ở đây là 13 giây). | Bên không trả lời trong thời gian hợp lý là dùng giao thức cũ ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio#backward-compatibility)). |
| `http_401_and_403_stop_both_modes_without_a_fallback` | 401 hoặc 403 cho `server/discover` dừng cả hai chế độ, kèm yêu cầu xác thực trong `WWW-Authenticate` từ `auth_challenge()`. Không chế độ nào gửi `initialize`. | 401 và 403 đến từ [phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), không phải phiên bản, nên không phải bằng chứng về giao thức (chính sách của bài). |
| `http_empty_400_fails_discover_and_lets_auto_fall_back` | rmcp biến 400 rỗng thành `-32600`. `Discover` trả lỗi đó, `Auto` lùi về 2025-11-25. | Client hỗ trợ cả hai **CÓ THỂ** (MAY) xác định giao thức của server bằng cách thử yêu cầu mới trước. Khi nhận `400 Bad Request`, client **NÊN** (SHOULD) xem nội dung trước khi lùi ([Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http#backward-compatibility)). |
| `missing_features_are_unsupported_and_never_sent` | Bên cũ không có khả năng `resources` và không có công cụ `get_alerts`. Cả hai là `unsupported`, bản ghi không có `resources/list` và chỉ có một `tools/call` cho `get_forecast`. | Cả hai bên **PHẢI** (MUST) chỉ dùng những khả năng đã thỏa thuận thành công ([vòng đời 2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle#operation)). |
| `a_call_error_is_a_failure_not_a_downgrade` | Không có token, `get_forecast` trả `-32010`. Kết quả là `failed`, client giữ 2026-07-28 và không gửi `initialize`, ở cả hai chế độ. | Chỉ bước dò quyết định giao thức. Lời gọi thất bại là lỗi cần điều tra (chính sách của bài). |
| `a_guarded_discover_fails_both_modes` | Khi bên kia từ chối `server/discover` bằng `-32010`, `Discover` trả `-32010`. `Auto` coi là giao thức cũ, gửi `initialize` và trả `LegacyFallbackFailed` kèm `-32010` cùng `-32022` của bên nghiêm ngặt. | Mọi thứ không phải lỗi giao thức mới nhận ra được đều cho biết đó là server cũ ([quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#backward-compatibility-with-initialization-based-versions)). Chính sách của bài không lùi khi gặp lỗi quyền; trong Rust, dùng `Discover` để có điều đó. |
| `output_that_breaks_the_schema_is_a_failure` | Với `--bad-output`, `call_tool` của rmcp trả `structuredContent` sai như thể thành công. `try_tool` báo `failed` ở cả hai giao thức. | Server **PHẢI** (MUST) trả kết quả có cấu trúc đúng lược đồ. Client **NÊN** (SHOULD) kiểm tra kết quả theo lược đồ đó ([công cụ](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)). |

Hai bài kiểm thử đơn vị trong `src/lib.rs` kiểm tra `check_output` và việc `prove_revision` phát hiện yêu cầu thiếu phiên bản 2026-07-28 trong `_meta`.

## rmcp làm gì và không làm gì

Chúng tôi quan sát các hành vi sau ở rmcp 3.12.1. Số dòng mã nguồn nằm trong [thẻ chuyển đổi Rust](../../cards/rust.md).

- `Discover` không bao giờ lùi. Nó trả lỗi của bên kia và không có thời gian chờ riêng.
- `Auto` lùi khi bước dò gặp bất kỳ lỗi JSON-RPC nào, trừ các lỗi của giao thức mới là `-32022`, `-32021` và `-32020`. Các bài kiểm thử cho thấy điều đó với `-32601`, `-32602`, `-32000`, `-32600` (HTTP) và `-32010`. Nó cũng lùi sau 10 giây im lặng. Thời gian chờ này không chỉnh được.
- Sau khi `Auto` lùi, yêu cầu `initialize` không có thời gian chờ. Hãy bọc bước khởi động trong `tokio::time::timeout` ở cả hai chế độ.
- Kết quả thành công nhưng không phải `DiscoverResult`, như `{}`, dừng cả hai chế độ với `ExpectedInitResult`. Bảng stdio của bài học xếp phản hồi đó là giao thức cũ, nên `Auto` không lùi ở chỗ bài học cho phép lùi.
- Qua HTTP, 401 hoặc 403 vẫn là lỗi kênh truyền, nên `Auto` không hạ phiên bản. `auth_challenge()` trả giá trị `WWW-Authenticate` cho cả hai, nhưng `is_authorization_required()` chỉ là `true` với 401.
- rmcp không đối chiếu `structuredContent` với `outputSchema` ở client. Hãy tự kiểm tra như `try_tool`.

## Chưa kiểm chứng (UNVERIFIED)

- **Nền tảng khác.** Chúng tôi chỉ chạy kiểm thử trên Windows với `x86_64-pc-windows-gnu`. Chưa chạy bản build Linux, macOS và MSVC.
- **Định dạng và lint.** `rustfmt` và `clippy` không có trong toolchain dùng để kiểm chứng, nên chưa chạy `cargo fmt --check` và `cargo clippy`.
- **Không bao gồm.** Các bài kiểm thử không chạy việc thử lại sau `-32022`, `-32020` hoặc `-32021` khi dò, các lượt MRTR `input_required` hay phần mở rộng Tasks. Không bên giả lập nào trong bài tạo ra các phản hồi đó.
