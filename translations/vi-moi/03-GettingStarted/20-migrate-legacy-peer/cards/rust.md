# Thẻ chuyển đổi Rust

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng thẻ này để chuyển một bên MCP viết bằng Rust từ phiên bản 2025-11-25 sang 2026-07-28 với SDK chính thức `rmcp` 3.12.1. Nội dung gồm cách client chọn phiên bản, các kiểu phản hồi có tính đến MRTR và nơi giữ trạng thái server. Thẻ không có bài tập về phần mở rộng.

Các liên kết mã nguồn trỏ đến [thẻ `rmcp-v3.12.1`](https://github.com/modelcontextprotocol/rust-sdk/tree/rmcp-v3.12.1/crates/rmcp/src). Đường dẫn tính từ `crates/rmcp/src`.

## Chọn điểm vào

- **Client.** `ServiceExt::serve` vẫn chạy bắt tay `initialize` kiểu cũ (`service/client.rs`, dòng 746). Để dùng 2026-07-28, gọi `ClientServiceExt::serve_with_lifecycle` (dòng 768) với một `ClientLifecycleMode` (dòng 749–762). [Ghi chú phát hành rmcp-v3.0.0](https://github.com/modelcontextprotocol/rust-sdk/releases/tag/rmcp-v3.0.0) nói client chọn vòng đời này bằng `serve_with_lifecycle` cùng `ClientLifecycleMode::Discover` hoặc `Auto`.
- **Server.** Trả về các phiên bản bạn hỗ trợ từ `ServerHandler::supported_protocol_versions`. Nếu danh sách không có phiên bản nào dùng bắt tay, rmcp từ chối `initialize` bằng `-32022` (`service/server.rs`, `negotiate_protocol_version`, dòng 478–505). Với HTTP, dùng `StreamableHttpServerConfig::with_legacy_session_mode(false)` (đổi tên từ `with_stateful_mode` trong [#999](https://github.com/modelcontextprotocol/rust-sdk/pull/999)).
<a id="how-discover-and-auto-select-a-revision"></a>


## Discover và Auto chọn phiên bản thế nào

Cả hai chế độ gửi `server/discover` trước, qua `discover_startup` (`service/client.rs`, dòng 1070–1190):

- `_meta` của yêu cầu lần lượt nêu từng mục trong `preferred_versions`. Phiên bản trong `ClientConfig::with_protocol_version` không được dùng ở đây.
- Khi nhận `DiscoverResult`, rmcp chọn phiên bản ưu tiên đầu tiên mà server có liệt kê (`select_protocol_version`, dòng 326). Nếu không có, trả `NoCompatibleProtocolVersion` (dòng 1126). `preferred_versions` rỗng trả `NoPreferredProtocolVersion` (dòng 1083).
- Khi nhận `-32022`, rmcp thử lại với phiên bản ưu tiên kế tiếp có trong `data.supported` của lỗi, hoặc trả `NoCompatibleProtocolVersion` (dòng 1169).
- Kết quả thành công nhưng không phải `DiscoverResult`, như `{}`, trả `ExpectedInitResult` (dòng 1143). Không chế độ nào lùi.
- Mọi lỗi JSON-RPC khác ghép được với yêu cầu sẽ đánh dấu bên kia là dùng giao thức cũ (dòng 1187), trừ `-32021` và `-32020` là lỗi từ chối của giao thức mới (`is_modern_rejection_code`, dòng 973). Lỗi kênh truyền được trả về, không bị coi là giao thức cũ.
- Qua Streamable HTTP, phản hồi 4xx cho `server/discover` trở thành lỗi JSON-RPC ghép được với yêu cầu. rmcp giữ lỗi của server, hoặc tạo `-32600` khi nội dung rỗng hoặc là văn bản thường. 401 và 403 vẫn là lỗi kênh truyền (`transport/streamable_http_client.rs`, `legacy_discover_response`, dòng 412–454).

Các chế độ chỉ khác nhau ở bước tiếp theo (`service/client.rs`, dòng 886–964):

- **`Initialize`** không bao giờ gửi `server/discover`. Nó chạy bắt tay `initialize` với phiên bản trong `ClientConfig`.
- **`Discover { preferred_versions }`** trả về lỗi của bên cũ: "Discover mode does not fall back" (dòng 902). Nó không có thời gian chờ sẵn, nên sẽ chờ mãi nếu bên kia im lặng.
- **`Auto { preferred_versions, legacy_version }`** chạy `initialize` sau phản hồi kiểu cũ. Nếu thất bại, nó trả `LegacyFallbackFailed` kèm cả hai lỗi (dòng 924–937). Nó cũng lùi nếu bên kia không trả lời trong 10 giây (`DEFAULT_AUTO_DISCOVER_TIMEOUT`, dòng 764), và sau đó bỏ qua phản hồi discover đến muộn (dòng 939–951). `initialize` khi lùi dùng `legacy_version` nếu là `Some`, ngược lại dùng phiên bản trong `ClientConfig` (dòng 926–928 và 941–943).

Phiên bản trong `ClientConfig` mặc định là `ProtocolVersion::LATEST`, tức 2026-07-28 (`model.rs`, dòng 156–159 và 176). Phiên bản đó không có bắt tay, nên `Auto` không cố định khi lùi sẽ gửi `initialize` với `"protocolVersion": "2026-07-28"`. Hãy cố định bằng `legacy_version: Some(ProtocolVersion::LATEST_WITH_INITIALIZE)` (2025-11-25, `model.rs`, dòng 201). Không chỉnh được thời gian chờ 10 giây qua `serve_with_lifecycle` (dòng 862).

### Kết quả chọn phiên bản đo được

Chúng tôi chạy mọi chế độ với các bên giả lập cố định của bài, dùng ví dụ `lifecycle` trong [lời giải lõi không lưu trạng thái bằng Rust](../../17-stateless-core/solution/rust/README.md). Năm dòng đầu dùng `legacy_peer.py --discover-error <reply>`. Các dòng HTTP dùng `http_peer.py --discover-status <status>`. Giá trị ngày là phiên bản mà `peer_info().protocol_version` báo, các giá trị khác là lỗi khi khởi động. `Auto` cho cùng kết quả dù có cố định `legacy_version` hay không.

| Phản hồi của bên kia | `Initialize` | `Discover` | `Auto` |
| --- | --- | --- | --- |
| `method-not-found` | 2025-11-25 | `-32601` | 2025-11-25 |
| `invalid-params` | 2025-11-25 | `-32602` | 2025-11-25 |
| `implementation-defined` | 2025-11-25 | `-32000` | 2025-11-25 |
| `empty-result` | 2025-11-25 | `ExpectedInitResult` | `ExpectedInitResult` |
| `silent` | 2025-11-25 | Không có kết quả sau 20 giây | 2025-11-25 sau 10 giây |
| HTTP 400, nội dung rỗng | 2025-11-25 | `-32600` | 2025-11-25 |
| HTTP 401 | 2025-11-25 | `AuthRequired` | `AuthRequired` |
| HTTP 403 | 2025-11-25 | `InsufficientScope` | `InsufficientScope` |
| `modern_peer.py` | 2025-11-25 | 2026-07-28 | 2026-07-28 |
| Server Rust của bài 17 | `-32022` | 2026-07-28 | 2026-07-28 |

Việc cố định phiên bản có ý nghĩa với nội dung trao đổi, không thể hiện trong bảng này. Khi lùi, `Auto` không cố định gửi `initialize` với `"protocolVersion": "2026-07-28"`, còn `Auto` đã cố định gửi 2025-11-25.

Ý nghĩa với client của bạn:

- `Auto` hạ phiên bản khi gặp bất kỳ lỗi nào trông giống giao thức cũ, gồm `-32602` và `-32000`, và khi bên kia chậm. Sau khi khởi động, hãy kiểm tra `peer_info().protocol_version`, rồi ghi nhật ký hoặc từ chối việc hạ phiên bản.
- `Auto` không hạ phiên bản khi gặp HTTP 401 hoặc 403, nên lớp xác thực phía trước không thể đẩy nó về bắt tay kiểu cũ.
- `Discover` không bao giờ hạ phiên bản, nhưng không tự hết thời gian chờ khi bên kia im lặng. Hãy bọc `serve_with_lifecycle` trong `tokio::time::timeout`.
- Client `Initialize` không kết nối được với server chỉ hỗ trợ 2026-07-28.

## HTTP client Rust hiện có đã dùng Discover

[`calculator-httpclient`](../../../../../03-GettingStarted/06-http-streaming/solution/rust/calculator-httpclient/src/main.rs) trong bài 06 gọi `serve_with_lifecycle` với `ClientLifecycleMode::Discover { preferred_versions: vec![V_2026_07_28] }` qua `StreamableHttpClientTransport` (dòng 20–27). Nó in phiên bản đã chọn từ `peer_info()` (dòng 32 và 40). Lời gọi `with_protocol_version(V_2026_07_28)` (dòng 14–18) không ảnh hưởng đến cách Discover chọn.

Vì không lùi, nó thất bại với mọi bên cũ. Với `http_peer.py`, nó thoát với `-32600` khi gặp 400 rỗng, `AuthRequired` khi gặp 401 và `InsufficientScope` khi gặp 403. Bài kiểm thử nhanh của nó kiểm tra các yêu cầu lần lượt là `server/discover`, `tools/list` rồi `tools/call`, có `Mcp-Method`, `Mcp-Protocol-Version: 2026-07-28`, `_meta` trong từng yêu cầu và không có `Mcp-Session-Id`.

## Kiểu phản hồi có tính đến MRTR

- **Server.** `ServerHandler::call_tool` trả về `CallToolResponse`, không phải `CallToolResult` (`handler/server.rs`, dòng 639). `get_prompt` và `read_resource` trả về `GetPromptResponse` và `ReadResourceResponse` (dòng 511 và 553). `CallToolResponse` là `Complete`, `InputRequired` hoặc `Task` (`model/mrtr.rs`, dòng 105–113), và `CallToolResult` chuyển đổi bằng `.into()` (dòng 115). rmcp chỉ gửi `input_required` cho bên dùng 2026-07-28 (`handler/server.rs`, dòng 86–113).
- **Client.** `RunningService::call_tool` trả lời các lượt `input_required` qua `ClientHandler` của bạn, tối đa `DEFAULT_MRTR_MAX_ROUNDS` (10), và trả về `CallToolResult` cuối cùng (`service/client.rs`, dòng 2417; `model/mrtr.rs`, dòng 53). `Peer::call_tool` gửi một lượt và coi phản hồi MRTR hoặc tác vụ là ngoài dự kiến (dòng 1832). Để xem phản hồi thô, dùng `call_tool_once` (dòng 1583).

Server của bài 17 chỉ trả kết quả `Complete`. Nó không chạy thử `InputRequired` hay `Task`.

## Giữ trạng thái bên ngoài hàm xử lý từng yêu cầu

Ghi chú phát hành rmcp-v3.0.0 nói RMCP tạo hàm xử lý mới cho mỗi yêu cầu, nên trạng thái lâu dài phải nằm bên ngoài. Tài liệu của `StreamableHttpServerConfig` bổ sung rằng yêu cầu 2026-07-28 luôn được phục vụ không lưu trạng thái, bất kể thiết lập phiên kiểu cũ (`transport/streamable_http_server/tower.rs`, dòng 227–230).

Server của bài 17 giữ các giỏ trong `Store` (một `Arc<Mutex<HashMap>>`) và sao chép nó vào từng hàm xử lý trong hàm tạo dịch vụ (`replica_app` trong [`src/lib.rs`](../../../../../03-GettingStarted/17-stateless-core/solution/rust/src/lib.rs)):

```rust
let service = StreamableHttpService::new(
    move || Ok(BasketServer::new(store.clone(), replica)),
    LocalSessionManager::default().into(),
    config,
);
```

Mỗi mã tham chiếu gắn với bên gọi đã tạo nó, nên client chuyển giữa các bản sao vẫn giữ được giỏ, còn bên gọi khác không dùng được.

## Hạng và phần mở rộng

Rust thuộc hạng 1 trong [danh sách SDK](https://modelcontextprotocol.io/docs/sdk). [Trang về hạng SDK](https://modelcontextprotocol.io/community/sdk-tiers) nói SDK hạng 1 triển khai mọi tính năng không phải thử nghiệm, và các phần mở rộng giao thức (như Tasks và MCP Apps) không bắt buộc với hạng nào. rmcp 3.12.1 có kiểu dữ liệu cho phần mở rộng `io.modelcontextprotocol/tasks`, nhưng bài này không kiểm thử. Đừng dựa vào thẻ này để khẳng định Rust có hỗ trợ phần mở rộng.

## Chạy bài tập với bên cũ

[Bài tập Rust với bên cũ](../solution/rust/README.md) chạy các bài kiểm thử bên cũ/bên mới của bài với các bên giả lập Python cố định. Từ `03-GettingStarted\20-migrate-legacy-peer\solution\rust`, chạy `cargo test --locked`. Kết quả mong đợi là 13 bài đạt trong bốn tệp chạy.

Các bài kiểm thử xác nhận bảng ở trên và bổ sung:

- **`Discover`** trả lỗi của bên cũ sau khi chỉ gửi `server/discover`, nên không bao giờ lặng lẽ hạ phiên bản.
- **`Auto`** gửi `initialize` và chọn 2025-11-25 khi gặp `-32601`, `-32602`, `-32000`, HTTP 400 rỗng và 10 giây im lặng. Nó cũng lùi khi bước dò gặp `-32010`. Với bên mới nghiêm ngặt, việc đó kết thúc bằng `LegacyFallbackFailed` kèm cả hai lỗi.
- Sau khi `Auto` lùi, `initialize` không có thời gian chờ, nên hãy bọc bước khởi động trong `tokio::time::timeout` ở cả hai chế độ.
- rmcp không kiểm tra `structuredContent` theo `outputSchema` ở client, nên `try_tool` của bài tập làm việc đó.

## Chạy kiểm tra tương đương

Dùng Rust 1.100.1 và Python 3.13.17 với `mcp==2.3.0`. Từ `03-GettingStarted\17-stateless-core\solution\rust`:

```powershell
cargo build --locked
cargo test --locked
python -W error ..\..\test_protocol.py -- target\debug\server
python -W error ..\..\test_transcript.py -- target\debug\server
```

Kết quả mong đợi:

- **Cargo:** `4 passed` (kiểm thử đơn vị) và `2 passed` (`tests/wire.rs`).
- **Kiểm thử giao thức:** `Ran 5 tests` và `OK`.
- **Kiểm thử bản ghi trao đổi:** `Ran 1 test` và `OK`. Bài này phát lại đủ chín bước của bản ghi dùng chung.

Để làm lại một dòng của bảng, chạy ví dụ `lifecycle` với một chế độ (`initialize`, `discover`, `auto` hoặc `auto-pinned`) và một bên giả lập:

```powershell
cargo run --locked --quiet --example lifecycle -- auto `
  python ..\..\..\20-migrate-legacy-peer\solution\python\legacy_peer.py `
  --discover-error invalid-params
```

Kết quả mong đợi: `CONNECTED after 0.2s: protocol 2025-11-25; tools/list -> Ok(1)`. Với `discover`, kết quả là `ERROR after 0.1s: JSON-RPC error: -32602: Invalid request parameters` và mã thoát 1. Thời gian có thể khác.

Với bên HTTP, khởi động `http_peer.py` trong một terminal. Nó in `Serving http://127.0.0.1:<port>/mcp`. Trong terminal thứ hai, truyền URL đó:

```powershell
python ..\..\..\20-migrate-legacy-peer\solution\python\http_peer.py `
  --discover-status 400
```

```powershell
cargo run --locked --quiet --example lifecycle -- auto `
  http http://127.0.0.1:<port>/mcp
```

Để chạy bài kiểm thử nhanh của client bài 06, từ `03-GettingStarted\06-http-streaming\solution\rust\calculator-httpclient`:

```powershell
cargo test --locked
```

Kết quả mong đợi: `1 passed` từ `tests/smoke.rs`.

Các kiểm tra này bao gồm discovery, siêu dữ liệu từng yêu cầu và lỗi phiên bản, gợi ý lưu đệm với thứ tự công cụ cố định, mã tham chiếu gắn với bên gọi giữa hai bản sao và việc chọn vòng đời với các bên giả lập cố định. Chúng không bao gồm các lượt MRTR `input_required`, `subscriptions/listen`, tài nguyên hay phần mở rộng nào.
