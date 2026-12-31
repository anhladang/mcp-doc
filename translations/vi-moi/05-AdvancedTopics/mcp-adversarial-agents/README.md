# Suy luận đối lập nhiều tác nhân với MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17**, `mcp` **2.3.0** và `openai` **3.44.0**, cố định trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate). Ở đây, đối lập nghĩa là các tác nhân chủ động xem xét những lập luận trái ngược nhau; điều đó không cho phép chúng bỏ qua các biện pháp bảo vệ công cụ. Mốc so sánh (baseline) là một cách làm khác, như dùng một tác nhân trả lời cùng các câu hỏi, để đánh giá hiệu quả của việc tranh luận.

## Mục tiêu bài học

- Giao cho các tác nhân độc lập những vai lập luận đối lập trên cùng bằng chứng lấy qua MCP.
- Giữ thông tin nguồn gốc, đồng thời tách riêng hội thoại của từng tác nhân.
- Thêm một bước phân xử có giới hạn, có nêu mức độ không chắc chắn.
- Phân biệt việc các bên đồng ý với tính đúng đắn, và áp dụng chính sách công cụ tập trung.

## Khám phá ví dụ

[Hàm debate](../../../../05-AdvancedTopics/samples/debate.py) dùng SDK hiện hành của nhà cung cấp và `Client` MCP chính thức. Nó lấy cùng một bằng chứng chỉ đọc qua `route_query`, rồi gửi đến hai lời gọi Responses độc lập:

| Vai | Chỉ dẫn |
| --- | --- |
| Ủng hộ | Lập luận ủng hộ nhận định, nêu nguồn và điểm chưa chắc chắn |
| Phản đối | Lập luận phản đối nhận định bằng cùng bằng chứng |
| Phân xử | So sánh cả hai lập luận với bằng chứng; đồng ý không phải là chứng minh |

`asyncio.TaskGroup` giới hạn hai tác vụ lập luận chạy song song và hủy tác vụ kia nếu một bên thất bại. Một lời gọi thứ ba, tách riêng, phân xử kết quả. Mỗi lập luận tối đa 400 token đầu ra, phần phân xử tối đa 500 token. Không có việc tác nhân tự sinh thêm tác nhân hay vòng tranh luận vô hạn.

Bằng chứng lấy từ dữ liệu giả lập ghi rõ trong [advanced_server.py](../../../../05-AdvancedTopics/samples/advanced_server.py). Nó không được trình bày như thời tiết thật, cũng không dùng để thay thế khi nhà cung cấp lỗi. Để làm bài nghiên cứu với dữ liệu thật, hãy chủ động thay nó bằng [server tìm kiếm đã kiểm thử](../web-search-mcp/README.md) và giữ lại URL cùng ngày tháng.

## Chạy và kiểm thử

Từ `05-AdvancedTopics`:

```powershell
python -m pytest tests\test_providers.py -q
```

Bài kiểm thử gọi `debate` với MCP client giao thức mới thật và nhà cung cấp giả lập. Nó kiểm tra bằng chứng dùng chung, vai đối lập, các lời gọi riêng biệt, đầu vào của bước phân xử, giới hạn đầu ra và cách xử lý lỗi. [Cầu nối Foundry](../mcp-foundry-agent-integration/README.md) cung cấp mẫu triển khai và thông tin xác thực cho ứng dụng host thật.

Để gọi debate từ host đó, truyền client của nhà cung cấp đã cấu hình, `Client(..., mode="2026-07-28")`, tên bản triển khai và một nhận định có độ dài giới hạn. Không để thông tin xác thực của nhà cung cấp trong prompt hay đối số công cụ. Kiểm thử trên máy không chạy tranh luận với mô hình thật, và không chứng minh chất lượng tăng hay chi phí đám mây. Muốn đánh giá những điều đó cần thông tin xác thực và một tập dữ liệu đánh giá.

## Giới hạn và an toàn

Hai tác nhân có thể cùng dựa vào một tiền đề sai. Bước phân xử có thể thích văn trôi chảy hơn bằng chứng. Hãy so sánh cách này với mốc một tác nhân bằng các câu hỏi đã biết đáp án, kiểm tra trích dẫn và để người xem lại. Đo cả độ trễ và chi phí tăng thêm, không chỉ tỷ lệ lỗi.

Quyền dùng công cụ vẫn do chính sách của host/server quyết định. Vai đối lập không cho phép chạy mã, xem tài nguyên riêng tư hay bỏ qua phê duyệt. Ví dụ này cố ý không cung cấp công cụ chạy mã tùy ý. Văn bản lấy về vẫn là dữ liệu không đáng tin cậy, kể cả khi cả hai tác nhân cùng trích dẫn.

MCP không có phiên giao thức nào ngầm chia sẻ lịch sử tác nhân. Hàm này gửi rõ một gói bằng chứng đến từng lời gọi riêng. Nếu lưu kết quả tranh luận, hãy gắn mã tham chiếu với người dùng đã xác thực, giới hạn thời gian lưu và kiểm tra quyền lại khi đọc.

## Bài tập

Tạo một tập đánh giá nhỏ gồm các nhận định mơ hồ và sai. So sánh kết quả của một tác nhân, của tranh luận và của người xem lại. Thêm một trường hợp nhà cung cấp lỗi, và xác nhận ứng dụng báo lỗi thay vì bịa ra lập luận hay tuyên bố đồng thuận.

## Tự kiểm tra và tóm tắt

Nếu cả hai tác nhân đồng ý, nhận định đã được chứng minh chưa? Chưa. Chúng có thể cùng dựa vào tiền đề sai hoặc bằng chứng gây hiểu nhầm. Hãy kiểm tra nguồn độc lập và so sánh với mốc. Host vẫn áp dụng cùng quyền công cụ.

## Học tiếp

**Bài trước:** [các tính năng của giao thức](../mcp-protocol-features/README.md) ·
**Tiếp theo:** quay lại [mục lục chủ đề nâng cao](../README.md) để chọn chủ đề khác.
