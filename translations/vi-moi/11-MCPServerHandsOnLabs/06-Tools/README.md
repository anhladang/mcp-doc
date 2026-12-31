# Phát triển công cụ

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). Mọi công cụ nằm trong [server chính](../../../../11-MCPServerHandsOnLabs/solution/server.py); đừng tự ghép ứng dụng thứ hai từ các đoạn trích. Dành 45–90 phút, chưa tính thiết lập. Học xong [triển khai server](../05-MCP-Server/README.md) và cài [các gói kiểm thử](../solution/README.md#run-without-external-services).

## Mục tiêu bài học

- Thiết kế công cụ có tham số được kiểm tra.
- Triển khai truy cập cơ sở dữ liệu chống SQL injection.
- Cung cấp chức năng xem lược đồ hữu ích.
- Xây dựng phân tích doanh số riêng.
- Báo lỗi rõ ràng và giảm chức năng mà không bịa dữ liệu.
- Giới hạn công việc của công cụ và đo hiệu năng.

## Chọn giao ước hẹp

| Công cụ | Đối số nghiệp vụ bắt buộc | Kết quả |
| --- | --- | --- |
| `health` | `store_id` | Cơ sở dữ liệu có sẵn sàng không |
| `schema` | `store_id` | Siêu dữ liệu bảng/cột bán lẻ thấy được |
| `sales_summary` | `start`, `end`; `store_id` cung cấp sẵn hoặc chọn qua MRTR | Tổng doanh thu của 50 sản phẩm đứng đầu |
| `search_products` | `store_id`, `query`; `limit`, `mode` tùy chọn có giới hạn | Sản phẩm khớp theo nghĩa hoặc kết hợp |
| `recommend_products` | `store_id`, `product_id` dương; `limit` tùy chọn có giới hạn | Sản phẩm tương tự được phép xem, trừ sản phẩm gốc |

Ngày mô tả khoảng nửa mở `[start, end)` tối đa 366 ngày. Văn bản tìm kiếm dài 1-1000 ký tự; giới hạn kết quả là 1-50. Mã cửa hàng có dạng giới hạn, nhưng thứ cấp quyền là **danh sách cho phép của danh tính**, không phải dạng đó.

Chú thích chỉ đọc giúp host ra quyết định. Chúng không áp dụng quyền. Phân quyền, giao dịch chỉ đọc, quyền chỉ SELECT, RLS và tham số hóa mới làm việc đó.

## Thay SQL tùy ý bằng truy vấn có tên

Ứng dụng hỗ trợ xem lược đồ và phân tích doanh thu qua các thao tác rõ ràng. Mô hình không thể gửi SQL, chọn role kết nối, đặt trực tiếp ngữ cảnh RLS hay đưa tên bảng/cột tùy ý.

Xem `SALES_SQL` và `SEARCH_SQL` trong [retail.py](../../../../11-MCPServerHandsOnLabs/solution/retail.py). Mã cửa hàng, ngày, vector, văn bản và giới hạn đều là giá trị gắn bằng tham số. Danh sách từ khóa cấm hay kiểm tra chuỗi "chỉ SELECT" không phải bộ phân tích SQL, cũng không phải ranh giới bảo mật.

Để thêm báo cáo mới, xác định tham số nghiệp vụ, viết truy vấn cố định, giới hạn các phép nối theo tenant, và kiểm thử phân quyền cùng việc gắn tham số SQL trước khi đăng ký công cụ. Nếu phải thay đổi tên bảng/cột, ánh xạ một tập giá trị nhỏ rõ ràng sang các đoạn SQL cố định; tham số chỉ gắn giá trị, không gắn cú pháp SQL.

## Theo dõi luồng MRTR

Gọi `sales_summary` có ngày nhưng không có cửa hàng:

```json
{
  "name": "sales_summary",
  "arguments": {
    "start": "2026-01-01",
    "end": "2027-01-01"
  }
}
```

Đây là đối tượng tham số của lời gọi công cụ, không phải khung JSON-RPC đầy đủ. SDK thêm siêu dữ liệu yêu cầu hiện hành.

Server trả `input_required` với mục `inputRequests.store` có phương thức `elicitation/create` và `params.requestedSchema` là lược đồ đối tượng. Client tương thích lấy lựa chọn, rồi gọi lại cùng công cụ và đối số kèm `inputResponses`. Gửi lại nguyên vẹn `requestState` kín nếu SDK có trả về.

Hàm xử lý dùng `ctx.input_responses` và `types.ElicitResult` trong Python, không đoán tên thuộc tính camelCase theo kiểu nội dung trao đổi. Nó kiểm tra chấp nhận/từ chối/hủy, kiểm tra giá trị đã chọn và kiểm tra lại quyền trước khi truy vấn. Không có việc cơ sở dữ liệu nào ở lượt hỏi hay khi hủy.

Luồng hiện hành không cần mã tiếp nối của ứng dụng: ngày vẫn được truyền rõ, và câu trả lời về cửa hàng không phải quyền. Đừng tin câu trả lời gửi lại hoặc không được hỏi như một sự cấp quyền. Nếu bài sau thêm việc cần phê duyệt, hãy gắn phê duyệt/trạng thái với bên gọi đã xác thực và đúng hành động; ví dụ chọn cửa hàng này không phải phê duyệt cho tác dụng phụ.

## Trả dữ kiện và lỗi hữu ích

Báo cáo dùng `CallToolResult` có nội dung người đọc được và `structured_content`. Các công cụ khác trả dictionary, SDK bọc chúng thành kết quả hiện hành. Cửa hàng bị từ chối, khoảng ngày không hợp lệ, thiếu embedding hay lỗi phụ thuộc đều là lỗi, không bao giờ là kết quả rỗng báo thành công.

Tìm kiếm không lặng lẽ trả kết quả theo từ khóa khi dịch vụ embedding lỗi. Hãy để lộ rõ lỗi để host giải thích, thử lại theo chính sách có giới hạn rõ ràng hoặc chọn công cụ khác. Đừng để lộ phản hồi của nhà cung cấp hay chi tiết kết nối cơ sở dữ liệu cho mô hình.

## Bài tập

Từ `solution`, chạy các bài kiểm thử MRTR và kiểm tra dữ liệu:

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_protocol.py
```

So các lời gọi thiếu cửa hàng, hủy chọn cửa hàng và cửa hàng không được phép trong [mã kiểm thử](../../../../11-MCPServerHandsOnLabs/solution/tests/test_protocol.py). Xác nhận rằng khi danh tính chỉ có quyền Seattle chọn Redmond, cả repository lẫn nhà cung cấp đều không bị chạm đến.

Thiết kế một báo cáo tồn kho có giới hạn dùng cột tồn kho sẵn có của sản phẩm. Nêu phân quyền và giao ước đầu ra trước khi thêm. Đo truy vấn trên dữ liệu thật, đừng coi thời gian nhỏ của kiểm thử ngoại tuyến là kết quả thử tải.

Tự kiểm tra: hỏi cửa hàng qua MRTR là lấy đầu vào, không phải cấp quyền. Server phải kiểm tra quyền với cửa hàng được chọn trước khi truy cập repository hay nhà cung cấp.

## Bạn đã học được gì

Công cụ tốt cung cấp thao tác nghiệp vụ, không trao quyền hạn thô.
[Bài trước: triển khai server](../05-MCP-Server/README.md) |
[Bài tiếp theo: tìm kiếm theo nghĩa](../07-Semantic-Search/README.md).
