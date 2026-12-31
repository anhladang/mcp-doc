# Các biện pháp kiểm soát bảo mật MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28][mcp-spec].

[mcp-spec]: https://modelcontextprotocol.io/specification/2026-07-28/

**Trình độ:** tài liệu tham khảo nâng cao. **Thời gian dự kiến:** 40 phút, chưa tính thiết lập.

**Chuẩn bị:** Học [bài Bảo mật](./README.md) và [tài liệu thực hành bảo mật tốt nhất](./mcp-security-best-practices.md) trước. **Audience** của token cho biết token dành cho dịch vụ nào, **scope** là tên của thao tác được phép. Phần [thuật ngữ nâng cao](./README.md#terms-for-the-advanced-references) giải thích các thuật ngữ OAuth và mô hình yêu cầu dùng bên dưới. Các khối YAML là chính sách minh họa, không phải cấu hình chạy được.

## Mục tiêu bài học

Đọc xong tài liệu này, bạn có thể:

- Với một thao tác được yêu cầu, xác định các biện pháp tương ứng về phân quyền, trạng thái và xử lý nội dung.
- Biết một biện pháp làm được gì và phần nào vẫn phải kiểm chứng riêng.

## Cách áp dụng

Trong lần rà soát đầu tiên, đọc mục 1–4: phân quyền yêu cầu, token, trạng thái và nội dung không đáng tin cậy. Chọn một thao tác có thật rồi ghi lại bên gọi, tài nguyên, quyền cần có và điều xảy ra khi kiểm tra thất bại. Các mục 5–9 nói thêm về proxy, cách ly, chuỗi cung ứng và vận hành cho hệ thống phức tạp hơn.

**Tự kiểm tra:** Bên gọi có token hợp lệ và một mã tham chiếu thuộc về người dùng khác. Server có được trả dữ liệu của người đó không? Không. Server phải kiểm tra xem bên gọi đã xác thực có quyền dùng mã đó không. Mã khó đoán không chứng minh quyền sở hữu. Đừng sao chép các khối YAML minh họa vào cấu hình vận hành thực tế.

> **Chuẩn hiện hành:** Tài liệu này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/) và tài liệu chính thức [MCP Security Best Practices](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices).

