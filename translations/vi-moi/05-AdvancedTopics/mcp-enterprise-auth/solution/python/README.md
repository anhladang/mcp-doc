# Thực hành phân quyền trong doanh nghiệp bằng Python

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đọc [tổng quan bài học](../../README.md) trước. Bạn sẽ thử ba cách cấp quyền gồm người dùng ủy quyền, phần mở rộng Client Credentials và cơ chế do doanh nghiệp quản lý (Enterprise-Managed Authorization, viết tắt là EMA). Tất cả đều chạy trên máy với một nhà cung cấp danh tính (IdP), một máy chủ phân quyền MCP và hai MCP server.

> [!CAUTION]
> Đây là môi trường mô phỏng để học. Chương trình tạo khóa ES256 tạm trong bộ nhớ để ký token, dùng đồng hồ cố định và mô phỏng yêu cầu HTTP bằng lời gọi hàm. Chương trình không mở socket, công bố JWKS, luân chuyển khóa hay lưu giữ thông tin bí mật an toàn. Khi triển khai thật, hãy dùng nhà cung cấp danh tính của bạn và tính năng OAuth của MCP SDK.

<a id="prerequisites-and-setup"></a>

## Chuẩn bị và cài đặt

Dùng Python 3.13.17 và chạy các lệnh sau trong thư mục này.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` để kích hoạt môi trường ảo. Chỉ MCP SDK được cố định ở phiên bản 2.3.0. Khi cài SDK, bạn cũng có PyJWT và `cryptography` để ký token mô phỏng. Muốn chạy kiểm thử bằng pytest, hãy cài thêm `"pytest>=9.2.0,<10"`. Bạn cũng có thể dùng `unittest` trong thư viện chuẩn.

## Chạy ví dụ

```powershell
python -W error demo.py
```

Chương trình chạy tám kịch bản và in ra một báo cáo JSON không chứa token. Hãy so sánh với [kết quả mong đợi](../../README.md#expected-output).

Để tạo lại bản ghi trao đổi HTTP trong `../../transcripts`, chạy lệnh sau.

```powershell
python -W error demo.py --write-transcripts
```

Mỗi khi thay đổi môi trường mô phỏng, hãy tạo lại các bản ghi vì có một ca kiểm thử so sánh bản ghi trong kho mã với kết quả mới.

<a id="verify"></a>

## Kiểm tra kết quả

```powershell
python -W error -m pytest -q
```

Nếu không dùng pytest, hãy chạy lệnh sau.

```powershell
python -W error -m unittest -v test_enterprise_auth
```

Kết quả mong đợi là 33 ca kiểm thử đều đạt. Các ca này không cần kết nối mạng. Có một ca vô hiệu hóa socket rồi chạy tất cả kịch bản. Cuối mỗi ca, chương trình đối chiếu từng token đã cấp hoặc đã chấp nhận với giới hạn trong cấu hình. Nếu một luồng vô tình mở rộng quyền truy cập, ca kiểm thử tương ứng sẽ thất bại. Xem [bảng đối chiếu ca kiểm thử với từng tiêu chí](../../README.md#verify-the-behavior).

## Các tệp trong thư mục

| Tệp | Chức năng |
| --- | --- |
| `idp.py` | IdP doanh nghiệp cho người dùng đăng nhập và đổi ID token lấy ID-JAG theo chính sách nhóm (RFC 8693). |
| `authorization_server.py` | Máy chủ phân quyền MCP có URL issuer chứa đường dẫn. Hỗ trợ `authorization_code` với PKCE, `refresh_token`, `client_credentials` và JWT bearer cho ID-JAG. Chỉ cấp refresh token khi được cấu hình. |
| `resource_server.py` | Lớp HTTP của MCP server. Kiểm tra `typ`, `iss`, `aud`, phạm vi quyền và header `Mcp-Method`, `Mcp-Name`. Cung cấp siêu dữ liệu của tài nguyên được bảo vệ. |
| `discovery.py` | Tạo URL tra cứu siêu dữ liệu theo thứ tự SEP-2351 và kiểm tra trường `issuer`. |
| `client.py` | Ba client đại diện cho người dùng, dịch vụ và tác nhân EMA. Xử lý kiểm tra theo RFC 9207, thương lượng phần mở rộng, chọn phương án dự phòng và quản lý thông tin xác thực theo issuer. |
| `world.py` | Kết nối các bên trong bộ nhớ, định tuyến theo tên máy và đường dẫn, từ chối mọi máy nằm ngoài môi trường mô phỏng. |
| `tokens.py` | Các hàm ký và kiểm tra JWT chỉ dùng để học. |
| `wire.py` | Kiểu dữ liệu mô phỏng yêu cầu và phản hồi HTTP. |
| `asgi.py` | Bộ chuyển đổi ASGI cho phép các thành phần OAuth của MCP SDK gọi trực tiếp dịch vụ mô phỏng trong cùng tiến trình. |
| `demo.py` | Chạy các kịch bản, in báo cáo và tạo bản ghi trao đổi. |
| `test_enterprise_auth.py` | Bộ kiểm thử. |

## Thử thay đổi cấu hình

Hàm `world.build_world()` nhận các đối số có tên để bạn thay đổi từng thiết lập. Ví dụ, hãy tắt hồ sơ ID-JAG trong siêu dữ liệu máy chủ phân quyền và chỉ định client dự phòng cho tác nhân EMA. Trong thư mục này, chạy lệnh sau.

```powershell
python -W error -c "import demo, world; w = world.build_world(advertise_id_jag=False); agent = demo.ema_agent(w, fallback=demo.desktop(w)); print(agent.call('https://mcp.example.com/notes', 'list_my_notes').status, agent.steps)"
```

Kết quả mong đợi như sau.

```text
200 ['fallback:authorization_code']
```

Nếu bỏ `fallback=`, tác nhân phát sinh ngoại lệ `ExtensionUnavailable` trước khi gửi bất kỳ yêu cầu cấp token nào. Xem hàm `build_world` trong `world.py` để tìm hiểu những tùy chọn khác như `metadata_location`, `issue_refresh_tokens`, `include_iss` và `support_client_credentials`.
