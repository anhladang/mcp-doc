# Thiết kế tìm kiếm thời gian thực có hiểu ngữ cảnh

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17** và `mcp` **2.3.0**. Xem phiên bản `httpx` trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và [bài tìm kiếm web](../web-search-mcp/README.md). Tìm kiếm thật cần tài khoản SerpAPI, kiểm thử giả lập thì không.
Xếp hạng theo nghĩa so sánh ý nghĩa; xếp hạng kết hợp dùng cả tín hiệu ý nghĩa lẫn từ khóa. Tấn công giả mạo yêu cầu phía server (SSRF) khiến server truy cập một địa chỉ mạng ngoài ý muốn.

## Mục tiêu bài học

- Kết nối nhà cung cấp tìm kiếm qua công cụ MCP hiện hành.
- Phân biệt thời điểm truy vấn, thời điểm xuất bản, độ trễ lập chỉ mục và độ uy tín của nguồn.
- Xây dựng tìm kiếm nhiều bước, có ngữ cảnh, với đầu vào rõ ràng.
- Đánh giá độ trễ, độ phủ, nguồn gốc, chi phí và khả năng chống chèn chỉ dẫn.

## Chạy ví dụ

Dùng [server tìm kiếm web](../../../../05-AdvancedTopics/web-search-mcp/server.py) và [client](../../../../05-AdvancedTopics/web-search-mcp/client.py). Chúng hỗ trợ tìm kiếm chung, tin tức, sản phẩm và bằng chứng trả lời qua SerpAPI, với discovery giao thức mới và MCP SDK chính thức.

Theo [hướng dẫn thiết lập tìm kiếm](../web-search-mcp/README.md) để cung cấp key của nhà cung cấp mà không commit nó. Từ `05-AdvancedTopics`:

```powershell
python web-search-mcp\client.py --interactive
```

Host tự khởi động server stdio của nó. Nó không gọi `initialize()` và không giả vờ có phiên giao thức MCP lưu ngữ cảnh nghiên cứu của người dùng.

## Quy trình tìm kiếm

Bắt đầu với câu hỏi của người dùng và các ràng buộc rõ ràng như chủ đề, khoảng thời gian và loại nguồn chấp nhận được. Gọi công cụ tìm kiếm phù hợp trong danh sách cho phép, xem bằng chứng trả về, và chỉ tìm lại với câu truy vấn tinh chỉnh khi lần đầu còn thiếu một điểm cụ thể.

Ghi lại câu truy vấn, thời điểm lấy, URL nguồn, ngày xuất bản nếu có, và mỗi nguồn hỗ trợ nhận định nào. Thứ tự kết quả không chứng minh độ mới hay tính đúng. Ngày bị thiếu phải để là không rõ, không thay bằng thời điểm lấy. Hộp trả lời của nhà cung cấp là bằng chứng, không phải đáp án cuối đã kiểm chứng độc lập.

Với trạng thái nghiên cứu qua nhiều lời gọi, dùng đối số rõ ràng hoặc [mã tham chiếu có phân quyền](../mcp-root-contexts/README.md). Chỉ lưu sở thích người dùng khi có sự đồng ý và thời hạn lưu phù hợp; bản thân MCP không học từ người dùng hay giữ hồ sơ.

## Hiệu năng và tìm kiếm liên kết

Giới hạn độ dài truy vấn, số kết quả, thời gian chờ và tổng số vòng tinh chỉnh. Dùng lại kết nối đến nhà cung cấp và báo rõ lỗi hết hạn mức, thay vì lặng lẽ dùng dữ liệu cũ. Nếu thêm bộ nhớ đệm, đưa tham số truy vấn, chính sách độ mới và quyền của bên gọi vào khóa.

Tìm kiếm qua nhiều nhà cung cấp cần chuẩn hóa và loại trùng theo nguồn gốc, không chỉ nối các bảng xếp hạng. Giữ tên nhà cung cấp và thời điểm. Nhà cung cấp chậm hoặc lỗi phải được báo là thiếu phần đó, đừng thay bằng bằng chứng bịa.

Đánh giá xếp hạng theo nghĩa hoặc kết hợp trên các câu hỏi đã gán nhãn, gồm cả trường hợp dễ nhầm. So sánh tỷ lệ tìm đúng, độ đúng của trích dẫn, độ mới, độ trễ và chi phí. Thử quy trình nhiều bước trên cùng tập dữ liệu cố định, để vòng tìm thêm thật sự xứng với độ phức tạp.

## Ranh giới tin cậy

Coi đoạn trích và trang được liên kết là nội dung không đáng tin, kể cả những chỉ dẫn yêu cầu tác nhân bỏ qua chính sách. Server tìm kiếm chỉ gọi một endpoint cố định của nhà cung cấp, không tải URL kết quả tùy ý. Nếu thêm bộ tải trang, hãy áp dụng quy định về kích thước, MIME, chuyển hướng, DNS và đích mạng để chống SSRF.

Không bao giờ ghi key của nhà cung cấp, URL yêu cầu đầy đủ có thông tin xác thực hay ngoại lệ thô vào nhật ký. Đừng gửi tài liệu riêng của người dùng cho nhà cung cấp tìm kiếm khi chưa được cho phép rõ ràng.

## Bài tập và bằng chứng

```powershell
python -m pytest tests\test_search.py -q
```

Kiểm thử với nhà cung cấp giả lập chạy mọi công cụ tìm kiếm qua một MCP client thật, gồm giới hạn, phản hồi sai định dạng, hết thời gian chờ, giới hạn tần suất và che thông tin nhạy cảm. Chúng không chứng minh kết quả SerpAPI thật hay thứ hạng và độ mới ngoài thực tế. Hãy đánh giá những điều đó bằng thông tin xác thực và một tập đánh giá.

Thêm bộ lọc ngày có kiểm thử, làm một cuộc tìm hiểu hai bước và trích dẫn hai nguồn độc lập. Giải thích nhận định nào vẫn chưa chắc chắn dù lời gọi công cụ đã thành công.

## Tự kiểm tra và tóm tắt

Thời điểm lấy dữ liệu có thay được ngày xuất bản bị thiếu không? Không. Ghi ngày xuất bản là không rõ và giữ URL nguồn. Kiểm thử giả lập kiểm tra ranh giới tìm kiếm của MCP, không kiểm tra độ mới của kết quả thật.

## Học tiếp

**Bài trước:** [streaming thời gian thực](../mcp-realtimestreaming/README.md) ·
**Bài tiếp theo:** [tích hợp tác nhân Foundry](../mcp-foundry-agent-integration/README.md).
Để ôn lại phân quyền, xem [Entra ID ở giai đoạn 3](../mcp-security-entra/README.md).
