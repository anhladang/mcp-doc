# Kiểm chứng các ví dụ Python của module 03

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng CPython **3.13.17** và MCP Python SDK **2.3.0**.

## Bạn sẽ học được gì

Đây là tài liệu tham khảo tự chọn, trình độ trung cấp, dùng cùng bài [Kiểm thử và gỡ lỗi](../../08-testing/README.md). Thời gian đã nằm trong 45–90 phút dự kiến của bài đó, chưa tính thiết lập. Bạn sẽ chạy các kiểm tra ví dụ Python và phân biệt lưu lượng MCP thật với phản hồi giả lập của nhà cung cấp.

## Chuẩn bị

Học xong [server đầu tiên bằng Python](../../01-first-server/solution/python/README.md) và đọc [module 02](../../../02-Security/README.md) trước các ví dụ phân quyền. Để ôn lại client, công cụ và kênh truyền, xem [Khái niệm cốt lõi](../../../01-CoreConcepts/README.md). Bắt đầu ở thư mục gốc của kho mã với môi trường ảo của bài server đầu tiên đã kích hoạt. Chạy `python --version` để kiểm tra trình thông dịch.

## Các kiểm tra hoạt động thế nào

*Fixture* chuẩn bị cho bài kiểm thử và dọn dẹp sau đó. Các fixture ở đây khởi động server trên máy và tạo khóa ký tạm thời. Nhà cung cấp mô hình là giả lập, còn yêu cầu đến MCP server là thật. Bạn không cần tài khoản đám mây hay access token.

## Chạy bộ kiểm thử

### Bước 1: Cài các gói kiểm thử

Trong môi trường đang kích hoạt, chạy:

```powershell
python -m pip install -r 03-GettingStarted/tests/python/requirements.txt
```

### Bước 2: Chạy cả hai nhóm kiểm thử

Truyền cả hai thư mục cho pytest để kiểm tra các ví dụ và máy tính:

```powershell
python -m pytest -q `
  -W error::DeprecationWarning -W error::mcp.MCPDeprecationWarning `
  03-GettingStarted/tests/python 03-GettingStarted/samples/python
```

Lần chạy thành công kết thúc bằng số bài `passed` của pytest và không có lỗi. Nếu pytest không import được gói, dùng `python -m pip --version` để kiểm tra môi trường rồi làm lại bước 1. Nếu có bài thất bại, chạy lại bước 2 với `-x` để dừng ở lỗi đầu tiên và xem tên bài.

## Phạm vi theo thư mục ví dụ

Mọi đường dẫn dưới đây tính từ `03-GettingStarted`. Về thuật ngữ token (JWT và khóa công khai để kiểm tra JWT), xem [Xác thực đơn giản](../../11-simple-auth/README.md). MRTR là [yêu cầu nhiều lượt][mrtr]: server có thể hỏi thêm thông tin từ client.

[mrtr]: ../../../05-AdvancedTopics/mcp-protocol-features/README.md

| Thư mục ví dụ | Phạm vi |
| --- | --- |
| `01-first-server/solution/python` | Discovery, cả hai công cụ và một template |
| `02-client/solution/python` | Client chạy từ ngoài thư mục của nó; tra cứu mã qua stdio (tự chọn) |
| `03-llm-client/solution/python` | Kết quả công cụ trả về cho mô hình giả lập |
| `05-stdio-server/solution/python` | Bốn công cụ và đối số không hợp lệ |
| `06-http-streaming/solution/python` | Tiến độ, định tuyến và header HTTP |
| `10-advanced/code/python` | Định nghĩa công cụ, kiểm tra dữ liệu và client |
| `11-simple-auth/code/basic/python` | Kiểm tra token và `mcp:read` |
| `11-simple-auth/code/jwt-lab/python` | Ký token, không có MCP server |
| `11-simple-auth/solution/python` | Kiểm tra token và `Admin.Write` |
| `16-foundry-toolbox/python` | Header bearer, liệt kê công cụ và siêu dữ liệu phê duyệt với thành phần giả lập trên máy; không dùng Azure |
| `samples/python` | Công cụ máy tính, chia cho 0 và client |

