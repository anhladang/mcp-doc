# Kiểm tra access token OAuth có scope

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Chạy một MCP server trên máy, chấp nhận token có scope từ một issuer đáng tin cậy.

## Bạn sẽ học được gì

Kiểm tra chữ ký và claim của token, đồng thời yêu cầu một scope cụ thể.

## Chuẩn bị

Dùng CPython **3.13.17**, **mcp==2.3.0** và **PyJWT==2.15.1**. Bạn cần một issuer đáng tin cậy có thể cấp access token cho tài nguyên trên máy này. Xem [bài thực hành JWT](../../code/jwt-lab/python/README.md) để hiểu các thuật ngữ JWT, RS256 và JWKS.

## Thiết lập và chạy

Từ thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Trên macOS hoặc Linux, dùng `source .venv/bin/activate` và `[ -e .env ] || cp .env.example .env`. Lệnh sao chép không ghi đè tệp `.env` đã có.

Đặt `OAUTH_ISSUER`, `OAUTH_JWKS_URL` và `MCP_RESOURCE` theo máy chủ phân quyền đáng tin cậy và endpoint trên máy của bạn. Với lệnh chạy này, tài nguyên phải là `http://127.0.0.1:8000/mcp`. Lấy access token có đúng resource/audience đó và đúng scope `Admin.Write`, rồi đặt vào `MCP_ACCESS_TOKEN`. Bộ kiểm tra yêu cầu `iss`, `aud`, `exp`, `iat`, `sub`, `client_id` và chuỗi `scope` phân cách bằng dấu cách. Cấu hình issuer phải khớp chính xác với URL issuer trong token. Ngoài môi trường phát triển trên máy, dùng HTTPS cho issuer và JWKS.

```powershell
python server.py
```

Trong terminal khác với cùng môi trường, chạy `python client.py`. Kết quả chứa thời gian hiện tại với độ lệch UTC `+00:00`. Không bao giờ commit `.env`. `util.py` kiểm tra token, không còn tạo token hay ghi thông tin xác thực vào `.env`.

## Nội dung học và kiểm chứng

Server kiểm tra chữ ký RS256 qua URL JWKS đã cấu hình, issuer, audience, thời hạn, các claim danh tính và scope khớp chính xác. `AuthSettings(validate_token_resource=True)` của SDK thêm ràng buộc với tài nguyên. SDK cung cấp siêu dữ liệu tài nguyên được bảo vệ theo RFC 9728 và challenge 401. RFC 8707 gắn token được cấp với tài nguyên này. Server không chuyển tiếp access token cho dịch vụ khác.

[Phần cơ bản](../../code/basic/python/README.md) dùng chung bộ kiểm tra này nhưng yêu cầu `mcp:read`. Phần này minh họa một chính sách phân quyền khác. [Bài thực hành JWT](../../code/jwt-lab/python/README.md) giải thích chữ ký, không phải việc cấp token OAuth. Không phần nào thay thế được máy chủ phân quyền thật.

Chạy [bộ kiểm thử Python dùng chung](../../../tests/python/README.md) từ thư mục gốc của kho mã. Bộ này dùng HTTP server thật và issuer JWKS chỉ dành cho kiểm thử, bao gồm header bearer sai định dạng, chữ ký sai, lỗi issuer/audience/thời hạn, kiểm tra scope chính xác, siêu dữ liệu, thời gian UTC và kiểm tra Host/Origin. Các bài kiểm thử ngoại tuyến này không chứng minh việc tích hợp với issuer bên ngoài hay đăng nhập tương tác/PKCE. Những phần đó cần một máy chủ phân quyền được cấu hình riêng.

Tham khảo mẫu gốc: [phân quyền trong SDK chính thức](https://py.sdk.modelcontextprotocol.io/run/authorization/).

## Tự kiểm tra

Server này có cấp token không? Không. Nó kiểm tra access token do máy chủ phân quyền đã cấu hình cấp.

## Xử lý sự cố

Nếu client không kết nối được, kiểm tra server có chạy ở cổng 8000 không. Với lỗi 401 hoặc 403, kiểm tra issuer, audience, thời hạn và scope `Admin.Write` của token có khớp với cấu hình không. Đừng chia sẻ token hay nhật ký có chứa token.

## Tóm tắt

Server kiểm tra token do issuer cấp và bắt buộc có đúng scope.

## Học tiếp

Tiếp tục với [OAuth](../../../../05-AdvancedTopics/mcp-oauth2-demo/README.md).
