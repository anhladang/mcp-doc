# Các tính năng giao thức trong ứng dụng MCP không lưu trạng thái

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Mọi ví dụ Python chạy được dùng **3.13.17** và SDK `mcp` chính thức **2.3.0**. Cài [requirements-test.txt](../../../../05-AdvancedTopics/requirements-test.txt) để có `pytest` **9.2.0** và bộ gói cố định.

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md), rồi chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate).
TTL (time to live) cho biết kết quả lưu đệm được dùng lại trong bao lâu. JSON-RPC là định dạng thông điệp cho yêu cầu, phản hồi và lỗi. SSE (server-sent events) mang sự kiện từ server qua HTTP.

## Mục tiêu bài học

- Tìm hiểu khả năng của server mà không cần bắt tay khởi tạo.
- Dùng công cụ, tài nguyên, template tài nguyên và prompt.
- Báo tiến độ theo từng yêu cầu và dọn dẹp công việc bị hủy.
- Hoàn thành một yêu cầu nhiều lượt (MRTR).
- Phân biệt lỗi giao thức với lỗi khi chạy công cụ.
- Áp dụng gợi ý lưu đệm, quy tắc ghi nhật ký và ranh giới phần mở rộng hiện hành.

## Chạy các ví dụ thật

Từ `05-AdvancedTopics`:

```powershell
python samples\advanced_client.py
python -m pytest tests\test_advanced.py -q
```

[Server](../../../../05-AdvancedTopics/samples/advanced_server.py) và [client](../../../../05-AdvancedTopics/samples/advanced_client.py) là mã nguồn chạy được của bài. Client khởi động một tiến trình con stdio thật bằng `sys.executable`, dùng `Client(..., mode="2026-07-28")`, rồi gọi discovery, liệt kê công cụ, đọc tài nguyên, lấy prompt và một công cụ có hỏi thêm thông tin. Nó không gọi `initialize()` và không khai báo Roots, Sampling hay Logging.

