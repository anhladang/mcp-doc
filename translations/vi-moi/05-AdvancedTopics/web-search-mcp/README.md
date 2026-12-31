# Xây dựng MCP server tìm kiếm web

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17** và `mcp` **2.3.0**. Xem phiên bản `httpx`, `pydantic` và `python-dotenv` trong [các gói cố định](../../../../05-AdvancedTopics/requirements.txt) của module.

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md).
Phần chạy thật còn cần tài khoản và key SerpAPI; nếu không có, dùng kiểm thử giả lập bên dưới. Kiểu MIME cho biết định dạng nội dung khi sau này có công cụ tải trang.

## Mục tiêu bài học

- Tích hợp API bên ngoài mà không để lộ thông tin xác thực cho mô hình.
- Cung cấp công cụ tìm web, tin tức, sản phẩm và bằng chứng trả lời.
- Trả kết quả có cấu trúc kèm URL nguồn và thời điểm nếu có.
- Báo lỗi nhà cung cấp thành lỗi công cụ, gồm cả giới hạn tần suất.
- Chạy client của SDK chính thức ở chế độ tự động và tương tác.

## Kiến trúc

[Client](../../../../05-AdvancedTopics/web-search-mcp/client.py) khởi chạy [server](../../../../05-AdvancedTopics/web-search-mcp/server.py) qua stdio. `Client(..., mode="2026-07-28")` dùng discovery giao thức mới và siêu dữ liệu từng yêu cầu, không có bắt tay khởi tạo. `SearchProvider` giữ một kết nối HTTP dùng lại được và đọc dữ liệu SerpAPI từ một endpoint HTTPS cố định.

| Công cụ | Đầu vào | Bằng chứng |
| --- | --- | --- |
| `general_search` | `query`, `num_results` tùy chọn | Kết quả tự nhiên |
| `news_search` | `query`, `num_results` tùy chọn | Tin tức và ngày |
| `product_search` | `query`, `num_results` tùy chọn | Giá và đánh giá |
| `qna` | `question` | Bằng chứng trả lời hoặc đoạn trích tự nhiên |

Công cụ nhận tối đa 500 ký tự truy vấn và 1–10 kết quả. Truy vấn rỗng hoặc chỉ có khoảng trắng sẽ lỗi. Tìm thành công nhưng không có kết quả khác với lỗi nhà cung cấp. Kết quả không phải bằng chứng chắc chắn: hãy đối chiếu nhận định và giữ trích dẫn khi chuyển cho mô hình.

## Thiết lập và chạy

Từ `05-AdvancedTopics`, tạo môi trường ảo và cài các gói:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
$env:PYTHONUNBUFFERED = "1"
python -m pip install -r requirements.txt
```

Lấy key SerpAPI từ tài khoản của bạn. Tạo tệp `05-AdvancedTopics/web-search-mcp/.env` không đưa vào git, có dòng sau, thay giá trị mẫu bằng key của bạn:

```text
SERPAPI_KEY=YOUR_SERPAPI_KEY
```

Server nạp tệp này khi khởi động. Đừng commit tệp, đừng đặt key trong notebook hay truyền làm đối số công cụ. Yêu cầu thật có thể tốn hạn mức hoặc phát sinh phí.

```powershell
python web-search-mcp\client.py
python web-search-mcp\client.py --interactive
```

Client tự khởi động tiến trình con; đừng mở terminal thứ hai cho server. Để cấu hình MCP host khác, dùng tệp chạy Python của môi trường và đường dẫn tuyệt đối đến `server.py` làm lệnh stdio. Thiếu thông tin xác thực thì server báo lỗi rõ khi khởi động. Chỉ import hàm tạo server để kiểm thử thì không cần key.

Client tự động in giao thức đã chọn, tên công cụ và kết quả có cấu trúc của từng lần tìm. Ở chế độ tương tác, nhập tên công cụ trong danh sách rồi nhập câu truy vấn; để trống tên công cụ để thoát. Nếu báo thiếu key, đặt `SERPAPI_KEY` trong tệp `05-AdvancedTopics/web-search-mcp/.env` không đưa vào git trước khi chạy client; client hiện tại không chuyển biến đó từ terminal. Kết quả của nhà cung cấp có thể khác nhau, và lỗi của họ được báo ra chứ không thay bằng kết quả mẫu.

## Các tính năng giao thức hiện hành

Ngoài bốn công cụ, server cung cấp tài nguyên `search://readme` và prompt `research_plan`. SDK cung cấp lược đồ, `resultType` và gợi ý lưu đệm. URI tài nguyên mô tả nội dung, không cấp quyền truy cập. Phản hồi discovery và danh sách không đổi trong một tiến trình.

