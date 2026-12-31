# Xây dựng dịch vụ tính toán MCP bằng Java

> [!NOTE]
> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng Spring Boot 4.1.2, Spring AI 2.1.0, MCP Java SDK 2.2.0 và Java 25 LTS. Kênh truyền `MODERN` xử lý từng yêu cầu POST độc lập tại `/mcp`.

Ví dụ nhập môn này dùng Spring Boot và kênh truyền Streamable HTTP của WebFlux để cung cấp các phép toán cơ bản qua MCP.

## Bạn sẽ học được gì?

Bạn sẽ tạo một HTTP server trên máy, tìm hiểu các công cụ tính toán mà server hỗ trợ rồi gọi thử từng công cụ. Xem thêm tài liệu [MCP Server Boot Starter](https://docs.spring.io/spring-ai/reference/api/mcp/mcp-server-boot-starter-docs.html).

## Các công cụ của dịch vụ

- `add(a, b)` cộng hai số.
- `subtract(a, b)` lấy số thứ nhất trừ số thứ hai.
- `multiply(a, b)` nhân hai số.
- `divide(a, b)` chia số thứ nhất cho số thứ hai và kiểm tra trường hợp chia cho 0.
- `power(base, exponent)` tính lũy thừa.
- `squareRoot(number)` tính căn bậc hai và kiểm tra trường hợp đầu vào là số âm.
- `modulus(a, b)` tính phần dư của phép chia.
- `absolute(number)` tính giá trị tuyệt đối.
- `help()` liệt kê các phép toán hiện có.

<a id="prerequisites"></a>

## Chuẩn bị

- Cài JDK 25 LTS, chẳng hạn [Eclipse Temurin 25.0.5.1+2](https://github.com/adoptium/temurin25-binaries/releases/tag/jdk-25.0.5.1%2B2). Maven Wrapper đi kèm dự án sẽ tải Maven 3.9.16.
- Cài [Node.js 26.14.0 LTS](https://nodejs.org/) để có lệnh `npx` dùng khi kiểm thử với MCP Inspector.

Chạy các lệnh dưới đây từ thư mục ví dụ.

## Các gói phụ thuộc

Dự án sử dụng các gói chính sau.

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

Bạn có thể xem cấu hình kênh truyền trong `src/main/resources/application.properties`.

```properties
spring.ai.mcp.server.protocol=MODERN
```

Server chỉ lắng nghe tại `127.0.0.1`. SDK kiểm tra các header `Host` và `Origin`, chỉ chấp nhận địa chỉ trỏ về chính máy đang chạy server (loopback). Mỗi yêu cầu đã mang theo phiên bản và thông tin về các tính năng được hỗ trợ nên không cần thiết lập phiên hay bắt tay khởi tạo.

Ví dụ này không xác thực bên gọi. Đừng mở server cho người ngoài truy cập.

## Biên dịch dự án

Chạy Maven Wrapper kèm theo dự án.

```bash
./mvnw clean verify
```

Trên Windows, dùng `.\mvnw.cmd clean verify`. Bộ kiểm thử mở một cổng ngẫu nhiên trên máy, dùng client của SDK chính thức để tìm và gọi cả chín công cụ, rồi kiểm tra kiểu kết quả trong thông điệp thực tế, chính sách bộ nhớ đệm, cách xử lý phiên bản không khớp và việc từ chối `Origin` không hợp lệ.

## Chạy server

### Khởi động bằng Java

```bash
java -jar target/calculator-server-0.0.1-SNAPSHOT.jar
```

Server lắng nghe tại `127.0.0.1:8080`. Hãy để server chạy trong khi kiểm thử vì Inspector sẽ kết nối qua HTTP. Chạy `curl http://127.0.0.1:8080/health` và tìm `"status":"UP"` trong phản hồi.

### Kiểm thử bằng giao diện MCP Inspector

1. Mở cửa sổ terminal mới để cài và chạy Inspector.

   ```bash
   npx @modelcontextprotocol/inspector@2.18.0
   ```

2. Mở URL mà Inspector hiển thị, thường là http://localhost:6274.
3. Chọn **Streamable HTTP**, nhập URL `http://127.0.0.1:8080/mcp` rồi nhấn **Connect**.
4. Nhấn **List Tools** để xem các phép toán. Chọn một công cụ rồi nhấn **Run Tool** để chạy.

Ảnh dưới đây minh họa một lời gọi trên Inspector 0.10.2. Ảnh dùng kênh truyền HTTP+SSE cũ. Khi thực hành, hãy dùng thiết lập Streamable HTTP ở trên.

![Giao diện Inspector cũ hiển thị đối số phép chia và kết quả 0.50.](../../../../../../03-GettingStarted/01-first-server/solution/java/images/tool.png)

### Kiểm thử bằng dòng lệnh

Giữ server chạy và thực hiện lệnh sau.

```bash
npx @modelcontextprotocol/inspector@2.18.0 --cli http://127.0.0.1:8080/mcp --transport http --protocol-era modern --connect-timeout 15000 --format json --method tools/call --tool-name add --tool-arg a=5 b=3
```

Công cụ `add` trả về chuỗi `5.00 + 3.00 = 8.00`. Các trường khác trong kết quả Inspector có thể khác.

Khi kết nối nhanh đến một server chưa cấu hình sẵn, Inspector mặc định dùng giao thức cũ. Hãy truyền rõ cờ `--protocol-era modern`. CLI của Inspector chuẩn hóa dữ liệu trước khi hiển thị. Phản hồi gốc của server còn có trường `resultType: "complete"` mà bộ kiểm thử tự động sẽ kiểm tra trực tiếp.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu không kết nối được, hãy kiểm tra xem server có đang chạy trên cổng 8080 không. Nếu kho npm chưa có đúng phiên bản Inspector, hãy làm theo [hướng dẫn biên dịch từ mã nguồn](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md#build-the-official-cli) để dùng bản chỉ có CLI.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Vì sao phải để server Java chạy khi dùng Inspector? Trong ví dụ này, Inspector kết nối với endpoint HTTP có sẵn. Bạn cần tự khởi động server trước.

## Tóm tắt

Server trên máy cung cấp các công cụ tính toán qua Streamable HTTP.

## Học tiếp

[Xây dựng MCP client đầu tiên](../../../02-client/README.md)
