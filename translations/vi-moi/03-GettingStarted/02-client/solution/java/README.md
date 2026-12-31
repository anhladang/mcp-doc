# Gọi công cụ tính toán bằng MCP client viết với Java

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng MCP Java SDK 2.2.0 chính thức do Spring AI 2.1.0 quản lý trên Spring Boot 4.1.2.

## Bạn sẽ học được gì?

- Tìm hiểu các tính năng của server và liệt kê công cụ.
- Dùng các lớp dựng yêu cầu có khai báo kiểu (request builder) của SDK để gọi từng công cụ tính toán.
- Gửi các yêu cầu HTTP độc lập mà không cần tạo phiên hay bắt tay khởi tạo.

<a id="prerequisites"></a>

## Chuẩn bị

- Cài Java 25 LTS, chẳng hạn Temurin 25.0.5.1+2.
- Cài Maven 3.9.16 hoặc dùng Maven Wrapper có sẵn.
- Khởi chạy [server tính toán ở bài 1](../../../01-first-server/solution/java/README.md) tại `http://127.0.0.1:8080/mcp` với cấu hình `spring.ai.mcp.server.protocol=MODERN`.
- Xem lại [bài viết client đầu tiên](../../README.md).

## Biên dịch và kiểm thử

Chạy lệnh sau trong thư mục ví dụ.

```powershell
.\mvnw.cmd clean verify
```

Trên macOS hoặc Linux, dùng `./mvnw clean verify`.

## Chạy client

Để server tính toán chạy trong một terminal khác, sau đó chạy client.

```powershell
java -jar target\calculator-client-0.0.1-SNAPSHOT.jar
```

Client in thông tin khám phá được về server, danh sách công cụ và kết quả của các phép cộng, trừ, nhân, chia, lũy thừa, căn bậc hai, chia lấy dư, trị tuyệt đối và lệnh trợ giúp. Ví dụ, phép cộng trả về `5.00 + 3.00 = 8.00`. Dấu phân cách thập phân tùy thuộc vào thiết lập vùng trên máy.

## Cách client gửi yêu cầu

`SDKClient.java` sử dụng các gói dành cho giao thức hiện đại trong SDK chính thức.

```java
var transport = HttpClientMcpTransport.builder("http://127.0.0.1:8080/mcp").build();
```

Đoạn mã sau tạo một client đồng bộ rồi truy vấn thông tin server.

```java
var client = McpClient.sync(this.transport).build();
System.out.println("Server = " + client.discover());
```

Đây là cách gọi một công cụ.

```java
CallToolResult resultAdd = client.tool("add").arguments(Map.of("a", 5.0, "b", 3.0)).call();
```

Trong mỗi yêu cầu, SDK cung cấp siêu dữ liệu về phiên bản và khả năng của client, cùng các header HTTP `MCP-Protocol-Version`, `Mcp-Method` và `Mcp-Name`. Server trả về `resultType: "complete"`. Phản hồi cho bước discovery và các yêu cầu liệt kê còn kèm siêu dữ liệu về bộ nhớ đệm.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu kết nối bị từ chối, hãy khởi động server của bài 1. Nếu bước discovery thất bại, kiểm tra xem server có dùng Spring AI 2.1.0 và chế độ `MODERN` không. Kênh truyền cũ dựa trên phiên không phù hợp với ví dụ này.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Vì sao phải khởi động riêng server tính toán? Client kết nối với endpoint Streamable HTTP có sẵn và không tự khởi chạy server.

## Tóm tắt

Client tìm hiểu các tính năng của HTTP server đang chạy rồi gọi các công cụ tính toán.

## Học tiếp

[Tích hợp LLM vào client](../../../03-llm-client/README.md)
