# Mở rộng quy mô ứng dụng MCP không lưu trạng thái

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Các ví dụ chạy được dùng Python **3.13.17**, `mcp` **2.3.0** và [các gói cố định](../../../../05-AdvancedTopics/requirements.txt) của module.

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate).
Mở rộng quy mô là tăng năng lực bằng cách thêm tài nguyên hoặc thêm bản sao dịch vụ. Độ trễ p95 là mức thời gian mà 95% yêu cầu đo được hoàn thành trong hoặc dưới mức đó. TTL (time to live) là khoảng thời gian kết quả lưu đệm được dùng lại. Thao tác lặp an toàn (idempotent) chạy lại được mà không gây thêm tác dụng. SSE (server-sent events) mang sự kiện từ server qua HTTP. JSON-RPC là định dạng thông điệp cho yêu cầu và phản hồi.

## Mục tiêu bài học

- Thêm bản sao mà không dựa vào trạng thái kết nối MCP.
- Giới hạn CPU, I/O, số yêu cầu đồng thời và chi phí nhà cung cấp.
- Dùng gợi ý lưu đệm mà không vượt ranh giới phân quyền.
- Thiết kế cách xử lý lỗi, đo thông lượng và độ trễ ở nhóm chậm nhất.

## Bắt đầu từ giao thức thật

Dùng [http_server.py](../../../../05-AdvancedTopics/samples/http_server.py). Nó cung cấp một công cụ tính toán, dùng Streamable HTTP và chỉ lắng nghe trên loopback, có kiểm tra Host và Origin.

Từ `05-AdvancedTopics`:

```powershell
python samples\http_server.py
```

Server lắng nghe ở `http://127.0.0.1:8000` và chạy đến khi bạn nhấn Ctrl+C. Chỉ một tiến trình đang chạy chưa chứng minh khả năng mở rộng. Nếu cổng đang bị dùng, dừng dịch vụ kia hoặc chọn cổng trống trong một bản sao của ví dụ rồi thử lại.

Đây là **ví dụ trên máy** với dữ liệu công khai, không phải bản triển khai có xác thực. Với tải cần bảo vệ, hãy bắt đầu từ [ví dụ OAuth](../mcp-oauth2-demo/README.md) và [các yêu cầu bảo mật](../mcp-security/README.md) trước khi công khai dịch vụ.

## Mở rộng theo chiều ngang và chiều dọc

Mỗi yêu cầu hiện hành mang phiên bản giao thức và khả năng của client; không có bắt tay khởi tạo hay `Mcp-Session-Id`. Các bản sao không lưu trạng thái phục vụ được những yêu cầu độc lập. Discovery không tạo phiên gắn cố định, và danh mục không thay đổi theo kết nối.

Giữ trạng thái ứng dụng trong dịch vụ dùng chung có phân quyền, tham chiếu bằng mã do server cấp. [Ví dụ ngữ cảnh](../../../../05-AdvancedTopics/samples/advanced_server.py) cố ý lưu các mã ngắn hạn trong một tiến trình: nó minh họa quyền sở hữu và thời hạn, **không phải** kho phân tán. Đặt nó sau bộ cân bằng tải mà không thay nơi lưu sẽ khiến các bản sao khác không thấy mã.

Khi mở rộng theo chiều dọc, hãy dùng lại kết nối đến nhà cung cấp, làm cho I/O hủy được, tránh chặn vòng lặp sự kiện và giới hạn công việc mỗi lời gọi. Server tìm kiếm dùng lại một HTTP client; `stream_observations` chỉ nhận 1–10 bản ghi. Với việc nặng CPU, dùng nhóm worker có giới hạn thay vì tạo tác vụ không giới hạn.

## Lưu đệm

Discovery, danh sách và lần đọc tài nguyên có `ttlMs` và `cacheScope`. Tôn trọng TTL bằng 0 và sự khác nhau giữa dữ liệu công khai và riêng tư. Khóa lưu đệm cho nội dung được bảo vệ phải gồm ngữ cảnh phân quyền và các tham số liên quan; chỉ URI là không đủ.

Trả công cụ theo thứ tự ổn định và chủ động xóa dữ liệu lưu đệm khi cần. Không bao giờ lưu lỗi hết thời gian chờ hay lỗi phân quyền từ phía sau như một kết quả thành công rỗng. Tôn trọng quy định về độ mới và giấy phép của nhà cung cấp.

## Độ tin cậy và khả năng quan sát

Đặt thời hạn từ đầu đến cuối và thời gian chờ cho từng nhà cung cấp. Giới hạn số lần thử lại, thêm độ lệch ngẫu nhiên khi phù hợp, và yêu cầu ứng dụng chống lặp cho tác dụng phụ được thử lại. Mất phản hồi không chứng minh thao tác chưa chạy. ID sự kiện SSE và việc gửi lại bằng `Last-Event-ID` không thuộc kênh truyền hiện hành; hãy gửi lại yêu cầu phù hợp với ID JSON-RPC mới.

Đo tốc độ yêu cầu, tỷ lệ lỗi, độ dài hàng đợi, mức dùng tài nguyên và độ trễ p50/p95/p99. Không đưa token và dữ liệu riêng của công cụ vào số liệu đo. Tách riêng lỗi do từ chối tiếp nhận, lỗi nhà cung cấp và lỗi giao thức.

## Bài tập và bằng chứng

```powershell
python -m pytest tests\test_advanced.py tests\test_search.py -q
```

Đây là kiểm tra chức năng, không phải phép đo năng lực. Hãy thiết kế bài thử tải với khối lượng cố định, giới hạn đồng thời, độ trễ mục tiêu và mức lỗi cho phép. Chạy nó với hai bản sao được bảo vệ và một kho ngữ cảnh dùng chung. Các kiểm tra trên máy không chứng minh tải phân tán, tự động mở rộng hay chuyển dự phòng trên đám mây; những điều đó cần bản triển khai thật và số đo.

## Tự kiểm tra và tóm tắt

Hai bản sao có dùng chung an toàn các mã ngữ cảnh của ví dụ này không? Không. Mã nằm trong một tiến trình. Bản triển khai nhiều bản sao cần kho dùng chung có phân quyền, kiểm tra ở mỗi lần dùng và năng lực đo được, thay vì cho rằng kiểm thử chức năng đã chứng minh thông lượng.

## Học tiếp

**Bài trước:** [gọi mô hình trực tiếp](../mcp-sampling/README.md) ·
**Bài tiếp theo:** [bảo mật](../mcp-security/README.md).
