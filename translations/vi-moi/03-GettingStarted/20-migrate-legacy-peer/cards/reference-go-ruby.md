# Ghi chú tham khảo Go và Ruby

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là ghi chú tham khảo, không phải một hướng học. Khóa học không có lời giải Go hay Ruby, nên không có gì để chạy với bản ghi dùng chung. Mỗi ghi chú trả lời một câu hỏi mà nhóm chuyển đổi thường gặp, kèm liên kết đến bản phát hành có câu trả lời.

> [!NOTE]
> **UNVERIFIED** (chưa kiểm chứng): Go và Ruby đều chưa được cài hay chạy cho bài này. Mọi nội dung bên dưới được trích hoặc diễn giải từ mã nguồn theo thẻ phiên bản và ghi chú phát hành được liên kết.

## Go 1.9.0: HTTP có trạng thái lặng lẽ hạ phiên bản

Go SDK 1.9.0 là bản sửa lỗi và gia cố. [Ghi chú phát hành](https://github.com/modelcontextprotocol/go-sdk/releases/tag/v1.9.0) nói bản này không thêm phiên bản giao thức nào, và `2026-07-28` vẫn là phiên bản mới nhất SDK thỏa thuận được. Hỗ trợ 2026-07-28 có từ [1.7.0](https://github.com/modelcontextprotocol/go-sdk/releases/tag/v1.7.0), và bản đó nêu thiết lập cần kiểm tra:

> Kênh Streamable HTTP chỉ chấp nhận yêu cầu dùng phiên bản giao thức `2026-07-28` khi `StreamableHTTPOptions.Stateless = true`. Nếu muốn cung cấp giao thức mới qua HTTP, đặt `Stateless = true`. Nếu muốn giữ phiên có trạng thái, client của bạn sẽ thỏa thuận xuống `2025-11-25`.

Trường này là `Stateless bool` trên `StreamableHTTPOptions` ([`mcp/streamable.go` L146-163 ở v1.9.0](https://github.com/modelcontextprotocol/go-sdk/blob/v1.9.0/mcp/streamable.go#L146-L163)). Chú thích của nó liên hệ với MCP không phiên ([SEP-2567](https://modelcontextprotocol.io/seps/2567-sessionless-mcp)). Ở chế độ không lưu trạng thái, hàm xử lý chỉ chấp nhận `POST`, còn `GET` và `DELETE` nhận `405 Method Not Allowed` (L157, L414-423).

**Vì sao điều này quan trọng với bài thực hành.** Server Go có trạng thái không từ chối client mới. Nó trả lời, và client kết thúc ở 2025-11-25. Python SDK 2.3.0 còn có chú thích riêng cho trường hợp này: server trả lời `server/discover` nhưng không khai báo phiên bản mới nào ("go-sdk's stateful streamable default does this") sẽ khiến client lùi về `initialize` (`mcp/client/_probe.py` L104-111). Đó chính là việc hạ phiên bản ngầm mà `require_modern()` của bài phát hiện. Nếu chuyển đổi một HTTP server Go, hãy đặt `Stateless = true` và kiểm tra bản ghi trao đổi, đừng chỉ xem build có thành công không.

## Ruby 1.13.0: bus đăng ký cho nhiều tiến trình

Ruby SDK [1.13.0](https://github.com/modelcontextprotocol/ruby-sdk/releases/tag/v1.13.0) thêm bus đăng ký có thể thay thế ([PR #744](https://github.com/modelcontextprotocol/ruby-sdk/pull/744)). Nó giải quyết vấn đề mở rộng quy mô: luồng `subscriptions/listen` nằm trong tiến trình đã nhận nó, nên thay đổi do tiến trình hoặc bản sao khác phát ra không đến được luồng. PR gọi đây là phần trạng thái giữa các tiến trình cuối cùng còn lại của vòng đời mới.

- Truyền bus cho kênh Streamable HTTP bằng từ khóa `subscription_bus:` ([`streamable_http_transport.rb` L262 ở v1.13.0](https://github.com/modelcontextprotocol/ruby-sdk/blob/v1.13.0/lib/mcp/server/transports/streamable_http_transport.rb#L262)). Bus phải có `publish` và `subscribe`, nếu không kênh truyền ném `ArgumentError` (L380-382).
- `MCP::Server::SubscriptionBus` mặc định chỉ hoạt động trong một tiến trình ([`subscription_bus.rb` L30-50](https://github.com/modelcontextprotocol/ruby-sdk/blob/v1.13.0/lib/mcp/server/subscription_bus.rb#L30-L50)).
- [Hướng dẫn về đăng ký](https://github.com/modelcontextprotocol/ruby-sdk/blob/v1.13.0/docs/_server/subscriptions.md#scaling-past-one-process) phác thảo một bus dùng Redis. SDK không kèm bộ chuyển đổi cho message broker nào.

**So sánh với Python.** [Bài về đăng ký nhận thông báo](../../19-subscriptions/README.md) dùng `InMemorySubscriptionBus` của Python và lưu ý rằng các bản sao sau bộ cân bằng tải cần `SubscriptionBus` dựa trên dịch vụ phát/đăng ký dùng chung. PR của Ruby nói nó mang sang cùng điểm mở rộng như `SubscriptionBus` của Python và `ServerEventBus` của TypeScript. Câu hỏi thiết kế giống nhau ở cả ba: tiến trình nào giữ luồng, và thay đổi ở nơi khác đến được luồng đó bằng cách nào?

## Hạng không phải lời hứa về tính năng

Trong [danh sách SDK](https://modelcontextprotocol.io/docs/sdk), Go và Ruby đều thuộc hạng 1. [Trang về hạng SDK](https://modelcontextprotocol.io/community/sdk-tiers) nói các phần mở rộng giao thức như Tasks không bắt buộc với hạng nào. Hãy xem ghi chú của từng bản phát hành để biết tính năng bạn cần.

Quay lại [bài học tổng quan](../README.md).