Client in `Protocol: 2026-07-28 complete`, danh sách công cụ, tài nguyên, và kết quả của công cụ tóm tắt và công cụ quan sát. Lệnh kiểm thử in tổng kết đạt/không đạt. Nếu lỗi import `mcp`, kích hoạt môi trường theo [phần thiết lập của module](../README.md#run-and-validate) rồi chạy lại.

## Discovery và siêu dữ liệu yêu cầu

`server/discover` công bố các phiên bản được hỗ trợ, khả năng và định danh server. Mỗi yêu cầu tự mang phiên bản và khả năng của client trong `_meta`; nên kèm định danh client. SDK điền các trường này. Discovery không phải phiên đã xác thực hay việc cấp quyền. Đừng tin siêu dữ liệu định danh client như bằng chứng về bên gọi.

Client gọi rõ `client.session.send_discover("2026-07-28")`, kiểm tra `DiscoverResult` trả về rồi dùng nó. Trong SDK 2.3.0, ép chế độ giao thức mới có thể điền sẵn một kết quả discovery tổng hợp; chỉ gọi `session.discover()` sau đó không chứng minh đã có yêu cầu thật. Dùng kết quả thật chỉ cập nhật siêu dữ liệu ở client, không tạo phiên giao thức.

Kết quả thành công thông thường mang `resultType: "complete"`. Discovery, các danh sách, lần đọc tài nguyên và danh sách template còn mang `ttlMs` và `cacheScope`. TTL bằng 0 nghĩa là không được dùng lại. Dữ liệu lưu đệm riêng tư phải nằm trong phạm vi bên gọi được phép, kể cả khi URI trùng nhau. Trả công cụ theo thứ tự ổn định, không nhất thiết theo bảng chữ cái.

## MRTR

Công cụ `prepare_brief` cần người dùng chọn đối tượng đọc, một thông tin không nhạy cảm:

1. Client gọi công cụ với một chủ đề.
2. Server kiểm tra client có khả năng elicitation, rồi trả `InputRequiredResult` với yêu cầu `elicitation/create` và lược đồ đối tượng.
3. Client hỏi đối tượng đọc và gọi lại cùng công cụ kèm `inputResponses`, dùng ID yêu cầu JSON-RPC mới.
4. Server đọc `ctx.input_responses`, kiểm tra câu trả lời và trả bản tóm tắt hoàn chỉnh.

`Client` mức cao xử lý việc gọi lại qua callback của nó. Bài kiểm thử còn dùng `client.session.call_tool(..., allow_input_required=True)` để xem kết quả trung gian và tự cung cấp câu trả lời. Hàm kênh ngược kiểu cũ `ctx.elicit()` của SDK 2.3.0 cố ý **không** được dùng trong server giao thức mới. Không việc nào có tác dụng phụ diễn ra trước khi câu trả lời được kiểm tra.

`requestState` kín, nếu có, phải được gửi lại nguyên vẹn. Trạng thái server có ảnh hưởng đến quyền truy cập hoặc nghiệp vụ phải được bảo vệ toàn vẹn, gắn với bên gọi, tham số yêu cầu và thời hạn. Thao tác một lần còn cần chống phát lại ở server. Ví dụ chỉ đọc này không cần trạng thái tiếp nối, và không coi elicitation là xác thực hay phê duyệt hành động.
<a id="progress-and-cancellation"></a>


## Tiến độ và hủy

`stream_observations` xử lý một lô dữ liệu giả lập có giới hạn. Mỗi bản ghi xong gọi `ctx.report_progress(...)`; kết quả chỉ trả về khi cả lô hoàn tất. Client truyền một callback để nhận các thông báo gắn với yêu cầu này.

Dùng các lệnh chờ hủy được, lô có giới hạn, thời hạn và dọn dẹp trong `finally`. Đừng bắt `BaseException` hay nuốt tín hiệu hủy. Hủy yêu cầu MCP không hoàn tác thao tác ghi ở hệ thống phía sau. Trước khi thử lại một yêu cầu bị đứt, hãy xem ứng dụng có cần khóa chống lặp không.

Thông báo thay đổi lâu dài thuộc về `subscriptions/listen`, một luồng phản hồi POST do client chủ động mở, không phải GET riêng hay kênh SSE cho cả phiên. Tiến độ của một thao tác đi trên luồng phản hồi của chính thao tác đó.
<a id="resources-prompts-and-errors"></a>


## Tài nguyên, prompt và lỗi

Server cung cấp `lesson://catalog`, template `lesson://documents/{document}` và `review_evidence`. Tham số document được đối chiếu với danh sách cho phép, không được hiểu là đường dẫn tệp. Prompt tạo đầu vào gợi ý cho mô hình, không phải chính sách phân quyền được thực thi.

| Lỗi | Cách xử lý hiện hành |
| --- | --- |
| Phiên bản không được hỗ trợ | JSON-RPC `-32022`, kèm các phiên bản được hỗ trợ |
| Định tuyến/header HTTP không khớp | JSON-RPC `-32020` |
| Thiếu khả năng bắt buộc | JSON-RPC `-32021` |
| Tài nguyên không tồn tại hoặc tham số không hợp lệ | JSON-RPC `-32602` |
| Phương thức lạ | JSON-RPC `-32601` |
| Lỗi kiểm tra dữ liệu/nhà cung cấp của công cụ | Kết quả công cụ có `isError: true` |

Qua Streamable HTTP, mã trạng thái mang một phần câu trả lời:

- Phương thức không được hỗ trợ, như `ping` đã bị bỏ, trả HTTP `404` kèm `-32601`. Điều này khác với `404` trơn từ một endpoint không nói MCP.
- POST thông báo được chấp nhận trả `202 Accepted` không có phần thân. Phần lõi tháng 7 không định nghĩa thông báo nào mà HTTP client cần gửi; muốn hủy yêu cầu HTTP, hãy đóng phản hồi của nó.
- Khi lời gọi phát tiến độ trước khi xong, server chuyển sang phản hồi `text/event-stream`. Server NÊN (SHOULD) gửi `X-Accel-Buffering: no` để proxy không giữ lại, và các chú thích SSE định kỳ giữ kết nối sống. Lời gọi không phát gì thì trả JSON thường.

`test_http_request_contract_and_boundary` và `test_progress_commits_an_unbuffered_sse_response_and_plain_results_stay_json` trong [tests/test_advanced.py](../../../../05-AdvancedTopics/tests/test_advanced.py) kiểm tra từng trường hợp.

Dùng `ToolError` của SDK cho lỗi công cụ đã lường trước; đừng trả chuỗi trông như thành công bắt đầu bằng "Error". Đừng để lộ URL nhà cung cấp có chứa key, token hay nội dung ngoại lệ thô.
<a id="logging-and-extensions"></a>


## Nhật ký và phần mở rộng

Với stdio, ghi nhật ký vận hành ra stderr, không bao giờ ra stdout. Ưu tiên OpenTelemetry cho đo đạc khi triển khai. Logging của giao thức đã bị khuyến cáo ngừng dùng; nếu còn duy trì, đặt `io.modelcontextprotocol/logLevel` ở **từng** lời gọi và không phát thông điệp nào cho lời gọi không có nó. `logging/setLevel` và `ping` đã bị bỏ.

Tác vụ chạy lâu đã chuyển từ phần lõi sang [phần mở rộng Tasks](https://modelcontextprotocol.io/extensions/tasks). Hãy thỏa thuận hỗ trợ phần mở rộng một cách rõ ràng. Đừng sao chép các ví dụ thử nghiệm cũ về `tasks/result` hay `tasks/list` vào bản hiện hành. Ví dụ lõi này không khai báo Tasks.

## Bài tập

Xem kết quả MRTR gốc trong bài kiểm thử. Từ chối elicitation và xác nhận không có bản tóm tắt nào được trả. Thêm bài kiểm thử hủy quanh một thao tác nhà cung cấp do bạn kiểm soát, gồm cả dọn dẹp tài nguyên, thay vì giả định việc hủy sẽ hoàn tác hành động bên ngoài.

## Tự kiểm tra và tóm tắt

Kết quả `input_required` có cho phép tác dụng phụ không? Không. Nó chỉ yêu cầu thêm thông tin; phân quyền và phê duyệt vẫn tách riêng. Discovery mô tả khả năng, và mỗi yêu cầu hiện hành tự mang siêu dữ liệu thay vì dựa vào phiên giao thức.

## Tài liệu tham khảo

- [Nhật ký thay đổi của phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MRTR](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [Mã nguồn Python SDK v2.3.0](https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0)

## Học tiếp

**Bài trước:** [kênh truyền tùy chỉnh](../mcp-transport/README.md) ·
**Bài tiếp theo:** [suy luận đối lập nhiều tác nhân](../mcp-adversarial-agents/README.md).
