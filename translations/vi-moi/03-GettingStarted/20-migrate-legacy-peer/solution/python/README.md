# Chuyển đổi một bên dùng giao thức tháng 11 bằng Python

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dò các bên MCP cũ và mới cố định, chỉ lùi về 2025-11-25 khi bạn cho phép, và dựa vào nội dung trao đổi để chứng minh phiên bản nào đã chạy. Đọc [bài học tổng quan](../../README.md) trước.
<a id="prerequisites-and-setup"></a>


## Chuẩn bị và thiết lập

Dùng Python 3.13.17. Trong thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS/Linux, kích hoạt bằng `source .venv/bin/activate`. Phiên bản cố định duy nhất là MCP SDK 2.3.0. Bộ kiểm thử còn dùng `jsonschema`, vốn là gói phụ thuộc của SDK. Để chạy bằng pytest, cài thêm `"pytest>=9.2.0,<10"`.

## Có gì trong thư mục này

| Tệp | Vai trò |
| --- | --- |
| `modern_peer.py` | Server đã chuyển đổi. `MCPServer` của SDK 2.3.0 phục vụ 2026-07-28 và vẫn chấp nhận bắt tay `initialize`. |
| `legacy_peer.py` | Server 2025-11-25 cố định. `--discover-error` chọn cách trả lời `server/discover`: `method-not-found` (-32601), `invalid-params` (-32602), `implementation-defined` (-32000), `empty-result` hoặc `silent`. |
| `broken_peer.py` | Bên không bao giờ trả lời (`--mode silent`) hoặc ghi dữ liệu không phải JSON (`--mode garbage`). |
| `auth_error_peer.py` | Bên 2026-07-28 nghiêm ngặt, từ chối lời gọi bằng -32010 trừ khi có `WEATHER_TOKEN=let-me-in`. `--guard-discover` từ chối cả bước dò. |
| `http_peer.py` | Bên Streamable HTTP trên máy, trả lời bước dò bằng 401, 403 hoặc 400 rỗng. Chỉ dùng cho kiểm thử. |
| `frozen_wire.py` | Các hàm JSON-RPC dùng thư viện chuẩn cho các bên cố định. Chúng không import SDK, nên nâng cấp SDK không đổi được dữ liệu chúng gửi. |
| `probe_client.py` | Client: kênh truyền có ghi lại, chính sách lùi phiên bản và `prove_revision`. |
| `observe_learn.py` | Tự chọn, phải truyền `--live`: quan sát endpoint Learn công khai bằng discovery hoặc liệt kê danh mục theo giao thức cũ được chọn riêng, không bao giờ gọi công cụ. |
| `traces/*.jsonl` | Các bản ghi trước, sau và khi lùi đã commit. |
| `test_migration.py` | 25 bài kiểm thử ngoại tuyến, gồm cả cách hiểu bằng chứng từ xa có ghi ngày. |

## Chạy

Thử từng bên. Thời gian chờ dò mặc định là 10 giây, vì `MCPServer` khởi động lần đầu có thể mất vài giây.

```powershell
python -W error probe_client.py --peer modern
python -W error probe_client.py --peer legacy
python -W error probe_client.py --peer legacy --allow-legacy
python -W error probe_client.py --peer guarded --allow-legacy
python -W error probe_client.py --peer legacy-silent --allow-legacy --probe-timeout 1
```

Kết quả mong đợi, theo thứ tự:

```text
Negotiated: modern 2026-07-28 (server/discover returned a DiscoverResult)
get_forecast: ok - structured content matched the output schema {'city': 'Seattle', 'temperature_c': 21.5, 'conditions': 'sunny'}
resources/list: ok - 0 resources
Trace proves: modern 2026-07-28 (server/discover succeeded and every later request carried 2026-07-28)

DowngradeRefusedError: server/discover failed with -32601 (Method not found). The peer may be a 2025-11-25 server, but this client requires 2026-07-28 and won't fall back to initialize.
Trace proves: unproven (requests were answered, but no handshake or discovery succeeded)

Negotiated: legacy 2025-11-25 (server/discover failed with -32601 (Method not found))
get_forecast: ok - structured content matched the output schema {'city': 'Seattle', 'temperature_c': 21.5, 'conditions': 'sunny'}
resources/list: unsupported - the peer doesn't advertise the resources capability
Trace proves: legacy 2025-11-25 (initialize negotiated 2025-11-25)

PermissionDeniedError: server/discover was refused with -32010: Permission denied: set WEATHER_TOKEN
Trace proves: unproven (requests were answered, but no handshake or discovery succeeded)

Negotiated: legacy 2025-11-25 (no reply to server/discover within 1s)
get_forecast: ok - structured content matched the output schema {'city': 'Seattle', 'temperature_c': 21.5, 'conditions': 'sunny'}
resources/list: unsupported - the peer doesn't advertise the resources capability
Trace proves: legacy 2025-11-25 (initialize negotiated 2025-11-25)
```

Lệnh thứ hai và thứ tư thoát với mã 1. Thêm `--trace my-run.jsonl` vào lệnh bất kỳ để giữ bản ghi JSON Lines.

Để ghi lại các bản ghi đã commit, chạy `python -W error probe_client.py --record-traces`. Kết quả ổn định đến từng byte, nên `git diff traces` luôn trống, trừ khi SDK hoặc một bên thay đổi nội dung trao đổi.

Phần [quan sát từ xa](../../remote-observations/README.md) (tự chọn) so sánh các bên cố định với một endpoint công khai tại một ngày cụ thể. Các lệnh dùng mạng của nó cần `--live`; không bài kiểm thử nào dưới đây liên hệ dịch vụ đó.
<a id="verify"></a>


