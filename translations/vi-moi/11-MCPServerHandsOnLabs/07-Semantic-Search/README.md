# Tích hợp tìm kiếm theo nghĩa

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). [Bộ chuyển đổi nhà cung cấp và repository](../../../../11-MCPServerHandsOnLabs/solution/retail.py) cùng [lệnh nạp dữ liệu](../../../../11-MCPServerHandsOnLabs/solution/ingest.py) là mã nguồn chạy được của giai đoạn này. Dành 45–90 phút, chưa tính thiết lập và tạo tài nguyên đám mây. Học xong [phát triển công cụ](../06-Tools/README.md). Nạp dữ liệu và tìm kiếm thật cần cơ sở dữ liệu của bài 04 và cấu hình nhà cung cấp tự chọn của bài 03; kiểm thử bộ chuyển đổi không cần dịch vụ nào.

## Mục tiêu bài học

- Tích hợp embedding Azure OpenAI trong Microsoft Foundry.
- Dùng độ tương đồng cosine của pgvector.
- Xây dựng tìm kiếm sản phẩm bằng ngôn ngữ tự nhiên.
- Kết hợp tín hiệu toàn văn và vector.
- Đo và tối ưu truy vấn vector.
- Tạo gợi ý từ độ tương đồng sản phẩm.

## Giữ việc nạp và truy xuất tương thích

Embedding là biểu diễn bằng số, không phải định danh tài liệu hay quyền. Chỉ so các vector được tạo bằng thiết lập mô hình/bản triển khai và số chiều tương thích. Ví dụ yêu cầu 1536 chiều và lưu `vector(1536)`. Chọn bản triển khai hỗ trợ yêu cầu đó; đừng suy ra tính tương thích từ tên do người dùng đặt.

