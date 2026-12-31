# Tra cứu nhanh về bảo mật MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28][mcp-spec].

[mcp-spec]: https://modelcontextprotocol.io/specification/2026-07-28/

**Trình độ:** tài liệu tham khảo trung cấp. **Thời gian dự kiến:** 30 phút, chưa tính thiết lập.

**Chuẩn bị:** Học [bài Bảo mật](./README.md) trước. **Audience** của token cho biết token dành cho dịch vụ nào, **scope** là tên của thao tác được phép. Xem [thuật ngữ nâng cao](./README.md#terms-for-the-advanced-references) về OAuth và mô hình yêu cầu.

## Mục tiêu bài học

Đọc xong tài liệu này, bạn có thể:

- Xác định các bước kiểm tra về xác thực, phân quyền và xử lý đầu vào cho một công cụ.
- Giải thích vì sao mã tham chiếu trạng thái hay bộ lọc nội dung không cấp quyền.

## Cách dùng tài liệu này

Trong lần rà soát đầu tiên, hãy tập trung vào các biện pháp bắt buộc, kiểm tra đầu vào, xác thực và trạng thái ứng dụng. Các phần còn lại là gợi ý tự chọn cho hệ thống phức tạp hơn, không phải danh sách sản phẩm bạn bắt buộc phải cài. Ví dụ, nếu một công cụ đọc tệp, hãy kiểm tra xem bên gọi có được đọc tệp đó không và đường dẫn sau khi phân giải có còn nằm trong thư mục cho phép không.

**Tự kiểm tra:** Một mã tham chiếu tệp khó đoán có đủ để cho phép đọc tệp không? Không. Ở mỗi yêu cầu, phải xác minh bên gọi và quyền của họ với đúng tệp đó. Muốn rà soát sâu hơn, dùng [tài liệu về các biện pháp kiểm soát](./mcp-security-controls.md).

Tài liệu này tổng hợp các thực hành bảo mật thiết yếu khi triển khai hệ thống MCP, dựa trên **đặc tả MCP 2026-07-28** và tiêu chuẩn hiện hành của ngành. Nội dung bao gồm cả vấn đề bảo mật truyền thống lẫn mối đe dọa AI đặc thù của MCP.

Hãy lấy [đặc tả MCP `2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28/), [các yêu cầu phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [hướng dẫn bảo mật chính thức](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices) làm căn cứ về yêu cầu của giao thức.

## Mô hình yêu cầu hiện hành

Trong `_meta` của mọi yêu cầu, gửi phiên bản giao thức, thông tin nhận diện client và khả năng của client. Với HTTP còn cần `MCP-Protocol-Version`, `Mcp-Method` và thêm `Mcp-Name` cho thao tác có tên. Dùng `server/discover`, vì không có bước bắt tay hay phiên ở tầng giao thức. Kiểm tra Host và Origin trước khi chuyển yêu cầu đi xử lý. Dùng `resultType`, và đặt thông tin lưu đệm ở chế độ riêng tư với dữ liệu phụ thuộc bên gọi.

Dùng MRTR khi cần thêm thông tin, kiểm tra quyền lại ở mỗi lần gửi lại và gắn `requestState` đã được bảo vệ với principal, thao tác và thời hạn. Coi kết quả công cụ và văn bản tài nguyên là dữ liệu không đáng tin cậy. Với trạng thái ứng dụng, dùng đối số rõ ràng và mã tham chiếu gắn với principal, không dựa vào kết nối. Xem [danh sách kiểm tra đầy đủ về mô hình yêu cầu](./README.md#secure-the-current-request-model) và [ví dụ phân quyền](./samples/cimd-dcr-auth/README.md).

## Yêu cầu bảo mật then chốt

### Các biện pháp bắt buộc (mức MUST)

1. **Kiểm tra token:** MCP server **KHÔNG ĐƯỢC** (MUST NOT) chấp nhận token không được cấp riêng cho chính nó
2. **Kiểm tra quyền:** MCP server có triển khai phân quyền **PHẢI** (MUST) kiểm tra MỌI yêu cầu đến
3. **Sự đồng ý của người dùng:** MCP server làm proxy và dùng client ID cố định của bên thứ ba **PHẢI** (MUST) xin đồng ý rõ ràng cho từng MCP client trước khi chuyển tiếp luồng cấp quyền
4. **Bảo mật mã tham chiếu trạng thái:** MCP server **KHÔNG ĐƯỢC** (MUST NOT) coi việc có mã tham chiếu là đã xác thực và **PHẢI** (MUST) kiểm tra quyền cho mọi yêu cầu dùng mã

## Thực hành bảo mật cốt lõi

### 1. Kiểm tra và làm sạch dữ liệu đầu vào
- **Kiểm tra đầu vào:** kiểm tra đối số công cụ theo lược đồ và quy tắc nghiệp vụ. Coi nội dung lấy về là không đáng tin cậy. Chỉ kiểm tra đầu vào không ngăn được mọi prompt injection.
- **Áp dụng lược đồ tham số:** kiểm tra nghiêm ngặt theo JSON Schema mọi tham số công cụ và đầu vào API.
- **Lọc nội dung:** khi phù hợp, dùng công cụ phát hiện như Microsoft Prompt Shields và Azure Content Safety. Kết quả đạt không bảo đảm nội dung an toàn.
- **Làm sạch đầu ra:** kiểm tra và làm sạch mọi đầu ra của mô hình trước khi hiển thị cho người dùng hoặc chuyển sang hệ thống khác.

### 2. Xác thực và phân quyền
- **Nhà cung cấp danh tính bên ngoài:** giao việc xác thực cho dịch vụ đã được kiểm chứng (Microsoft Entra ID, các nhà cung cấp OAuth 2.1) thay vì tự viết.
- **Đăng ký client:** ưu tiên Client ID Metadata Documents hoặc đăng ký trước. Dynamic Client Registration đã bị khuyến cáo ngừng dùng, chỉ giữ để tương thích.
- **OAuth discovery:** công bố siêu dữ liệu tài nguyên theo RFC 9728 và trả challenge có `resource_metadata`. Gửi `resource` theo RFC 8707 trong cả yêu cầu cấp quyền và yêu cầu lấy token.
- **PKCE và kiểm tra phản hồi:** dùng S256. Nếu có `iss` theo RFC 9207, so sánh chính xác trước khi đổi token, kể cả khi server không công bố hỗ trợ. Từ chối nếu thiếu `iss` trong khi server có công bố.
- **Thông tin xác thực theo issuer:** gắn thông tin đăng ký và token với issuer, đăng ký lại khi đổi máy chủ phân quyền.
- **Tải siêu dữ liệu:** kiểm tra danh tính và URI chuyển hướng trong CIMD, chống SSRF bằng cách kiểm tra địa chỉ sau phân giải, chuyển hướng, thay đổi DNS, kích thước và thời gian chờ.
- **Quyền chi tiết:** cấp quyền theo từng công cụ, theo nguyên tắc đặc quyền tối thiểu.
- **Quản lý vòng đời token:** dùng access token ngắn hạn, xoay vòng an toàn và kiểm tra đúng audience.
- **Xác thực đa yếu tố:** bắt buộc MFA khi con người truy cập với quyền quản trị. Với dịch vụ tự động, dùng loại thông tin xác thực không cần tương tác phù hợp.

### 3. Giao thức liên lạc an toàn
- **Bảo mật kênh truyền:** dùng HTTPS có kiểm tra chứng chỉ cho MCP qua HTTP từ xa. Với server stdio trên máy, dựa vào cách ly tiến trình và thông tin xác thực trong môi trường.
- **Mã hóa đầu cuối:** thêm lớp mã hóa cho dữ liệu rất nhạy cảm, cả khi truyền lẫn khi lưu trữ.
- **Quản lý chứng chỉ:** quản lý vòng đời chứng chỉ đúng cách và tự động gia hạn.
- **Bắt buộc phiên bản giao thức:** dùng MCP `2026-07-28`, gửi siêu dữ liệu phiên bản trong mọi yêu cầu và từ chối phiên bản không được hỗ trợ.

### 4. Giới hạn tần suất và bảo vệ tài nguyên
- **Giới hạn nhiều lớp:** giới hạn theo người dùng, thông tin xác thực, thao tác, công cụ và tài nguyên để chống lạm dụng.
- **Giới hạn thích ứng:** dùng học máy để điều chỉnh giới hạn theo cách sử dụng và dấu hiệu đe dọa.
- **Quản lý hạn ngạch:** đặt giới hạn hợp lý cho tài nguyên tính toán, bộ nhớ và thời gian chạy.
- **Chống DDoS:** triển khai hệ thống chống DDoS và phân tích lưu lượng.

### 5. Ghi nhật ký và giám sát
- **Nhật ký kiểm toán có cấu trúc:** ghi chi tiết và dễ tìm kiếm mọi thao tác MCP, lần chạy công cụ và sự kiện bảo mật.
- **Giám sát thời gian thực:** dùng SIEM có phát hiện bất thường bằng AI cho hệ thống MCP.
- **Tôn trọng quyền riêng tư:** ghi sự kiện bảo mật nhưng vẫn tuân thủ yêu cầu và quy định về dữ liệu cá nhân.
- **Gắn với ứng phó sự cố:** nối hệ thống nhật ký với quy trình ứng phó tự động.

### 6. Lưu trữ an toàn
- **Mô-đun bảo mật phần cứng:** dùng kho khóa có HSM (Azure Key Vault, AWS CloudHSM) cho các thao tác mật mã quan trọng.
- **Quản lý khóa mã hóa:** xoay vòng, tách biệt và kiểm soát truy cập khóa đúng cách.
- **Quản lý thông tin bí mật:** lưu mọi API key, token và thông tin xác thực trong hệ thống chuyên dụng.
- **Phân loại dữ liệu:** phân loại theo mức nhạy cảm và áp dụng biện pháp bảo vệ tương ứng.

### 7. Quản lý token nâng cao
- **Ngăn token passthrough:** cấm rõ ràng việc chuyển tiếp token vì nó bỏ qua các biện pháp bảo mật.
- **Kiểm tra audience:** luôn xác nhận audience của token khớp với định danh của MCP server.
- **Phân quyền theo claim:** phân quyền chi tiết dựa trên claim trong token và thuộc tính người dùng.
- **Ràng buộc token:** kiểm tra token hướng đến đúng tài nguyên MCP, và ở phía server gắn mã tham chiếu trạng thái với principal đã xác thực.

### 8. Trạng thái ứng dụng an toàn

- **Mã tham chiếu sinh bằng mật mã:** tạo mã không tiết lộ thông tin, không đoán trước được cho trạng thái kéo dài qua nhiều yêu cầu.
- **Gắn với người dùng:** ở phía server, gắn mỗi mã với principal đã xác thực. Không tin user ID do client gửi lên.
- **Kiểm soát vòng đời:** đặt thời hạn, thu hồi mã và quy định cách bên gọi xử lý khi trạng thái đã cũ.
- **Kiểm tra quyền từng yêu cầu:** kiểm tra lại quyền mỗi khi nhận được mã. Mã chỉ là một cái tên, không phải thông tin xác thực.

### 9. Biện pháp bảo mật riêng cho AI
- **Chống prompt injection:** triển khai Microsoft Prompt Shields với spotlighting, dấu phân cách và đánh dấu dữ liệu.
- **Chống tool poisoning:** kiểm tra siêu dữ liệu công cụ, theo dõi thay đổi và xác minh tính toàn vẹn.
- **Kiểm tra đầu ra của mô hình:** quét để phát hiện rò rỉ dữ liệu, nội dung gây hại hoặc vi phạm chính sách bảo mật.
- **Bảo vệ cửa sổ ngữ cảnh:** ngăn việc đầu độc và thao túng cửa sổ ngữ cảnh.

### 10. An toàn khi chạy công cụ
- **Chạy trong sandbox:** chạy công cụ trong container cách ly, có giới hạn tài nguyên.
- **Giới hạn hệ thống tệp:** chuẩn hóa đường dẫn và phân giải symlink trước khi kiểm tra thư mục cho phép. Tham số đường dẫn hay URI tài nguyên không phải là quyền truy cập.
- **Tách biệt đặc quyền:** chạy công cụ với quyền tối thiểu và tài khoản dịch vụ riêng.
- **Cô lập mạng:** phân đoạn mạng cho môi trường chạy công cụ.
- **Giám sát việc thực thi:** theo dõi hành vi bất thường, mức dùng tài nguyên và vi phạm bảo mật.

### 11. Kiểm chứng bảo mật liên tục
- **Kiểm thử bảo mật tự động:** đưa kiểm thử bảo mật vào pipeline CI/CD bằng công cụ như GitHub Advanced Security.
- **Quản lý lỗ hổng:** quét định kỳ mọi phụ thuộc, gồm cả mô hình AI và dịch vụ bên ngoài.
- **Kiểm thử xâm nhập:** định kỳ đánh giá bảo mật nhắm riêng vào hệ thống MCP.
- **Rà soát mã:** bắt buộc rà soát bảo mật cho mọi thay đổi mã liên quan đến MCP.

### 12. Bảo mật chuỗi cung ứng cho AI
- **Xác minh thành phần:** kiểm tra nguồn gốc, tính toàn vẹn và độ an toàn của mọi thành phần AI (mô hình, embedding, API).
- **Quản lý phụ thuộc:** duy trì danh mục cập nhật mọi phụ thuộc phần mềm và AI, kèm theo dõi lỗ hổng.
- **Nguồn tin cậy:** chỉ dùng mô hình, thư viện và công cụ AI từ nguồn đã xác minh.
- **Giám sát chuỗi cung ứng:** liên tục theo dõi dấu hiệu xâm nhập ở nhà cung cấp dịch vụ AI và kho mô hình.

## Mô hình bảo mật nâng cao

### Ghi chú về các tính năng cũ

[Roots, Sampling, Logging và DCR bị khuyến cáo ngừng dùng, nhưng chưa bị loại bỏ](https://modelcontextprotocol.io/specification/2026-07-28/deprecated). Nên dùng đối số rõ ràng, gọi trực tiếp API của nhà cung cấp LLM, stderr/OpenTelemetry, và CIMD hoặc đăng ký trước. Nếu vẫn giữ Logging của giao thức, dùng `_meta["io.modelcontextprotocol/logLevel"]` theo từng yêu cầu, không dùng `logging/setLevel`.

### Kiến trúc Zero Trust cho MCP
- **Không mặc định tin, luôn xác minh:** liên tục xác minh mọi thành phần tham gia MCP.
- **Phân đoạn chi tiết:** cô lập các thành phần MCP bằng kiểm soát mạng và danh tính ở mức nhỏ.
- **Truy cập có điều kiện:** quyền truy cập dựa trên rủi ro, thay đổi theo bối cảnh và hành vi.
- **Đánh giá rủi ro liên tục:** điều chỉnh mức bảo vệ theo các dấu hiệu đe dọa hiện tại.

### Triển khai AI bảo vệ quyền riêng tư
- **Tối thiểu hóa dữ liệu:** chỉ để lộ dữ liệu ít nhất cần cho mỗi thao tác MCP.
- **Differential privacy:** áp dụng kỹ thuật bảo vệ quyền riêng tư khi xử lý dữ liệu nhạy cảm.
- **Mã hóa đồng cấu (homomorphic encryption):** cho phép tính toán an toàn ngay trên dữ liệu đã mã hóa.
- **Học liên kết (federated learning):** huấn luyện phân tán để dữ liệu ở nguyên nơi lưu trữ và được giữ riêng tư.

### Ứng phó sự cố cho hệ thống AI
- **Quy trình riêng cho AI:** xây dựng quy trình ứng phó phù hợp với mối đe dọa của AI và MCP.
- **Phản ứng tự động:** tự động khoanh vùng và khắc phục các sự cố bảo mật AI thường gặp.
- **Khả năng điều tra:** luôn sẵn sàng điều tra khi hệ thống AI bị xâm nhập hoặc dữ liệu bị lộ.
- **Quy trình khôi phục:** có quy trình khôi phục sau khi mô hình bị đầu độc, bị prompt injection hoặc dịch vụ bị xâm nhập.

## Tài liệu triển khai và tiêu chuẩn

### 🏔️ Thực hành bảo mật
- **[MCP Security Summit Workshop (Sherpa)](https://azure-samples.github.io/sherpa/)** – workshop thực hành bảo vệ MCP server trên Azure
- **[OWASP MCP Azure Security Guide](https://microsoft.github.io/mcp-azure-security-guide/)** – kiến trúc tham chiếu và hướng dẫn triển khai OWASP MCP Top 10

### Tài liệu MCP chính thức
- [Đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/) – đặc tả giao thức hiện hành
- [MCP Security Best Practices](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices) – hướng dẫn bảo mật chính thức
- [Đặc tả phân quyền MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) – các mô hình phân quyền qua HTTP
- [Kênh truyền MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/) – yêu cầu đối với kênh truyền

### Giải pháp bảo mật của Microsoft
- [Microsoft Prompt Shields](https://learn.microsoft.com/azure/ai-services/content-safety/concepts/jailbreak-detection) – bảo vệ nâng cao trước prompt injection
- [Azure Content Safety](https://learn.microsoft.com/azure/ai-services/content-safety/) – lọc nội dung AI toàn diện
- [Microsoft Entra ID](https://learn.microsoft.com/entra/identity-platform/v2-oauth2-auth-code-flow) – quản lý danh tính và truy cập doanh nghiệp
- [Azure Key Vault](https://learn.microsoft.com/azure/key-vault/general/basic-concepts) – quản lý an toàn thông tin bí mật và thông tin xác thực
- [GitHub Advanced Security](https://github.com/security/advanced-security) – quét bảo mật mã nguồn và chuỗi cung ứng

### Tiêu chuẩn và khung bảo mật
- [Thực hành bảo mật OAuth 2.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics) – hướng dẫn bảo mật OAuth hiện hành
- [OWASP Top 10](https://owasp.org/www-project-top-ten/) – rủi ro bảo mật ứng dụng web
- [OWASP Top 10 cho LLM](https://genai.owasp.org/download/43299/?tmstv=1731900559) – rủi ro bảo mật đặc thù của AI
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) – khung quản lý rủi ro AI toàn diện
- [ISO 27001:2022](https://www.iso.org/standard/27001) – hệ thống quản lý an toàn thông tin

### Hướng dẫn triển khai
- [Azure API Management làm cổng xác thực MCP](https://techcommunity.microsoft.com/blog/integrationsonazureblog/azure-api-management-your-auth-gateway-for-mcp-servers/4402690) – mô hình xác thực doanh nghiệp
- [Microsoft Entra ID với MCP server](https://den.dev/blog/mcp-server-auth-entra-id-session/) – tích hợp nhà cung cấp danh tính
- [Triển khai lưu trữ token an toàn](https://youtu.be/uRdX37EcCwg?si=6fSChs1G4glwXRy2) – thực hành quản lý token
- [Confidential AI](https://learn.microsoft.com/azure/confidential-computing/confidential-ai) – bảo vệ dữ liệu và mô hình khi đang sử dụng bằng điện toán bảo mật

### Tài liệu bảo mật nâng cao
- [Microsoft Security Development Lifecycle](https://www.microsoft.com/sdl) – quy trình phát triển an toàn
- [Hướng dẫn AI Red Team](https://learn.microsoft.com/security/ai-red-team/) – kiểm thử bảo mật riêng cho AI
- [Mô hình hóa mối đe dọa cho hệ thống AI](https://learn.microsoft.com/en-us/security/engineering/threat-modeling-aiml) – phương pháp mô hình hóa mối đe dọa AI
- [Kỹ thuật bảo vệ quyền riêng tư cho AI](https://www.microsoft.com/en-us/research/group/privacy-preserving-machine-learning-innovation/) – các kỹ thuật AI bảo vệ quyền riêng tư

### Tuân thủ và quản trị
- [Tuân thủ GDPR cho AI](https://learn.microsoft.com/compliance/regulatory/gdpr-data-protection-impact-assessments) – quyền riêng tư trong hệ thống AI
- [Khung quản trị AI](https://learn.microsoft.com/azure/foundry/responsible-use-of-ai-overview) – triển khai AI có trách nhiệm
- [SOC 2 cho dịch vụ AI](https://learn.microsoft.com/compliance/regulatory/offering-soc) – biện pháp bảo mật cho nhà cung cấp dịch vụ AI
- [Tuân thủ HIPAA cho AI](https://learn.microsoft.com/compliance/regulatory/offering-hipaa-hitech) – yêu cầu tuân thủ AI trong y tế

### DevSecOps và tự động hóa
- [Pipeline DevSecOps cho AI](https://learn.microsoft.com/azure/devops/migrate/security-validation-cicd-pipeline) – pipeline phát triển AI an toàn
- [Kiểm thử bảo mật tự động](https://learn.microsoft.com/azure/architecture/solution-ideas/articles/devsecops-infrastructure-as-code) – kiểm chứng bảo mật liên tục
- [Bảo mật hạ tầng dạng mã (IaC)](https://learn.microsoft.com/azure/architecture/solution-ideas/articles/devsecops-infrastructure-as-code) – triển khai hạ tầng an toàn
- [Bảo mật container cho AI](https://learn.microsoft.com/azure/container-instances/container-instances-image-security) – bảo mật khi đóng gói khối lượng công việc AI

### Giám sát và ứng phó sự cố
- [Azure Monitor cho khối lượng công việc AI](https://learn.microsoft.com/azure/azure-monitor/overview) – giải pháp giám sát toàn diện
- [Ứng phó sự cố bảo mật AI](https://learn.microsoft.com/security/compass/incident-response-playbooks) – quy trình sự cố riêng cho AI
- [SIEM cho hệ thống AI](https://learn.microsoft.com/azure/sentinel/overview) – quản lý thông tin và sự kiện bảo mật
- [Thông tin về mối đe dọa của Microsoft Sentinel](https://learn.microsoft.com/azure/sentinel/threat-intelligence-integration) – đưa nguồn tin về mối đe dọa vào hệ thống giám sát

## 🔄 Cải thiện liên tục

### Theo kịp các tiêu chuẩn mới
- **Cập nhật đặc tả MCP:** theo dõi thay đổi chính thức của đặc tả và các cảnh báo bảo mật.
- **Thông tin về mối đe dọa:** đăng ký nguồn tin bảo mật AI và cơ sở dữ liệu lỗ hổng.
- **Tham gia cộng đồng:** tham gia thảo luận và các nhóm làm việc của cộng đồng bảo mật MCP.
- **Đánh giá định kỳ:** đánh giá tình trạng bảo mật mỗi quý và cập nhật cách làm.

### Đóng góp cho bảo mật MCP
- **Nghiên cứu bảo mật:** đóng góp cho nghiên cứu bảo mật MCP và các chương trình công bố lỗ hổng.
- **Chia sẻ kinh nghiệm:** chia sẻ cách triển khai và bài học với cộng đồng.
- **Xây dựng tiêu chuẩn:** tham gia phát triển đặc tả MCP và tiêu chuẩn bảo mật.
- **Phát triển công cụ:** xây dựng và chia sẻ công cụ, thư viện bảo mật cho hệ sinh thái MCP.

---

*Tài liệu này phản ánh các thực hành bảo mật MCP tính đến ngày 9 tháng 9 năm 2026, dựa trên đặc tả MCP `2026-07-28`. Cần rà soát thường xuyên khi giao thức và các mối đe dọa thay đổi.*

## Điều cần nhớ

Phân quyền độc lập cho từng thao tác, coi nội dung bên ngoài là không đáng tin cậy và bảo vệ trạng thái mà không dựa vào việc ai đó có mã tham chiếu.

## Học tiếp

- Bài trước: [Bảo mật](./README.md)
- Tự chọn tiếp theo: [Thực hành bảo mật MCP tốt nhất](./mcp-security-best-practices.md)
- Quay lại: [Tổng quan module Bảo mật](./README.md)
- Tiếp tục lộ trình chính: [Xác thực đơn giản](../03-GettingStarted/11-simple-auth/README.md)