Một số ví dụ dùng chung hàm hỗ trợ: hai ví dụ xác thực dùng cùng cách kiểm tra token. Chạy cả hai đường dẫn ở bước 2 để kiểm tra cả mã dùng chung lẫn máy tính. Bộ kiểm thử còn biên dịch các đoạn mã Python của một số bài học, và chạy ngoại tuyến ví dụ kiểm thử cùng máy tính của Toolkit.
<a id="protocol-and-security-checks"></a>


## Kiểm tra giao thức và bảo mật

Discovery hỏi server hỗ trợ gì. Client cố định `mode="2026-07-28"`, gửi `server/discover` thật bằng `client.session.send_discover("2026-07-28")`, kiểm tra `DiscoverResult` rồi dùng nó. Trong SDK này, chỉ gọi `session.discover()` sẽ trả kết quả tổng hợp có sẵn do chế độ cố định đặt vào. Việc tự lùi về giao thức cũ và kết quả tổng hợp không phải bằng chứng là có hỗ trợ giao thức mới. Các bài khác xem trực tiếp thông điệp. Chúng kiểm tra loại kết quả, kết quả có dùng lại được không, danh sách công cụ có giữ thứ tự khi gọi lại không và phiên bản không được hỗ trợ có trả `-32022` không. Bộ kiểm thử chạy công cụ, tài nguyên và template tài nguyên. Các server này không có prompt.

Kiểm tra HTTP yêu cầu POST có siêu dữ liệu phiên bản/phương thức/tên khớp nhau, không có khởi tạo kiểu cũ, header phiên hay luồng GET riêng. Kiểm thử phân quyền phân biệt thông tin xác thực thiếu hoặc không hợp lệ (401) với thông tin xác thực không đủ quyền cho thao tác (403). Chúng còn kiểm tra chữ ký, thời hạn, bên phát hành token và bên nhận dự kiến. Kiểm thử MRTR dùng [`mrtr_fixture.py`](../../../../../03-GettingStarted/tests/python/mrtr_fixture.py), một server elicitation chỉ để kiểm thử, thay cho các ví dụ Sampling đã bị bỏ. Chúng chạy lời gọi stdio và HTTP thật, đồng ý/từ chối/hủy, sửa đổi, hết hạn, đổi đối số, từ chối lượt tiếp nối dùng cho công cụ khác hay bên gọi khác, và phát lại y hệt. Bài kiểm thử danh tính đã xác thực vẫn dùng bộ kiểm tra JWT thật từ lời giải xác thực.

## Giới hạn

Bộ kiểm thử không kiểm tra nhà cung cấp mô hình thật, đăng nhập hay triển khai. Fixture giữ bản ghi trong bộ nhớ, khởi động lại sẽ mất. Trạng thái niêm phong không ngăn được một lần phát lại y hệt tạo thêm bản ghi. Thao tác thay đổi dữ liệu trong hệ thống thật cần cơ chế chống lặp bền vững gắn với bên gọi, cùng phân quyền cho từng thao tác. Fixture không phải ví dụ để triển khai.

Đọc thêm: [kiểm thử trong SDK chính thức](https://py.sdk.modelcontextprotocol.io/get-started/testing/), [MRTR](https://py.sdk.modelcontextprotocol.io/handlers/multi-round-trip/) và [phân quyền](https://py.sdk.modelcontextprotocol.io/run/authorization/).

## Tự kiểm tra

Nếu kiểm thử client dùng mô hình đạt, nó đã kiểm tra đường nào? Mô hình giả lập có thể yêu cầu công cụ và nhận kết quả qua MCP client và server thật. Nó không kiểm tra tài khoản nhà cung cấp thật của bạn.

## Tóm tắt và bước tiếp theo

Bạn có thể dùng các kiểm tra trên máy để thử công cụ, kênh truyền và phân quyền mà không gửi dữ liệu cho nhà cung cấp. Quay lại [Kiểm thử và gỡ lỗi](../../08-testing/README.md) để thiết kế kiểm tra của riêng bạn.
