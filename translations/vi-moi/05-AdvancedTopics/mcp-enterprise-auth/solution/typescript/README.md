# Phân quyền trong doanh nghiệp – lời giải TypeScript

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bản TypeScript kiểm tra các yêu cầu cốt lõi của bài thực hành trong một tiến trình. Bên cấp token (issuer), đối tượng nhận (audience) và client ID đều giống [bản Python](../python/README.md) và chỉ dùng trên máy. Bài này tập trung vào cấp và kiểm tra token nên không cần kênh truyền MCP hay MCP SDK. Mỗi lần chạy, chương trình tạo khóa ký mới. Kho mã không chứa khóa.

<a id="prerequisites"></a>

## Chuẩn bị

Bạn cần Node.js 26.14.0. Không cần tài nguyên đám mây, tài khoản hay kết nối mạng.

## Chạy ví dụ

Chạy lệnh sau trong thư mục này.

```powershell
npm ci
npm run build
npm test
```

Kết quả mong đợi là `tests 13`, `pass 13` và `fail 0`. Dùng `npm start` để in bản tóm tắt từng kịch bản mà không hiển thị token.

## Các ca kiểm thử xác minh điều gì?

Cuối mỗi ca, mã trong `src/audit.ts` kiểm tra từng token được cấp hoặc chấp nhận và phát sinh ngoại lệ nếu luồng xử lý mở rộng quyền truy cập. Khi một luồng buộc phải dừng, chương trình cũng kiểm tra rằng không có phản hồi cấp token hay kết quả công cụ.

| Tiêu chí | Tên ca kiểm thử |
| --- | --- |
| Ba token trong trao đổi ID-JAG có ba đối tượng nhận riêng. MCP server từ chối ID-JAG. | `EMA ID-JAG exchange has three distinct audiences and the MCP server rejects the ID-JAG` |
| Token cấp qua client credentials không đại diện cho người dùng nên không thể gọi công cụ cần người dùng ủy quyền. | `a client credentials token carries no user subject and can't call a user-delegated tool` |
| Token sai đối tượng nhận bị từ chối. Token đúng đối tượng nhận được dùng làm đối chứng. | `rejects a token for another resource, and a correctly signed token with the wrong aud` |
| Nếu máy chủ phân quyền không công bố EMA, client chuyển sang luồng người dùng ủy quyền. | `falls back to standard user delegation when the AS doesn't advertise EMA` |
| Nếu bắt buộc dùng EMA hoặc không có phương án dự phòng, client dừng trước khi liên hệ IdP hay xin token. | `fails cleanly, with no IdP or token request, when EMA is required or there's no fallback` |
| Theo RFC 9207, client phải dừng trước khi xin token nếu `iss` không khớp. | `rejects an iss mismatch before any token request`, `compares iss as an exact string and allows no iss only when the AS doesn't advertise it` |
| Nếu máy chủ từ chối cấp refresh token, client xin cấp quyền lại với đúng các quyền cũ. | `handles a declined refresh token by re-authorizing with the same scopes` |
| Client không xin `offline_access` khi máy chủ không liệt kê quyền này. | `doesn't ask for offline_access when the AS doesn't list it` |
| Làm mới token không được bổ sung quyền. | `never lets a refresh add scopes` |
| Khi issuer có đường dẫn, client tạo và thử các URL siêu dữ liệu theo thứ tự SEP-2351. | `builds pathful metadata URLs in SEP-2351 order and tries them in that order` |
| Thông tin xác thực được lưu riêng theo issuer. | `keys credentials by issuer, so tenant 1 credentials never reach tenant 2` |
| Người dùng ủy quyền qua PKCE, có tham số `resource` và bước xin thêm quyền khi cần. | `user delegation steps up to notes:write and acts for Alice` |

Nếu bỏ phép so sánh `iss` trong hàm `checkAuthorizationResponse` ở `src/client.ts`, hai ca kiểm thử RFC 9207 sẽ thất bại.

## Những phần chỉ có trong bài Python

- Thử các thành phần xác thực của MCP Python SDK với dịch vụ mô phỏng.
- Đăng ký qua CIMD và DCR sau khi server chuyển sang tenant mới, gồm cả `application_type` của DCR.
- Bảng các trường hợp vi phạm quy định về claim trong ID-JAG và chính sách nhóm của IdP.
- Thử gửi header `Mcp-Method` hoặc `Mcp-Name` không khớp. Bản TypeScript có kiểm tra các header này ở máy chủ tài nguyên nhưng chưa có ca kiểm thử gửi giá trị sai.
- Đối chiếu bản ghi trao đổi và README với kết quả thực tế.
