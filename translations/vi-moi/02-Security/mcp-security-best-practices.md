# Thực hành bảo mật MCP tốt nhất

Bài học này dựa trên [đặc tả MCP 2026-07-28][mcp-spec].

[mcp-spec]: https://modelcontextprotocol.io/specification/2026-07-28/

**Trình độ:** tài liệu tham khảo từ trung cấp đến nâng cao. **Thời gian dự kiến:** 30 phút, chưa tính thiết lập.

**Chuẩn bị:** Học [bài Bảo mật](./README.md) trước. **JWT** là định dạng token chứa các thông tin khai báo (claim). Audience cho biết token dành cho dịch vụ nào, scope cho biết những thao tác được phép. Phần [thuật ngữ nâng cao](./README.md#terms-for-the-advanced-references) giải thích MRTR, PKCE và đăng ký client.

## Mục tiêu bài học

Đọc xong tài liệu này, bạn có thể:

- Phân biệt việc kiểm tra token, kiểm tra quyền sở hữu trạng thái và kiểm tra nội dung công cụ.
- Chọn những phần phù hợp trong danh sách kiểm tra khi rà soát một server.

## Chọn cách rà soát

Bắt đầu với bảo mật token, mã tham chiếu trạng thái, mối đe dọa đặc thù của AI và quyền truy cập (mục 1–4). Các mục 5–12 là thực hành tự chọn về vận hành và doanh nghiệp. Với mỗi biện pháp, hãy xác định thành phần nào thực thi nó và bạn sẽ xem bằng chứng gì. Chỉ có danh sách kiểm tra thì chưa làm server an toàn.

**Tự kiểm tra:** Nếu bên gọi xuất trình một token hợp lệ nhưng được cấp cho server khác, server này có nên chấp nhận không? Không. Token phải được cấp cho chính server này và đáp ứng các yêu cầu phân quyền, kể cả scope cần thiết.

> **Quan trọng:** Tài liệu này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/) và tài liệu chính thức [MCP Security Best Practices](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices).