## Kiểm chứng

```powershell
python -W error -m unittest -v test_migration
```

Hoặc nếu đã cài pytest, chạy `python -m pytest -q`. Kết quả mong đợi: `Ran 25 tests` và `OK`. Bộ kiểm thử mất khoảng 20–60 giây, chủ yếu để khởi động các tiến trình. Mọi bên chạy trên máy nên không cần mạng. Các bài chờ bên im lặng dùng thời gian chờ 0.5 giây do bài truyền vào, và không có lệnh ngủ nào.

| Bài kiểm thử | Chứng minh gì |
| --- | --- |
| `test_discover_success_runs_modern` | (a) `DiscoverResult` chọn 2026-07-28, và yêu cầu duy nhất trước khi dùng công cụ là `server/discover`. |
| `test_unsupported_version_error_retries_without_fallback` | (b) `-32022` nhận ra được, có `data.supported`, thử lại một lần ở phiên bản chung và không bao giờ gửi `initialize`. Chạy với bên dùng SDK và bên nghiêm ngặt. |
| `test_no_mutual_version_never_falls_back` | (b) `-32022` không có phiên bản chung ném `NoMutualVersionError`, không lùi. |
| `test_other_modern_errors_never_fall_back` | `-32020` và `-32021` chứng minh bên kia dùng giao thức mới, nên không bao giờ gây lùi. |
| `test_unrecognized_legacy_replies_fall_back_when_allowed` | (c) -32601, -32602, -32000 và kết quả không phải discover đều khiến client lùi, nên việc lùi không dựa vào một mã lỗi. |
| `test_silent_peer_times_out_then_falls_back_when_allowed` | (d) Không trả lời trong thời gian chờ được truyền vào thì lùi nếu được phép, ngược lại thì từ chối. |
| `test_dead_peer_fails_within_the_bound` | Bên không trả lời cả bước dò lẫn `initialize` thất bại trong giới hạn, và bản ghi vẫn là chưa chứng minh được. |
| `test_client_requiring_modern_fails_loudly_on_old_peer` | Hạ phiên bản ngầm phải thất bại: client bắt buộc 2026-07-28 ném `DowngradeRefusedError`, và `require_modern` ném `SilentDowngradeError`. |
| `test_sdk_pinned_mode_skips_the_probe_so_the_trace_guard_catches_it` | `Client(mode="2026-07-28")` không dò. Bên cũ chạy `tools/call`, SDK từ chối phản hồi sau đó, và chốt chặn bản ghi phát hiện ra. |
| `test_permission_error_on_the_probe_never_falls_back` | Lỗi quyền -32010 khi dò không bao giờ dẫn đến `initialize`. |
| `test_permission_error_on_a_call_fails_without_downgrading` | Lời gọi bị từ chối là thất bại trong giao thức mới, không phải lý do hạ phiên bản. Có token thì cùng lời gọi thành công. |
| `test_http_401_and_403_never_trigger_downgrade` | HTTP 401 và 403 khi dò ném `PermissionDeniedError`, kể cả khi cho phép giao thức cũ. |
| `test_http_empty_400_falls_back_only_when_allowed` | HTTP 400 rỗng là bằng chứng của giao thức cũ, nên chỉ lùi khi được phép. |
| `test_sdk_auto_mode_downgrades_on_a_bare_401` | Cho thấy vì sao chính sách của bài chặt hơn: `mode="auto"` của SDK 2.3.0 hạ phiên bản khi gặp 401 trơn. |
| `test_structured_content_matches_the_output_schema` | `structuredContent` hợp lệ theo `outputSchema` đã khai báo. |
| `test_structured_content_that_breaks_the_schema_is_rejected` | Trường hợp sai. Nội dung không đúng lược đồ bị từ chối ở cả hai giao thức. |
| `test_unsupported_feature_is_reported_not_failed` | Thiếu khả năng hoặc công cụ được báo là `unsupported` và không gửi gì. |
| `test_committed_traces_prove_old_and_new` | Các bản ghi đã commit chứng minh 2025-11-25 (trước), 2026-07-28 (sau) và một lần lùi có chủ ý. |
| `test_fresh_captures_match_the_committed_traces` | Bản thu mới giống bản đã commit, nên thay đổi ngầm trong nội dung trao đổi sẽ làm CI thất bại. |
| `test_x_mcp_header_is_validated_at_registration` | `x-mcp-header` trên tham số `float` ném `InvalidSignature` khi đăng ký công cụ. |
| `test_observer_refuses_legacy_without_sending_initialize` | Quan sát theo giao thức mới thất bại không bao giờ lặng lẽ bắt đầu bắt tay kiểu cũ. |
| `test_explicit_legacy_observer_lists_without_calling_tools` | Khi bật riêng giao thức cũ, ghi lại phiên bản đã thỏa thuận và liệt kê một trang danh mục mà không chạy công cụ. |
| `test_observer_does_not_report_auth_failure_as_legacy_support` | HTTP 401 và 403 vẫn là lỗi, không phải quan sát tương thích thành công. |
| `test_cli_requires_live_opt_in_before_writing_or_connecting` | Thiếu `--live` thì thất bại trước khi kết nối mạng hay ghi tệp. |
| `test_dated_remote_traces_never_certify_modern_support_from_a_legacy_catalog` | Các bản thu Learn có ghi ngày không vượt qua được điều kiện bằng chứng của phiên bản tháng 7. |

Để kiểm tra biên dịch cả thư mục, chạy `python -m compileall -q .`.

Quay lại [bài học tổng quan](../../README.md).
