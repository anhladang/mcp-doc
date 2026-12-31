# Ngữ cảnh tường minh và mã tham chiếu do server cấp

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Ví dụ dùng Python **3.13.17** và SDK `mcp` chính thức **2.3.0**.

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate).
Mã tham chiếu (handle) là định danh không mang ý nghĩa, dùng để trỏ đến trạng thái do server giữ. OS là hệ điều hành.

## Mục tiêu bài học

- Truyền ngữ cảnh rõ ràng qua đối số công cụ và URI tài nguyên.
- Phân biệt việc chọn ngữ cảnh với quyền truy cập dữ liệu.
- Tạo, dùng, cho hết hạn và thu hồi một mã tham chiếu ngữ cảnh.
- Thiết kế trạng thái qua nhiều lời gọi mà không cần phiên giao thức.

## Vì sao cách này thay cho Roots

Ứng dụng thường cần nhiều lời gọi cùng trỏ đến một tài liệu. Việc đó không đòi hỏi client khai báo thư mục gốc hay server nhớ một kết nối đã khởi tạo. Chọn một trong ba mẫu hiện hành:

| Nhu cầu | Mẫu |
| --- | --- |
| Ngữ cảnh nhỏ | Truyền tên tài liệu trong danh sách cho phép làm đối số |
| Nội dung có địa chỉ | Đọc `lesson://documents/weather` |
| Trạng thái qua nhiều lời gọi | Truyền mã tham chiếu do server cấp làm đối số |

Cả URI lẫn mã tham chiếu đều không phải quyết định phân quyền. Đưa ra một đường dẫn tệp không có nghĩa là được phép đọc nó.

## Chạy ví dụ

Từ `05-AdvancedTopics`, cài [các gói cố định](../../../../05-AdvancedTopics/requirements.txt) trong môi trường ảo, rồi chạy:

```powershell
python samples\advanced_client.py
```

[Server](../../../../05-AdvancedTopics/samples/advanced_server.py) dùng một danh sách nhỏ các tài liệu công khai được phép, không nhận đường dẫn tệp tùy ý. [Client](../../../../05-AdvancedTopics/samples/advanced_client.py) mở `weather`, truyền mã trả về cho `read_context` và đóng nó trong khối `finally`. Nó dùng `Client(..., mode="2026-07-28")`, không có bắt tay khởi tạo.

`ContextStore` gắn mỗi mã với người dùng hệ điều hành trên máy, cho hết hạn sau 60 giây và kiểm tra lại danh sách tài liệu ở mỗi lần đọc. Thu hồi sẽ xóa mã. Mã lạ, hết hạn, sai chủ và đã thu hồi đều cho cùng một lỗi, để bên gọi không biết được mã của người khác có tồn tại không.

Đây là **ví dụ ngữ cảnh chỉ dành cho stdio**. Gắn với người dùng hệ điều hành phù hợp với tiến trình con chạy trên máy, không phù hợp với HTTP server từ xa dùng chung. Bản triển khai phải lấy danh tính từ middleware xác thực đã kiểm tra, không lấy từ đối số công cụ, siêu dữ liệu client hay header yêu cầu tùy ý. Nếu nhiều bản sao cần dùng mã, lưu chúng trong kho dùng chung có phân quyền. Giữ thời hạn và kiểm tra quyền ở từng thao tác, kể cả khi mã không đoán được về mặt mật mã.

## Chứng minh mã của A bị từ chối với B

`test_caller_a_handle_is_denied_to_caller_b_over_mcp` trong [`tests/test_advanced.py`](../../../../05-AdvancedTopics/tests/test_advanced.py) chạy hai client trong cùng tiến trình với một `ContextStore` dùng chung, danh tính là `alice` và `bob`, thỏa thuận `2026-07-28`. Alice mở ngữ cảnh và nhận mã. Bob gửi lại đúng mã đó và nhận cùng lỗi `Context unavailable` như với mã giả, nên lỗi không tiết lộ mã có tồn tại. `close_context` của Bob cũng thất bại, và Alice vẫn đọc được sau đó. Bỏ kiểm tra `entry.principal != principal` trong `ContextStore.read` thì bài này thất bại. Mã tham chiếu chỉ gọi tên trạng thái, không bao giờ cấp quyền cho bên gọi.

## MRTR không phải phiên

Khi công cụ cần thêm thông tin không nhạy cảm, trả `InputRequiredResult` và để client gọi lại thao tác gốc kèm `inputResponses`. [Bài về giao thức](../mcp-protocol-features/README.md) thực hành luồng đó. Nếu dùng `requestState`, hãy bảo vệ toàn vẹn và gắn nó với bên gọi, thao tác, tham số và thời hạn ngắn; khi thao tác cần dùng một lần, bắt buộc điều đó ở server. Ví dụ này không cần `requestState` vì lựa chọn đối tượng đọc chỉ ảnh hưởng một bản tóm tắt chỉ đọc.

## Bài tập

Chạy kiểm thử ngữ cảnh, rồi thêm tài liệu thứ ba vào danh sách cho phép của server. Xác minh rằng tên lạ, chuỗi đi ngược thư mục, sai chủ, mã hết hạn và mã đã đóng đều thất bại. Giải thích trong bản triển khai từ xa, xác thực sẽ cung cấp danh tính ở đâu.

```powershell
python -m pytest tests\test_advanced.py -q
```

## Lịch sử: Roots từng hoạt động thế nào

> [!NOTE]
> Trước `2026-07-28`, server có thể chủ động gửi yêu cầu `roots/list` để biết client cung cấp thư mục nào. Roots bị khuyến cáo ngừng dùng trong `2026-07-28` và có thể bị gỡ bỏ từ 2027-07-28 trở đi; ngày đó không phải lời hứa sẽ gỡ. Server vẫn cần roots để tương thích thì hỏi qua kết quả MRTR `input_required`, không phải bằng yêu cầu do server khởi tạo. Roots chưa bao giờ là ranh giới kiểm soát truy cập: client không ép buộc chúng, nên server vẫn phải kiểm tra quyền trên mọi đường dẫn. Hãy dạy đối số rõ ràng, URI tài nguyên và mã tham chiếu do server cấp, như bài này.

## Tự kiểm tra và tóm tắt

Có mã tham chiếu có chứng minh bên gọi được đọc tài liệu không? Không. Server phải kiểm tra bên gọi và thời hạn ở mỗi lần đọc. Ví dụ trên máy gắn mã với người dùng hệ điều hành; dịch vụ dùng chung cần danh tính đã xác thực và nơi lưu dùng chung phù hợp.

## Tài liệu tham khảo

- [Tính năng bị khuyến cáo ngừng dùng và cách thay thế](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
- [Vòng đời không lưu trạng thái](https://modelcontextprotocol.io/specification/2026-07-28/basic/lifecycle)
- [Yêu cầu nhiều lượt](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)

## Học tiếp

**Bài trước:** [nội dung đa phương thức](../mcp-multi-modality/README.md) ·
**Bài tiếp theo:** [định tuyến](../mcp-routing/README.md).
