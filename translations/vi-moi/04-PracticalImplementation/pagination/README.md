# Phân trang và tập kết quả lớn

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập và tải xuống. Dùng CPython `3.13.17` và SDK `mcp` chính thức `2.3.0`.

Trước khi bắt đầu, hãy học xong [triển khai thực tế](../README.md) hoặc đã quen chạy client và server Python qua luồng vào và ra tiêu chuẩn (`stdio`). Con trỏ (cursor) là dấu trang do server cung cấp để lấy trang tiếp theo. Client coi con trỏ là giá trị kín, không tìm cách hiểu nội dung.

Học cách trả các trang có giới hạn, chuyển tiếp con trỏ, giữ thứ tự ổn định và từ chối con trỏ không hợp lệ. [Server](../../../../04-PracticalImplementation/pagination/server.py) và [client](../../../../04-PracticalImplementation/pagination/client.py) chạy được dùng SDK chính thức.

## Vì sao cần phân trang?

Trả về cả cơ sở dữ liệu hoặc cả thư mục có thể làm hết bộ nhớ, làm chậm phản hồi hữu ích đầu tiên, và vượt giới hạn ngữ cảnh hoặc số yêu cầu của client. Hãy tải và xử lý từng trang có giới hạn.

MCP hỗ trợ phân trang bằng con trỏ cho `tools/list`, `resources/list`, `prompts/list` và `resources/templates/list`. Mỗi trang chứa các mục và `nextCursor` nếu còn trang sau. Client gửi đúng giá trị đó trong `cursor` của yêu cầu tiếp theo. `nextCursor` vắng mặt hoặc null nghĩa là đã hết.

```mermaid
sequenceDiagram
    participant Client
    participant Server
    Client->>Server: resources/list, no cursor
    Server-->>Client: Items 001-004, nextCursor
    Client->>Server: resources/list, cursor from previous page
    Server-->>Client: Items 005-008, nextCursor
    Client->>Server: resources/list, cursor from previous page
    Server-->>Client: Items 009-012, no nextCursor
```

## Chạy ví dụ hoàn chỉnh

