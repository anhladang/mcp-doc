# Phân quyền bằng JWT trên máy

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Chạy một server trên máy, kiểm tra token dạy học đã ký và scope của nó.

## Bạn sẽ học được gì

Tạo token, gọi công cụ được bảo vệ và xem trường hợp scope bị từ chối.

## Chuẩn bị

Dùng Node.js 26.14.0 LTS. Bài thực hành HS256 này dạy cách kiểm tra token và scope, không phải OAuth cho hệ thống thật. Đừng mở nó ra công khai hay dùng lại token dạy học. Hãy xem [bài xác thực](../../README.md) trước.

## Thiết lập và chạy

Từ thư mục này, cài gói phụ thuộc và build:

```sh
npm ci
npm run build
```

Trong PowerShell, tạo khóa ký bí mật rồi tạo một token ngắn hạn:

```powershell
$env:JWT_SECRET = [Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
npm run generate
npm start
```

Chương trình lưu token vào tệp `.env.token` (đã được Git bỏ qua) mà không in ra và không sửa `.env`. Tạo token mới sẽ thay thế `.env.token`. Đừng chia sẻ token hay commit tệp này. Dùng quyền của hệ điều hành để giới hạn truy cập tệp. Token hết hạn sau một giờ. Trên hệ thống POSIX, chương trình đặt quyền chỉ cho chủ sở hữu trước khi ghi, kể cả khi thay tệp có sẵn. Trên Windows, bạn phải tự cấu hình ACL của tệp, vì bit quyền POSIX không có tác dụng bảo vệ ACL của Windows.

Mở terminal thứ hai trong thư mục này và chạy `npm run client`. Client đọc token và cố định `2026-07-28`. Server kiểm tra HS256, thời hạn, issuer, audience, người dùng và scope `User.Read` ở mọi yêu cầu. Khi khởi động lại server, đặt cùng `JWT_SECRET`.

Server lắng nghe tại `127.0.0.1:8000/mcp`, từ chối giá trị Host/Origin không đáng tin cậy và không giữ kênh truyền theo phiên. `process-files` nhận danh sách tệp qua đối số, không giữ trạng thái ẩn theo phiên. Client báo `Files processed: 3`: ví dụ chỉ đếm số tên được gửi, không đọc các tệp đó. Trong `src/server.ts`, đổi scope bắt buộc từ `User.Read` thành `User.Write`, build và khởi động lại để thấy lỗi `403`. Xong thì khôi phục scope ban đầu và build lại.

## Khái niệm

JSON Web Token (JWT) chứa các claim như issuer và audience. HS256 ký token bằng khóa bí mật dùng chung. Scope là tên của một quyền. Bài này không phải máy chủ phân quyền OAuth.

## Xử lý sự cố

Nếu client hoặc script kiểm tra token báo `Run npm run generate first`, chạy `npm run generate` từ thư mục này để tạo `.env.token` rồi thử lại.

Nếu client nhận `401`, tạo token mới bằng đúng `JWT_SECRET` mà server đang dùng. Nếu kết nối bị từ chối, kiểm tra server có đang chạy không.

## Chạy kiểm thử hồi quy

Chạy `npm test` từ thư mục này để kiểm tra việc tạo token và ghi tệp token. Bộ kiểm chứng JavaScript dùng chung cũng chạy các bài này. Bài kiểm tra quyền POSIX được bỏ qua trên Windows và không kiểm chứng ACL của Windows.

## Tự kiểm tra

Chỉ chữ ký hợp lệ có đủ để được truy cập không? Không. Server còn kiểm tra các claim và scope bắt buộc của token.

## Tóm tắt

Server kiểm tra chữ ký, claim và scope bắt buộc của token.

## Học tiếp

Tiếp tục với [OAuth](../../../../05-AdvancedTopics/mcp-oauth2-demo/README.md).