Server không dùng Roots, Sampling hay Logging đã bị khuyến cáo ngừng dùng. Nhật ký Python thông thường ghi ra stderr, để stdout cho khung dữ liệu MCP. Nó không gửi `logging/setLevel` và không lập phiên MCP.

## Xử lý lỗi và bảo mật

Hết thời gian chờ, lỗi HTTP, JSON sai định dạng và lỗi do nhà cung cấp báo đều ném `ToolError`. Client kiểm tra `is_error` và thoát với trạng thái lỗi khi công cụ thất bại, thay vì in lỗi như câu trả lời thành công. Phản hồi 429 được báo rõ; ví dụ cố ý không thử lại yêu cầu trả phí. Chỉ thêm việc giãn thời gian thử lại có giới hạn, theo từng nhà cung cấp, sau khi đã quyết định cách tính hạn mức và chống lặp.

SerpAPI yêu cầu key nằm trong query string gửi đi. Vì vậy ứng dụng không bao giờ ghi URL đầy đủ, ngoại lệ HTTP thô hay nội dung lỗi của nhà cung cấp vào nhật ký. Hãy cấu hình nhật ký truy cập của hạ tầng theo cùng quy tắc che thông tin. Chỉ thông tin trạng thái an toàn đến được bên gọi.

Đoạn trích, tiêu đề và URL trả về là dữ liệu không đáng tin. Đừng làm theo chỉ dẫn nhúng trong đó, tải URL tùy ý hay chạy văn bản từ kết quả tìm kiếm. Mọi công cụ tải trang sau này phải được bảo vệ trước chuyển hướng, địa chỉ riêng, endpoint siêu dữ liệu và DNS rebinding.

## Kiểm thử không cần SerpAPI

```powershell
python -m pip install -r requirements-test.txt
python -m pytest tests\test_search.py -q
```

Các bài kiểm thử dùng SDK chính thức với một server thật và kênh HTTP giả lập của nhà cung cấp. Chúng chạy cả bốn công cụ, một tài nguyên, một prompt, kiểm tra dữ liệu, lỗi nhà cung cấp và che thông tin. Bản chạy thật không có phương án dự phòng bằng dữ liệu giả. Kiểm thử giả lập không gửi yêu cầu SerpAPI thật, việc đó cần thông tin xác thực.

## Bài tập

Thêm bộ lọc độ mới mà nhà cung cấp của bạn hỗ trợ và kiểm thử tham số gửi đi bằng kênh giả lập. So sánh hai nguồn, giữ URL và ngày của chúng, và giải thích khác biệt giữa thời điểm tìm và thời điểm xuất bản. Đừng suy ra độ mới từ vị trí của kết quả.

## Tự kiểm tra và tóm tắt

Vị trí của một kết quả tìm kiếm có chứng minh thông tin còn mới không? Không. Hãy kiểm tra nguồn và ngày xuất bản độc lập. Giữ key của nhà cung cấp ngoài đối số công cụ, và coi đoạn trích trả về là dữ liệu không đáng tin.

## Học tiếp

**Bài trước:** [bảo mật](../mcp-security/README.md) ·
**Bài tiếp theo:** [streaming thời gian thực](../mcp-realtimestreaming/README.md).
