# Bắt đầu với MCP: xây dựng server đầu tiên

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** cơ bản. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập.
**Chuẩn bị:** học xong [các khái niệm cốt lõi](../../01-CoreConcepts/README.md) và biết lập trình cơ bản bằng ngôn ngữ bạn chọn.

**Lộ trình:** [Bài trước: Các khái niệm cốt lõi](../../01-CoreConcepts/README.md) |
[Bài tiếp theo: Tạo client](../02-client/README.md).

Chào mừng bạn đến với những bước đầu tiên cùng Model Context Protocol (MCP)! Bài này hướng dẫn bạn chuẩn bị môi trường, viết một server và kiểm thử nó. Bạn sẽ thấy MCP kết nối mô hình AI với ứng dụng như thế nào.

> Tóm tắt: nếu từng xây dựng ứng dụng AI, bạn biết có thể cho mô hình ngôn ngữ lớn (LLM) dùng thêm công cụ và tài nguyên để nó có thêm thông tin. Khi đặt các công cụ và tài nguyên đó trên một server, mọi client đều dùng được, dù client có LLM hay không.

## Tổng quan

Bài này hướng dẫn bạn xây dựng và kiểm thử một MCP server cơ bản. Bài tiếp theo giới thiệu client kết nối đến server đó.

Model Context Protocol (MCP) là giao thức mở, chuẩn hóa cách ứng dụng cung cấp ngữ cảnh cho LLM. Có thể hình dung MCP như cổng USB-C của ứng dụng AI: một cách chung để kết nối mô hình AI với nhiều nguồn dữ liệu và công cụ.

## Mục tiêu bài học

Học xong bài này, bạn có thể:

- Chuẩn bị môi trường phát triển MCP bằng C#, Java, Python, TypeScript hoặc Rust
- Xây dựng một MCP server trên máy, có công cụ và tài nguyên
- Kiểm thử server và xử lý các lỗi thiết lập thường gặp

## Chuẩn bị môi trường

Trước khi làm việc với MCP, bạn cần chuẩn bị môi trường phát triển và nắm quy trình cơ bản.

### Những thứ cần có

- **Môi trường phát triển** cho ngôn ngữ bạn chọn (C#, Java, Python, TypeScript hoặc Rust)
- **IDE hoặc trình soạn thảo:** Visual Studio, Visual Studio Code, IntelliJ, Eclipse, PyCharm hoặc trình soạn thảo mã hiện đại bất kỳ
- **Trình quản lý gói:** NuGet, Maven/Gradle, pip, npm/yarn hoặc Cargo
- **API key:** không cần cho server chạy trên máy. Những ví dụ gọi dịch vụ AI có thể cần key. Tuyệt đối không đưa key vào kho mã.

## Cấu trúc cơ bản của MCP server

Một MCP server thường gồm:

- **Cấu hình server:** cổng, xác thực và các thiết lập khác
- **Tài nguyên (resource):** dữ liệu và ngữ cảnh cung cấp cho LLM
- **Công cụ (tool):** chức năng mà mô hình có thể gọi
- **Prompt:** mẫu để tạo hoặc tổ chức văn bản

Trong bài tập, bạn sẽ tạo server, đăng ký một công cụ và khởi động server để xử lý yêu cầu. Ví dụ TypeScript còn đăng ký thêm một tài nguyên lời chào và một prompt review mã.

### Một yêu cầu và phản hồi trông như thế nào

SDK tự tạo cấu trúc JSON-RPC cho bạn, nhưng nhận ra được nó sẽ giúp ích khi đọc nhật ký hoặc bản ghi của Inspector. Dưới đây là yêu cầu `tools/call` cho công cụ `add` mà bạn sắp viết, kèm kết quả trả về. Cấu trúc này khớp với [bản ghi trao đổi dùng chung](../../../../03-GettingStarted/17-stateless-core/wire-transcript.json) của khóa học.

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "add",
    "arguments": { "a": 5, "b": 3 },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {},
      "io.modelcontextprotocol/clientInfo": { "name": "my-client", "version": "1.0.0" }
    }
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "resultType": "complete",
    "content": [{ "type": "text", "text": "8" }],
    "_meta": {
      "io.modelcontextprotocol/serverInfo": { "name": "Demo", "version": "1.0.0" }
    }
  }
}
```

| Trường | Ý nghĩa |
| --- | --- |
| `jsonrpc`, `id` | Khung thông điệp JSON-RPC 2.0. Phản hồi lặp lại `id` của yêu cầu để client ghép đúng cặp. Mỗi lần gửi lại dùng một `id` mới. |
| `method`, `params.name`, `params.arguments` | Việc cần làm: gọi công cụ `add` với các đối số này. |
| `_meta` › `protocolVersion` | Bắt buộc trong mọi yêu cầu. Server trả `-32022` nếu không hỗ trợ phiên bản này. |
| `_meta` › `clientCapabilities` | Bắt buộc trong mọi yêu cầu, kể cả khi rỗng. Server KHÔNG ĐƯỢC (MUST NOT) suy ra khả năng của client từ các yêu cầu trước. |
| `_meta` › `clientInfo` | Không bắt buộc. Client NÊN (SHOULD) gửi. Đây là thông tin tự khai báo, chưa được xác minh, nên server KHÔNG NÊN (SHOULD NOT) dựa vào nó để ra quyết định bảo mật. Thông tin xác thực đi theo kênh truyền, chẳng hạn header HTTP `Authorization`, không bao giờ đặt ở đây. |
| `result.resultType` | Bắt buộc trong kết quả của phiên bản 2026-07-28. `complete` nghĩa là đây là câu trả lời cuối cùng. |
| `result.content` | Kết quả của công cụ. Lần gọi công cụ thất bại vẫn là một kết quả, kèm `isError: true`. |
| `result._meta` › `serverInfo` | Không bắt buộc. Server NÊN (SHOULD) gửi. Giống `clientInfo`, đây là thông tin tự khai báo. |

Trước yêu cầu này không có bước bắt tay `initialize`, cũng không có session ID: mỗi yêu cầu tự mang phiên bản và khả năng của client. Qua HTTP, các giá trị này còn được lặp lại trong header `Mcp-Method`, `Mcp-Name` và `MCP-Protocol-Version`. Bạn sẽ gặp chúng trong [bài HTTP streaming](../06-http-streaming/README.md). Danh sách đầy đủ các trường của mỗi yêu cầu có tại [General fields: `_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic#_meta).

