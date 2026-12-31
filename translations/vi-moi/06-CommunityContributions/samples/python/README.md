# Thực hành đóng góp với công cụ CSV chạy trên máy

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ trung cấp.** Dự kiến 45–90 phút, chưa tính thời gian thiết lập và tải các gói phụ thuộc.

Nhóm biên soạn dùng Python SDK chính thức để minh họa cách đóng góp một server hữu ích mà không cần cơ sở dữ liệu, mô hình, khóa API hay dịch vụ mạng. Ví dụ dùng `mcp==2.3.0` và CPython `3.13.17`. SDK yêu cầu Python từ 3.10 trở lên. Nhóm chưa kiểm tra đầy đủ ví dụ này trên các môi trường chạy khác.

## Bạn sẽ làm gì?

Bạn sẽ chạy một client để khởi động server trên máy, tìm công cụ do server cung cấp và yêu cầu công cụ tóm tắt, lọc rồi chuyển đổi văn bản CSV (các giá trị phân cách bằng dấu phẩy). Sau đó, bạn sẽ thay bộ lọc trong client và dự đoán kết quả. Bạn cần biết Python và JSON cơ bản, biết dùng terminal và nắm cách gọi công cụ MCP trong [bài về cộng đồng](../../README.md).

Hãy chuẩn bị bản sao kho mã trên máy, CPython `3.13.17`, terminal và kết nối mạng để cài các gói đúng phiên bản. Bạn không cần tài khoản hay khóa API. Hãy dùng dữ liệu giả lập. Đừng đưa dữ liệu CSV cá nhân hoặc bí mật vào mã ví dụ, issue công khai hay nhật ký.

## Thiết lập và chạy

Bắt đầu ở thư mục gốc của kho mã, chuyển vào thư mục ví dụ rồi tạo môi trường Python riêng. Bạn chỉ cần mạng khi cài gói. Sau đó có thể chạy ngoại tuyến.

Trên Windows, kiểm tra xem phiên bản CPython đã chọn có trong `PATH` không, rồi chạy trong PowerShell.

```powershell
Set-Location 06-CommunityContributions\samples\python
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe client.py
```

Trên macOS hoặc Linux, chạy các lệnh sau.

```bash
cd 06-CommunityContributions/samples/python
python3.13 --version
python3.13 -m venv .venv
.venv/bin/python -m pip install -r requirements-test.txt
.venv/bin/python -m pytest -q
.venv/bin/python client.py
```

Hãy kiểm tra phiên bản hiển thị trước khi tiếp tục. Nhóm đã chạy bộ kiểm thử và client trên Linux với CPython `3.13.17`. Quy trình tạo môi trường ảo mới và việc dùng CPython `3.13.17` trên macOS và Windows vẫn **UNVERIFIED** vì chưa được chạy thử. Trên Windows với CPython `3.13.14`, đôi khi bước discovery hoặc dừng server bị quá thời gian chờ. Nếu gặp tình trạng này, chưa chắc bạn đã thiết lập sai.

Nếu chỉ chạy ví dụ, bạn có thể cài các gói trong `requirements.txt`. Muốn chạy kiểm thử, cần dùng `requirements-test.txt`.

Client dùng chính trình thông dịch đang chạy nó để khởi động `csv_server.py`. Client gửi `server/discover` tới server thật, kiểm tra rồi dùng kết quả nhận được, lấy danh sách công cụ và gọi đủ ba thao tác. Client cố định phiên bản giao thức hiện đại và không tự quay về bước bắt tay khởi tạo kiểu cũ. Lỗi được chuyển về bên gọi để xử lý. Server chỉ ghi thông điệp giao thức vào stdout. Thông tin chẩn đoán của SDK đi vào stderr.

Trong đầu ra JSON, bạn sẽ thấy `protocol: "2026-07-28"`, tên công cụ `csv_processor`, phần tóm tắt có `rowCount: 2`, kết quả lọc gồm Grace ở New York và hai bản ghi sau chuyển đổi. Trường `supported_versions` chứa danh sách phiên bản server thực sự công bố. Client không giả định trước rằng server chỉ hỗ trợ một phiên bản.

## Thử bộ lọc khác

1. Mở `client.py` trong trình soạn thảo. Tìm `filter_value="York"`, thay `York` bằng `London` rồi lưu tệp.
2. Trong thư mục ví dụ, dùng lại trình thông dịch vừa rồi để chạy client. Trên PowerShell, chạy `.\.venv\Scripts\python.exe client.py`. Trên macOS hoặc Linux, chạy `.venv/bin/python client.py`.
3. Trong `results.filter`, trường `filteredRowCount` phải bằng `1` và `data` phải chứa Ada ở London thay cho Grace ở New York. Phần tóm tắt và chuyển đổi vẫn chứa cả hai bản ghi.
4. Đổi `London` về `York` rồi lưu. Chạy lại client và bộ kiểm thử để xác nhận ví dụ đã trở về trạng thái ban đầu.

Vì sao bộ lọc tìm thấy London? Công cụ kiểm tra xem trường `city` có chứa đúng chuỗi ký tự cần tìm hay không, có phân biệt chữ hoa và chữ thường.

<a id="troubleshooting"></a>

## Khắc phục sự cố