Bộ chuyển đổi nhà cung cấp dùng endpoint tài nguyên cộng `/openai/v1/embeddings`. Trường `model` của yêu cầu là tên bản triển khai thật. Nó lấy một access token Entra riêng cho nhà cung cấp và không chuyển tiếp token MCP. Xem [hướng dẫn embedding chính thức](https://learn.microsoft.com/azure/foundry/openai/how-to/embeddings).

Không có phương án dự phòng bằng vector ngẫu nhiên hay thứ hạng bịa. Lỗi HTTP được báo rõ; vector sai định dạng, không hữu hạn, bằng 0 hoặc sai độ dài bị từ chối. Bài kiểm thử với nhà cung cấp giả lập xác minh yêu cầu gửi đi và dạng phản hồi, nhưng kiểm tra bản triển khai và danh tính thật cần lời gọi thật với thông tin xác thực phù hợp.

## Tạo vector sản phẩm

Hoàn thành [thiết lập cơ sở dữ liệu](../04-Database/README.md) và [cấu hình nhà cung cấp](../03-Setup/README.md#add-microsoft-foundry-only-when-needed). Xem các mô tả trước khi gửi cho nhà cung cấp bên ngoài. Bản ghi có sẵn là giả lập; danh mục/dữ liệu khách hàng thật có thể có thêm yêu cầu về nơi lưu dữ liệu và bảo mật.

Chỉ cung cấp `INGEST_DATABASE_URL` cho tiến trình nạp dữ liệu của người vận hành, dùng tài khoản riêng bị giới hạn kế thừa `mcp_ingest` ở bài 04. Tài khoản này đọc được mô tả sản phẩm và thêm/cập nhật embedding theo chính sách từng cửa hàng, không sửa được doanh số hay dữ liệu khách hàng. Nó tách khỏi tài khoản chạy. Việc nạp dữ liệu không nhận văn bản tùy ý từ bên gọi MCP và không được đưa ra thành công cụ.

Từ `solution`, chạy:

```powershell
$ingestDsn = Read-Host "Restricted ingestion PostgreSQL DSN" -AsSecureString
$env:INGEST_DATABASE_URL = [System.Net.NetworkCredential]::new('', $ingestDsn).Password
Remove-Variable ingestDsn
.\.venv\Scripts\python.exe ingest.py
```

Cung cấp thêm `DATABASE_URL` và `ALLOWED_STORES` như mô tả trong [phần thiết lập của lời giải](../solution/README.md#run-against-real-dependencies), và thiết lập nhà cung cấp của bài 03. Chương trình nạp không in thông báo thành công: thoát bình thường nghĩa là đã xong; nếu thất bại, nó in lỗi. Sau đó xóa DSN nạp dữ liệu khỏi terminal bằng `Remove-Item Env:INGEST_DATABASE_URL`.

Việc nạp giới hạn mọi giao dịch theo cửa hàng, gọi nhà cung cấp thật bên ngoài giao dịch, rồi gắn vector trả về làm giá trị SQL. Nó không giữ giao dịch mở khi chờ yêu cầu embedding bên ngoài. Chạy lại sẽ cập nhật embedding `(store_id, product_id)` đã có.

Bài nhỏ này dùng một bản triển khai đã cấu hình và không lưu đệm embedding. Khi chuyển mô hình, dựng lại toàn bộ vector trong bảng/chỉ mục có phiên bản rồi chuyển truy vấn sang cùng lúc; đừng trộn vector cũ và mới. Khóa lưu đệm trong hệ thống thật phải gồm tenant/phân loại dữ liệu, phiên bản mô hình, số chiều và văn bản đã chuẩn hóa, có giới hạn kích thước, thời hạn và cơ chế xóa.

## So sánh tìm theo nghĩa và tìm kết hợp

Gọi `search_products` qua host tương thích, như [thiết lập VS Code](../09-VS-Code/README.md) tự chọn, với:

```json
{
  "store_id": "seattle",
  "query": "waterproof clothing for garden work",
  "limit": 5,
  "mode": "hybrid"
}
```

Đây là đối tượng đối số của công cụ. Công cụ kiểm tra quyền **trước khi** gọi nhà cung cấp, nên cửa hàng bị từ chối không tốn lượt gọi nhà cung cấp hay lần đọc cơ sở dữ liệu nào. `client.py` có sẵn chỉ minh họa `sales_summary`; nó không chạy tìm kiếm này. Nếu không có host tương thích, dùng kiểm thử nhà cung cấp và giao thức ngoại tuyến; chúng không chạy tìm kiếm thật.

Chế độ theo nghĩa xếp hạng bằng `1 - cosine_distance`. Chế độ kết hợp gộp điểm đó với thứ hạng toàn văn của PostgreSQL theo trọng số mẫu rõ ràng, 0.7 và 0.3. Các điểm này không phải xác suất liên quan đã hiệu chỉnh, và trọng số không phải mức tối ưu có bằng chứng. Khi điểm bằng nhau, ID sản phẩm quyết định thứ tự để kết quả ổn định.

Truy vấn kết hợp cố định ưu tiên sự rõ ràng và tính chính xác trên tập dữ liệu nhỏ. Nó không khẳng định lấy ứng viên HNSW hiệu quả. Với dữ liệu lớn hơn, so các tập ứng viên lọc theo tenant, cách gộp reciprocal-rank fusion và kết quả chính xác làm mốc trước khi đổi cách truy xuất. Reciprocal-rank fusion gộp các bảng xếp hạng dựa trên vị trí của từng mục; độ phủ (recall) đo tìm được bao nhiêu mục liên quan. Đánh giá độ phủ sau khi RLS đã lọc.

## Gợi ý sản phẩm liên quan

`recommend_products(store_id, product_id, limit)` đọc vector của sản phẩm gốc trong cùng ngữ cảnh cửa hàng, tìm sản phẩm tương tự và loại sản phẩm gốc. ID sản phẩm của cửa hàng khác không vượt được RLS hay kiểm tra cửa hàng của ứng dụng. Thiếu embedding là lỗi rõ ràng.

Tìm kiếm trả ID, tên, mô tả sản phẩm nguồn và độ tương đồng. Host có thể dùng các dữ kiện đó làm ngữ cảnh RAG, có trích dẫn và tách chỉ dẫn khỏi dữ liệu. Ví dụ không tự nghĩ ra bản triển khai mô hình chat hay lặng lẽ gửi kết quả cho nhà cung cấp thứ hai.

## Bài tập

Chuẩn bị một tập đánh giá nhỏ: câu truy vấn, cửa hàng được phép, sản phẩm mong đợi và các mục cố ý không liên quan. So độ phủ của tìm theo nghĩa và tìm kết hợp ở cùng giới hạn, độ trễ và chi phí nhà cung cấp. Thêm trường hợp kết quả rỗng và cửa hàng không có vector. Không bao giờ lấy các số đo này từ phản hồi giả lập.

Trước tiên chạy kiểm thử bộ chuyển đổi nhà cung cấp từ `solution`:

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_embeddings.py
```

Các bài phải kết thúc không có lỗi; chúng dùng nhà cung cấp giả lập. Sau khi nạp dữ liệu thật, kiểm tra số lượng/số chiều vector của từng cửa hàng và chạy tìm kiếm bằng role chạy. Ghi mô hình/bản triển khai/phiên bản thật và ngày cùng số đo.

Tự kiểm tra: nếu tạo embedding thất bại, tìm kiếm trả lỗi thay vì kết quả bịa. So sánh độ liên quan thật cần vector thật tạo bằng thiết lập mô hình và số chiều tương thích.

## Bạn đã học được gì

Truy xuất hữu ích cần vector tương thích, cô lập tenant và độ liên quan đã đo. [Bài trước: phát triển công cụ](../06-Tools/README.md) |
[Bài tiếp theo: kiểm thử và gỡ lỗi](../08-Testing/README.md).
