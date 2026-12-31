# Yêu cầu không lưu trạng thái và mã tham chiếu tường minh

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bạn sẽ tạo một giỏ tài liệu trên server A rồi thêm tài liệu trên server B. Một gateway đơn giản chia yêu cầu luân phiên, không cố định client vào một server nào. Giỏ là dữ liệu của ứng dụng, không phải phiên ở tầng giao thức.

## Mục tiêu bài học

- Tìm hiểu server qua STDIO và chọn phiên bản giao thức được hỗ trợ.
- Gửi siêu dữ liệu độc lập trong từng yêu cầu cùng header định tuyến HTTP khớp với nội dung.
- Truyền mã tham chiếu do server tạo giữa các lời gọi, và kiểm tra quyền ở mỗi lần dùng.
- Thay Roots bằng đối số tài liệu nằm trong danh sách cho phép.
- Quan sát `resultType`, gợi ý lưu đệm riêng tư và lỗi phiên bản trong nội dung trao đổi thực tế.

## Chuẩn bị

Học xong [server đầu tiên](../01-first-server/README.md) và [client đầu tiên](../02-client/README.md). Chọn một bản triển khai trên máy:

| Ngôn ngữ | Môi trường chạy | SDK cố định | Hướng dẫn |
| --- | --- | --- | --- |
| Python | Python 3.13.17 | `mcp==2.3.0` | [Lời giải Python](solution/python/README.md) |
| TypeScript | Node.js 26.14.0 | Các gói tách rời 2.4.0, Node adapter 2.1.2 | [Lời giải TypeScript](solution/typescript/README.md) |
| C# | .NET SDK 10.0.404, `net10.0` | `ModelContextProtocol` và tích hợp ASP.NET Core 2.4.1 | [Lời giải C#](solution/dotnet/README.md) |
| Java | Temurin JDK 25.0.5.1+2, Maven 3.9.x | `io.modelcontextprotocol.sdk:mcp` 2.2.0 (API mới) | [Lời giải Java](solution/java/README.md) |
| Rust | Rust 1.100.1, edition 2024 | `rmcp` 3.12.1 | [Lời giải Rust](solution/rust/README.md) |