- **Sai phiên bản Python hoặc không tìm thấy lệnh.** Cài CPython `3.13.17`, thêm trình thông dịch đó vào đường dẫn tìm lệnh của terminal rồi dùng nó để tạo lại môi trường ảo.
- **Cài gói thất bại.** Kiểm tra kết nối mạng và chạy lại lệnh cài đặt trong thư mục này. Danh sách gói kiểm thử đã bao gồm SDK.
- **Lỗi `No module named mcp` hoặc thiếu `pytest`.** Dùng Python trong môi trường ảo như hướng dẫn ở trên và cài `requirements-test.txt` vào đúng môi trường đó.
- **`server/discover` hết thời gian chờ.** Kiểm tra phiên bản Python và các gói phụ thuộc trong môi trường ảo rồi thử lại. Client chỉ đợi phản hồi trong 10 giây. Server khởi động chậm có thể vượt quá thời gian này.
- **Lỗi tiêu đề hoặc số cột CSV.** Mỗi cột phải có tên riêng, không trống. Mọi hàng phải có cùng số trường. Xem giới hạn bên dưới.
- **Client hoặc kiểm thử thất bại sau khi đổi bộ lọc.** Khôi phục `York` trong `client.py` vì ca kiểm thử client dùng kết quả của ví dụ gốc.

## Đầu vào và đầu ra của công cụ

Mọi lời gọi đều cần `csv_data` (văn bản CSV) và `operation` (thao tác).

| Thao tác | Đối số bổ sung | Kết quả có cấu trúc |
| --- | --- | --- |
| `summary` | Không cần | Tên cột, số cột, số hàng và tối đa năm hàng đầu tiên |
| `filter` | `filter_column`, `filter_value` | Số hàng trước và sau khi lọc cùng các bản ghi khớp |
| `convert` | Không cần | `columns`, `rowCount` và mọi hàng trong `data` |

Kết quả tóm tắt gồm `columns`, `columnCount`, `rowCount` và `sampleRows`. Kết quả lọc gồm `originalRowCount`, `filteredRowCount` và `data`.

Bộ lọc tìm **chuỗi con theo đúng từng ký tự**, phân biệt hoa thường và không diễn giải biểu thức chính quy. Chuỗi rỗng khớp mọi hàng. Truyền đối số lọc cho thao tác khác sẽ gây lỗi. Khi chuyển đổi, công cụ giữ nguyên mọi giá trị dưới dạng chuỗi, kể cả mã định danh như `"001"`. CSV chỉ có hàng tiêu đề vẫn hợp lệ và trả về 0 hàng dữ liệu.

Server nhận tối đa 16.384 byte UTF-8, 100 hàng dữ liệu và 32 cột. Tên cột không được trống hay trùng nhau. Mỗi bản ghi phải có số trường bằng số cột trong hàng tiêu đề. Nội dung đặt trong dấu nháy có thể chứa dấu phẩy và ký tự xuống dòng. Bản ghi trống không có trường nào sẽ bị từ chối vì sai số cột. Nếu thiếu đầu vào, thao tác không được hỗ trợ, CSV sai định dạng hoặc vượt giới hạn, công cụ trả về lỗi rõ ràng.

Server không nhận URL, mở tệp, tính công thức hay tự suy ra kiểu số. Thao tác chuyển đổi trả về bản ghi tương thích JSON, không xuất tệp bảng tính. Các giới hạn trên áp dụng ở tầng ứng dụng. Host vẫn cần giới hạn kích thước và tần suất thông điệp, số yêu cầu đồng thời và tổng tài nguyên tiến trình. Ví dụ cục bộ này không đề cập đến triển khai HTTP từ xa, xác thực, đăng thông tin lên registry hay tích hợp giao diện host.

## Kiểm thử

Lệnh `python -m pytest -q` chạy SDK chính thức đã cài, giao tiếp qua stdio với tiến trình con thật. Bộ kiểm thử bao gồm discovery, lược đồ đầu vào được tạo tự động, cả ba thao tác, lọc theo chuỗi chính xác, trường đặt trong dấu nháy, bảo toàn chuỗi, kết quả rỗng, dữ liệu sai định dạng, giá trị đúng ngưỡng và vượt ngưỡng, cùng client trong hướng dẫn. Một ca kiểm thử trực tiếp các thông điệp trao đổi còn kiểm tra siêu dữ liệu của giao thức hiện đại, cấu trúc kết quả hoàn chỉnh và cách server từ chối phiên bản không hỗ trợ mà không gửi `initialize`.

Các tệp Python ở đây không cần biên dịch hay build gói phân phối. Những bước cần kiểm tra là cài đặt, nhập thư viện, chạy kiểm thử và chạy client từ đầu đến cuối.

## Tài liệu tham khảo

Mã xử lý CSV do nhóm biên soạn viết, không có sẵn trong thư viện chuẩn của MCP. Bạn có thể tra các API được dùng trong ví dụ ở những tệp sau.

- [`README.md`](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/README.md) giới thiệu `MCPServer`, `@mcp.tool()`, lược đồ suy ra từ kiểu dữ liệu và tên gói chính thức.
- [`src/mcp/server/mcpserver/server.py`](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/server/mcpserver/server.py) trình bày cách đăng ký công cụ và phục vụ yêu cầu qua stdio.
- [`src/mcp/server/mcpserver/exceptions.py`](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/server/mcpserver/exceptions.py) định nghĩa `ToolError` để báo lỗi ứng dụng cho bên gọi.
- [`src/mcp/client/client.py`](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/client/client.py) mô tả cách cố định phiên bản ở client và các kiểu kết quả khi khám phá, liệt kê và gọi công cụ.
- [`src/mcp/client/session.py`](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/client/session.py) có `send_discover` và `adopt`.

Xem thêm [phiên bản MCP và khả năng tương thích](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning).

## Những điểm cần nhớ

Client tìm công cụ cục bộ và truyền văn bản CSV khi gọi. Server trả về kết quả có cấu trúc, giữ nguyên chuỗi và từ chối đầu vào không hợp lệ.

## Học tiếp

Quay lại [bài học về cộng đồng](../../README.md) hoặc chuyển sang [Kinh nghiệm của những nhóm triển khai đầu tiên](../../../07-LessonsfromEarlyAdoption/README.md).