Từ thư mục này, dùng Python `3.13.17`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r ..\samples\python\requirements-test.txt
python client.py
python -m pytest -q ..\samples\python\tests
```

Client khởi động tiến trình con và in tên cả mười hai mục dưới dạng JSON. Bộ kiểm thử bao gồm danh mục này, dữ liệu kiểm thử con trỏ rỗng, bài thực hành lưu đệm và ví dụ Python thực tế. Tìm `"items": ["Item 001", ... "Item 012"]` và `"supported_versions"` có `2026-07-28`. JSON thật được in trên một dòng. Để dừng sớm, nhấn Ctrl+C.

Nếu PowerShell chặn việc kích hoạt, dùng trực tiếp trình thông dịch: `.\.venv\Scripts\python.exe -m pip install -r ..\samples\python\requirements-test.txt`, rồi sau khi cài xong chạy `.\.venv\Scripts\python.exe client.py` và `.\.venv\Scripts\python.exe -m pytest -q ..\samples\python\tests`. Nếu lỗi import, kiểm tra lệnh cài đặt đã thành công trong môi trường đang dùng.

**Xử lý sự cố trên Windows:** Discovery có thể hết thời gian chờ ngay cả khi có `PYTHONUNBUFFERED=1`. Nếu client hoặc bài kiểm thử hết thời gian chờ `server/discover`, kiểm tra phiên bản Python và `mcp`, ghi lại lỗi, và đừng cho rằng danh mục đã được duyệt hết.

Danh mục là công khai, không thay đổi và cố ý nhỏ: mười hai tài nguyên, mỗi trang bốn mục. Nó không minh họa hiệu năng cơ sở dữ liệu hay phân quyền. Cả hai đầu là tiến trình stdio trên máy, không phải dịch vụ từ xa.

## Hiểu phần triển khai

### Callback phía server

[server.py](../../../../04-PracticalImplementation/pagination/server.py) dùng callback `on_list_resources` của SDK mức thấp vì cần tự điều khiển việc phân trang. Callback là hàm SDK gọi khi có yêu cầu đến. Callback này nhận tham số phân trang và trả `ListResourcesResult`. SDK thêm thông tin server và gợi ý lưu đệm: private nghĩa là kết quả không dành cho bộ nhớ đệm dùng chung, và thời hạn bằng 0 nghĩa là không được dùng lại như kết quả mới.

Server chỉ nhận đúng các dấu trang mà nó có thể cấp cho phiên bản danh mục `v1`. Nó không bao giờ chuyển đầu vào tùy ý thành vị trí trong danh sách mà không kiểm tra. Con trỏ rỗng, sai định dạng, ngoài phạm vi hoặc đã cũ trả `-32602` (`Invalid Params`), thay vì lặng lẽ quay về trang đầu. Server này không bao giờ cấp `""`, nên ở đây con trỏ rỗng đơn giản là con trỏ nó không cấp. Server khác có thể cấp `""` như một con trỏ thật, xem [Phân biệt con trỏ rỗng với không có con trỏ](#tell-an-empty-cursor-from-an-omitted-one). `resources/read` chỉ đọc các URI có trong cùng danh mục, mục lạ cũng trả `-32602`.

Dạng chuỗi của các dấu trang này không phải API cho client. Client không được phân tích, tăng giá trị hay tự tạo dấu trang.

### Duyệt trang ở client

[client.py](../../../../04-PracticalImplementation/pagination/client.py) chọn giao thức hiện hành và gửi `server/discover` để hỏi server hỗ trợ gì. SDK cũng giữ một kết quả discovery điền sẵn khi đã chọn phiên bản. Riêng kết quả có sẵn đó không chứng minh server đã nhận yêu cầu, nên client kiểm tra và dùng phản hồi thật.

Sau đó việc duyệt diễn ra như sau:

1. Yêu cầu trang đầu, không có con trỏ.
2. Xử lý các mục trả về và đọc tài nguyên của chúng.
3. Gửi lại `next_cursor` nguyên vẹn.
4. Chỉ dừng khi không còn con trỏ tiếp theo. Điều kiện là `cursor is None`, nên con trỏ là chuỗi rỗng vẫn được duyệt tiếp.
5. Từ chối con trỏ lặp lại thay vì chạy mãi.

Hàm `iter_pages(client)` trong [client.py](../../../../04-PracticalImplementation/pagination/client.py) thực hiện bước 1, 3, 4, 5 và trả từng trang một.

Ví dụ nhỏ này gom mười hai tên để dễ đọc. Với tập dữ liệu lớn, hãy xử lý hoặc trả từng trang trong vòng lặp thay vì giữ mọi mục. Đồng thời giới hạn tổng số trang, thời gian và số lần đọc tài nguyên theo khả năng của ứng dụng.
<a id="tell-an-empty-cursor-from-an-omitted-one"></a>


## Phân biệt con trỏ rỗng với không có con trỏ

Yêu cầu không có `cursor` là xin trang đầu. Yêu cầu có `cursor: ""` là xin trang mà server đã đặt tên bằng chuỗi rỗng. Đây là hai yêu cầu khác nhau, nên hãy xử lý khác nhau.

[Đặc tả về phân trang](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination) nói:

- Client **PHẢI** (MUST) coi con trỏ là giá trị kín.
- Chuỗi rỗng là con trỏ hợp lệ, nên **KHÔNG ĐƯỢC** (MUST NOT) coi là hết kết quả.
- Client **NÊN** (SHOULD) coi việc thiếu `nextCursor` là hết kết quả.
- Con trỏ không hợp lệ **NÊN** (SHOULD) gây lỗi mã `-32602`.
- Client **KHÔNG ĐƯỢC** (MUST NOT) giả định kích thước trang cố định.

[Đặc tả về lưu đệm](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching) bổ sung rằng server **PHẢI** (MUST) áp dụng cùng `cacheScope` cho mọi trang của một yêu cầu liệt kê.

Kinh nghiệm: trong Python, so sánh con trỏ với `None`. Cả `if not cursor` và `if cursor:` đều coi `""` là “hết trang”, nên việc duyệt dừng sớm và lặng lẽ bỏ phần còn lại. Trong TypeScript, so sánh với `undefined` thay vì xét giá trị đúng/sai.

[Các bài kiểm thử phân trang](../../../../04-PracticalImplementation/samples/python/tests/test_pagination.py) dùng một server nhỏ có `nextCursor` đầu tiên là `""`. Chúng kiểm tra riêng từng trường hợp:

| Bài kiểm thử | Yêu cầu | Chứng minh gì |
| --- | --- | --- |
| `test_omitted_cursor_requests_the_first_page` | Không có con trỏ | Server trả trang đầu, và `nextCursor` là `""`, nghĩa là còn kết quả. |
| `test_empty_cursor_requests_the_page_it_names` | `cursor: ""` | Server trả trang thứ hai, không phải trang đầu. |
| `test_traversal_continues_past_an_empty_cursor` | `iter_pages` | Việc duyệt gửi lần lượt không con trỏ, `""`, rồi `page-3`, trả đủ năm mục, và mọi trang có cùng `ttlMs` và `cacheScope`. |
| `test_empty_cursor_is_never_served_the_cached_first_page` | Trang đầu đã lưu, rồi `cursor: ""` | Client SDK chỉ lưu trang không có con trỏ. Yêu cầu `""` vẫn đến server. |

Để tự kiểm tra, đổi `if cursor is None` trong `iter_pages` thành `if not cursor` rồi chạy lại. Bài duyệt trang sẽ thất bại vì chỉ tải trang đầu. Sau đó hoàn tác thay đổi.

## Chọn chiến lược con trỏ

| Dữ liệu | Cách phù hợp | Giới hạn quan trọng |
| --- | --- | --- |
| Danh mục không đổi | Dấu trang cố định có phiên bản | Từ chối phiên bản cũ |
| Bảng thay đổi | Khóa ổn định kèm giá trị phân định | Xác định rõ hành vi khi thêm/xóa |
| Báo cáo chụp tại một thời điểm | ID bản chụp và khóa cuối | Cho bản chụp hết hạn |
| Truy vấn riêng tư | Trạng thái được bảo vệ và gắn với bên gọi | Kiểm tra quyền lại ở mỗi trang |

Khi nhiều dòng có cùng giá trị sắp xếp, giá trị phân định là một giá trị duy nhất bổ sung, như ID của mục, để thứ tự luôn nhất quán.

Giá trị kín không có nghĩa là được mã hóa hay không đoán được. Con trỏ không phải xác thực hay quyền đọc một mục. Base64 chỉ biểu diễn dữ liệu dưới dạng văn bản và giải mã dễ dàng, không phải mã hóa. Riêng Base64 không bảo đảm tính toàn vẹn hay bí mật. Với dữ liệu nhạy cảm, hãy gắn trạng thái con trỏ với bên gọi đã xác thực, truy vấn, thứ tự sắp xếp, phiên bản dữ liệu và thời hạn. Từ chối trạng thái bị sửa hoặc hết hạn, và tránh đặt thông tin bí mật trong con trỏ.

Với cơ sở dữ liệu, hãy sắp xếp, lọc và giới hạn trang ngay tại nguồn dữ liệu. Nạp mọi dòng rồi mới cắt không giải quyết được vấn đề bộ nhớ. Đừng giả định thứ tự duyệt thư mục ổn định giữa các yêu cầu trang.

## Kiểm chứng hành vi

[Các bài kiểm thử giao thức](../../../../04-PracticalImplementation/samples/python/tests/test_protocol.py) dùng client SDK và tiến trình con thật. Chúng xác minh:

- Cả ba trang có giới hạn, đúng thứ tự, đầy đủ và không trùng nhau.
- Trang cuối không có con trỏ tiếp theo.
- Yêu cầu lại trang đầu cho cùng kết quả.
- Con trỏ không hợp lệ hoặc đã cũ báo lỗi, không trả trang trông như thành công.
- Tài nguyên được liệt kê thì đọc được, tài nguyên lạ thì báo lỗi.
- Có đủ loại kết quả và các trường lưu đệm hiện hành.

[Các bài kiểm thử phân trang](../../../../04-PracticalImplementation/samples/python/tests/test_pagination.py) kiểm tra riêng con trỏ bị bỏ qua và con trỏ rỗng, như mô tả trong [Phân biệt con trỏ rỗng với không có con trỏ](#tell-an-empty-cursor-from-an-omitted-one). Từ thư mục này, chạy cả hai tệp:

```powershell
python -m pytest -q -p no:cacheprovider `
  ..\samples\python\tests\test_protocol.py ..\samples\python\tests\test_pagination.py
```

