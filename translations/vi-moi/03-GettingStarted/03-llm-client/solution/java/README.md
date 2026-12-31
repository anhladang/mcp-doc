# Dùng client Java để kết nối LLM với server tính toán

> [!NOTE]
> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Ví dụ dùng LangChain4j 1.24.1 và Spring Boot 4.1.2. Client chọn rõ phiên bản `2026-07-28` để tránh tự động chuyển sang cơ chế bắt tay cũ. Hãy chạy server của bài 1 với kênh truyền `MODERN` của Spring AI 2.1.0.

Ứng dụng Java này dùng LangChain4j để kết nối mô hình MiniMax với dịch vụ tính toán MCP. MiniMax cung cấp API tương thích với OpenAI.

LLM là mô hình ngôn ngữ lớn. Định nghĩa công cụ cho mô hình biết có thể yêu cầu những thao tác nào và mỗi thao tác nhận đối số gì.

## Bạn sẽ học được gì?

Bạn sẽ kết nối mô hình với server tính toán rồi kiểm tra các phản hồi.

<a id="prerequisites"></a>

## Chuẩn bị

- Java 25 LTS (Temurin 25.0.5.1+2).
- Maven 3.9.16 hoặc Maven Wrapper đi kèm dự án.
- Khóa API MiniMax.
- [Server tính toán](../../../01-first-server/solution/java/README.md) đang chạy tại `http://127.0.0.1:8080/mcp`.

Chạy các lệnh trong thư mục ví dụ. Mỗi yêu cầu có thể phát sinh phí. MiniMax sẽ nhận các prompt mẫu và định nghĩa công cụ. Khi thay đổi ví dụ, chỉ dùng dữ liệu không nhạy cảm.

Với mỗi lời gọi do mô hình đề xuất, hãy đọc tên và đối số hiển thị rồi nhập `y` nếu đồng ý. Mọi câu trả lời khác hoặc việc chạy chương trình ngoài terminal tương tác đều khiến lời gọi bị từ chối. Việc bạn đồng ý không đảm bảo công cụ an toàn.

## Lấy khóa API

### 1. Chọn endpoint

- Toàn cầu – `https://api.minimax.io/v1`
- Trung Quốc – `https://api.minimaxi.com/v1`

### 2. Tạo khóa API

Đăng nhập tài khoản MiniMax, tạo khóa API rồi lưu khóa ở nơi an toàn.

### 3. Đặt biến môi trường

#### Windows – Command Prompt

```cmd
set OPENAI_API_KEY=your_minimax_api_key_here
set OPENAI_BASE_URL=https://api.minimax.io/v1
set MINIMAX_MODEL_ID=MiniMax-M3.1-Flash
```

#### Windows – PowerShell

```powershell
$env:OPENAI_API_KEY="your_minimax_api_key_here"
$env:OPENAI_BASE_URL="https://api.minimax.io/v1"
$env:MINIMAX_MODEL_ID="MiniMax-M3.1-Flash"
```

#### macOS và Linux

```bash
export OPENAI_API_KEY=your_minimax_api_key_here
export OPENAI_BASE_URL=https://api.minimax.io/v1
export MINIMAX_MODEL_ID=MiniMax-M3.1-Flash
```

## Thiết lập và cài đặt

1. Tải kho mã nếu cần rồi chuyển vào thư mục dự án.
2. Cài gói phụ thuộc bằng lệnh phù hợp với máy của bạn.

**Windows**

   ```cmd
   mvnw clean install
   ```

**macOS và Linux**

   ```bash
   ./mvnw clean install
   ```

**Nếu đã cài Maven cho toàn hệ thống**

   ```cmd
   mvn clean install
   ```

3. Đặt biến môi trường như hướng dẫn trong mục lấy khóa API.
4. Khởi động server tính toán đã liên kết ở trên trước khi chạy client. Endpoint Streamable HTTP của server là `http://127.0.0.1:8080/mcp`.

## Chạy ứng dụng

**Windows**

```cmd
mvnw clean package
java -jar target\calculator-llm-client-0.0.1-SNAPSHOT.jar
```

**macOS và Linux**

```bash
./mvnw clean package
java -jar target/calculator-llm-client-0.0.1-SNAPSHOT.jar
```

## Ứng dụng làm gì?