Hãy làm theo [đặc tả phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [danh sách kiểm tra cho mô hình yêu cầu hiện hành](./README.md#secure-the-current-request-model). Dùng [ví dụ phân quyền chạy được](./samples/cimd-dcr-auth/README.md) để thực hành kiểm tra JWT trên từng yêu cầu và áp dụng scope theo từng thao tác.

## Ranh giới của giao thức hiện hành

MCP `2026-07-28` không lưu trạng thái: không có `initialize`, không có header phiên và không có luồng GET độc lập. Tìm hiểu tính năng bằng `server/discover` và gửi các trường `_meta` dành riêng trong mọi yêu cầu. Trên HTTP, lặp lại phiên bản, phương thức và tên thao tác trong `MCP-Protocol-Version`, `Mcp-Method` và `Mcp-Name`. Kiểm tra `Host` và cả `Origin` nếu có.

Kết quả luôn có `resultType`. Đặt thông tin lưu đệm phụ thuộc bên gọi ở chế độ riêng tư và kiểm tra quyền lại khi đọc từ bộ nhớ đệm. Thông tin bổ sung được thu thập qua MRTR, server không tự khởi tạo yêu cầu độc lập. Gắn `requestState` đã được bảo vệ tính toàn vẹn với bên gọi, thao tác ban đầu và thời hạn. Kiểm tra quyền lại khi client gửi lại, và chỉ cho dùng một lần khi cần.

## 🏔️ Thực hành bảo mật

Để có kinh nghiệm triển khai thực tế, chúng tôi gợi ý **[MCP Security Summit Workshop (Sherpa)](https://azure-samples.github.io/sherpa/)**, một hành trình có hướng dẫn về cách bảo vệ MCP server trên Azure. Workshop bao quát mọi rủi ro trong OWASP MCP Top 10 theo chu trình “có lỗ hổng → khai thác → sửa → kiểm chứng”.

Các thực hành trong tài liệu này phù hợp với **[OWASP MCP Azure Security Guide](https://microsoft.github.io/mcp-azure-security-guide/)**, nơi có hướng dẫn triển khai cụ thể trên Azure.

## Những thực hành thiết yếu khi triển khai MCP

MCP đặt ra những thách thức vượt ra ngoài bảo mật phần mềm truyền thống. Các thực hành dưới đây xử lý cả yêu cầu nền tảng lẫn mối đe dọa riêng của MCP: prompt injection, tool poisoning, chiếm dụng mã tham chiếu trạng thái, confused deputy và token passthrough.

### **Yêu cầu BẮT BUỘC**

**Những yêu cầu then chốt trong đặc tả MCP:**

> **MUST NOT:** MCP server **KHÔNG ĐƯỢC** chấp nhận token không được cấp riêng cho chính MCP server đó
>
> **MUST:** MCP server có triển khai phân quyền **PHẢI** kiểm tra MỌI yêu cầu đến
>
> **MUST NOT:** MCP server **KHÔNG ĐƯỢC** coi việc có mã tham chiếu trạng thái là đã xác thực
>
> **MUST:** MCP server làm proxy và dùng client ID cố định của bên thứ ba **PHẢI** xin đồng ý cho từng MCP client trước khi chuyển tiếp yêu cầu cấp quyền

---

## 1. **Bảo mật token và xác thực**

**Kiểm soát xác thực và phân quyền:**
   - **Rà soát kỹ việc phân quyền:** kiểm toán toàn diện logic phân quyền của MCP server để chỉ đúng người dùng và client mới truy cập được tài nguyên.
   - **Dùng nhà cung cấp danh tính bên ngoài:** dùng dịch vụ đã được kiểm chứng như Microsoft Entra ID thay vì tự viết cơ chế xác thực.
   - **Kiểm tra audience:** luôn xác nhận token được cấp riêng cho MCP server của bạn. Không bao giờ chấp nhận token do phía trước chuyển xuống.
   - **Vòng đời token hợp lý:** xoay vòng an toàn, có chính sách hết hạn và ngăn phát lại token.
   - **Tìm thông tin tài nguyên:** công bố siêu dữ liệu theo RFC 9728 và trả challenge có `resource_metadata`. Gửi `resource` theo RFC 8707 trong cả yêu cầu cấp quyền và yêu cầu lấy token.
   - **Gắn với issuer:** lưu thông tin đăng ký và token theo issuer, đăng ký lại khi chuyển sang máy chủ phân quyền mới.

**Lưu trữ token có bảo vệ:**
   - Dùng Azure Key Vault hoặc kho thông tin xác thực an toàn tương tự cho mọi thông tin bí mật.
   - Mã hóa token cả khi lưu trữ lẫn khi truyền.
   - Xoay vòng thông tin xác thực định kỳ và theo dõi truy cập trái phép.

## 2. **Bảo mật mã tham chiếu trạng thái và kênh truyền**

**Quản lý trạng thái ứng dụng an toàn:**

- **Mã không tiết lộ thông tin:** dùng mã an toàn, không đoán trước được cho trạng thái kéo dài qua nhiều yêu cầu.
- **Gắn với người dùng:** ở phía server, gắn mã với principal đã xác thực và từ chối khi người khác dùng lại.
- **Quản lý vòng đời:** đặt thời hạn và thu hồi mã để rút ngắn khoảng thời gian có thể bị lợi dụng.
- **Kiểm tra quyền từng yêu cầu:** không bao giờ coi mã tham chiếu là bằng chứng xác thực. Mọi yêu cầu có kèm mã đều phải được kiểm tra quyền.

**Bảo mật kênh truyền:**

- Bắt buộc dùng HTTPS cho kênh truyền HTTP từ xa trong môi trường vận hành thực tế.
- Với server stdio trên máy, dựa vào cách ly tiến trình và thông tin xác thực trong môi trường.
- Cấu hình TLS hiện đại, xoay vòng và kiểm tra chứng chỉ đúng cách.

## 3. **Phòng chống mối đe dọa đặc thù của AI** 🤖

**Chống prompt injection:**
   - **Microsoft Prompt Shields:** triển khai AI Prompt Shields để phát hiện và lọc chỉ dẫn độc hại.
   - **Kiểm tra đầu vào:** kiểm tra đối số và áp dụng phân quyền. Chỉ kiểm tra đầu vào không ngăn được mọi cuộc tấn công prompt injection hay confused deputy.
   - **Ranh giới nội dung:** coi kết quả công cụ, văn bản tài nguyên và siêu dữ liệu là dữ liệu không đáng tin cậy. Dấu phân cách và bộ phân loại không phải là cơ chế phân quyền.

**Chống tool poisoning:**
   - **Kiểm tra siêu dữ liệu công cụ:** xác minh tính toàn vẹn của định nghĩa công cụ và theo dõi thay đổi bất thường.
   - **Giám sát công cụ khi chạy:** theo dõi hành vi và cảnh báo khi có cách thực thi khác thường.
   - **Quy trình phê duyệt:** yêu cầu người dùng chấp thuận rõ ràng khi công cụ hoặc tính năng thay đổi.

## 4. **Kiểm soát truy cập và quyền hạn**

**Nguyên tắc đặc quyền tối thiểu:**
   - Chỉ cấp cho MCP server những quyền ít nhất đủ để hoạt động.
   - Dùng kiểm soát truy cập theo vai trò (RBAC) với quyền chi tiết.
   - Rà soát quyền định kỳ và giám sát liên tục để phát hiện leo thang đặc quyền.

**Kiểm soát quyền khi chạy:**
   - Đặt giới hạn tài nguyên để chống tấn công làm cạn kiệt tài nguyên.
   - Cách ly môi trường chạy công cụ bằng container.
   - Giới hạn phạm vi hệ thống tệp sau khi đã chuẩn hóa đường dẫn và phân giải liên kết tượng trưng (symlink). Đối số đường dẫn hay URI tài nguyên không cấp quyền truy cập.
   - Chỉ cấp quyền quản trị đúng lúc cần (just-in-time).

## 5. **An toàn nội dung và giám sát**

**Triển khai an toàn nội dung:**
   - **Tích hợp Azure Content Safety:** phát hiện nội dung gây hại, nỗ lực vượt rào (jailbreak) và vi phạm chính sách.
   - **Phân tích hành vi:** giám sát lúc chạy để phát hiện bất thường của MCP server và công cụ.
   - **Ghi nhật ký đầy đủ:** ghi mọi lần xác thực, gọi công cụ và sự kiện bảo mật vào nơi lưu trữ an toàn, chống sửa đổi.

**Giám sát liên tục:**
   - Cảnh báo theo thời gian thực khi có dấu hiệu đáng ngờ hoặc truy cập trái phép.
   - Tích hợp với SIEM để quản lý sự kiện bảo mật tập trung.
   - Kiểm toán bảo mật và kiểm thử xâm nhập hệ thống MCP định kỳ.

## 6. **Bảo mật chuỗi cung ứng**

**Xác minh thành phần:**
   - **Quét gói phụ thuộc:** tự động quét lỗ hổng cho mọi phụ thuộc phần mềm và thành phần AI.
   - **Xác minh nguồn gốc:** kiểm tra nguồn gốc, giấy phép và tính toàn vẹn của mô hình, nguồn dữ liệu và dịch vụ bên ngoài.
   - **Gói có chữ ký:** dùng gói được ký bằng mật mã và kiểm tra chữ ký trước khi triển khai.

**Pipeline phát triển an toàn:**
   - **GitHub Advanced Security:** quét thông tin bí mật, phân tích gói phụ thuộc và phân tích tĩnh bằng CodeQL.
   - **Bảo mật CI/CD:** đưa bước kiểm tra bảo mật vào xuyên suốt pipeline triển khai.
   - **Toàn vẹn của sản phẩm build:** xác minh bằng mật mã các sản phẩm và cấu hình được triển khai.

## 7. **Bảo mật OAuth và phòng chống confused deputy**

**Triển khai OAuth 2.1:**

- **PKCE:** dùng luồng authorization code với **S256**.
- **Đăng ký client:** ưu tiên Client ID Metadata Documents hoặc đăng ký trước. Dynamic Client Registration đã bị khuyến cáo ngừng dùng, chỉ dùng làm phương án dự phòng để tương thích.
- **Xin đồng ý rõ ràng:** MCP proxy dùng client ID cố định của bên thứ ba phải xin đồng ý cho từng MCP client trước khi chuyển tiếp yêu cầu cấp quyền.
- **Kiểm tra URI chuyển hướng:** yêu cầu URI chuyển hướng và client ID khớp chính xác.
- **Issuer trong phản hồi:** nếu có `iss` theo RFC 9207, so sánh chính xác với issuer đã kiểm tra và lưu trước khi chuyển hướng, kể cả khi server không công bố hỗ trợ. Nếu server có công bố mà phản hồi thiếu `iss`, hãy từ chối trước khi đổi mã.
- **SSRF khi tải CIMD và discovery:** kiểm tra danh tính trong siêu dữ liệu và URI chuyển hướng. Giới hạn truy cập ra ngoài, địa chỉ IP sau phân giải, chuyển hướng, thay đổi DNS, kích thước phản hồi và thời gian chờ. Đừng cho rằng URL HTTPS nào cũng an toàn để tải.

### Ghi chú về các tính năng cũ

[Roots, Sampling, Logging và DCR bị khuyến cáo ngừng dùng](https://modelcontextprotocol.io/specification/2026-07-28/deprecated), nhưng chưa bị loại khỏi phiên bản này. Nên dùng đối số đường dẫn rõ ràng kèm giới hạn phạm vi, gọi trực tiếp API của nhà cung cấp, dùng stderr/OpenTelemetry, và dùng CIMD hoặc đăng ký trước. Nếu vẫn giữ Logging của giao thức, đặt `io.modelcontextprotocol/logLevel` trong `_meta` của từng yêu cầu, không dùng một thiết lập mức nhật ký lâu dài.

**Bảo mật proxy:**

- Ngăn việc lợi dụng client ID cố định để vượt qua phân quyền.
- Có quy trình xin đồng ý đúng cách khi truy cập API bên thứ ba.
- Theo dõi dấu hiệu đánh cắp authorization code và truy cập API trái phép.

## 8. **Ứng phó sự cố và khôi phục**

**Khả năng phản ứng nhanh:**
   - **Phản ứng tự động:** tự động xoay vòng thông tin xác thực và khoanh vùng mối đe dọa.
   - **Quay lui:** trở lại nhanh cấu hình và thành phần đã biết là ổn định.
   - **Điều tra:** có dấu vết kiểm toán và nhật ký chi tiết để điều tra sự cố.

**Liên lạc và phối hợp:**
   - Quy trình báo cáo lên cấp trên rõ ràng khi có sự cố bảo mật.
   - Phối hợp với đội ứng phó sự cố của tổ chức.
   - Diễn tập sự cố bảo mật định kỳ, cả thực hành lẫn thảo luận tình huống.

## 9. **Tuân thủ và quản trị**

**Tuân thủ quy định:**
   - Bảo đảm hệ thống MCP đáp ứng yêu cầu của ngành (GDPR, HIPAA, SOC 2).
   - Phân loại dữ liệu và kiểm soát quyền riêng tư khi AI xử lý dữ liệu.
   - Duy trì tài liệu đầy đủ để phục vụ kiểm toán tuân thủ.

**Quản lý thay đổi:**
   - Có quy trình rà soát bảo mật chính thức cho mọi thay đổi của hệ thống MCP.
   - Quản lý phiên bản và phê duyệt thay đổi cấu hình.
   - Đánh giá tuân thủ và phân tích khoảng trống định kỳ.

## 10. **Biện pháp bảo mật nâng cao**

**Kiến trúc Zero Trust:**
   - **Không mặc định tin, luôn xác minh:** liên tục xác minh người dùng, thiết bị và kết nối.
   - **Phân đoạn chi tiết:** kiểm soát mạng ở mức nhỏ để cô lập từng thành phần MCP.
   - **Truy cập có điều kiện:** quyền truy cập dựa trên rủi ro, thay đổi theo bối cảnh và hành vi.

**Bảo vệ ứng dụng khi chạy:**
   - **Runtime Application Self-Protection (RASP):** dùng kỹ thuật RASP để phát hiện mối đe dọa theo thời gian thực.
   - **Giám sát hiệu năng ứng dụng:** theo dõi bất thường về hiệu năng có thể là dấu hiệu tấn công.
   - **Chính sách bảo mật động:** điều chỉnh chính sách theo tình hình mối đe dọa.

## 11. **Tích hợp hệ sinh thái bảo mật của Microsoft**

**Bộ giải pháp bảo mật của Microsoft:**
   - **Microsoft Defender for Cloud:** quản lý tình trạng bảo mật đám mây cho hệ thống MCP
   - **Azure Sentinel:** SIEM và SOAR trên đám mây để phát hiện mối đe dọa nâng cao
   - **Microsoft Purview:** quản trị dữ liệu và tuân thủ cho quy trình và nguồn dữ liệu AI

**Quản lý danh tính và truy cập:**
   - **Microsoft Entra ID:** quản lý danh tính doanh nghiệp với chính sách truy cập có điều kiện
   - **Privileged Identity Management (PIM):** cấp quyền quản trị đúng lúc và có quy trình phê duyệt
   - **Identity Protection:** truy cập có điều kiện dựa trên rủi ro và phản ứng tự động với mối đe dọa

## 12. **Không ngừng cải thiện bảo mật**

**Luôn cập nhật:**
   - **Theo dõi đặc tả:** thường xuyên xem các bản cập nhật đặc tả MCP và thay đổi trong hướng dẫn bảo mật.
   - **Thông tin về mối đe dọa:** tích hợp nguồn tin về mối đe dọa AI và các dấu hiệu xâm nhập.
   - **Tham gia cộng đồng:** tích cực tham gia cộng đồng bảo mật MCP và các chương trình công bố lỗ hổng.

**Bảo mật thích ứng:**
   - **Học máy cho bảo mật:** dùng phát hiện bất thường dựa trên học máy để nhận ra kiểu tấn công mới.
   - **Phân tích dự báo:** dùng mô hình dự báo để chủ động phát hiện mối đe dọa.
   - **Tự động hóa bảo mật:** tự động cập nhật chính sách theo thông tin về mối đe dọa và thay đổi của đặc tả.

---

## **Tài liệu bảo mật quan trọng**

### **Tài liệu MCP chính thức**
- [Đặc tả MCP (2026-07-28)](https://modelcontextprotocol.io/specification/2026-07-28/)
- [MCP Security Best Practices](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices)
- [Đặc tả phân quyền MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)

### **Tài liệu bảo mật MCP của OWASP**
- [OWASP MCP Azure Security Guide](https://microsoft.github.io/mcp-azure-security-guide/) – OWASP MCP Top 10 kèm cách triển khai trên Azure
- [OWASP MCP Top 10](https://owasp.org/www-project-mcp-top-10/) – danh sách rủi ro bảo mật MCP chính thức của OWASP
- [MCP Security Summit Workshop (Sherpa)](https://azure-samples.github.io/sherpa/) – thực hành bảo mật MCP trên Azure

### **Giải pháp bảo mật của Microsoft**
- [Microsoft Prompt Shields](https://learn.microsoft.com/azure/ai-services/content-safety/concepts/jailbreak-detection)
- [Azure Content Safety](https://learn.microsoft.com/azure/ai-services/content-safety/)
- [Bảo mật với Microsoft Entra ID](https://learn.microsoft.com/entra/identity-platform/secure-least-privileged-access)
- [GitHub Advanced Security](https://github.com/security/advanced-security)

### **Tiêu chuẩn bảo mật**
- [Thực hành bảo mật OAuth 2.0 tốt nhất (RFC 9700)](https://datatracker.ietf.org/doc/html/rfc9700)
- [OWASP Top 10 cho mô hình ngôn ngữ lớn](https://genai.owasp.org/)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)

### **Hướng dẫn triển khai**
- [Azure API Management làm cổng xác thực MCP](https://techcommunity.microsoft.com/blog/integrationsonazureblog/azure-api-management-your-auth-gateway-for-mcp-servers/4402690)
- [Microsoft Entra ID với MCP server](https://den.dev/blog/mcp-server-auth-entra-id-session/)

---

> **Lưu ý bảo mật:** Thực hành bảo mật MCP thay đổi nhanh. Trước khi triển khai, luôn đối chiếu với [đặc tả MCP](https://modelcontextprotocol.io/specification/2026-07-28/) và [tài liệu bảo mật chính thức](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices) mới nhất.

## Điều cần nhớ

Kiểm tra token, quyết định quyền truy cập, kiểm tra quyền sở hữu trạng thái và kiểm tra nội dung bảo vệ những ranh giới khác nhau. Không biện pháp nào thay thế được biện pháp khác.

## Học tiếp

- Bài trước: [Tra cứu nhanh về bảo mật](./mcp-best-practices.md)
- Tự chọn tiếp theo: [Các biện pháp kiểm soát bảo mật MCP](./mcp-security-controls.md)
- Quay lại: [Tổng quan module Bảo mật](./README.md)
- Tiếp tục lộ trình chính: [Xác thực đơn giản](../03-GettingStarted/11-simple-auth/README.md)
