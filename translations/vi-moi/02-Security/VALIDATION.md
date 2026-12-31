# Mô-đun 02 bằng chứng di chuyển

Quan sát trên **Ngày 3 tháng 12 năm 2026 (UTC)**. Báo cáo này bao gồm các bài học Mô-đun Tiếng Anh 02 và `samples/cimd-dcr-auth`, không phải toàn bộ chương trình học. Việc di chuyển được xây dựng trên bản cập nhật phụ thuộc riêng biệt trong
[#1278](https://github.com/microsoft/mcp-for-beginners/pull/1278). Nó không hợp nhất, sửa đổi hay thay thế yêu cầu kéo đó.

## Mục tiêu và xuất xứ

- Protocol: [MCP `2026-07-28`][spec], bản sửa đổi ổn định chính thức mới nhất được quan sát vào ngày xác nhận.
- Môi trường chạy: Node.js **26.14.0**, npm **11.21.3**.
- SDK TypeScript chính thức: server/client/core **2.4.0**, Bộ chuyển đổi nút
  **2.1.2**, bộ chuyển đổi **2.0.2**.
- Inspector: **2.17.0**, được xây dựng từ nguồn phát hành chính thức tại commit `2069a1a4d8c777360621f4c90c04017012bd5fae`. `--version` của CLI đã xây dựng trả về `2.17.0`.

Mẫu sau các khai báo SDK đã được xác minh và các nguồn ngược này:

- `modelcontextprotocol/typescript-sdk@v2.4.0:packages/server/src/server/createMcpHandler.ts` ([nhà server hiện đại][factory]).
- `modelcontextprotocol/typescript-sdk@v2.4.0:packages/server/src/server/mcp.ts` ([thách thức về đăng ký và phạm vi nguyên thủy][primitives]).
- `modelcontextprotocol/typescript-sdk@v2.4.0:packages/client/src/client/auth.ts` ([Hoà nhạc OAuth và ràng buộc người phát hành][oauth]).

Đây là các tham chiếu nguồn, không phải tuyên bố rằng mẫu khóa học được sao chép từ một mẫu ngược dòng. Các kiểm tra khóa học là mã tích hợp gốc.

## Kết quả lệnh gốc

Chạy từ `02-Security/samples/cimd-dcr-auth` với môi trường chạy ở trên:

```text
npm ci --no-audit --no-fund
npm run build
npm test
npm run test:inspector
npm audit --json
```

| Kiểm tra | Kết quả quan sát được |
| --- | --- |
| Làm sạch cài đặt tệp khóa | Chuyển |
| Xây dựng chặt chẽ TypeScript | Chuyển |
| Kiểm thử tự nhiên | 21 đã vượt qua, bao gồm cả 12 bài kiểm thử ban đầu |
| Tích hợp CLI Inspector Thực tế | 1 đã qua: liệt kê công cụ, gọi cả hai công cụ |
| Kiểm tra npm tự nhiên trước đó | Thoát 0; kết quả không được trả về |
| Làm mới kiểm tra cuối cùng | UNVERIFIED: HTTP 429; lỗi TLS đăng ký trực tiếp |

`test:inspector` cần thiết `INSPECTOR_CLI` đặt tên cho điểm vào CLI 2.17.0 đã cài đặt hoặc được xây dựng nguồn. Nó chạy tệp đó với cùng một trình thực thi nút (Node) như trình chạy thử. Nó không cài đặt Inspector toàn cục hay sử dụng thông tin xác thực OAuth đã lưu của người khác.

Đồ tạo tác npm của Inspector không được xác thực: sổ đăng ký đã cấu hình không cung cấp đồ tạo tác 2.17.0 trong khi chuẩn bị kiểm toán. Thực hiện thành công ở đây là bằng chứng cho **xây dựng nguồn** chính thức, không phải bằng chứng cho thấy `npx` giải quyết phát hành trong mọi sổ đăng ký.

Việc làm mới tư vấn cuối cùng đối với sổ đăng ký đã cấu hình đã trả về HTTP `429 Too Many Requests`. Một yêu cầu riêng cho `registry.npmjs.org` đã thất bại trong bắt tay TLS của nó; việc thẩm tra TLS không bị tắt. Một kiểm tra thành công trước đó đã trả về kết quả không, nhưng không phải việc làm mới thất bại là kiểm tra sạch.

## Bài kiểm tra gì

Server tài nguyên dùng cùng một nhà máy ứng dụng và bộ thẩm tra JWT trong các thử và khi khởi động bình thường. Không có cách vượt qua xác thực sản xuất. Nhà phát hành bị cô lập chỉ tồn tại dưới `test/` và tạo ra các khoá ký mới cho mỗi lần cố định.

- HTTP `server/discover`, `tools/list` và cả hai hoạt động `tools/call` thực tế; yêu cầu siêu dữ liệu và các tiêu đề được phản chiếu.
- `resultType: "complete"`, gợi ý bộ nhớ cache discovery/list riêng, phiên bản `-32022` không được hỗ trợ, từ chối khởi tạo kế thừa, và `405` cho các thao tác kiểu phiên GET/DELETE.
- Xác minh JWT, ủy quyền thiếu và dị hình, hết hạn, nhà phát hành, đối tượng, nhận dạng client, phạm vi, Hành vi của Host và Origin.
- `403 insufficient_scope` với một thách thức phạm vi có thể phát hiện trước khi `greet` chạy; `registration-info` vẫn có sẵn cho các lời gọi đã được xác minh.
- Trao đổi mã ủy quyền SDK S256 chính thức với chỉ báo tài nguyên. Người phát hành kiểm thử liên kết mã với thách thức, client, URI chuyển hướng và tài nguyên của nó, rồi phát hành một JWT thực được chấp nhận bởi server tài nguyên.
- Tổ chức cấp phát RFC 9207 kiểm tra trước khi trao đổi, so sánh tổ chức cấp phát chính xác và đăng ký khóa phát hành khi chọn server ủy quyền khác.
- Tương thích DCR request/response, hình dạng CIMD identifier/document và bảo tồn các lỗi dịch vụ là lỗi thay vì xác thực thành công hoặc dự phòng mã người dùng không hợp lệ.

Mẫu này không quảng cáo tài nguyên, prompt, đăng ký, xử lý trạng thái ứng dụng, hoặc tương tác MRTR. Yêu cầu bảo mật của chúng được giải thích trong bài học, không được trình bày dưới dạng phạm vi kiểm thử đã thực hiện.

## Tài liệu và giới hạn phạm vi

Tất cả sáu bài học bảo mật tiếng Anh và README mẫu xác định bản sửa đổi mục tiêu và các nguồn authorization/security hiện tại. Các bản dịch và hình ảnh đã dịch được cung cấp cũng được bao gồm. Các bản dịch hoặc hình ảnh đã dịch không thay đổi; quy trình dịch phải tái tạo chúng từ các nguồn tiếng Anh này.

Nguồn dịch thuật, liên quan đến `02-Security/`:

- `README.md`
- `mcp-best-practices.md`
- `mcp-security-best-practices.md`
- `mcp-security-controls.md`
- `azure-content-safety.md`
- `azure-content-safety-implementation.md`
- `samples/cimd-dcr-auth/README.md`
- `VALIDATION.md`

Xơ Markdown đã được đánh dấu chuẩn vẫn là **gặp lỗi** trên định dạng hiện có:
659 kết quả so với 666 trên cơ sở bảo mật không thay đổi, trong bảy tài liệu ban đầu. Một so sánh riêng không bao gồm chiều dài dòng sẽ tìm thấy 272 kết quả so với 278. Việc di chuyển không đòi hỏi kết quả xơ sạch hoặc loại bỏ các quy tắc xơ rộng kho mã.

Kiểm tra liên kết Markdown đã được kiểm tra đã giải quyết tất cả 37 liên kết tệp cục bộ và kiểm tra neo mô hình yêu cầu mới. Trong số 77 URL bên ngoài khác nhau, 75 đã trả lời thành công. Trang ISO 27001 trả về HTTP 403, và bài viết Quản lý API của Microsoft Tech Community đã liên kết trả về HT TP 400; cả hai đều là
**chưa xác thực**, không được xác nhận bị hỏng hay được tính là đã qua. Liên kết HTML thô, URL bên trong khối mã, và các neo không liên quan không phải là một phần của việc kiểm tra này.

Các kiểm thử OAuth mô phỏng sự đồng ý và chuyển hướng với một nhà phát hành vòng lặp. Chúng không phải là một kiểm thử identity-provider/browser thực sự. Lưu trữ và tìm kiếm CIMD HTTPS công cộng, sự đồng ý của người dùng thực, cài đặt bảng điều khiển nhà cung cấp, chính sách thẻ làm tươi, triển khai đám mây, và thực thi SSRF/egress sản xuất vẫn là **chưa xác thực**. Sử dụng một nhà cung cấp ủy quyền duy trì và áp dụng [sự ủy quyền hiện thời][auth] và [hướng dẫn bảo mật][security] trước khi triển khai.

Kiểm tra phụ thuộc là kết quả quản lý gói thời điểm, không phải giải phóng mặt bằng bảo mật, giải pháp cảnh báo GitHub, hoặc kiểm tra hành vi của mọi công cụ. Các bản ghi cảnh báo thô và dữ liệu kiểm tra riêng không được bao gồm trong báo cáo công khai này.

[spec]: https://modelcontextprotocol.io/specification/2026-07-28/
[auth]: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
[security]: https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices
[factory]: https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/packages/server/src/server/createMcpHandler.ts
[primitives]: https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/packages/server/src/server/mcp.ts
[oauth]: https://github.com/modelcontextprotocol/typescript-sdk/blob/v2.4.0/packages/client/src/client/auth.ts