1. Cộng 24,5 và 17,3.
2. Tính căn bậc hai của 144.
3. Gọi chức năng trợ giúp để liệt kê các phép toán hiện có.

<a id="expected-output"></a>

## Kết quả mong đợi

Nếu chạy thành công, bạn sẽ thấy kết quả tương tự bên dưới. Cách diễn đạt và công cụ mô hình chọn có thể thay đổi.

```text
The sum of 24.5 and 17.3 is 41.8.
The square root of 144 is 12.
The calculator service provides the following functions: add, subtract, multiply, divide, sqrt, power...
```

<a id="troubleshooting"></a>

## Khắc phục sự cố

### Các lỗi thường gặp

- **OPENAI_API_KEY environment variable is not set** – Đặt `OPENAI_API_KEY` trong chính terminal bạn dùng để chạy ứng dụng. Nếu mở terminal mới, hãy đặt lại biến trước khi chạy.
- **Kết nối đến `127.0.0.1:8080` bị từ chối** – Kiểm tra xem server tính toán có đang chạy trên cổng 8080 hay cổng đó đang bị dịch vụ khác sử dụng.
- **Authentication failed** – Kiểm tra hiệu lực của khóa API và xem `OPENAI_BASE_URL` có trỏ đến đúng endpoint không.
- **Maven báo lỗi khi biên dịch** – Dùng `java -version` để xác nhận bạn đang dùng Java 25 LTS. Thử xóa kết quả biên dịch cũ bằng `mvnw clean`.

### Gỡ lỗi

Thêm đối số JVM sau khi chạy ứng dụng để bật nhật ký gỡ lỗi.

```cmd
java -Dlogging.level.dev.langchain4j=DEBUG -jar target\calculator-llm-client-0.0.1-SNAPSHOT.jar
```

Nhật ký có thể chứa dữ liệu trong yêu cầu. Hãy dùng ví dụ không nhạy cảm và kiểm tra nhật ký trước khi chia sẻ.

## Cấu hình

- Mặc định, ứng dụng dùng `MiniMax-M3.1-Flash`. Đặt `MINIMAX_MODEL_ID=MiniMax-M3` để chuyển sang mô hình còn lại.
- Ứng dụng giữ nguyên giá trị `MINIMAX_MODEL_ID` mà bạn đã đặt cho mô hình cũ hoặc mô hình tùy chỉnh. Khả năng sử dụng tùy thuộc vào endpoint.
- Nếu đã đặt `OPENAI_BASE_URL`, ứng dụng sẽ dùng URL đó. Nếu chưa, ứng dụng dùng `https://api.minimaxi.com/v1` khi `MINIMAX_REGION=cn_zh` và mặc định dùng `https://api.minimax.io/v1` trong các trường hợp khác.
- Ứng dụng kết nối đến dịch vụ MCP tại `http://127.0.0.1:8080/mcp` qua Streamable HTTP.
- Thời gian chờ mỗi yêu cầu là 60 giây.

## Các thư viện chính

- **LangChain4j** tích hợp AI và quản lý công cụ.
- **LangChain4j MCP** hỗ trợ giao thức MCP.
- **LangChain4j OpenAI official** kết nối với API tương thích OpenAI của MiniMax.
- **Spring Boot** cung cấp khung ứng dụng và cơ chế tiêm phụ thuộc (dependency injection).

## Kiểm thử ngoại tuyến

Chạy `mvn clean verify` để kiểm thử yêu cầu gửi đến mô hình bằng dịch vụ mô phỏng trên máy. Bộ kiểm thử cũng dùng môi trường MCP theo giao thức hiện hành để kiểm tra chính hàm tạo client của ứng dụng. Không có yêu cầu nào được gửi đến MiniMax hay Azure. Để kiểm chứng việc gọi mô hình thật, bạn cần dùng thông tin xác thực của mình.

## Giấy phép

Xem [giấy phép của kho mã](../../../../../../LICENSE).

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

Kiểm thử ngoại tuyến có chứng minh thông tin xác thực của bạn hợp lệ không? Không. Muốn kiểm tra, bạn cần gọi dịch vụ thật với thông tin xác thực của mình và một bản triển khai đang hoạt động.

## Tóm tắt

Client kết nối mô hình với các công cụ tính toán do MCP server cung cấp.

## Học tiếp

[Sử dụng server trong VS Code](../../../04-vscode/README.md)