Không cần tài nguyên đám mây, API mô hình hay thông tin xác thực riêng. Các bản SDK ổn định đầu tiên có hỗ trợ được ghi trong [bảng phiên bản tối thiểu](../../working/mcp-2026-07-28-migration.md#sdk-support). Các ví dụ này cố định ở phiên bản mới hơn theo mục tiêu của kho mã, không hạ xuống mức tối thiểu.

Cả năm server đều đạt cùng bộ kiểm tra `test_protocol.py` và `test_transcript.py`. Bản Java và Rust chỉ bao gồm phần trao đổi cốt lõi: discovery, `_meta` trong từng yêu cầu, `-32022`, `tools/list` có thứ tự và mã tham chiếu giỏ. README của chúng ghi rõ phần nào chưa có.

## Chạy bài tập

Trong thư mục lời giải đã chọn, làm theo các lệnh thiết lập. Chạy client trước: nó khởi động một server STDIO thật và thử discovery, thay vì giả định rằng cài đúng phiên bản gói là đã tương thích. Ở chế độ HTTP, khởi động server trong một terminal và chạy client với `--url http://127.0.0.1:8017/mcp` trong terminal khác.

Chương trình HTTP khởi động hai MCP server độc lập và một gateway trong cùng tiến trình. Hai server dùng chung một kho dữ liệu ứng dụng có giới hạn. Chương trình in ra:

```json
{"url":"http://127.0.0.1:8017/mcp"}
```

Client tạo một giỏ rồi truyền `basket_id` không đoán trước được cho `add_document` với `document: "guide"`. Kết quả có `guide`. Bản Python còn in `Created on A; continued on B` (thứ tự có thể đảo ngược). Kiểm thử giao thức xác nhận rằng ở mọi ngôn ngữ, bước tạo và bước tiếp nối đến hai bản sao server khác nhau.

Mỗi yêu cầu HTTP mang `Mcp-Method`, `MCP-Protocol-Version` và, với `tools/call`, `Mcp-Name`. Gateway giữ nguyên các header này, còn SDK đối chiếu chúng với nội dung JSON-RPC. Siêu dữ liệu chứa phiên bản giao thức, khả năng của client và thông tin client trong **mọi** lời gọi.

## Những ranh giới quan trọng

> [!WARNING]
> Hai chuỗi công khai `Bearer local-alice` và `Bearer local-bob` là danh tính để dạy học, không phải xác thực cho hệ thống thật. Bất kỳ người dùng nào trên máy biết chuỗi này đều mạo danh được. Mọi server chỉ lắng nghe trên loopback, giới hạn Host và chỉ chấp nhận header Origin dạng `http` cho `localhost` hoặc `127.0.0.1`. Origin rỗng, sai định dạng hoặc khác đều bị từ chối. Đừng công khai hay mở tunnel đến các endpoint này.

Với STDIO, ranh giới tiến trình cung cấp danh tính cố định `local-process`. `clientInfo` và đối số công cụ đều không xác lập danh tính. Thông tin xác thực dạy học không nhận ra được qua HTTP sẽ bị từ chối trước khi đến hàm xử lý của SDK.

Giỏ thuộc về người tạo, hết hạn sau năm phút và chỉ chứa các khóa tài liệu trong danh sách cho phép. Danh tính khác không dùng được. Hãy coi `basket_id` như vé gửi đồ, không phải chìa khóa vào giỏ của người khác: nó cho server biết bạn nói đến giỏ nào, nhưng không chứng minh bạn được dùng giỏ đó. Server so danh tính bên gọi với chủ giỏ ở mỗi lời gọi. `../private.txt` không phải đường dẫn để mở, mà là một khóa không tồn tại. Thêm lại cùng tài liệu không tạo bản trùng. Kho chứa tối đa 100 giỏ còn hiệu lực và mất khi khởi động lại.

Đây **không** phải ví dụ về lưu trữ bền vững phân tán: các tiến trình riêng sẽ cần cơ sở dữ liệu dùng chung, với việc kiểm tra quyền và cập nhật trong cùng một thao tác nguyên tử. Việc tạo mã tham chiếu không an toàn khi lặp lại, nên đừng tự động gửi lại khi chưa rõ kết quả.

## Quan sát tính tương thích, lưu đệm và lỗi

Kết quả bình thường có `resultType: "complete"`. Kết quả discovery và danh sách có gợi ý lưu đệm của SDK. Bài này giữ danh sách công cụ ở `ttlMs: 0`, `cacheScope: "private"`. Nó không triển khai bộ nhớ đệm và không khẳng định gì về việc tách dữ liệu khi trúng bộ nhớ đệm. Đừng bao giờ dùng chung dữ liệu lưu đệm riêng của một bên gọi chỉ vì trùng tên phương thức.

Các bài kiểm thử gửi một phiên bản không được hỗ trợ trong tiến trình STDIO mới và chờ `-32022`, sau đó gửi một yêu cầu HTTP hợp lệ sau khi bị từ chối phiên bản. Client Python còn minh họa trực tiếp việc phục hồi này, chỉ với thao tác đọc. Cơ chế tự thỏa thuận của TypeScript chỉ cho phép `2026-07-28`, còn C# cố định phiên bản đó. Không bản nào lặng lẽ chuyển về cách bắt tay cũ.

Cùng bộ kiểm thử đó còn kiểm tra thứ tự công cụ ổn định, thiếu siêu dữ liệu (`-32602`), header tên không khớp (`-32020`), quyền sở hữu riêng, khóa tài liệu không được phép, thêm trùng và siêu dữ liệu HTTP của client SDK thật. Một bộ ghi trong suốt chuyển tiếp đến server SDK thật, không thay bằng MCP server giả lập. Các yêu cầu gửi theo từng phần (chunked) đi thẳng qua gateway, không qua bộ ghi. Khi gom yêu cầu vào bộ nhớ, gateway TypeScript bỏ các header định khung của yêu cầu đến để `fetch` tự định khung cho chặng tiếp theo.
<a id="inspector-and-source-provenance"></a>


## Inspector và nguồn tham chiếu

Dùng các lệnh Inspector 2.18.0 trong README của từng ngôn ngữ. Chọn rõ chế độ modern, vì Inspector mặc định dùng giao thức cũ. `tools/list` phải có `create_basket` và `add_document`, còn `tools/call create_basket` trả về một mã tham chiếu. Mỗi lệnh Inspector khởi động một tiến trình STDIO mới, nên mã không tồn tại giữa hai lần chạy CLI riêng biệt. Hãy dùng client SDK hoặc bài kiểm thử cho luồng đó.

Nguồn API đã đối chiếu:

- `modelcontextprotocol/python-sdk@v2.3.0:src/mcp/client/session.py` và `src/mcp/server/mcpserver/server.py` ([bản phát hành](https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.3.0)).
- `modelcontextprotocol/typescript-sdk@v2.4.0:docs/migration/support-2026-07-28.md` ([mã nguồn](https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/docs/migration/support-2026-07-28.md)).
- `modelcontextprotocol/csharp-sdk@v2.4.1:docs/concepts/stateless/stateless.md` ([mã nguồn](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/docs/concepts/stateless/stateless.md)).

Xem [quy tắc phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) và [danh sách tính năng bị khuyến cáo ngừng dùng](https://modelcontextprotocol.io/specification/2026-07-28/deprecated). Các lần chạy đã ghi lại và giới hạn nằm trong [báo cáo chuyển đổi](../../working/mcp-2026-07-28-migration.md).

## Học tiếp

Tiếp tục với [thu thập thông tin người dùng qua nhiều lượt](../18-multi-round-trip/README.md), quay lại [lộ trình học của module](../README.md#your-learning-path), hoặc học về [client gọi thẳng nhà cung cấp](../03-llm-client/README.md) để tích hợp mô hình.
