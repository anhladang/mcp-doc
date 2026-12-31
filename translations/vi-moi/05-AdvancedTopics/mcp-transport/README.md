# Thay kênh truyền mà không đổi MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17** và SDK `mcp` chính thức **2.3.0**, cố định trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate).
Kênh truyền mang thông điệp MCP giữa client và server. Thông điệp độc (poison message) xử lý lần nào cũng lỗi, nên cần chính sách riêng thay vì thử lại mãi. Thao tác lặp an toàn (idempotent) chạy lại được mà không gây thêm tác dụng. SSE (server-sent events) là cách server gửi sự kiện qua HTTP. JSON-RPC là định dạng thông điệp cho yêu cầu và phản hồi. Yêu cầu nhiều lượt (MRTR) cho phép server hỏi thêm trước khi client gửi lại thao tác kèm câu trả lời.

## Mục tiêu bài học

- Tách ngữ nghĩa JSON-RPC/MCP khỏi cơ chế gửi nhận của kênh truyền.
- Triển khai hàng đợi có giới hạn, ghép phản hồi với yêu cầu và dọn dẹp khi hủy.
- Giữ siêu dữ liệu từng yêu cầu và hành vi discovery hiện hành.
- Đánh giá thiết kế với Event Grid/Event Hubs mà không bịa ra giao diện SDK.
- Ưu tiên kênh truyền chuẩn khi client của bên khác cần kết nối.

## Chạy ví dụ

[Kênh truyền bằng hàng đợi](../../../../05-AdvancedTopics/samples/queue_transport.py) minh họa ranh giới của bộ chuyển đổi. Nó dùng các callback công khai của `Server` mức thấp, luồng trong bộ nhớ của SDK chính thức và `ClientSession`.

Từ `05-AdvancedTopics`:

```powershell
python samples\queue_transport.py
python -m pytest tests\test_advanced.py -q
```

Ví dụ liệt kê công cụ `echo` và in `Bounded queue transport`. Các bài kiểm thử in tổng kết đạt/không đạt. Nếu không import được `mcp`, kích hoạt môi trường theo [phần thiết lập của module](../README.md#run-and-validate).

Hai hàng đợi, mỗi cái chứa tối đa một thông điệp, mang các đối tượng `SessionMessage` giữa client và server. SDK xử lý ID yêu cầu, discovery, siêu dữ liệu phiên bản, lược đồ và khung phản hồi. Bộ chuyển đổi khởi động server trong một nhóm tác vụ, rồi hủy và chờ nó kết thúc khi đóng kết nối. Phần kiểm tra dữ liệu giới hạn đầu vào của echo ở 1,000 ký tự.

Đây là **kênh truyền dạy học trong cùng tiến trình**, không phải định dạng của broker, hàng đợi bền vững hay cơ chế phân quyền phân tán. Nó không khẳng định kết nối được với Event Grid, Event Hubs, Kafka hay Pulsar. Bộ chuyển đổi qua mạng thật phải tuần tự hóa và kiểm tra khung dữ liệu, và xác thực các bên một cách độc lập.

## Giữ nguyên giao ước hiện hành

Mỗi yêu cầu tự đầy đủ thông tin; discovery không tạo phiên. Dùng `server/discover`, phiên bản và khả năng client ở từng yêu cầu, và `resultType` trên kết quả. Danh sách ổn định có gợi ý lưu đệm hiện hành. Giữ định danh thông điệp của kênh truyền tách biệt với ID yêu cầu JSON-RPC.

Gửi tiến độ và thông báo chẩn đoán cùng thao tác đã tạo ra chúng. Trả kết quả MRTR `input_required` và xử lý lần gửi lại của client, thay vì tự gọi ngược RPC. Kiểm tra mọi trạng thái tiếp nối, và đừng suy ra quyền từ phân vùng của hàng đợi.

Broker bền vững bảo đảm gửi ít nhất một lần, nhưng không khiến công cụ có tác dụng phụ chạy đúng một lần. Hãy xác định cách chống lặp ở ứng dụng, loại trùng, thời gian lưu có giới hạn, thời hạn, hủy và cách xử lý thông điệp độc. Gửi lại sau một kết quả không rõ không được lặng lẽ chạy thao tác trả phí hai lần.

## Phương án HTTP chuẩn

[Ví dụ HTTP](../../../../05-AdvancedTopics/samples/http_server.py) dùng kênh Streamable HTTP chính thức, có kiểm tra Host/Origin trên loopback. Chạy từ thư mục module:

```powershell
python samples\http_server.py
```

Yêu cầu POST hiện hành mang `Mcp-Method` và `Mcp-Name` khi bắt buộc. `MCP-Protocol-Version` phải khớp siêu dữ liệu trong phần thân. Luồng GET, ID sự kiện SSE, gửi lại bằng `Last-Event-ID` và header phiên không thuộc kênh truyền hiện hành. Thông báo thay đổi lâu dài dùng luồng POST `subscriptions/listen` do client chủ động mở.

Server tính toán trên máy cố ý không xác thực và không chứa dữ liệu cần bảo vệ. Hãy dùng [ví dụ OAuth](../mcp-oauth2-demo/README.md) trước khi thiết kế bản triển khai từ xa được bảo vệ.

## Bài tập thiết kế với Event Grid và Event Hubs

Giữ MCP endpoint chuẩn ở rìa và đặt broker phía sau một công cụ, trừ khi cả client và server đều chủ ý triển khai cùng kênh truyền tùy chỉnh. Cách này giữ khả năng kết nối với mọi client và tách cơ chế gửi của broker khỏi hành vi giao thức.

Với Event Grid, quyết định cách webhook xác nhận đã nhận, tách riêng với việc công cụ hoàn tất, cách phát hiện sự kiện trùng và nơi lấy phản hồi. Với Event Hubs, xác định khóa phân vùng, điểm đánh dấu của bên tiêu thụ, thứ tự và thời gian lưu. Ở cả hai, dùng thông tin xác thực được quản lý, quyền tối thiểu, mã hóa, đo đạc an toàn và phân quyền từng thao tác.

Kiểm thử gửi sai thứ tự, gửi trùng, thông điệp quá lớn, hủy, yêu cầu hết hạn và mất phản hồi. Đo độ trễ và độ dài hàng đợi dưới tải có giới hạn. Kiểm thử của ví dụ hàng đợi không chứng minh việc gửi qua broker Azure thật, triển khai hay hiệu năng; những điều đó cần tài nguyên thật và kiểm thử riêng.

## Tự kiểm tra và tóm tắt

Ví dụ hàng đợi trong tiến trình có bảo đảm gửi bền vững không? Không. Các hàng đợi có giới hạn của nó minh họa việc trao đổi thông điệp và dọn dẹp trong một tiến trình. Bộ chuyển đổi phân tán cần xác thực, gửi nhận và phát lại được kiểm chứng riêng, đồng thời giữ nguyên giao ước yêu cầu và phản hồi của MCP.

## Tài liệu tham khảo

- [Yêu cầu về kênh truyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports)
- [Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [Python SDK v2.3.0](https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0)

## Học tiếp

**Bài trước:** [kỹ thuật ngữ cảnh](../mcp-contextengineering/README.md) ·
**Bài tiếp theo:** [các tính năng của giao thức](../mcp-protocol-features/README.md).
