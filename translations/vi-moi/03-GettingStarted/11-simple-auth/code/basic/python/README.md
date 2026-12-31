# Bảo vệ một endpoint MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Kết nối MCP client trên máy đến một server được bảo vệ bằng token do bên cấp token phát hành.

## Bạn sẽ học được gì

Cấu hình việc kiểm tra token và phân biệt xác thực với cấp token.

## Chuẩn bị

Dùng CPython **3.13.17**, **mcp==2.3.0** và **PyJWT==2.15.1**. Bạn cần một bên cấp token (issuer) đáng tin cậy, có thể cấp access token cho tài nguyên trên máy này. Xem [bài thực hành JWT](../../jwt-lab/python/README.md) để hiểu các thuật ngữ JWT, RS256 và JWKS.

## Thiết lập và chạy

Từ thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` và `[ -e .env ] || cp .env.example .env`. Lệnh sao chép không ghi đè tệp `.env` đã có.

Đặt `OAUTH_ISSUER` và `OAUTH_JWKS_URL` là issuer đáng tin cậy của bạn và URL bộ khóa công khai của nó, rồi đặt `MCP_RESOURCE=http://127.0.0.1:8000/mcp`. Lấy một access token RS256 từ issuer đó với audience/resource bằng `MCP_RESOURCE` và đúng scope `mcp:read`. Đặt token vào `MCP_ACCESS_TOKEN`. Ngoài môi trường phát triển trên máy, dùng HTTPS cho issuer và JWKS.

```powershell
python server.py
```

Chạy `python client.py` trong terminal thứ hai với cùng môi trường. Client thực hiện discovery theo giao thức mới và gọi `get_time`, trả về thời gian UTC có thông tin múi giờ. Không bao giờ commit `.env` hoặc dùng API key của nhà cung cấp làm access token cho MCP.

## Điểm đáng chú ý

`TokenVerifier` và `AuthSettings` của SDK chính thức thực thi việc xác thực, scope chính xác và ràng buộc tài nguyên. Phần này dùng chung [`JWTVerifier`](../../../../../../../03-GettingStarted/11-simple-auth/solution/python/util.py), kiểm tra chữ ký RS256 theo JWKS, issuer, audience, các claim danh tính bắt buộc và thời hạn. Phần lời giải yêu cầu `Admin.Write` thay cho `mcp:read`. Không còn token cố định hay middleware tự phân tích header.

SDK công bố `/.well-known/oauth-protected-resource/mcp` (RFC 9728). Lời gọi chưa xác thực nhận 401 kèm `WWW-Authenticate` và liên kết đến siêu dữ liệu. Token hợp lệ nhưng thiếu scope nhận 403. Việc xin token cho đúng tài nguyên tuân theo RFC 8707. Ví dụ này dùng token có sẵn, không minh họa đăng nhập tương tác, bước đồng ý hay PKCE.

Chạy [bộ kiểm thử Python dùng chung](../../../../tests/python/README.md) từ thư mục gốc của kho mã. Bộ này dùng một issuer JWKS chỉ dành cho kiểm thử trên máy với chữ ký RSA thật, không bỏ qua bước kiểm tra. Tích hợp với issuer bên ngoài cần thông tin xác thực và một issuer đáng tin cậy.

Tham khảo mẫu gốc: [phân quyền trong SDK chính thức](https://py.sdk.modelcontextprotocol.io/run/authorization/).

## Tự kiểm tra

Ví dụ này có cấp access token không? Không. Nó kiểm tra token do một issuer đáng tin cậy cấp.

## Xử lý sự cố

Nếu client không kết nối được, kiểm tra server có chạy ở cổng 8000 không. Với lỗi 401 hoặc 403, kiểm tra issuer, audience, thời hạn và scope `mcp:read` của token có khớp với cấu hình không. Đừng chia sẻ token hay nhật ký có chứa token.

## Tóm tắt

Server kiểm tra token do issuer cấp trước khi phục vụ yêu cầu.

## Học tiếp

Tiếp tục với [lời giải phần xác thực](../../../solution/README.md).