Với [Inspector CLI đã thiết lập](../README.md#inspector-cli-setup), chạy:

```powershell
node $env:INSPECTOR_CLI python server.py `
  --method resources/list --protocol-era modern --connect-timeout 15000
node $env:INSPECTOR_CLI python server.py `
  --method resources/read --uri catalog://items/012 --protocol-era modern
```

Lệnh liệt kê của Inspector có thể tự đi theo con trỏ và hiện đủ mười hai mục. Dùng kiểm thử SDK để xem từng trang bốn mục.

## Học tiếp

**Tự kiểm tra:** Vì sao client phải gửi lại `nextCursor` nguyên vẹn? Ý nghĩa của dấu trang thuộc về server. Tự tạo hoặc sửa nó có thể chọn nhầm trang hoặc gây lỗi con trỏ không hợp lệ.

Bạn đã duyệt ba trang có giới hạn và biết rằng con trỏ không phải là quyền truy cập. Quay lại [triển khai thực tế](../README.md), hoặc tiếp tục với [thực hành tốt nhất](../../08-BestPractices/README.md) và [các tình huống thực tế](../../09-CaseStudy/README.md). Để tìm hiểu sâu hơn về quản lý ngữ cảnh, xem bài tự chọn [kỹ thuật ngữ cảnh](../../05-AdvancedTopics/mcp-contextengineering/README.md).