## Kiểm thử và gỡ lỗi

Kiểm thử giúp bạn chắc chắn server hoạt động đúng và tìm ra lỗi nhanh hơn. Có hai cách chính để kiểm thử MCP server:

- **Inspector** là giao diện đồ họa để kết nối với server và thử công cụ, prompt, tài nguyên.
- **curl** hoặc công cụ dòng lệnh khác có thể tạo và gửi yêu cầu HTTP đến server.

### Dùng MCP Inspector

[MCP Inspector](https://github.com/modelcontextprotocol/inspector) là công cụ kiểm thử trực quan, giúp bạn:

1. **Tìm hiểu tính năng của server:** tự động phát hiện tài nguyên, công cụ và prompt
2. **Thử chạy công cụ:** nhập các tham số khác nhau và xem phản hồi ngay
3. **Xem siêu dữ liệu của server:** kiểm tra thông tin server, lược đồ và cấu hình

```bash
# ex TypeScript, installing and running MCP Inspector
npx @modelcontextprotocol/inspector@2.18.0 node build/index.js
```

Chạy lệnh này từ [lời giải TypeScript](./solution/typescript/README.md) đã được build. Trong Inspector, chọn giao thức **modern**, kết nối đến server rồi liệt kê công cụ. Nếu npm registry của bạn không có bản 2.18.0, xem [bài Inspector](../13-mcp-inspector/README.md#installation) để dùng bản phát hành chính thức.

Ảnh chụp Inspector 0.8.0 cũ dưới đây minh họa một server stdio đã kết nối, với chỉ báo **Connected** màu xanh lá. Đừng dùng bố cục và các thẻ trong ảnh làm chuẩn cho Inspector 2.18.0.

![Inspector 0.8.0 hiển thị một server stdio đã kết nối và chỉ báo Connected màu xanh lá.](../../../../03-GettingStarted/01-first-server/assets/connected.png)

## Các lỗi thiết lập thường gặp

| Vấn đề | Cách xử lý |
|-------|-------------------|
| Kết nối bị từ chối | Kiểm tra server có đang chạy và cổng có đúng không |
| Lỗi khi chạy công cụ | Xem lại phần kiểm tra tham số và xử lý lỗi |
| Xác thực thất bại | Kiểm tra API key và quyền |
| Lỗi kiểm tra lược đồ | Bảo đảm tham số khớp với lược đồ đã định nghĩa |
| Server không khởi động | Kiểm tra xem có trùng cổng hoặc thiếu gói phụ thuộc không |
| Lỗi CORS | Cấu hình đúng header CORS cho yêu cầu khác nguồn |
| Vấn đề xác thực khác | Kiểm tra token còn hiệu lực và có đủ quyền không |

## Phát triển trên máy

Khi phát triển trên máy, client có thể khởi chạy server dưới dạng tiến trình con và trao đổi thông điệp qua luồng vào và ra tiêu chuẩn (stdio). [Lời giải TypeScript](./solution/typescript/README.md) hướng dẫn cách build và chạy. Server chờ thông điệp MCP trên stdin và không mở cổng HTTP, nên đừng thử truy cập bằng địa chỉ trên trình duyệt.

## Xây dựng MCP server đầu tiên

Bạn đã học [các khái niệm cốt lõi](../../01-CoreConcepts/README.md) ở bài trước. Giờ là lúc áp dụng.

### Server làm được gì?

Trước khi viết mã, hãy nhắc lại những việc một MCP server có thể làm:

- Truy cập tệp và cơ sở dữ liệu trên máy
- Kết nối đến API từ xa
- Thực hiện tính toán
- Tích hợp với công cụ và dịch vụ khác
- Cung cấp giao diện để người dùng tương tác

Bắt đầu viết mã thôi.

## Bài tập: tạo server

Chọn một ngôn ngữ và theo phần tương ứng ở mỗi bước. Các việc cần làm:

- Cài MCP SDK.
- Tạo dự án và cấu trúc thư mục.
- Viết mã server.
- Kiểm thử server.

### -1- Tạo dự án

#### TypeScript

Dùng [lời giải TypeScript](solution/typescript/README.md) có sẵn trong kho mã, hoặc tạo một dự án ES module mới:

```sh
mkdir mcp-server
cd mcp-server
npm init -y
npm pkg set type=module
npm pkg set "scripts.build=tsc" "scripts.start=node build/index.js"
```

#### Python

```sh
# Create project dir
mkdir calculator-server
cd calculator-server
# Open the folder in Visual Studio Code - Skip this if you are using a different IDE
code .
```

#### .NET

```sh
dotnet new console -n McpCalculatorServer --framework net10.0
cd McpCalculatorServer
```

#### Java

Với Java, tạo một dự án Spring Boot:

```bash
curl https://start.spring.io/starter.zip \
  -d dependencies=web \
  -d javaVersion=25 \
  -d type=maven-project \
  -d groupId=com.example \
  -d artifactId=calculator-server \
  -d name=McpServer \
  -d packageName=com.microsoft.mcp.sample.server \
  -o calculator-server.zip
```

Giải nén tệp zip:

```bash
unzip calculator-server.zip -d calculator-server
cd calculator-server
```

Thêm toàn bộ cấu hình sau vào tệp *pom.xml*:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <!-- Spring Boot parent for dependency management -->
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>4.1.2</version>
        <relativePath />
    </parent>

    <!-- Project coordinates -->
    <groupId>com.example</groupId>
    <artifactId>calculator-server</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>Calculator Server</name>
    <description>Basic calculator MCP service for beginners</description>

    <!-- Properties -->
    <properties>
        <java.version>25</java.version>
        <maven.compiler.source>25</maven.compiler.source>
        <maven.compiler.target>25</maven.compiler.target>
    </properties>

    <!-- Spring AI BOM for version management -->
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

    <!-- Dependencies -->
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>
        <dependency>
         <groupId>org.springframework.boot</groupId>
         <artifactId>spring-boot-starter-test</artifactId>
         <scope>test</scope>
      </dependency>
    </dependencies>

    <!-- Build configuration -->
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <configuration>
                    <release>25</release>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

Ví dụ trong kho mã dùng Spring Boot 4.1.2, Spring AI 2.1.0, MCP Java SDK 2.2.0 và Java 25. Không cần kho chứa bản snapshot hay milestone.

Trong *src/main/resources/application.properties*, chọn giao thức mới với các yêu cầu độc lập, phục vụ tại `/mcp`. Đừng dựa vào kênh truyền mặc định và đừng thay bằng chế độ Streamable HTTP cũ dựa trên phiên:

```properties
spring.application.name=calculator-server
server.address=127.0.0.1

# Serve MCP over the Streamable HTTP transport at http://localhost:8080/mcp
spring.ai.mcp.server.name=calculator-server
spring.ai.mcp.server.version=1.0.0
spring.ai.mcp.server.protocol=MODERN
```

Với server HTTP chạy trên máy, sao chép tệp [`TransportSecurityConfig.java`](../../../../03-GettingStarted/01-first-server/solution/java/src/main/java/com/microsoft/mcp/sample/server/config/TransportSecurityConfig.java) có sẵn vào cùng đường dẫn package trong dự án của bạn. Lớp này kiểm tra header Host và Origin cho truy cập loopback. Server ở đây chỉ là ví dụ chạy trên máy, chưa đủ an toàn để triển khai từ xa.

#### Rust

```sh
mkdir calculator-server
cd calculator-server
cargo init
```

### -2- Thêm gói phụ thuộc

Đã có dự án, giờ thêm các gói phụ thuộc:

#### TypeScript

Dùng Node.js 26.14.0 LTS. Cài SDK đã tách thành nhiều gói, không dùng gói nguyên khối cũ:

```sh
npm install @modelcontextprotocol/server@2.4.0 zod@^4.6.7
npm install --save-dev typescript @types/node
```

#### Python

```sh
# Create a virtual env and install dependencies
python -m venv venv
venv\Scripts\activate
pip install "mcp[cli]>=2.3.0,<3"
```

Trên macOS hoặc Linux, kích hoạt môi trường bằng `source venv/bin/activate`.

#### Java

```bash
./mvnw clean install -DskipTests
```

#### Rust

```sh
cargo add rmcp@3.12.1 --features server,transport-io
cargo add serde
cargo add tokio --features rt-multi-thread
```

### -3- Tạo các tệp của dự án

#### TypeScript

[Gói lời giải](../../../../03-GettingStarted/01-first-server/solution/typescript/package.json) có sẵn lockfile và script build để cho kết quả lặp lại được. Dùng `tsconfig.json` của gói đó, tạo `src/index.ts` rồi build bằng `npm run build`.

#### Python

Tạo tệp *server.py* trong trình soạn thảo.

#### .NET

Cài các gói NuGet cần thiết (bài này dùng .NET 10 SDK):

```sh
dotnet add package ModelContextProtocol --version 2.4.1
dotnet add package Microsoft.Extensions.Hosting --version 10.0.15
```

#### Java

Với dự án Spring Boot, cấu trúc dự án đã được tạo tự động.

#### Rust

Khi chạy `cargo init`, tệp *src/main.rs* được tạo sẵn. Mở tệp và xóa mã mặc định.

### -4- Viết mã server

#### TypeScript

Import server mới và hàm khởi chạy. Đặt phần đăng ký trong một hàm tạo server (factory). Hàm khởi chạy sẽ thêm discovery, siêu dữ liệu của từng yêu cầu và các trường kết quả của giao thức.

```typescript
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

function createServer(): McpServer {
  const server = new McpServer({ name: "Demo", version: "1.0.0" });
  // Add the registrations from the next step here.
  return server;
}
```

#### Python

```python
# server.py

from mcp.server import MCPServer

# Create an MCP server
mcp = MCPServer("Demo")
```

#### .NET

```csharp
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ModelContextProtocol.Server;
using System.ComponentModel;

var builder = Host.CreateApplicationBuilder(args);
builder.Logging.AddConsole(consoleLogOptions =>
{
    // Configure all logs to go to stderr
    consoleLogOptions.LogToStandardErrorThreshold = LogLevel.Trace;
});

builder.Services
    .AddMcpServer()
    .WithStdioServerTransport()
    .WithToolsFromAssembly();
await builder.Build().RunAsync();

// add features
```

#### Java

Với Java, tạo các thành phần chính của server. Trước hết, sửa lớp ứng dụng chính:

*src/main/java/com/microsoft/mcp/sample/server/McpServerApplication.java*:

```java
package com.microsoft.mcp.sample.server;

import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.ai.tool.method.MethodToolCallbackProvider;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import com.microsoft.mcp.sample.server.service.CalculatorService;

@SpringBootApplication
public class McpServerApplication {

    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
    
    @Bean
    public ToolCallbackProvider calculatorTools(CalculatorService calculator) {
        return MethodToolCallbackProvider.builder().toolObjects(calculator).build();
    }
}
```

Tạo dịch vụ máy tính *src/main/java/com/microsoft/mcp/sample/server/service/CalculatorService.java*:

```java
package com.microsoft.mcp.sample.server.service;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Service;

/**
 * Service for basic calculator operations.
 * This service provides simple calculator functionality through MCP.
 */
@Service
public class CalculatorService {

    /**
     * Add two numbers
     * @param a The first number
     * @param b The second number
     * @return The sum of the two numbers
     */
    @Tool(description = "Add two numbers together")
    public String add(double a, double b) {
        double result = a + b;
        return formatResult(a, "+", b, result);
    }

    /**
     * Subtract one number from another
     * @param a The number to subtract from
     * @param b The number to subtract
     * @return The result of the subtraction
     */
    @Tool(description = "Subtract the second number from the first number")
    public String subtract(double a, double b) {
        double result = a - b;
        return formatResult(a, "-", b, result);
    }

    /**
     * Multiply two numbers
     * @param a The first number
     * @param b The second number
     * @return The product of the two numbers
     */
    @Tool(description = "Multiply two numbers together")
    public String multiply(double a, double b) {
        double result = a * b;
        return formatResult(a, "*", b, result);
    }

    /**
     * Divide one number by another
     * @param a The numerator
     * @param b The denominator
     * @return The result of the division
     */
    @Tool(description = "Divide the first number by the second number")
    public String divide(double a, double b) {
        if (b == 0) {
            return "Error: Cannot divide by zero";
        }
        double result = a / b;
        return formatResult(a, "/", b, result);
    }

    /**
     * Calculate the power of a number
     * @param base The base number
     * @param exponent The exponent
     * @return The result of raising the base to the exponent
     */
    @Tool(description = "Calculate the power of a number (base raised to an exponent)")
    public String power(double base, double exponent) {
        double result = Math.pow(base, exponent);
        return formatResult(base, "^", exponent, result);
    }

    /**
     * Calculate the square root of a number
     * @param number The number to find the square root of
     * @return The square root of the number
     */
    @Tool(description = "Calculate the square root of a number")
    public String squareRoot(double number) {
        if (number < 0) {
            return "Error: Cannot calculate square root of a negative number";
        }
        double result = Math.sqrt(number);
        return String.format("√%.2f = %.2f", number, result);
    }

    /**
     * Calculate the modulus (remainder) of division
     * @param a The dividend
     * @param b The divisor
     * @return The remainder of the division
     */
    @Tool(description = "Calculate the remainder when one number is divided by another")
    public String modulus(double a, double b) {
        if (b == 0) {
            return "Error: Cannot divide by zero";
        }
        double result = a % b;
        return formatResult(a, "%", b, result);
    }

    /**
     * Calculate the absolute value of a number
     * @param number The number to find the absolute value of
     * @return The absolute value of the number
     */
    @Tool(description = "Calculate the absolute value of a number")
    public String absolute(double number) {
        double result = Math.abs(number);
        return String.format("|%.2f| = %.2f", number, result);
    }

    /**
     * Get help about available calculator operations
     * @return Information about available operations
     */
    @Tool(description = "Get help about available calculator operations")
    public String help() {
        return "Basic Calculator MCP Service\n\n" +
               "Available operations:\n" +
               "1. add(a, b) - Adds two numbers\n" +
               "2. subtract(a, b) - Subtracts the second number from the first\n" +
               "3. multiply(a, b) - Multiplies two numbers\n" +
               "4. divide(a, b) - Divides the first number by the second\n" +
               "5. power(base, exponent) - Raises a number to a power\n" +
               "6. squareRoot(number) - Calculates the square root\n" + 
               "7. modulus(a, b) - Calculates the remainder of division\n" +
               "8. absolute(number) - Calculates the absolute value\n\n" +
               "Example usage: add(5, 3) will return 5 + 3 = 8";
    }

    /**
     * Format the result of a calculation
     */
    private String formatResult(double a, String operator, double b, double result) {
        return String.format("%.2f %s %.2f = %.2f", a, operator, b, result);
    }
}
```

<details>
<summary>Các thành phần chẩn đoán cho Java (tự chọn)</summary>

Những phần này không làm server đủ an toàn để vận hành thực tế. Triển khai từ xa cần thêm các biện pháp khác.

Tạo cấu hình khởi động *src/main/java/com/microsoft/mcp/sample/server/config/StartupConfig.java*:

```java
package com.microsoft.mcp.sample.server.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StartupConfig {
    
    @Bean
    public CommandLineRunner startupInfo() {
        return args -> {
            System.out.println("\n" + "=".repeat(60));
            System.out.println("Calculator MCP Server is starting...");
            System.out.println("MCP endpoint (Streamable HTTP): http://localhost:8080/mcp");
            System.out.println("Health check: http://localhost:8080/actuator/health");
            System.out.println("=".repeat(60) + "\n");
        };
    }
}
```

Tạo controller kiểm tra tình trạng *src/main/java/com/microsoft/mcp/sample/server/controller/HealthController.java*:

```java
package com.microsoft.mcp.sample.server.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
public class HealthController {
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("timestamp", LocalDateTime.now().toString());
        response.put("service", "Calculator MCP Server");
        return ResponseEntity.ok(response);
    }
}
```

Tạo bộ xử lý ngoại lệ *src/main/java/com/microsoft/mcp/sample/server/exception/GlobalExceptionHandler.java*:

```java
package com.microsoft.mcp.sample.server.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArgumentException(IllegalArgumentException ex) {
        ErrorResponse error = new ErrorResponse(
            "Invalid_Input", 
            "Invalid input parameter: " + ex.getMessage());
        return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
    }

    public static class ErrorResponse {
        private String code;
        private String message;

        public ErrorResponse(String code, String message) {
            this.code = code;
            this.message = message;
        }

        // Getters
        public String getCode() { return code; }
        public String getMessage() { return message; }
    }
}
```

Tạo banner riêng *src/main/resources/banner.txt*:

```text
_____      _            _       _             
 / ____|    | |          | |     | |            
| |     __ _| | ___ _   _| | __ _| |_ ___  _ __ 
| |    / _` | |/ __| | | | |/ _` | __/ _ \| '__|
| |___| (_| | | (__| |_| | | (_| | || (_) | |   
 \_____\__,_|_|\___|\__,_|_|\__,_|\__\___/|_|   
                                                
Calculator MCP Server v1.0
Spring Boot MCP Application
```

</details>

#### Rust

Thêm đoạn mã sau vào đầu tệp *src/main.rs* để import các thư viện và mô-đun cần thiết.

```rust
use rmcp::{
    handler::server::{router::tool::ToolRouter, wrapper::Parameters},
    model::{ProtocolVersion, ServerCapabilities, ServerConfig},
    schemars, tool, tool_handler, tool_router,
    transport::stdio,
    ServerHandler, ServiceExt,
};
use std::error::Error;
```

Server của chúng ta là một máy tính đơn giản, cộng được hai số. Tạo một struct biểu diễn yêu cầu tính toán.

```rust
#[derive(Debug, serde::Deserialize, schemars::JsonSchema)]
pub struct CalculatorRequest {
    pub a: f64,
    pub b: f64,
}
```

Tiếp theo, tạo struct biểu diễn server. Struct này giữ bộ định tuyến công cụ, dùng để đăng ký công cụ.

```rust
#[derive(Debug, Clone)]
pub struct Calculator {
    tool_router: ToolRouter<Self>,
}
```

Giờ triển khai struct `Calculator` để tạo server mới, và triển khai phần xử lý để cung cấp thông tin về server.

```rust
#[tool_router]
impl Calculator {
    pub fn new() -> Self {
        Self {
            tool_router: Self::tool_router(),
        }
    }
}

#[tool_handler(router = self.tool_router)]
impl ServerHandler for Calculator {
    fn get_info(&self) -> ServerConfig {
        ServerConfig::new(ServerCapabilities::builder().enable_tools().build())
            .with_protocol_version(ProtocolVersion::V_2026_07_28)
            .with_instructions("A simple calculator tool")
    }

    fn supported_protocol_versions(&self) -> std::borrow::Cow<'static, [ProtocolVersion]> {
        std::borrow::Cow::Borrowed(&[ProtocolVersion::V_2026_07_28])
    }
}
```

Cuối cùng là hàm main để khởi động server. Hàm này tạo một `Calculator` và phục vụ nó qua luồng vào và ra tiêu chuẩn.

```rust
#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let service = Calculator::new().serve(stdio()).await?;
    service.waiting().await?;
    Ok(())
}
```

Server giờ đã cung cấp được thông tin cơ bản về chính nó. Bước tiếp theo là thêm công cụ cộng số.

### -5- Thêm công cụ và tài nguyên

Thêm một công cụ và một tài nguyên bằng đoạn mã sau:

#### TypeScript

Bên trong hàm tạo server, đăng ký một công cụ với lược đồ đầy đủ và một mẫu tài nguyên:

```typescript
server.registerTool("add",
  { inputSchema: z.object({ a: z.number(), b: z.number() }) },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a + b) }]
  })
);

// Add a dynamic greeting resource
server.registerResource(
  "greeting",
  new ResourceTemplate("greeting://{name}", { list: undefined }),
  { mimeType: "text/plain" },
  async (uri, { name }) => ({
    contents: [{
      uri: uri.href,
      text: `Hello, ${name}!`
    }]
  })
);
```

Kết quả công cụ chứa `content`, còn kết quả tài nguyên chứa `contents`. SDK tự thêm `resultType: "complete"` khi gửi đi.

#### Python

```python
# Add an addition tool
@mcp.tool()
def add(a: int, b: int) -> int:
    """Add two numbers"""
    return a + b

# Add a dynamic greeting resource
@mcp.resource("greeting://{name}")
def get_greeting(name: str) -> str:
    """Get a personalized greeting"""
    return f"Hello, {name}!"
```

Trong đoạn mã trên, chúng ta đã:

- Định nghĩa công cụ `add` nhận hai tham số nguyên `a` và `b`.
- Tạo tài nguyên `greeting` nhận tham số `name`.

#### .NET

Thêm đoạn này vào tệp Program.cs:

```csharp
[McpServerToolType]
public static class CalculatorTool
{
    [McpServerTool, Description("Adds two numbers")]
    public static string Add(int a, int b) => $"Sum {a + b}";
}
```

#### Java

Các công cụ đã được tạo ở bước trước.

#### Rust

Thêm công cụ mới vào trong khối `impl Calculator`:

```rust
#[tool(description = "Adds a and b")]
async fn add(
    &self,
    Parameters(CalculatorRequest { a, b }): Parameters<CalculatorRequest>,
) -> String {
    (a + b).to_string()
}
```

### -6- Mã hoàn chỉnh

Thêm phần mã cuối cùng để server khởi động được:

#### TypeScript

Phục vụ hàm tạo server, không tự nối kết nối kiểu cũ. Tệp `src/index.ts` hoàn chỉnh:

```typescript
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

function createServer(): McpServer {
const server = new McpServer({
  name: "Demo",
  version: "1.0.0"
});

// Add an addition tool
server.registerTool("add",
  { inputSchema: z.object({ a: z.number(), b: z.number() }) },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a + b) }]
  })
);

// Add a dynamic greeting resource
server.registerResource(
  "greeting",
  new ResourceTemplate("greeting://{name}", { list: undefined }),
  { mimeType: "text/plain" },
  async (uri, { name }) => ({
    contents: [{
      uri: uri.href,
      text: `Hello, ${name}!`
    }]
  })
);

server.registerPrompt(
  "review-code",
  { argsSchema: z.object({ code: z.string() }) },
  ({ code }) => ({
    messages: [{
      role: "user",
      content: {
        type: "text",
        text: `Please review this code:\n\n${code}`
      }
    }]
  })
);

return server;
}

serveStdio(createServer, { legacy: "reject", onerror: console.error });
```

#### Python

```python
# server.py
from mcp.server import MCPServer

# Create an MCP server
mcp = MCPServer("Demo")


# Add an addition tool
@mcp.tool()
def add(a: int, b: int) -> int:
    """Add two numbers"""
    return a + b

@mcp.tool()
def subtract(a: int, b: int) -> int:
    """Subtract two numbers"""
    return a - b

# Add a dynamic greeting resource
@mcp.resource("greeting://{name}")
def get_greeting(name: str) -> str:
    """Get a personalized greeting"""
    return f"Hello, {name}!"


# Main execution block - this is required to run the server
if __name__ == "__main__":
    mcp.run()
```

#### .NET

Tạo tệp Program.cs với nội dung sau:

```csharp
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ModelContextProtocol.Server;
using System.ComponentModel;

var builder = Host.CreateApplicationBuilder(args);
builder.Logging.AddConsole(consoleLogOptions =>
{
    // Configure all logs to go to stderr
    consoleLogOptions.LogToStandardErrorThreshold = LogLevel.Trace;
});

builder.Services
    .AddMcpServer()
    .WithStdioServerTransport()
    .WithToolsFromAssembly();
await builder.Build().RunAsync();

[McpServerToolType]
public static class CalculatorTool
{
    [McpServerTool, Description("Adds two numbers")]
    public static string Add(int a, int b) => $"Sum {a + b}";
}
```

#### Java

Lớp ứng dụng chính hoàn chỉnh trông như sau:

```java
// McpServerApplication.java
package com.microsoft.mcp.sample.server;

import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.ai.tool.method.MethodToolCallbackProvider;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import com.microsoft.mcp.sample.server.service.CalculatorService;

@SpringBootApplication
public class McpServerApplication {

    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
    
    @Bean
    public ToolCallbackProvider calculatorTools(CalculatorService calculator) {
        return MethodToolCallbackProvider.builder().toolObjects(calculator).build();
    }
}
```

#### Rust

Mã hoàn chỉnh của server Rust trông như sau:

```rust
use rmcp::{
    ServerHandler, ServiceExt,
    handler::server::{router::tool::ToolRouter, wrapper::Parameters},
    model::{ProtocolVersion, ServerCapabilities, ServerConfig},
    schemars, tool, tool_handler, tool_router,
    transport::stdio,
};
use std::error::Error;

#[derive(Debug, Clone)]
pub struct Calculator {
    tool_router: ToolRouter<Self>,
}

#[derive(Debug, serde::Deserialize, schemars::JsonSchema)]
pub struct CalculatorRequest {
    pub a: f64,
    pub b: f64,
}

impl Default for Calculator {
    fn default() -> Self {
        Self::new()
    }
}

#[tool_router]
impl Calculator {
    pub fn new() -> Self {
        Self {
            tool_router: Self::tool_router(),
        }
    }

    #[tool(description = "Adds a and b")]
    async fn add(
        &self,
        Parameters(CalculatorRequest { a, b }): Parameters<CalculatorRequest>,
    ) -> String {
        (a + b).to_string()
    }
}

#[tool_handler(router = self.tool_router)]
impl ServerHandler for Calculator {
    fn get_info(&self) -> ServerConfig {
        ServerConfig::new(ServerCapabilities::builder().enable_tools().build())
            .with_protocol_version(ProtocolVersion::V_2026_07_28)
            .with_instructions("A simple calculator tool")
    }

    fn supported_protocol_versions(&self) -> std::borrow::Cow<'static, [ProtocolVersion]> {
        std::borrow::Cow::Borrowed(&[ProtocolVersion::V_2026_07_28])
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let service = Calculator::new().serve(stdio()).await?;
    service.waiting().await?;
    Ok(())
}
```

### -7- Chạy thử server

Khởi động server bằng lệnh sau:

#### TypeScript

Build trước khi kết nối client:

```sh
npm run build
```

`npm start` chờ JSON-RPC trên stdin. Thông thường client hoặc Inspector sẽ tự khởi chạy tiến trình này.

#### Python

```sh
mcp run server.py
```

Server chờ client qua stdio. Nhấn Ctrl+C để dừng trước khi mở Inspector, vì Inspector tự khởi chạy tiến trình server riêng.

#### .NET

Từ thư mục dự án:

```sh
dotnet run
```

#### Java

```bash
./mvnw clean install -DskipTests
java -jar target/calculator-server-0.0.1-SNAPSHOT.jar
```

#### Rust

Chạy các lệnh sau để định dạng mã và chạy server:

```sh
cargo fmt
cargo run
```

### -8- Dùng Inspector

Inspector có thể khởi động server và cho bạn tương tác để kiểm tra server hoạt động. Hãy chạy thử:

> [!NOTE]
> Trường "command" trên máy bạn có thể khác, vì nó chứa lệnh chạy server ứng với môi trường chạy của bạn.

#### TypeScript

Chạy Inspector 2.18.0 với discovery theo giao thức mới:

```sh
npx @modelcontextprotocol/inspector@2.18.0 --cli node build/index.js --protocol-era modern --method tools/list
```

Trong giao diện Inspector cũng chọn giao thức **modern**. Client phải cố định phiên bản `2026-07-28`, vì client của SDK mặc định dùng giao thức cũ.

#### Python

Từ thư mục chứa `server.py`, khởi động Inspector đúng phiên bản:

```sh
npx @modelcontextprotocol/inspector@2.18.0 mcp run server.py
```

Nếu công cụ hoặc IDE của bạn cho cấu hình lệnh và đối số, hãy đặt `python` vào trường `Command` và `server.py` vào `Arguments` để script chạy đúng.

#### .NET

Từ thư mục dự án:

```sh
npx @modelcontextprotocol/inspector@2.18.0 dotnet run
```

#### Java

Bảo đảm server máy tính đang chạy, rồi khởi động Inspector:

```cmd
npx @modelcontextprotocol/inspector@2.18.0
```

Trong giao diện web của Inspector:

1. Chọn "Streamable HTTP" làm loại kênh truyền
2. Đặt URL là `http://127.0.0.1:8080/mcp`
3. Nhấn "Connect"

Ảnh chụp Inspector 0.10.2 cũ dưới đây minh họa một kết quả công cụ. Ảnh dùng kênh truyền HTTP+SSE đã bị khuyến cáo ngừng dùng, không phải cấu hình Java ở trên.

![Inspector 0.10.2 hiển thị kết quả phép chia qua HTTP+SSE kiểu cũ.](../../../../03-GettingStarted/01-first-server/assets/tool.png)

Tiếp theo, tương tác với server.

Hai ảnh sau chụp Inspector 0.8.0 với một server stdio khác. Chúng chỉ minh họa trạng thái kết nối, không phải cấu hình Java hay bố cục Inspector hiện nay.

![Inspector 0.8.0 hiển thị một server stdio chưa kết nối và nút Connect.](../../../../03-GettingStarted/01-first-server/assets/connect.png)

1. Kết nối đến server. Ảnh cũ dưới đây có chỉ báo **Connected** màu xanh lá.

   ![Inspector 0.8.0 hiển thị một server stdio đã kết nối và chỉ báo Connected màu xanh lá.](../../../../03-GettingStarted/01-first-server/assets/connected.png)

1. Chọn **Tools**, liệt kê công cụ, chọn `add` rồi điền giá trị tham số.

   Ảnh stdio cũ dưới đây minh họa một kết quả của `add`:

   ![Inspector 0.8.0 hiển thị công cụ add với đầu vào 7 và 9, kết quả 16.](../../../../03-GettingStarted/01-first-server/assets/ran-tool.png)

Chúc mừng, bạn đã tạo và chạy được server đầu tiên!

#### Rust

Để chạy server Rust với MCP Inspector CLI, dùng lệnh sau:

```sh
npx @modelcontextprotocol/inspector@2.18.0 --cli cargo run --protocol-era modern --method tools/call --tool-name add --tool-arg a=1 b=2
```

### Các SDK chính thức

MCP có SDK chính thức cho nhiều ngôn ngữ:

- [C# SDK](https://github.com/modelcontextprotocol/csharp-sdk) – được duy trì cùng Microsoft
- [Java SDK](https://github.com/modelcontextprotocol/java-sdk) – được duy trì cùng Spring AI
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) – bản TypeScript chính thức
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk) – bản Python chính thức
- [Kotlin SDK](https://github.com/modelcontextprotocol/kotlin-sdk) – bản Kotlin chính thức
- [Swift SDK](https://github.com/modelcontextprotocol/swift-sdk) – được duy trì cùng Loopwork AI
- [Rust SDK](https://github.com/modelcontextprotocol/rust-sdk) – bản Rust chính thức

## Những điểm cần nhớ

- Chuẩn bị môi trường phát triển MCP khá đơn giản nhờ SDK cho từng ngôn ngữ
- Xây dựng MCP server là tạo và đăng ký công cụ với lược đồ rõ ràng
- Kiểm thử và gỡ lỗi là phần không thể thiếu để hệ thống đáng tin cậy

## Tự kiểm tra

Điều gì xảy ra khi client gọi một công cụ của server? Server chạy hàm xử lý của công cụ rồi trả kết quả cho client. Một hàm xử lý an toàn phải kiểm tra dữ liệu đầu vào.

## Ví dụ

- [Máy tính bằng Java](../samples/java/calculator/README.md)
- [Máy tính bằng .NET](../samples/csharp/)
- [Máy tính bằng JavaScript](../samples/javascript/README.md)
- [Máy tính bằng TypeScript](../samples/typescript/README.md)
- [Máy tính bằng Python](../samples/python/)
- [Máy tính bằng Rust](../samples/rust/)

## Bài tập về nhà

Tạo một MCP server đơn giản với công cụ do bạn tự chọn:

1. Viết công cụ bằng ngôn ngữ bạn thích (.NET, Java, Python, TypeScript hoặc Rust).
2. Định nghĩa tham số đầu vào và giá trị trả về.
3. Chạy Inspector để bảo đảm server hoạt động đúng.
4. Kiểm thử với nhiều đầu vào khác nhau.

## Lời giải

[Lời giải](./solution/README.md)

## Tài liệu tham khảo

- [Xây dựng tác nhân bằng Model Context Protocol trên Azure](https://learn.microsoft.com/azure/developer/ai/intro-agents-mcp)

## Học tiếp

Bài tiếp theo: [Bắt đầu với MCP client](../02-client/README.md)
