# Kiểm tra độ tin cậy của server bằng Python

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Trước tiên, hãy đọc [tổng quan bài thực hành](../../README.md). Bạn sẽ kiểm tra một mục đăng ký trên máy, ghi nhận đúng định nghĩa công cụ người dùng đã duyệt và chuyển kết quả công cụ dưới dạng dữ liệu trích dẫn.

<a id="prerequisites-and-setup"></a>

## Chuẩn bị và thiết lập

Dùng Python 3.13.17. Chạy các lệnh sau trong thư mục này.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` để kích hoạt môi trường. Chỉ MCP SDK được cố định ở phiên bản 2.3.0. Thư viện `jsonschema` dùng để kiểm tra lược đồ đã được cài cùng SDK.

## Chạy ví dụ

```powershell
python -W error client.py
```

Client kiểm tra ba mục đăng ký trong `fixtures`, khởi chạy `server.py` qua stdio ba lần rồi in báo cáo JSON. Đối chiếu báo cáo với [kết quả mong đợi](../../README.md#run-the-lab).

Phần tự chọn sau dùng tính năng beta. Mỗi lần chạy, chương trình khởi động server mô phỏng trên một cổng trống tại `127.0.0.1` rồi dừng server khi hoàn tất.

```powershell
python -W error server_card_elective.py --card accurate
python -W error server_card_elective.py --card drifted
python -W error server_card_elective.py --card invalid
```

## Các tệp và thư mục

| Đường dẫn | Chức năng |
| --- | --- |
| `trust_gate.py` | Kiểm tra mục đăng ký, quản lý danh sách cho phép theo nguồn, tính giá trị băm của định nghĩa, kiểm soát lời gọi và trích dẫn kết quả. |
| `server.py` | Mô phỏng `MCPServer`. Chạy qua stdio với `--variant trusted` hoặc `--variant changed`. Trong phần tự chọn, `loopback_http` cung cấp server tại `127.0.0.1` cùng AI Catalog và Server Card. |
| `client.py` | Minh họa ba lần kết nối. |
| `server_card.py` | Tải, kiểm tra và đối chiếu Server Card với `server/discover` trong phần tự chọn. |
| `server_card_elective.py` | Chạy ví dụ với một biến thể của thẻ. |
| `skill_gate.py` | Kiểm soát skill ở phía host. Kiểm tra bản kê, gắn phê duyệt với nguồn, chỉ đọc và xác minh tệp khi cần, kiểm soát quyền `allowed-tools`. |
| `fixtures/skills.json` | Ba bản ghi `skills/list` gồm bản ban đầu, bản thêm tệp và bản sửa mô tả. |
| `test_discover_vs_trust.py` | 37 ca kiểm thử ngoại tuyến. |
| `fixtures/` | Một mục hợp lệ, một mục sai cấu trúc, một mục sai namespace và siêu dữ liệu gói cục bộ có dấu hiệu xác nhận quyền sở hữu `mcp-name`. |
| `schema/` | Lược đồ registry và Server Card đã cố định phiên bản, giấy phép tương ứng và [`SOURCE.txt`](../../../../../../06-CommunityContributions/discover-vs-trust/solution/python/schema/SOURCE.txt) chứa URL, commit và giá trị băm SHA-256. |

<a id="verify"></a>

## Kiểm tra kết quả

```powershell
python -W error -m unittest -v test_discover_vs_trust
```

Kết quả mong đợi là cả 37 ca đều đạt. Bạn cũng có thể chạy `python -m pytest -q -p no:cacheprovider test_discover_vs_trust.py`.

Bộ kiểm thử chỉ kết nối tới `127.0.0.1`, không cần thông tin xác thực. Chương trình mô phỏng không ghi dữ liệu ra ngoài. Hầu hết các ca dùng server chạy trong cùng tiến trình. Phần tự chọn khởi chạy server HTTP trên một cổng loopback còn trống. Các ca kiểm tra lệnh trong hướng dẫn chạy `client.py` và `server_card_elective.py` dưới dạng tiến trình con, coi cảnh báo là lỗi.

| Lớp kiểm thử | Nội dung kiểm chứng |
| --- | --- |
| `ListingTests` | Chấp nhận mục hợp lệ. Từ chối mục sai lược đồ, sai namespace hoặc sai quyền sở hữu. Các trường hợp namespace gần giống, gói không khớp, dấu hiệu npm hay OCI sai, khai báo khoảng phiên bản và tệp lược đồ bị thay đổi đều bị từ chối. |
| `DiscoveryIsNotPermissionTests` | Công cụ phải có trong danh sách cho phép trước khi gọi. `readOnlyHint` không cấp quyền. Quyết định gắn với nguồn đã cấu hình, độc lập với `serverInfo`. |
| `ToolPoisoningTests` | Chấp nhận định nghĩa không đổi. Công cụ mới, mô tả đã sửa hay chỉ thay đổi chú thích đều phải được người dùng duyệt lại. Đầu ra đã thay đổi và văn bản bị chèn vẫn được trích dẫn kèm nguồn. |
| `ServerCardElectiveTests` | Thẻ đúng khớp `server/discover` và không cấp quyền. Khi có sai lệch, ưu tiên `server/discover`. Từ chối thẻ sai lược đồ và HTTP không mã hóa ngoài loopback. Mỗi mục danh mục phải có đúng một trong hai trường `url` hoặc `data`. |
| `DocumentedScriptsTests` | Cả hai tập lệnh chạy với `-W error`, không ghi gì vào stderr và in ra các kết quả chính. |

Quay lại [tổng quan bài thực hành](../../README.md).
