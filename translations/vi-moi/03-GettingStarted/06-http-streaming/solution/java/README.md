# Theo dõi tiến độ tính toán qua HTTP bằng Java

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bạn sẽ chạy server và client Java để theo dõi tiến độ tính toán ngay trong lúc xử lý yêu cầu HTTP.

<a id="prerequisites"></a>

## Chuẩn bị

Dùng Java 25 LTS (Temurin 25.0.5.1+2), Maven 3.9.16, Spring Boot 4.1.2, Spring AI 2.1.0 và MCP Java SDK 2.2.0. Hãy đọc trước [bài Streamable HTTP](../../README.md).

## Bạn sẽ học được gì?

- Cung cấp công cụ tính toán MCP qua Streamable HTTP.
- Gửi thông báo tiến độ trước khi phép tính hoàn tất.
- Dùng SDK chính thức để nhận luồng thông báo và kết quả cuối cùng.
- Trả về lỗi công cụ khi phép toán không hợp lệ.

**Nếu bạn đã xem ví dụ cũ**, yêu cầu `GET /calculate` dùng SSE trước đây đã được thay bằng `POST /mcp`. SSE vẫn được dùng để đóng gói từng sự kiện trong phản hồi POST. Ở đây không có kênh truyền SSE riêng hay kết nối GET cho phép tiếp tục sau khi gián đoạn.

## Thiết lập

Trong thư mục `calculator-server`, chạy các lệnh sau.

```powershell
mvn clean verify
java -jar target\calculator-server-0.0.1-SNAPSHOT.jar
```

Server lắng nghe tại `127.0.0.1:8080`, chỉ cho phép các header Host và Origin trỏ về máy cục bộ. Không cần tạo phiên hay bắt tay khởi tạo. Ví dụ không xác thực người gọi, vì vậy đừng mở server cho người ngoài truy cập.

Mở terminal khác ở thư mục `calculator-client`, sau đó chạy các lệnh dưới đây.

```powershell
mvn clean verify
java -jar target\calculator-client-0.0.1-SNAPSHOT.jar
```

Trên macOS và Linux, dùng dấu `/` trong đường dẫn đến tệp JAR.

## Luồng thông báo hoạt động như thế nào?

Phương thức `CalculatorController.calculate` được đánh dấu bằng `@McpTool`. Tham số `McpSyncNotifier` cho Spring AI biết cần gửi phản hồi theo luồng. Trước khi công cụ trả kết quả MCP cuối cùng, `notifier.progress` phát các thông báo tiến độ. SDK xử lý việc đóng gói dữ liệu HTTP và siêu dữ liệu của yêu cầu.

Client truy vấn thông tin server rồi thực hiện lời gọi sau.

```java
static CallToolResult calculate(McpSyncClient client) {
    return client.tool("calculate")
        .arguments(Map.of("a", 7, "b", 5, "op", "mul"))
        .progress(progress -> System.out.println(progress.message()))
        .call();
}
```

Bạn sẽ thấy `Calculating: 7.0 mul 5.0`, sau đó là `Calculation complete` và cuối cùng là kết quả chứa `35.0`. Mỗi kết quả đều có trường `resultType`.

## Phép toán và lỗi

Công cụ `calculate` yêu cầu hai số `a` và `b` cùng chuỗi `op` nhận một trong bốn giá trị `add`, `sub`, `mul` hoặc `div`. Nếu chia cho 0 hoặc chọn phép toán không tồn tại, công cụ trả lỗi thay vì báo thành công với giá trị `NaN`.

## Kiểm thử

Trong thư mục server, chạy `mvn clean verify`. Bộ kiểm thử mở một cổng ngẫu nhiên trên máy rồi dùng client của SDK chính thức để kiểm tra discovery, danh sách công cụ, bốn phép toán, thứ tự thông báo tiến độ và các trường hợp lỗi. Nó còn xác nhận hai danh sách tài nguyên và prompt đều trống. Bạn không cần thông tin xác thực hay dịch vụ bên ngoài.

Khi server đang chạy, kiểm tra công cụ từ dòng lệnh.

```powershell
npx @modelcontextprotocol/inspector@2.18.0 `
  --cli http://127.0.0.1:8080/mcp --transport http --protocol-era modern `
  --connect-timeout 15000 --method tools/call --tool-name calculate `
  --tool-arg a=7 b=5 op=mul
```

Lệnh chọn rõ phiên bản giao thức để tránh mặc định cũ của Inspector khi kết nối với server chưa cấu hình sẵn. Nội dung cuối cùng công cụ trả về là `35.0`.

Client dùng địa chỉ cố định `127.0.0.1:8080`. Nếu cổng 8080 đang bận, chỉ dừng dịch vụ đang dùng cổng đó nếu bạn quản lý nó, sau đó mới khởi động server. Để dừng từng ứng dụng, nhấn Ctrl+C trong terminal tương ứng.

<a id="troubleshooting"></a>

## Khắc phục sự cố

Nếu client không kết nối được, hãy xác nhận server đang chạy tại `127.0.0.1:8080`. Nếu terminal không tìm thấy lệnh Maven, hãy cài Maven 3.9.16 và kiểm tra biến PATH.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Khi nào client nhận thông báo tiến độ? Ngay trong lúc server xử lý yêu cầu, trước khi công cụ trả kết quả cuối cùng.

## Tóm tắt

Server gửi dần các thông báo tiến độ rồi mới trả kết quả công cụ.

## Học tiếp

[MCP Inspector](../../../13-mcp-inspector/README.md)