Dùng kèm với [các yêu cầu phân quyền hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [danh sách kiểm tra về mô hình yêu cầu và OAuth](./README.md#secure-the-current-request-model) của module. [Ví dụ phân quyền chạy được](./samples/cimd-dcr-auth/README.md) dùng SDK 2.4.0 và chỉ phục vụ HTTP theo giao thức mới.

## Ranh giới của yêu cầu

Kiểm tra quyền độc lập cho từng lệnh POST. Mỗi yêu cầu phải có các trường `_meta` dành riêng và các header `MCP-Protocol-Version`, `Mcp-Method` cùng `Mcp-Name` khi áp dụng, với giá trị khớp nhau. Kiểm tra `Host` và `Origin` nếu có, kể cả khi đứng sau proxy. Chỉ tin header chuyển tiếp từ proxy đã được khai báo là đáng tin. MCP `2026-07-28` không có bước bắt tay khởi tạo, session ID, endpoint sự kiện GET hay việc cấp quyền cho cả phiên.

Dùng `server/discover` để biết tính năng. Kết quả lưu đệm phụ thuộc bên gọi phải để riêng tư (`cacheScope: "private"`). `ttlMs` chỉ gợi ý thời gian dữ liệu còn mới, không cho phép bỏ qua phân quyền. Kết quả dùng `resultType`. Khi gửi lại trong MRTR, yêu cầu mang theo `inputResponses` và `requestState` nguyên trạng, và phải được kiểm tra quyền như lời gọi ban đầu. Bảo vệ trạng thái nhạy cảm trước việc bị sửa đổi, bị người khác dùng lại, quá hạn và bị phát lại.

MCP đã trưởng thành đáng kể, với các biện pháp bảo mật tăng cường cho cả phần mềm truyền thống lẫn mối đe dọa đặc thù của AI. Tài liệu này trình bày các biện pháp toàn diện để triển khai MCP an toàn, bám theo OWASP MCP Top 10.

## 🏔️ Thực hành bảo mật

Để có kinh nghiệm triển khai thực tế, chúng tôi gợi ý **[MCP Security Summit Workshop (Sherpa)](https://azure-samples.github.io/sherpa/)**, một hành trình có hướng dẫn về cách bảo vệ MCP server trên Azure theo chu trình “có lỗ hổng → khai thác → sửa → kiểm chứng”.

Mọi biện pháp trong tài liệu này phù hợp với **[OWASP MCP Azure Security Guide](https://microsoft.github.io/mcp-azure-security-guide/)**, nơi có kiến trúc tham chiếu và hướng dẫn triển khai trên Azure cho các rủi ro trong OWASP MCP Top 10.

## **Yêu cầu bảo mật BẮT BUỘC**

### **Những điều cấm và bắt buộc trong đặc tả MCP:**

> **CẤM:** MCP server **KHÔNG ĐƯỢC** (MUST NOT) chấp nhận token không được cấp riêng cho chính MCP server đó
>
> **CẤM:** MCP server **KHÔNG ĐƯỢC** (MUST NOT) coi việc có mã tham chiếu trạng thái là đã xác thực
>
> **BẮT BUỘC:** MCP server có triển khai phân quyền **PHẢI** (MUST) kiểm tra MỌI yêu cầu đến
>
> **BẮT BUỘC:** MCP server làm proxy và dùng client ID cố định của bên thứ ba **PHẢI** (MUST) xin đồng ý cho từng MCP client trước khi chuyển tiếp yêu cầu cấp quyền

---

## 1. **Kiểm soát xác thực và phân quyền**

### **Tích hợp nhà cung cấp danh tính bên ngoài**

**Đặc tả MCP `2026-07-28`** cho phép MCP server giao việc xác thực cho nhà cung cấp danh tính bên ngoài. Với kênh truyền HTTP, quyền được kiểm tra trên từng yêu cầu. Server stdio trên máy lấy thông tin xác thực từ môi trường của nó.

**Rủi ro OWASP MCP liên quan:** [MCP07 – Xác thực và phân quyền không đầy đủ](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp07-authz/)

**Lợi ích về bảo mật:**
1. **Giảm rủi ro khi tự viết cơ chế xác thực:** bạn không phải tự xây nhà cung cấp danh tính, nhưng server vẫn phải kiểm tra token và áp dụng quyền.
2. **Bảo mật cấp doanh nghiệp:** tận dụng dịch vụ đã được kiểm chứng như Microsoft Entra ID với các tính năng bảo mật nâng cao.
3. **Quản lý danh tính tập trung:** đơn giản hóa vòng đời người dùng, kiểm soát truy cập và kiểm toán tuân thủ.
4. **Xác thực đa yếu tố:** dùng luôn khả năng MFA của nhà cung cấp danh tính doanh nghiệp.
5. **Truy cập có điều kiện:** hưởng lợi từ kiểm soát truy cập dựa trên rủi ro và xác thực thích ứng.

**Yêu cầu triển khai:**
- **Đăng ký client:** ưu tiên Client ID Metadata Documents hoặc đăng ký trước. Dynamic Client Registration đã bị khuyến cáo ngừng dùng, chỉ giữ để tương thích.
- **Kiểm tra audience:** xác nhận mọi token được cấp riêng cho MCP server.
- **Kiểm tra issuer:** xác nhận issuer của token đúng là nhà cung cấp danh tính mong đợi.
- **Kiểm tra chữ ký:** xác minh tính toàn vẹn của token bằng mật mã.
- **Áp dụng thời hạn:** thực thi nghiêm ngặt thời hạn của token.
- **Kiểm tra scope:** bảo đảm token có đủ quyền cho thao tác được yêu cầu.
- **Discovery:** công bố Protected Resource Metadata theo RFC 9728 và đặt URL của nó trong `WWW-Authenticate`. Tìm siêu dữ liệu máy chủ phân quyền từ tài nguyên, không lấy từ một token chưa xác minh.
- **Luồng authorization code:** bắt buộc PKCE **S256**, URI chuyển hướng khớp chính xác và `resource` theo RFC 8707 trong cả yêu cầu cấp quyền lẫn yêu cầu lấy token.
- **Issuer trong phản hồi:** nếu có `iss` theo RFC 9207, so sánh chính xác với issuer đã lưu trước khi chuyển hướng, kể cả khi server không công bố hỗ trợ. Nếu server có công bố mà thiếu `iss`, từ chối trước khi đổi mã.
- **Ràng buộc thông tin xác thực:** lưu thông tin đăng ký và token theo issuer, đăng ký mới khi đổi máy chủ phân quyền.
- **Tải siêu dữ liệu:** khi tải CIMD/OAuth, áp dụng danh sách đích được phép, kiểm tra địa chỉ sau phân giải, kiểm tra lại khi chuyển hướng và giới hạn kích thước/thời gian để ngăn SSRF.

### **Bảo mật logic phân quyền**

**Biện pháp then chốt:**
- **Kiểm toán phân quyền toàn diện:** rà soát bảo mật định kỳ mọi điểm ra quyết định phân quyền.
- **Mặc định an toàn:** từ chối truy cập khi logic phân quyền không thể kết luận chắc chắn.
- **Ranh giới quyền:** tách bạch rõ các mức đặc quyền và quyền truy cập tài nguyên.
- **Nhật ký kiểm toán:** ghi đầy đủ mọi quyết định phân quyền để giám sát bảo mật.
- **Rà soát quyền định kỳ:** kiểm tra lại quyền và đặc quyền của người dùng theo chu kỳ.

## 2. **Bảo mật token và ngăn token passthrough**

**Rủi ro OWASP MCP liên quan:** [MCP01 – Quản lý token kém và làm lộ thông tin bí mật](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp01-token-mismanagement/)

### **Ngăn token passthrough**

Đặc tả phân quyền MCP **cấm rõ ràng token passthrough** vì những rủi ro nghiêm trọng:

**Các rủi ro được xử lý:**
- **Vượt qua kiểm soát:** bỏ qua các lớp bảo vệ thiết yếu như giới hạn tần suất, kiểm tra yêu cầu và giám sát lưu lượng.
- **Khó truy trách nhiệm:** không rõ client và bên trung gian nào đã thực hiện hành động, khiến kiểm toán và điều tra khó hơn.
- **Rò rỉ dữ liệu qua trung gian:** kẻ xấu có thể dùng server làm trạm trung chuyển để lấy dữ liệu trái phép.
- **Phá vỡ ranh giới tin cậy:** làm sai giả định của dịch vụ phía sau về nguồn gốc token.
- **Di chuyển ngang:** token bị lộ mà nhiều dịch vụ chấp nhận giúp tấn công lan rộng.

**Biện pháp triển khai:**
```yaml
Token Validation Requirements:
  audience_validation: MANDATORY
  issuer_verification: MANDATORY  
  signature_check: MANDATORY
  expiration_enforcement: MANDATORY
  scope_validation: MANDATORY
  
Token Lifecycle Management:
  rotation_frequency: "Short-lived tokens preferred"
  secure_storage: "Azure Key Vault or equivalent"
  transmission_security: "TLS 1.3 minimum"
  replay_protection: "Implemented via nonce/timestamp"
```

### **Mẫu quản lý token an toàn**

**Thực hành tốt:**
- **Token ngắn hạn:** xoay vòng thường xuyên để rút ngắn khoảng thời gian bị lộ.
- **Cấp đúng lúc cần:** chỉ cấp token khi cần cho một thao tác cụ thể.
- **Lưu trữ an toàn:** dùng mô-đun bảo mật phần cứng (HSM) hoặc kho khóa an toàn.
- **Ràng buộc token:** kiểm tra audience và issuer ứng với đúng tài nguyên MCP, client và thao tác.
- **Giám sát và cảnh báo:** phát hiện theo thời gian thực việc lạm dụng token hoặc truy cập trái phép.

## 3. **Bảo mật trạng thái ứng dụng**

### **Ngăn chiếm dụng mã tham chiếu trạng thái**

**Các kiểu tấn công được xử lý:**
- **Đoán mã:** định danh dễ đoán làm lộ trạng thái của bên gọi khác.
- **Người khác dùng lại:** mã bị đánh cắp được dùng với một danh tính khác.
- **Ngầm coi là có quyền:** việc có mã bị hiểu nhầm là bằng chứng được phép truy cập.

**Biện pháp cho mã tham chiếu trạng thái:**

```yaml
State Handle Generation:
  randomness_source: "Cryptographically secure RNG"
  entropy_bits: 128 # Minimum recommended
  format: "Base64url encoded"
  predictability: "MUST be non-deterministic"

State Binding:
  user_binding: "Bind server-side to the authenticated principal"
  authorization: "Recheck on every request"
  client_input: "Never trust a client-supplied user ID"
  
State Lifecycle:
  expiration: "Configurable timeout policies"
  rotation: "After privilege escalation events"
  invalidation: "Immediate on security events"
  cleanup: "Automated expired state removal"
```

**Bảo mật kênh truyền:**
- **Bắt buộc HTTPS:** yêu cầu HTTPS cho kênh truyền HTTP từ xa.
- **Xử lý thông tin xác thực:** gửi và kiểm tra thông tin phân quyền trên mọi yêu cầu HTTP.
- **Cách ly stdio:** bảo vệ server stdio trên máy bằng cách ly tiến trình và kiểm soát thông tin xác thực trong môi trường.

### **Lưu trạng thái hay không lưu trạng thái**

MCP `2026-07-28` không lưu trạng thái ở tầng giao thức. Ứng dụng vẫn có thể giữ trạng thái bằng cách trả về một mã tham chiếu rõ ràng từ một lần gọi công cụ rồi nhận lại mã đó như một đối số bình thường ở các lần sau.

- Lưu trạng thái độc lập với mọi kết nối.
- Ở phía server, gắn mã với principal đã xác thực.
- Coi mã là một cái tên, không phải thông tin xác thực dạng bearer.
- Quy định thời hạn và cách xử lý khi mã đã cũ.

## 4. **Biện pháp bảo mật riêng cho AI**

**Các rủi ro OWASP MCP liên quan:**
- [MCP06 – Lái luồng xử lý chệch khỏi ý định ban đầu](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp06-prompt-injection/)
- [MCP03 – Tool poisoning](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp03-tool-poisoning/)
- [MCP05 – Chèn và thực thi lệnh trái phép](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp05-command-injection/)

### **Chống prompt injection**

**Tích hợp Microsoft Prompt Shields:**
```yaml
Detection Mechanisms:
  - "Advanced ML-based instruction detection"
  - "Contextual analysis of external content"
  - "Real-time threat pattern recognition"
  
Protection Techniques:
  - "Spotlighting trusted vs untrusted content"
  - "Delimiter systems for content boundaries"  
  - "Data marking for content source identification"
  
Integration Points:
  - "Azure Content Safety service"
  - "Real-time content filtering"
  - "Threat intelligence updates"
```

**Biện pháp triển khai:**

- **Kiểm tra đầu vào:** áp dụng lược đồ và ràng buộc nghiệp vụ cho đối số. Coi kết quả công cụ, nội dung lấy về và siêu dữ liệu là dữ liệu không đáng tin cậy, không bao giờ là chỉ dẫn hay căn cứ cấp quyền.
- **Ranh giới nội dung:** tách bạch rõ chỉ dẫn hệ thống và nội dung người dùng.
- **Thứ bậc chỉ dẫn:** có quy tắc ưu tiên rõ ràng khi các chỉ dẫn mâu thuẫn.
- **Giám sát đầu ra:** phát hiện đầu ra có khả năng gây hại hoặc bị thao túng.

### **Chống tool poisoning**

**Khung bảo mật công cụ:**
```yaml
Tool Definition Protection:
  validation:
    - "Schema validation against expected formats"
    - "Content analysis for malicious instructions" 
    - "Parameter injection detection"
    - "Hidden instruction identification"
  
  integrity_verification:
    - "Cryptographic hashing of tool definitions"
    - "Digital signatures for tool packages"
    - "Version control with change auditing"
    - "Tamper detection mechanisms"
  
  monitoring:
    - "Real-time change detection"
    - "Behavioral analysis of tool usage"
    - "Anomaly detection for execution patterns"
    - "Automated alerting for suspicious modifications"
```

**Quản lý công cụ thay đổi theo thời gian:**
- **Quy trình phê duyệt:** người dùng phải đồng ý rõ ràng khi công cụ thay đổi.
- **Khả năng quay lui:** trở về được phiên bản công cụ trước đó.
- **Kiểm toán thay đổi:** lưu toàn bộ lịch sử sửa đổi định nghĩa công cụ.
- **Đánh giá rủi ro:** tự động đánh giá mức an toàn của công cụ.

## 5. **Ngăn tấn công confused deputy**

### **Bảo mật OAuth proxy**

**Biện pháp ngăn tấn công:**
```yaml
Client Registration:
  preferred_methods:
    - "Pre-registration when client and server have an existing relationship"
    - "Client ID Metadata Documents for clients without prior registration"
  compatibility_fallback:
    - "Dynamic Client Registration only when CIMD is unavailable"
    - "Consent bypass prevention mechanisms"  
    - "Cookie-based consent validation"
    - "Redirect URI strict validation"
    
  authorization_flow:
    - "PKCE implementation (OAuth 2.1)"
    - "State parameter validation"
    - "Authorization code binding"
    - "Nonce verification for ID tokens"
```

**Yêu cầu triển khai:**
- **Đăng ký client:** ưu tiên đăng ký trước hoặc Client ID Metadata Documents. Dynamic Client Registration chỉ là phương án dự phòng để tương thích.
- **Xác nhận sự đồng ý của người dùng:** MCP proxy dùng client ID cố định của bên thứ ba phải xin đồng ý cho từng client trước khi chuyển tiếp yêu cầu cấp quyền.
- **Kiểm tra URI chuyển hướng:** chỉ cho phép các đích nằm trong danh sách đã duyệt.
- **Bảo vệ authorization code:** mã có thời hạn ngắn và chỉ dùng được một lần.
- **Xác minh danh tính client:** kiểm tra kỹ thông tin xác thực và siêu dữ liệu của client.

## 6. **An toàn khi chạy công cụ**

### **Sandbox và cách ly**

**Cách ly bằng container:**
```yaml
Execution Environment:
  containerization: "Docker/Podman with security profiles"
  resource_limits:
    cpu: "Configurable CPU quotas"
    memory: "Memory usage restrictions"
    disk: "Storage access limitations"
    network: "Network policy enforcement"
  
  privilege_restrictions:
    user_context: "Non-root execution mandatory"
    capability_dropping: "Remove unnecessary Linux capabilities"
    syscall_filtering: "Seccomp profiles for syscall restriction"
    filesystem: "Read-only root with minimal writable areas"
```

**Cách ly tiến trình:**
- **Tiến trình riêng:** mỗi lần chạy công cụ nằm trong không gian tiến trình riêng.
- **Giao tiếp giữa các tiến trình:** dùng cơ chế IPC an toàn có kiểm tra dữ liệu.
- **Giám sát tiến trình:** phân tích hành vi lúc chạy và phát hiện bất thường.
- **Giới hạn tài nguyên:** đặt giới hạn cứng cho CPU, bộ nhớ và thao tác vào/ra.

### **Áp dụng đặc quyền tối thiểu**

**Quản lý quyền:**
```yaml
Access Control:
  file_system:
    - "Minimal required directory access"
    - "Canonicalize paths and enforce a filesystem jail, including symlinks"
    - "Read-only access where possible"
    - "Temporary file cleanup automation"
    
  network_access:
    - "Explicit allowlist for external connections"
    - "DNS resolution restrictions" 
    - "Port access limitations"
    - "SSL/TLS certificate validation"
  
  system_resources:
    - "No administrative privilege elevation"
    - "Limited system call access"
    - "No hardware device access"
    - "Restricted environment variable access"
```

## 7. **Bảo mật chuỗi cung ứng**

**Rủi ro OWASP MCP liên quan:** [MCP04 – Tấn công chuỗi cung ứng phần mềm và can thiệp vào gói phụ thuộc](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp04-supply-chain/)

### **Xác minh gói phụ thuộc**

**Bảo mật thành phần toàn diện:**
```yaml
Software Dependencies:
  scanning: 
    - "Automated vulnerability scanning (GitHub Advanced Security)"
    - "License compliance verification"
    - "Known vulnerability database checks"
    - "Malware detection and analysis"
  
  verification:
    - "Package signature verification"
    - "Checksum validation"
    - "Provenance attestation"
    - "Software Bill of Materials (SBOM)"

AI Components:
  model_verification:
    - "Model provenance validation"
    - "Training data source verification" 
    - "Model behavior testing"
    - "Adversarial robustness assessment"
  
  service_validation:
    - "Third-party API security assessment"
    - "Service level agreement review"
    - "Data handling compliance verification"
    - "Incident response capability evaluation"
```

### **Giám sát liên tục**

**Phát hiện mối đe dọa trong chuỗi cung ứng:**
- **Theo dõi tình trạng phụ thuộc:** liên tục đánh giá vấn đề bảo mật của mọi gói phụ thuộc.
- **Tích hợp thông tin về mối đe dọa:** cập nhật theo thời gian thực các mối đe dọa chuỗi cung ứng mới.
- **Phân tích hành vi:** phát hiện hành vi bất thường của thành phần bên ngoài.
- **Phản ứng tự động:** lập tức cô lập thành phần bị xâm nhập.

## 8. **Giám sát và phát hiện**

**Rủi ro OWASP MCP liên quan:** [MCP08 – Thiếu nhật ký kiểm toán và dữ liệu đo lường](https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp08-telemetry/)

### **Quản lý thông tin và sự kiện bảo mật (SIEM)**

**Chiến lược ghi nhật ký toàn diện:**
```yaml
Authentication Events:
  - "All authentication attempts (success/failure)"
  - "Token issuance and validation events"
  - "Application state handle creation, expiry, and revocation"
  - "Authorization decisions and policy evaluations"

Tool Execution:
  - "Tool name and authorization outcome, with sensitive parameters redacted"
  - "Execution duration and resource usage"
  - "Content analysis outcome without raw sensitive output"
  - "Error conditions and exception handling"

Security Events:
  - "Potential prompt injection attempts"
  - "Tool poisoning detection events"
  - "Cross-principal state handle use"
  - "Unusual access patterns and anomalies"
```

### **Phát hiện mối đe dọa theo thời gian thực**

**Phân tích hành vi:**
- **Hành vi người dùng (UBA):** phát hiện cách truy cập khác thường của người dùng.
- **Hành vi thực thể (EBA):** theo dõi hành vi của MCP server và công cụ.
- **Phát hiện bất thường bằng học máy:** dùng AI để nhận ra mối đe dọa bảo mật.
- **Đối chiếu thông tin về mối đe dọa:** so khớp hoạt động quan sát được với các kiểu tấn công đã biết.

## 9. **Ứng phó sự cố và khôi phục**

### **Phản ứng tự động**

**Hành động tức thời:**
```yaml
Threat Containment:
  access_containment:
    - "Revoke affected credentials and application state handles"
    - "Account lockout procedures"
    - "Access privilege revocation"
  
  system_isolation:
    - "Network segmentation activation"
    - "Service isolation protocols"
    - "Communication channel restriction"

Recovery Procedures:
  credential_rotation:
    - "Automated token refresh"
    - "API key regeneration"
    - "Certificate renewal"
  
  system_restoration:
    - "Clean state restoration"
    - "Configuration rollback"
    - "Service restart procedures"
```

### **Khả năng điều tra**

**Hỗ trợ điều tra:**
- **Bảo toàn dấu vết kiểm toán:** nhật ký không thể sửa, có bảo đảm toàn vẹn bằng mật mã.
- **Thu thập bằng chứng:** tự động gom các dữ liệu bảo mật liên quan.
- **Dựng lại diễn biến:** trình tự chi tiết các sự kiện dẫn đến sự cố.
- **Đánh giá tác động:** xác định phạm vi xâm nhập và dữ liệu bị lộ.

## **Nguyên tắc chính của kiến trúc bảo mật**

### **Bảo vệ nhiều lớp**
- **Nhiều lớp bảo mật:** không để một điểm hỏng làm sập toàn bộ kiến trúc.
- **Biện pháp dự phòng:** các biện pháp chồng lên nhau cho chức năng quan trọng.
- **Hỏng một cách an toàn:** mặc định chuyển về trạng thái an toàn khi gặp lỗi hoặc bị tấn công.

### **Triển khai Zero Trust**
- **Không mặc định tin, luôn xác minh:** liên tục kiểm tra mọi thực thể và yêu cầu.
- **Đặc quyền tối thiểu:** chỉ cấp quyền ít nhất cho mọi thành phần.
- **Phân đoạn chi tiết:** kiểm soát mạng và truy cập ở mức nhỏ.

### **Không ngừng cải thiện bảo mật**
- **Thích ứng với mối đe dọa:** cập nhật định kỳ để xử lý mối đe dọa mới.
- **Hiệu quả của biện pháp:** liên tục đánh giá và cải thiện.
- **Tuân thủ đặc tả:** bám sát các tiêu chuẩn bảo mật MCP đang thay đổi.

---

## **Tài liệu triển khai**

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
- [GitHub Advanced Security](https://github.com/security/advanced-security)
- [Azure Key Vault](https://learn.microsoft.com/azure/key-vault/)

### **Tiêu chuẩn bảo mật**
- [Thực hành bảo mật OAuth 2.0 tốt nhất (RFC 9700)](https://datatracker.ietf.org/doc/html/rfc9700)
- [OWASP Top 10 cho mô hình ngôn ngữ lớn](https://genai.owasp.org/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)

---

> **Quan trọng:** Các biện pháp này dựa trên đặc tả MCP `2026-07-28`. Vì tiêu chuẩn tiếp tục thay đổi, luôn đối chiếu với [tài liệu chính thức hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/).

## Điều cần nhớ

Chọn biện pháp cho từng ranh giới tin cậy rồi kiểm chứng việc triển khai. Danh sách chính sách mẫu không thay thế được việc thực thi.

## Học tiếp

- Bài trước: [Thực hành bảo mật MCP tốt nhất](./mcp-security-best-practices.md)
- Quay lại: [Bài Bảo mật](./README.md)
- Tiếp tục lộ trình chính: [Xác thực đơn giản](../03-GettingStarted/11-simple-auth/README.md)
