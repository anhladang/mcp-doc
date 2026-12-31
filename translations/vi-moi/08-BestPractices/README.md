# Thực hành tốt nhất khi phát triển MCP

[![Video bài học về thực hành tốt nhất khi phát triển MCP](../../../images/video-thumbnails/09.png)](https://youtu.be/W56H9W7x-ao)

Video chỉ mang tính bổ trợ. Với giao thức hiện hành, hãy dùng hướng dẫn có ghi phiên bản và các ví dụ chạy được bên dưới.

## Tổng quan

Để xây dựng công cụ Model Context Protocol (MCP) đáng tin cậy, hãy kiểm tra ba thứ: thông điệp giữa client và server, hành vi của ứng dụng, và các dịch vụ bên ngoài mà nó gọi. Chỉ kiểm thử đơn vị đạt không chứng minh client và server nói chuyện được với nhau, hay bản triển khai đã sẵn sàng vận hành.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Bài có một MCP server và client Python chạy trên máy, cùng một bài tập tự chọn về độ tin cậy với SQLite. Các ví dụ dùng dữ liệu hư cấu, không cần tài khoản đám mây hay API key của mô hình.

**Trình độ:** trung cấp. **Thời gian:** 20–40 phút, chưa tính thiết lập và tải xuống.

## Trước khi bắt đầu

Học xong [Triển khai thực tế](../04-PracticalImplementation/README.md) hoặc một bài tương đương về MCP server và client đầu tiên. Bạn nên quen với hàm Python, đối tượng JSON, công cụ dòng lệnh và các thuật ngữ MCP *client*, *server*, *công cụ* (tool). Không cần kinh nghiệm triển khai thực tế.

Bắt đầu với phần tra cứu tài liệu bên dưới, rồi dùng các bài kiểm thử của nó để nối từng thực hành với một kết quả quan sát được. Sau phần kiểm tra kiến thức, chọn bài tự chọn về độ tin cậy hoặc học tiếp các nghiên cứu tình huống.

## Mục tiêu bài học

Học xong bài này, bạn sẽ:

- Thiết kế công cụ tập trung, có đầu vào giới hạn và đầu ra có cấu trúc.
- Phân biệt lỗi giao thức với lỗi khi chạy công cụ.
- Ghép các công cụ mà không giấu lỗi hay lặp lại thao tác ghi chưa rõ kết quả.
- Kiểm thử riêng hành vi ứng dụng, giao tiếp client-server và thông điệp gốc.
- Lập kế hoạch kiểm soát truy cập, giám sát, lưu đệm và kiểm thử hiệu năng mà không nhầm bài tập với bản triển khai thật.

## Các nguyên tắc cốt lõi của MCP

MCP dùng JSON-RPC 2.0 (yêu cầu nêu tên phương thức và có ID để ghép với phản hồi), không phải một bộ đường dẫn REST chuẩn như `GET /tools` hay `POST /mcp/execute`. Với Streamable HTTP, gửi phương thức JSON-RPC đến MCP endpoint nhận POST của server. Với stdio, trao đổi thông điệp phân cách bằng dòng mới với tiến trình server qua đầu vào và đầu ra chuẩn.

SDK (bộ công cụ phát triển phần mềm) cung cấp mã để viết client hoặc server. Lược đồ (schema) mô tả hình dạng và giới hạn của đầu vào hoặc đầu ra. Phân quyền quyết định bên gọi đã xác định có được thực hiện một hành động không. Thao tác là *lặp an toàn* (idempotent) khi lặp lại nó không lặp lại tác dụng.

### Bắt đầu với discovery và một lời gọi công cụ

Ví dụ trên máy ở phần sau làm theo các bước:

1. Client hỏi server hỗ trợ phiên bản giao thức và khả năng nào. Bước này gọi là *discovery*, dùng `server/discover`.
2. Client kiểm tra server có `2026-07-28` rồi gọi `search_documents`. Các bài kiểm thử còn kiểm tra danh sách công cụ.
3. Server trả kết quả; client kiểm tra lỗi công cụ và kiểm tra dữ liệu trước khi dùng.

Mỗi yêu cầu mang phiên bản giao thức, định danh client và khả năng client trong đối tượng siêu dữ liệu tên là `_meta`. Siêu dữ liệu này không chứng minh danh tính: thao tác được bảo vệ vẫn cần xác thực và phân quyền. Trong phiên bản này, yêu cầu không dựa vào bắt tay hay phiên giao thức MCP.

Với Streamable HTTP, gửi header `MCP-Protocol-Version` và `Mcp-Method`. Gửi thêm `Mcp-Name` cho `tools/call`, `resources/read` và `prompts/get`. Giá trị mỗi header phải khớp trường tương ứng trong phần thân. Bài tập trên máy dùng stdio nên không kiểm thử các header HTTP này.

### Những tính năng cần kiểm tra khi bạn dùng đến

Ví dụ chỉ dùng một phần nhỏ của MCP. Khi ứng dụng thêm tính năng khác, hãy kiểm thử riêng:

| Nếu ứng dụng cần... | Kiểm tra hành vi này |
| --- | --- |
| Kết quả hoặc phản hồi dùng lại được | `resultType` là `"complete"` hoặc `"input_required"`, hoặc `"task"` khi đã thỏa thuận phần mở rộng Tasks. Từ chối giá trị bạn không nhận ra. Discovery, danh sách và lần đọc tài nguyên có gợi ý lưu đệm: `ttlMs` cho biết phản hồi dùng lại được bao lâu, `cacheScope` cho biết dùng lại được ở đâu. |
| Thông báo thay đổi | Chủ động đăng ký bằng `subscriptions/listen`. Thông báo thay đổi khác với cập nhật tiến độ của một yêu cầu. |
| Nhiều lượt trao đổi để xong một yêu cầu | Yêu cầu nhiều lượt (MRTR) tiếp tục với cùng `requestState` và ID JSON-RPC mới. Trước khi tin trạng thái đó, server kiểm tra tính toàn vẹn, bên gọi, yêu cầu gốc và thời hạn. |
| Công việc chạy lâu | Dùng phần mở rộng Tasks (tùy chọn) thay cho API Tasks thử nghiệm của `2025-11-25`. ID tác vụ không ngăn việc ghi trùng. |

Dùng SDK triển khai đúng phiên bản đã chọn, rồi kiểm thử thông điệp gửi qua kênh truyền thật. Chỉ import thành công hay đặt phiên bản không chứng minh tính tương thích. Hỗ trợ client cũ là lựa chọn riêng, cần kiểm thử riêng. Xem chi tiết ở [quy tắc phiên bản][versioning], [quy định của kênh HTTP][http] và [nhật ký thay đổi][changelog].

## Thực hành chính thức của MCP

### Sự kiểm soát của người dùng và phân quyền

[Đặc tả về công cụ][tools] khuyến nghị có con người tham gia, hiển thị hoạt động của công cụ và hỏi xác nhận, nhất là với thao tác nhạy cảm. Nó **không** bắt buộc một giao diện cụ thể hay phải hỏi lại trước mọi lời gọi công cụ. Hãy chọn chính sách phê duyệt phù hợp với rủi ro của thao tác; không bao giờ dùng phê duyệt thay cho phân quyền ở server.

Kiểm tra danh tính và quyền ở mọi yêu cầu được bảo vệ. Lấy danh tính từ ngữ cảnh đáng tin của kênh truyền hoặc server, không lấy từ `caller_id`, role hay tenant do mô hình cung cấp. ID tài liệu hay mã quy trình được trả về chỉ gọi tên trạng thái, không cấp quyền truy cập.

Với triển khai HTTP từ xa, tuân theo [đặc tả phân quyền][auth] và yêu cầu của kênh truyền, gồm kiểm tra Origin, xác thực phù hợp, giới hạn tần suất và giới hạn kích thước yêu cầu. Giữ thông tin xác thực trong phạm vi issuer và audience dự kiến. Đừng chuyển tiếp token của dịch vụ khác như thông tin xác thực dùng chung.

### Ranh giới đầu vào, đầu ra và tính năng

Mô tả đầu vào bằng JSON Schema và áp dụng cùng ràng buộc khi chạy. Dùng thao tác hẹp như `search_documents(category, limit)` thay vì công cụ chạy SQL chung. Gắn giá trị vào câu lệnh cơ sở dữ liệu bằng tham số; đừng ghép chuỗi SQL từ đối số hay dựa vào việc lọc từ khóa.

Chỉ trả các trường bên gọi cần. Khi công cụ khai báo `outputSchema`, `structuredContent` phải khớp với nó. Coi mô tả công cụ, chú thích, văn bản tài nguyên và nội dung từ hệ thống phía sau là dữ liệu, không phải chỉ dẫn hay thẩm quyền.

Đừng thêm phụ thuộc mới vào Roots, Sampling, Logging hay Dynamic Client Registration đã bị khuyến cáo ngừng dùng. [Danh sách tính năng bị khuyến cáo ngừng dùng][deprecated] giải thích cách chuyển đổi và thời gian còn tương thích.

## Ví dụ triển khai thực tế

### Chạy phần tra cứu tài liệu

Yêu cầu: **Python 3.13**, có `sqlite3`, và kết nối internet để cài các gói cố định. Từ thư mục gốc của kho mã, tạo và kích hoạt môi trường ảo:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Trên macOS hoặc Linux, dùng `python3 -m venv .venv` và `source .venv/bin/activate`. Sau đó chạy các lệnh sau từ thư mục gốc của kho mã. Biến môi trường khiến các luồng chuẩn của Python không bị đệm, cho cả client và tiến trình con của server:

```powershell
$env:PYTHONUNBUFFERED = "1"
python -m pip install -r 08-BestPractices\samples\python\requirements.txt
python 08-BestPractices\samples\python\client.py
python -m unittest discover -s 08-BestPractices\samples\python -p "test_*.py" -v
```

Trên macOS hoặc Linux, đặt `export PYTHONUNBUFFERED=1` và dùng dấu gạch chéo xuôi trong đường dẫn.

Client tự khởi động và dừng server stdio. JSON trên đầu ra chuẩn có hai hướng dẫn và một tài liệu tham khảo:

```json
{
  "guide": {
    "matches": [
      {"document_id": 1, "title": "Build your first tool"},
      {"document_id": 2, "title": "Test your tool"}
    ],
    "returned_count": 2
  },
  "reference": {
    "matches": [
      {"document_id": 3, "title": "Reader's reference"}
    ],
    "returned_count": 1
  }
}
```

Lệnh kiểm thử kết thúc bằng `Ran 7 tests` và `OK`. Để xem một ranh giới, mở `test_practices.py` và tìm `test_workflow_does_not_report_partial_success`: khi một lần tra cứu bắt buộc thất bại, cả quy trình phải thất bại thay vì trả danh sách đọc thiếu.

Nếu không tìm thấy `python`, cài Python 3.13 và mở lại terminal. Nếu hiện `No module named 'mcp'`, kích hoạt đúng môi trường ảo đã dùng để cài rồi chạy lại lệnh `pip install`. Nếu `server/discover` hết thời gian chờ, xác nhận `PYTHONUNBUFFERED` đã đặt trong terminal chạy client. Trên Windows vẫn có thể hết thời gian chờ dù đã đặt. Nếu lặp lại, chạy lại lệnh và xem lỗi. Trong lúc tìm hiểu, bạn có thể học tiếp [bài bổ trợ về độ tin cậy](./reliability-sidecars/README.md). Nếu kiểm thử thất bại, kiểm tra xem nó có chạy từ thư mục gốc với các gói cố định không; đừng coi kết quả dở dang là thành công.

Hãy mở mã nguồn đầy đủ thay vì tự ghép SDK từ các đoạn trích:

- [Server và thao tác cơ sở dữ liệu](../../../08-BestPractices/samples/python/server.py)
- [SDK client và quy trình có giới hạn](../../../08-BestPractices/samples/python/client.py)
- [Kiểm thử ứng dụng, SDK và thông điệp gốc](../../../08-BestPractices/samples/python/test_practices.py)
- [Gói phụ thuộc cố định](../../../08-BestPractices/samples/python/requirements.txt)

> [!IMPORTANT]
> Đây là bài tập stdio trên máy với danh tính demo cố định và cơ sở dữ liệu tạm. Nó không phải dịch vụ từ xa, có xác thực, nhiều người dùng. Bộ lọc chủ sở hữu cho thấy danh tính đáng tin giới hạn truy vấn ở đâu; nó không triển khai xác thực hay bộ giới hạn tần suất cho hệ thống thật.

### Giữ công cụ tập trung

`search_documents` nhận một nhóm và một giới hạn. Kiểu Python và ràng buộc Pydantic tạo ra lược đồ đầu vào của SDK: nhóm là tập giá trị cố định, giới hạn là số nguyên nghiêm ngặt từ 1 đến 20. Mô hình không thể chọn đường dẫn cơ sở dữ liệu hay bên gọi qua đối số đã khai báo.

Hàm xử lý chuyển việc cho `query_documents`, hàm này tự kiểm tra đầu vào một lần nữa. Nhờ vậy có thể kiểm thử bằng cách gọi trực tiếp mà không cần chạy MCP server. Nó mở cơ sở dữ liệu ở chế độ chỉ đọc và chọn các cột cụ thể, theo thứ tự ổn định, có giới hạn gắn bằng tham số:

```python
rows = connection.execute(
    "SELECT id, title FROM documents "
    "WHERE owner_id = ? AND category = ? ORDER BY id LIMIT ?",
    (caller_id, category, limit),
).fetchall()
```

Đây là đoạn trích từ `query_documents`, không phải chương trình độc lập. Xem [hướng dẫn gắn tham số của SQLite][sqlite] để biết API bên dưới. Trong dịch vụ thật, lấy `caller_id` từ ngữ cảnh yêu cầu đã xác thực và dùng tài khoản cơ sở dữ liệu có quyền tối thiểu cần thiết.

### Làm rõ giao ước về kết quả và lỗi

`SearchResult` định nghĩa `matches` và `returned_count`. SDK tạo lược đồ đầu ra từ đó và phát cả nội dung có cấu trúc lẫn khối văn bản JSON. `returned_count` là số mục của trang có giới hạn này, không phải ước tính tổng số kết quả khớp.

Kết quả rỗng là truy vấn thành công không có bản ghi khớp. Lỗi cơ sở dữ liệu không phải kết quả rỗng: hàm xử lý ghi ngoại lệ ra `stderr` và ném `ToolError` của SDK với thông báo có kiểm soát, giúp bên gọi biết phải làm gì. Nó không trả đường dẫn cơ sở dữ liệu hay nội dung ngoại lệ cho client.

[Giao ước lỗi của công cụ][tools] phân biệt lỗi giao thức (yêu cầu không xử lý được như thông điệp MCP) với lỗi công cụ (thao tác được yêu cầu thất bại):

| Lỗi | Cách xử lý mong đợi |
| --- | --- |
| JSON-RPC sai định dạng hoặc phương thức lạ | Lỗi giao thức; xem mã lỗi. |
| Phiên bản giao thức không được hỗ trợ | Chọn phiên bản cả hai bên hỗ trợ hoặc dừng. |
| Lỗi kiểm tra dữ liệu hoặc lỗi khi chạy công cụ | Kết quả công cụ có `isError: true`. |
| Tài nguyên không tồn tại | Invalid Params (`-32602`), không phải `-32002` cũ. |
| Mất kết nối sau khi gửi thao tác ghi | Chưa rõ kết quả; đối soát trước. |

Phiên bản không được hỗ trợ tạo ra `UnsupportedProtocolVersionError` (`-32022`). Không bao giờ coi kết quả công cụ báo lỗi là đầu ra nghiệp vụ thành công.

Client kiểm tra `is_error` và đối chiếu `structured_content` với `SearchResult` trước khi dùng. Đừng suy ra công cụ thành công chỉ từ HTTP 200.

## Thực hành kiểm thử

### Kiểm thử ứng dụng

`QueryTests` của ví dụ kiểm tra kết quả theo chủ sở hữu, thứ tự ổn định, giới hạn, trang rỗng hợp lệ, đầu vào không hợp lệ, giá trị có dấu nháy và khi thiếu cơ sở dữ liệu. Dữ liệu tạm giữ các bài độc lập và bị xóa sau mỗi lần chạy. Không cần tài khoản đám mây hay LLM.

Chỉ thay dịch vụ bên ngoài bằng thành phần giả lập ở nơi cần cô lập nó. Ví dụ, MCP client giả có thể kiểm thử cách quy trình xử lý lỗi, nhưng không chứng minh thông điệp thật, discovery, lược đồ hay kênh truyền hoạt động.

### Kiểm thử SDK và thông điệp gốc

`ProtocolTests` khởi động tiến trình server thật và dùng MCP client đã cài. Chúng gửi `server/discover`, kiểm tra phiên bản được công bố và dùng phản hồi đó trước khi liệt kê, gọi công cụ. Điều này quan trọng vì SDK được kiểm thử có thể tự điền bộ nhớ đệm discovery từ `Client(..., mode="2026-07-28")` mà không hỏi server. Chỉ đặt phiên bản không chứng minh server hỗ trợ.

Bài kiểm thử SDK kiểm tra lược đồ công cụ, kết quả có cấu trúc và văn bản JSON, và lời gọi không hợp lệ. Một bài stdio gốc riêng xem chính các thông điệp, gồm siêu dữ liệu yêu cầu, `resultType`, gợi ý lưu đệm, định danh server và lỗi phiên bản không hỗ trợ. Nó có thể phát hiện khác biệt mà SDK che đi.

Bài kiểm thử tiến trình con chạy lệnh client trong tài liệu và phân tích đầu ra. Bài kiểm thử lỗi quy trình bảo đảm một lần tra cứu bắt buộc thất bại không biến thành danh sách đọc dở dang mà vẫn báo thành công.

Đây là các bài kiểm thử hồi quy tập trung, **không phải bộ kiểm thử tuân thủ MCP đầy đủ**. Chúng không chạy header HTTP, kiểm tra Origin, OAuth, đăng ký nhận thông báo, MRTR, Tasks hay tải thực tế. Hãy thêm kiểm thử cho tính năng và cách triển khai bạn dùng trước khi nói là có hỗ trợ.

### Tự động hóa kiểm thử

Chạy các lệnh `unittest` trong tài liệu ở CI với gói cố định đã cài. Để mã thoát khác 0 làm job thất bại, và lưu phiên bản runtime, phiên bản gói, lệnh cùng đầu ra làm bằng chứng.

Tách riêng ba loại bằng chứng:

1. Kiểm thử ứng dụng chứng minh hành vi nghiệp vụ và cách xử lý lỗi.
2. Kiểm thử giao thức chứng minh hành vi của kênh truyền và tính năng đã chạy.
3. Kiểm thử triển khai chứng minh hành vi với proxy, nhà cung cấp danh tính, cơ sở dữ liệu, giới hạn tài nguyên và cấu hình quan sát của bạn.

Kiểm thử từ đầu đến cuối có mô hình bổ sung bằng chứng về việc chọn công cụ, trải nghiệm phê duyệt và cách hiển thị kết quả. Nó không thay cho kiểm thử giao thức lặp lại được. Dùng dữ liệu hư cấu và danh tính kiểm thử có quyền tối thiểu, đừng ghi cứng bearer token.

## Các mẫu thiết kế quy trình MCP

### Nối chuỗi và kết hợp

Dùng [`reading_list` của client](../../../08-BestPractices/samples/python/client.py) làm ví dụ nhỏ về kết hợp. Nó thực hiện hai lần tra cứu độc lập, kiểm tra cả hai kết quả, rồi tạo một đầu ra theo nhóm. Quy trình có thời hạn 10 giây và tạo đúng hai tác vụ con.

Ví dụ, thử lại việc tạo phiếu hỗ trợ có chống lặp không được tạo phiếu thứ hai. Tra cứu chỉ đọc đơn giản hơn, nhưng vẫn cần thời hạn và xử lý lỗi.

Với chuỗi xử lý tài liệu, hãy làm rõ từng bước chuyển:

| Giai đoạn | Điều phải kiểm tra trước giai đoạn kế tiếp |
| --- | --- |
| Tải | ID tài liệu được phép, số byte có giới hạn và kiểu nội dung được hỗ trợ. |
| Trích xuất | Văn bản kèm trạng thái trích xuất; không tóm tắt khi trích xuất thất bại. |
| Phân loại | Giá trị thuộc tập nhóm đã định nghĩa, kèm nguồn gốc. |
| Tóm tắt | Bản tóm tắt gắn với ID nguồn và phiên bản nội dung. |

Chỉ truyền các trường cần, không truyền cả kết quả công cụ trước. Nếu cần, lưu trạng thái qua nhiều lời gọi dưới một mã tham chiếu rõ ràng và kiểm tra quyền ở mỗi lần dùng. Đừng dựa vào việc kết nối nhớ lời gọi trước.

### Bộ điều phối và xử lý song song

Nếu bộ điều phối chọn giữa các bộ trích xuất, dùng bảng ánh xạ định dạng sang hàm xử lý trong danh sách cho phép. Từ chối định dạng không hỗ trợ thay vì import mã động hay ghép tên công cụ từ đầu vào tùy ý. Kiểm tra lại quyền ở đích; định tuyến không trao thẩm quyền.

Chỉ chạy song song các việc độc lập. `TaskGroup` của ví dụ hủy việc còn lại khi một nhánh bắt buộc thất bại và chỉ báo thành công khi cả hai nhánh xong. Khi số việc phụ thuộc vào đầu vào, dùng hàng đợi có giới hạn và số worker cố định thay vì tạo một tác vụ cho mỗi tài liệu. Quy định rõ có cho phép kết quả một phần không và thể hiện điều đó tường minh.

### Khôi phục lỗi và thử lại an toàn

Chỉ thử lại dịch vụ chỉ đọc với các lỗi tạm thời đã được ghi rõ, có giới hạn số lần, thời hạn tổng, giãn thời gian, độ lệch ngẫu nhiên và theo `Retry-After` nếu có. Đừng thử lại lỗi kiểm tra dữ liệu hay lỗi quyền. Nếu dùng nguồn dự phòng đã được duyệt, ghi rõ nguồn và độ mới thay vì lặng lẽ thay bằng dữ liệu có ý nghĩa khác.

Với thao tác ghi, hết thời gian chờ hay hủy không chứng minh hành động chưa được ghi. Giữ nguyên khóa thao tác, gắn nó với bên gọi, phiên bản công cụ và các đầu vào quyết định tác dụng, rồi đối soát với trạng thái gốc trước khi thử lại. Việc tiếp nối trong MRTR cũng không làm tác dụng phụ trở nên lặp an toàn. Hãy bảo vệ tính toàn vẹn của phần tiếp nối, và bắt buộc dùng một lần hoặc loại trùng ở server khi ứng dụng cần.

## Bài bổ trợ về thiết kế công cụ

[Thiết kế công cụ để mô hình chọn đúng và client tin được](./tool-design/README.md) đi sâu hơn về kết quả có cấu trúc, giới hạn của JSON Schema 2020-12, vi phạm lược đồ đầu ra, quy tắc đặt tên công cụ, thứ tự `tools/list` ổn định, và cố định các định nghĩa đã duyệt để mô tả bị thay đổi sẽ bị từ chối trước khi dùng. Các bài kiểm thử chạy không cần mạng, với client trong cùng tiến trình:

```powershell
Push-Location 08-BestPractices\tool-design\solution\python
python -m unittest test_tool_design -v
Pop-Location
```

## Bài bổ trợ về độ tin cậy

[Thử lại an toàn cho công cụ MCP: mẫu thành phần hỗ trợ độ tin cậy][sidecar] có sáu bài kiểm thử gây lỗi có chủ đích, cho kết quả ổn định: mất phản hồi, khôi phục sau khi khởi động lại, đầu vào thay đổi, quyền giữ chỗ chưa rõ và tiếp nhận đồng thời.

Từ thư mục gốc của kho mã, chạy:

```powershell
Push-Location 08-BestPractices\reliability-sidecars\python
python -m unittest discover -p "test_*.py" -v
Pop-Location
```

Các thành phần này chỉ dùng Python và SQLite. Chúng là **mã ứng dụng thông thường, không phải MCP endpoint**. Kiểm thử đạt cho thấy thuật toán khôi phục hoạt động, không chứng minh tuân thủ giao thức. Định nghĩa công cụ đề xuất trong bài đó minh họa giao ước cho bộ chuyển đổi; mã hỗ trợ không đăng ký hay kiểm tra nó.

Điểm đánh dấu thao tác cho biết ứng dụng đã ghi nhận gì. Đọc lại từ hệ thống đích mới xác nhận tác dụng bên ngoài. Nếu thiếu bằng chứng hoặc bằng chứng mâu thuẫn, hãy dừng thay vì đoán rằng thử lại là an toàn.

## Tối ưu hiệu năng

### Lưu đệm và giới hạn tài nguyên

Đo trước khi lưu đệm. Ví dụ tra cứu trả tối đa 20 bản ghi nhỏ, không lưu đệm kết quả và dùng thời gian chờ khóa của SQLite. Thời gian chờ đó **không phải** thời hạn chung cho việc chạy truy vấn. Thời hạn quy trình của client giới hạn thời gian nó chờ; hủy không bảo đảm công việc cơ sở dữ liệu đang chặn dừng ngay.

Khi lưu đệm kết quả trong hệ thống thật, đưa phạm vi phân quyền, đối số đã chuẩn hóa, phiên bản lược đồ và phiên bản dữ liệu liên quan vào khóa. Kiểm tra lại quyền khi đọc bộ nhớ đệm, giới hạn thời gian lưu và xóa khi dữ liệu đổi. Không bao giờ dùng kết quả lưu đệm của tenant này cho tenant khác.

Gợi ý lưu đệm của giao thức là một giao ước khác. Tôn trọng `ttlMs` và `cacheScope` với discovery, danh sách và tài nguyên; chúng không tự làm cho kết quả công cụ bất kỳ lưu đệm được. Trả danh sách công cụ theo thứ tự ổn định.

Giới hạn số yêu cầu đồng thời, độ dài hàng đợi, kích thước dữ liệu, số kết nối dùng chung và thời hạn phía sau. Dùng bộ giới hạn tần suất nguyên tử ở ranh giới triển khai phù hợp; bộ đếm trong một tiến trình không phải hạn mức chung cho nhiều bản sao.

### Khả năng quan sát và kiểm thử tải

Với stdio, chỉ dùng `stdout` cho thông điệp MCP. Gửi thông tin chẩn đoán ra `stderr` và dùng OpenTelemetry để ghi trace có cấu trúc. Đừng ghi token, nội dung tài liệu hay định danh người dùng gốc. Dùng nhãn có số giá trị giới hạn như tên công cụ và kết quả, không dùng ID yêu cầu làm nhãn số liệu.

Ghi phân bố độ trễ (ví dụ p50, p95 và p99), thông lượng, tỷ lệ lỗi, thời gian trong hàng đợi, bộ nhớ, CPU và mức quá tải của hệ thống phía sau. Phân biệt lỗi ứng dụng với lỗi kênh truyền. Đặt ngưỡng chấp nhận từ khối lượng công việc và mục tiêu dịch vụ đã nêu rõ, không từ một con số trung bình không giải thích.

Kiểm thử tải trên kênh truyền thật, với yêu cầu MCP hợp lệ và dữ liệu sát thực tế. Có giai đoạn khởi động, tăng tải, tải ổn định và phục hồi. Xác minh kết quả vẫn đúng khi chạy đồng thời, khi bị giới hạn tần suất và khi gây lỗi. Kiểm thử HTTP chung vào đường dẫn tự chế `/execute` không chứng minh khả năng kết nối hay năng lực của MCP.

## Các bản triển khai SDK có liên kết mã nguồn

Dùng các dự án đầy đủ trong [module 04](../04-PracticalImplementation/README.md) để so cách đăng ký SDK và thiết lập kênh truyền giữa các ngôn ngữ:

- [Python server](../../../04-PracticalImplementation/samples/python/server.py) và [client](../../../04-PracticalImplementation/samples/python/client.py).
- [TypeScript server](../../../04-PracticalImplementation/samples/typescript/src/index.ts).
- [JavaScript server](../../../04-PracticalImplementation/samples/javascript/index.js).
- [Công cụ C#](../../../04-PracticalImplementation/samples/csharp/src/Calculator/Tools/CalculatorTool.cs) và [host](../../../04-PracticalImplementation/samples/csharp/src/Calculator/Program.cs).
- [Ứng dụng Java](../04-PracticalImplementation/samples/java/containerapp/README.md).

Các dự án đó có gói phụ thuộc và yêu cầu kiểm chứng riêng. Kiểm thử của module 08 không build hay chứng nhận chúng. Xem README của từng dự án để biết phiên bản mục tiêu và cách thiết lập trước khi chạy.

Ví dụ Python trên máy dùng đúng các API thật `MCPServer`, `@server.tool()`, `Client` và `StdioServerParameters` như dự án Python kia. Nó không đưa ra giao diện `ITool` thay thế, lớp phản hồi công cụ tự nghĩ hay REST endpoint tự chế như thể chúng là API của MCP SDK.

## Bài tập

Trước hết, dùng các bài kiểm thử có sẵn để trả lời:

1. Điều gì xảy ra khi một trong hai lần tra cứu bắt buộc thất bại?
2. Vì sao kiểm thử đạt trên máy không chứng minh người dùng từ xa có quyền?
3. Nếu mất phản hồi khi tạo phiếu hỗ trợ, tạo lại phiếu có an toàn không?

Đáp án: quy trình thất bại; ví dụ dùng danh tính demo cố định, không phải xác thực từ xa; và chưa rõ thao tác ghi đã xong chưa, nên phải đối soát trước khi thử lại.

Bài mở rộng tự chọn: mở rộng quy trình tài liệu để nhận TXT, PDF và DOCX qua tham chiếu tài liệu rõ ràng, có phân quyền. Làm một định dạng trước, rồi thêm:

1. Lược đồ có đầu vào giới hạn, đầu ra được ghi rõ và lỗi cho định dạng không hỗ trợ.
2. Kiểm thử đơn vị cho trích xuất và phân loại với dữ liệu hư cấu.
3. Kiểm thử tích hợp SDK kiểm tra discovery thật và kết quả có cấu trúc.
4. Kiểm thử lỗi ngăn việc tóm tắt sau khi trích xuất thất bại.
5. Lô chạy song song có giới hạn, với chính sách rõ ràng khi thất bại một phần.
6. Thiết kế riêng về chống lặp và đối soát trước khi thêm thao tác ghi.

Ghi lại chính xác lệnh và kết quả thấy được. Phân biệt điều đã kiểm thử với điều chưa. Dữ liệu giả lập trên máy không chứng minh xác thực, hiệu năng hay triển khai đám mây trong thực tế.

## Tóm tắt

Công cụ tập trung, có giới hạn và lỗi rõ ràng giúp quy trình dễ kiểm thử hơn. Hãy kiểm thử riêng hành vi ứng dụng, thông điệp MCP thật và các biện pháp kiểm soát khi triển khai. Với thao tác ghi chưa rõ kết quả, kiểm tra ở hệ thống đích trước khi thử lại.

## Tài liệu tham khảo thêm

- [Đặc tả MCP `2026-07-28`][spec]
- [Phiên bản và tính tương thích][versioning]
- [Công cụ, lược đồ, kết quả và lỗi][tools]
- [Streamable HTTP][http]
- [Yêu cầu nhiều lượt][mrtr]
- [Phần mở rộng Tasks](https://modelcontextprotocol.io/extensions/tasks/overview)
- [Tính năng bị khuyến cáo ngừng dùng][deprecated]
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)
- [Cộng đồng nhà phát triển Microsoft Foundry](https://aka.ms/foundrydevs)

## Học tiếp

Bài trước: [Triển khai thực tế](../04-PracticalImplementation/README.md).
Tự chọn: [Thử lại an toàn và thành phần hỗ trợ độ tin cậy][sidecar] tìm hiểu sâu hơn trường hợp ghi chưa rõ kết quả rồi quay lại bài này.
Bài tiếp theo: [Nghiên cứu tình huống](../09-CaseStudy/README.md).

[spec]: https://modelcontextprotocol.io/specification/2026-07-28
[versioning]: https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning
[changelog]: https://modelcontextprotocol.io/specification/2026-07-28/changelog
[tools]: https://modelcontextprotocol.io/specification/2026-07-28/server/tools
[http]: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
[mrtr]: https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr
[auth]: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
[deprecated]: https://modelcontextprotocol.io/specification/2026-07-28/deprecated
[sqlite]: https://docs.python.org/3.13/library/sqlite3.html#sqlite3-placeholders
[sidecar]: ./reliability-sidecars/README.md
