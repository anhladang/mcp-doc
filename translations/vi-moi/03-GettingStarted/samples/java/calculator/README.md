# Dịch vụ MCP máy tính cơ bản

> [!NOTE]
> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
> Dùng Java 25 LTS (Temurin 25.0.5.1+2), Maven 3.9.16, Spring Boot 4.1.2, Spring AI 2.1.0, MCP Java SDK 2.2.0 và LangChain4j 1.24.1.
> Kênh truyền `MODERN` phục vụ các yêu cầu POST độc lập tại `/mcp`.

Dịch vụ này cung cấp các phép tính cơ bản qua Model Context Protocol (MCP), dùng Spring Boot với kênh Streamable HTTP của WebFlux. Đây là ví dụ đơn giản cho người mới tìm hiểu cách triển khai MCP.

Xem thêm tài liệu [MCP Server Boot Starter](https://docs.spring.io/spring-ai/reference/api/mcp/mcp-server-boot-starter-docs.html).

## Bạn sẽ học được gì

Xây dựng server máy tính chạy trên máy, tìm các công cụ của nó và phân biệt kiểm thử giao thức ngoại tuyến với client có dùng mô hình.

## Chuẩn bị

Xem lại [bài server đầu tiên](../../../01-first-server/README.md) và cài Java 25. Maven wrapper đi kèm tự tải Maven khi cần. Inspector cần Node.js 26.14.0. Client dùng mô hình (tự chọn) còn cần một bản triển khai Microsoft Foundry và thông tin xác thực.

## Tổng quan

Dịch vụ minh họa:
- Hỗ trợ kênh Streamable HTTP (endpoint `/mcp`)
- Tự động đăng ký công cụ bằng chú thích `@Tool` của Spring AI
- Các chức năng máy tính cơ bản:
  - Cộng, trừ, nhân, chia
  - Lũy thừa và căn bậc hai
  - Phép chia lấy dư và giá trị tuyệt đối
  - Trợ giúp mô tả các phép tính

## Dùng dịch vụ

Dịch vụ cung cấp các công cụ sau qua giao thức MCP:

- `add(a, b)`: cộng hai số
- `subtract(a, b)`: lấy số thứ nhất trừ số thứ hai
- `multiply(a, b)`: nhân hai số
- `divide(a, b)`: chia số thứ nhất cho số thứ hai (có kiểm tra số 0)
- `power(base, exponent)`: tính lũy thừa
- `squareRoot(number)`: tính căn bậc hai (có kiểm tra số âm)
- `modulus(a, b)`: tính số dư của phép chia
- `absolute(number)`: tính giá trị tuyệt đối
- `help()`: xem thông tin về các phép tính

## Client thử nghiệm

Package `com.microsoft.mcp.sample.client` có một client thử nghiệm đơn giản. Lớp `SDKClient` minh họa các phép tính của dịch vụ.

## Dùng client LangChain4j

Dự án có client mẫu LangChain4j trong `com.microsoft.mcp.sample.client.LangChain4jClient`, minh họa cách tích hợp dịch vụ máy tính với một mô hình Microsoft Foundry.

### Chuẩn bị

1. Tạo tài nguyên Microsoft Foundry và triển khai một mô hình còn hoạt động, như `gpt-5.1`.
2. Đặt endpoint mô hình, API key và tên bản triển khai:

   ```bash
   export AZURE_OPENAI_ENDPOINT="https://<resource-name>.openai.azure.com"
   export AZURE_OPENAI_API_KEY="<api-key>"
   export AZURE_OPENAI_DEPLOYMENT="gpt-5.1"
   ```

   Trong PowerShell, dùng:

   ```powershell
   $env:AZURE_OPENAI_ENDPOINT = "https://<resource-name>.openai.azure.com"
   $env:AZURE_OPENAI_API_KEY = "<api-key>"
   $env:AZURE_OPENAI_DEPLOYMENT = "gpt-5.1"
   ```

3. Xem [lịch ngừng cung cấp mô hình của Microsoft Foundry](https://learn.microsoft.com/azure/foundry/openai/concepts/model-retirement-schedule) trước khi chọn bản triển khai.
4. Bảo đảm server máy tính đang chạy tại `localhost:8080`.

### Chạy client LangChain4j

Ví dụ này minh họa:
- Kết nối đến MCP server máy tính qua Streamable HTTP (`http://localhost:8080/mcp`)
- Dùng LangChain4j tạo chatbot có sử dụng các phép tính
- Tích hợp với một mô hình Microsoft Foundry đã triển khai

Client gửi các câu hỏi mẫu sau:
1. Tính tổng hai số
2. Tìm căn bậc hai của một số
3. Xem trợ giúp về các phép tính

Khi server đang chạy, mở terminal thứ hai trong thư mục dự án và chạy client. Client nằm trong mã kiểm thử nên cần classpath của phần kiểm thử:

```bash
./mvnw test-compile org.codehaus.mojo:exec-maven-plugin:3.6.2:java \
  -Dexec.classpathScope=test \
  -Dexec.mainClass=com.microsoft.mcp.sample.client.LangChain4jClient
```

Trong PowerShell, dùng:

```powershell
.\mvnw.cmd test-compile org.codehaus.mojo:exec-maven-plugin:3.6.2:java `
  '-Dexec.classpathScope=test' `
  '-Dexec.mainClass=com.microsoft.mcp.sample.client.LangChain4jClient'
```

Xem kết quả trên console để biết mô hình dùng công cụ thế nào. Phản hồi tùy thuộc mô hình. Client ghi lại yêu cầu và phản hồi, nên đừng chia sẻ nhật ký có thông tin nhạy cảm.

### Cấu hình mô hình Microsoft Foundry

Client LangChain4j dùng endpoint tương thích Azure OpenAI v1 của Microsoft Foundry:

```java
String endpoint = System.getenv("AZURE_OPENAI_ENDPOINT");
ChatModel model = OpenAiOfficialChatModel.builder()
   .baseUrl(endpoint.replaceAll("/+$", "") + "/openai/v1/")
   .apiKey(System.getenv("AZURE_OPENAI_API_KEY"))
   .isMicrosoftFoundry(true)
   .modelName(System.getenv().getOrDefault("AZURE_OPENAI_DEPLOYMENT", "gpt-5.1"))
    .timeout(Duration.ofSeconds(60))
    .build();
```

`AZURE_OPENAI_DEPLOYMENT` phải khớp tên được đặt khi triển khai mô hình, có thể khác tên của chính mô hình.

## Các gói phụ thuộc

Dự án cần các gói chính sau:

```xml
<!-- Pinned BOMs manage the Spring AI and LangChain4j module versions -->
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>dev.langchain4j</groupId>
            <artifactId>langchain4j-bom</artifactId>
            <version>${langchain4j.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<!-- For MCP Server -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>

<!-- For LangChain4j integration (version managed by the BOM) -->
<dependency>
    <groupId>dev.langchain4j</groupId>
    <artifactId>langchain4j-mcp</artifactId>
</dependency>

<!-- For Microsoft Foundry's OpenAI-compatible endpoint -->
<dependency>
    <groupId>dev.langchain4j</groupId>
    <artifactId>langchain4j-open-ai-official</artifactId>
</dependency>
```

Server chuyển sang kênh Streamable HTTP trong `src/main/resources/application.properties`:

```properties
spring.ai.mcp.server.protocol=MODERN
```

## Build dự án

Build bằng Maven:
```bash
./mvnw clean verify
```

Trên Windows, chạy `.\mvnw.cmd clean verify`. Bộ kiểm thử mở một cổng loopback ngẫu nhiên, dùng MCP Java SDK 2.2.0 và LangChain4j 1.24.1 để tìm và gọi mọi công cụ. Không cần thông tin xác thực đám mây. Việc gọi Microsoft Foundry thật là bước riêng, cần thông tin xác thực.

Server chỉ lắng nghe trên `127.0.0.1` và kiểm tra header Host, Origin theo danh sách loopback cho phép. Mỗi yêu cầu mang phiên bản và khả năng của riêng nó.

## Chạy server

### Dùng Java

```bash
java -jar target/calculator-server-0.0.1-SNAPSHOT.jar
```

### Dùng MCP Inspector

MCP Inspector là công cụ hữu ích để tương tác với dịch vụ MCP. Để dùng với dịch vụ này:

1. **Cài và chạy MCP Inspector** trong terminal mới:
   ```bash
   npx @modelcontextprotocol/inspector@2.18.0
   ```

2. **Mở giao diện web** bằng URL mà ứng dụng hiển thị (thường là http://localhost:6274)

3. **Cấu hình kết nối**:
   - Đặt loại kênh truyền là "Streamable HTTP"
   - Đặt URL là endpoint MCP của server: `http://127.0.0.1:8080/mcp`
   - Nhấn "Connect"

4. **Dùng công cụ**:
   - Nhấn "List Tools" để xem các phép tính
   - Chọn một công cụ rồi nhấn "Run Tool" để chạy

Ảnh Inspector v0.10.2 cũ sau chỉ minh họa kết quả của `divide`. Kênh SSE và URL `/sse` trong ảnh không phải thiết lập hiện tại ở trên.

![Inspector bản cũ hiển thị 1 chia 2, thành công với kết quả 0.50.](../../../../../../03-GettingStarted/samples/java/calculator/images/tool.png)

Để kiểm tra bằng CLI theo giao thức hiện hành với kết quả ổn định, truyền rõ thời kỳ giao thức:

```powershell
npx @modelcontextprotocol/inspector@2.18.0 --cli http://127.0.0.1:8080/mcp --transport http --protocol-era modern --connect-timeout 15000 --method tools/call --tool-name add --tool-arg a=5 b=3
```

Công cụ trả về `5.00 + 3.00 = 8.00`. Nếu không truyền, Inspector mặc định dùng giao thức cũ cho các đích chưa cấu hình trước.

### Dùng Docker

Dự án có Dockerfile để triển khai bằng container:

1. **Build Docker image**:
   ```bash
   docker build -t calculator-mcp-service .
   ```

2. **Chạy container**:
   ```bash
   docker run --rm -p 127.0.0.1:8080:8080 -e SERVER_ADDRESS=0.0.0.0 calculator-mcp-service
   ```

Các lệnh này sẽ:
- Build Docker image nhiều giai đoạn với Maven 3.9.16 và Eclipse Temurin 25
- Tạo container image đã tối ưu
- Cung cấp dịch vụ ở cổng 8080
- Khởi động dịch vụ MCP máy tính trong container

Khi container chạy, truy cập dịch vụ tại `http://localhost:8080`. `SERVER_ADDRESS` cho phép chuyển tiếp cổng của container, còn cổng trên máy vẫn chỉ mở ở loopback. Xem lại danh sách cho phép và phân quyền trước khi triển khai ra ngoài máy. Việc chạy container tách riêng với kiểm thử Maven.

## Xử lý sự cố

### Các lỗi kết nối mô hình thường gặp

1. **Lỗi xác thực**: kiểm tra `AZURE_OPENAI_API_KEY` thuộc đúng tài nguyên trong `AZURE_OPENAI_ENDPOINT`.
2. **Không tìm thấy bản triển khai**: kiểm tra `AZURE_OPENAI_DEPLOYMENT` khớp chính xác tên bản triển khai trong Microsoft Foundry.
3. **Bị giới hạn tần suất**: xem hạn mức của bản triển khai và thử lại sau khoảng thời gian dịch vụ trả về.
4. **Bị từ chối kết nối đến máy tính**: kiểm tra server đang chạy ở cổng 8080. Client LangChain4j dùng `localhost`, còn server lắng nghe trên loopback IPv4 (`127.0.0.1`). Nếu `localhost` trên máy bạn trỏ đến IPv6, cấu hình Java ưu tiên IPv4 trước khi chạy client Maven:

   ```powershell
   $env:MAVEN_OPTS = "$env:MAVEN_OPTS -Djava.net.preferIPv4Stack=true"
   ```

   Trong shell POSIX, dùng `export MAVEN_OPTS="${MAVEN_OPTS} -Djava.net.preferIPv4Stack=true"`.

Xem thêm [tài liệu LangChain4j](https://github.com/langchain4j/langchain4j) và [tài liệu Microsoft Foundry](https://learn.microsoft.com/azure/ai-foundry/).

## Tự kiểm tra

Kiểm thử trên máy đạt có cần triển khai mô hình thật không? Không. Kiểm thử Maven dùng dữ liệu giả lập trên máy. Gọi mô hình thật cần thông tin xác thực và bản triển khai riêng.

## Tóm tắt

Máy tính cung cấp công cụ tính toán qua Streamable HTTP trên máy. Kiểm thử ngoại tuyến kiểm tra dịch vụ MCP tách riêng với client dùng mô hình.

## Học tiếp

Tiếp tục với [client đầu tiên](../../../02-client/README.md).
