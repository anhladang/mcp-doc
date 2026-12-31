# Tìm hiểu claim trong JWT đã ký

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Ký và xác minh một token dạy học trên máy mà không cần khởi động MCP server.

## Bạn sẽ học được gì

Nhận biết các claim thường gặp trong JWT và giải thích chữ ký xác minh điều gì.

## Chuẩn bị

Dùng CPython **3.13.17** và **PyJWT[crypto]==2.15.1**. Các ví dụ MCP xung quanh dùng **mcp==2.3.0**. Bài thực hành chuẩn bị này không cung cấp endpoint MCP.

## Thiết lập và chạy

Từ thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python lab.py
```

Trên macOS hoặc Linux, kích hoạt bằng `source .venv/bin/activate`. Chương trình sinh một khóa RSA tạm thời, ký JWT bằng RS256 có hiệu lực năm phút, rồi xác minh chữ ký, issuer, audience và thời hạn trước khi in các claim. Khóa và token không được ghi ra đĩa.

Kết quả là một từ điển Python chứa `iss` (bên cấp), `aud` (đối tượng nhận), `sub` (chủ thể), `client_id`, `scope`, `iat` (thời điểm cấp) và `exp` (thời điểm hết hạn). Các mốc thời gian thay đổi ở mỗi lần chạy.

## Điểm đáng chú ý

JSON Web Token (JWT) mang các claim, tức những thông tin như ai cấp token và token dành cho ai. RS256 là thuật toán chữ ký dùng khóa riêng để ký và khóa công khai để xác minh. JWKS là bộ khóa công khai được công bố để bên kiểm tra dùng khi xác minh chữ ký.

Việc ký JWT chứng minh tính toàn vẹn, không phải đăng nhập OAuth hay máy chủ phân quyền. Khóa sinh trong ví dụ chỉ để học, đừng dùng bài này để tạo token cho server được bảo vệ. [MCP server cơ bản](../../basic/python/README.md) tin vào JWKS của một issuer bên ngoài và yêu cầu access token gắn với đúng tài nguyên.

Chạy [bộ kiểm thử Python dùng chung](../../../../tests/python/README.md) từ thư mục gốc của kho mã để kiểm tra bài này cùng các trường hợp lỗi của bộ kiểm tra token qua HTTP thật. Bài này không có đăng nhập tương tác và PKCE.

Tham khảo: [cách dùng PyJWT](https://pyjwt.readthedocs.io/en/stable/usage.html).

## Xử lý sự cố

Nếu Python không import được `jwt` hoặc `cryptography`, kích hoạt môi trường ảo rồi chạy lại `python -m pip install -r requirements.txt` từ thư mục này.

## Tự kiểm tra

Ký JWT có phải là triển khai đăng nhập OAuth không? Không. Chữ ký chứng minh tính toàn vẹn, còn đăng nhập và phân quyền cần thêm các cơ chế khác.

## Tóm tắt

Chữ ký JWT giúp phát hiện claim bị sửa đổi, nhưng không thực hiện việc đăng nhập.

## Học tiếp

Tiếp tục với [MCP server cơ bản](../../basic/python/README.md).
