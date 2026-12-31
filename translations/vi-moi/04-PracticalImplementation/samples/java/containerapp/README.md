# Máy tính có kiểm tra an toàn nội dung

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Java 25 LTS (Temurin 25.0.5.1+2), Maven 3.9.16, Spring Boot 4.1.2 và LangChain4j 1.24.1. MCP client chọn rõ `2026-07-28`, không lùi về giao thức cũ.

Đây là nhánh nâng cao tự chọn của [bài triển khai thực tế](../../../README.md), dự kiến 60–120 phút, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Bạn nên quen với Java, cách chạy HTTP MCP server và biến môi trường. Kiểm thử ngoại tuyến không cần tài nguyên Azure. Phần web cần một mô hình đã triển khai trên Microsoft Foundry, tài nguyên Azure Content Safety và server máy tính đang chạy. Dịch vụ đám mây có thể mất phí.

Bạn sẽ theo dõi một prompt đi qua bước kiểm tra, mô hình và công cụ máy tính, rồi xác định những kiểm tra nào không thay được xác thực hay phân quyền. LangChain4j là thư viện Java kết nối mô hình với MCP client. Endpoint là địa chỉ ứng dụng dùng để gọi dịch vụ. Bản triển khai mô hình là mô hình được cung cấp tại một endpoint của dịch vụ.

## Kiến trúc hệ thống

Dự án minh họa một ứng dụng web kiểm tra an toàn nội dung trước khi chuyển prompt của người dùng đến dịch vụ máy tính qua Model Context Protocol (MCP).

![Sơ đồ tuần tự gồm bước kiểm tra prompt, gọi máy tính và kiểm tra phản hồi.](../../../../../../04-PracticalImplementation/samples/java/containerapp/src/main/resources/diagrams/plant.png)

Bước "Display warning" trong sơ đồ chưa đầy đủ với phản hồi không an toàn: phần phân tích an toàn được hiển thị còn chứa cả văn bản phản hồi bị gắn cờ.

### Cách hoạt động

1. **Người dùng nhập**: người dùng nhập prompt tính toán trên giao diện web
2. **Kiểm tra an toàn nội dung (đầu vào)**: Azure Content Safety API phân tích prompt
3. **Quyết định an toàn (đầu vào)**:
   - Nếu nội dung an toàn (mức độ < 2 ở mọi loại), chuyển tiếp đến máy tính
   - Nếu nội dung bị coi là có thể gây hại, dừng lại và trả cảnh báo
4. **Tích hợp máy tính**: LangChain4j xử lý nội dung an toàn và giao tiếp với MCP server máy tính
5. **Kiểm tra an toàn nội dung (đầu ra)**: Azure Content Safety API phân tích phản hồi của bot
6. **Quyết định an toàn (đầu ra)**:
   - Nếu phản hồi an toàn, hiển thị cho người dùng
   - Nếu phản hồi bị coi là có thể gây hại, ô phản hồi hiện cảnh báo, nhưng phần phân tích an toàn vẫn chứa văn bản bị gắn cờ
7. **Phản hồi**: kết quả (nếu an toàn) được hiển thị cùng cả hai phần phân tích an toàn

## Dùng Model Context Protocol với dịch vụ máy tính

Dự án minh họa cách dùng Model Context Protocol (MCP) để gọi dịch vụ máy tính từ LangChain4j. Phần triển khai dùng một MCP server trên máy, chạy ở cổng 8080, để cung cấp các phép tính.

### Thiết lập Azure Content Safety

Trước khi dùng tính năng an toàn nội dung, bạn cần tạo tài nguyên Azure Content Safety:

1. Đăng nhập [Azure Portal](https://portal.azure.com)
2. Nhấn "Create a resource" và tìm "Content Safety"
3. Chọn "Content Safety" rồi nhấn "Create"
4. Nhập tên duy nhất cho tài nguyên
5. Chọn gói đăng ký và nhóm tài nguyên (hoặc tạo mới)
6. Chọn khu vực được hỗ trợ (xem [các khu vực có dịch vụ](https://azure.microsoft.com/en-us/global-infrastructure/services/?products=cognitive-services))
7. Chọn mức giá phù hợp
8. Nhấn "Create" để triển khai
9. Khi xong, nhấn "Go to resource"
10. Ở khung bên trái, trong "Resource Management", chọn "Keys and Endpoint"
11. Sao chép một trong hai key và URL endpoint để dùng ở bước sau

### Cấu hình biến môi trường

Đặt endpoint mô hình Microsoft Foundry, API key và tên bản triển khai có sẵn trong terminal sẽ khởi động ứng dụng. Ví dụ sau dành cho PowerShell. Thay các giá trị mẫu trên máy bạn và không bao giờ commit key:

```powershell
$env:AZURE_OPENAI_ENDPOINT = "https://<resource-name>.openai.azure.com"
$env:AZURE_OPENAI_API_KEY = "<api-key>"
$env:AZURE_OPENAI_DEPLOYMENT = "<deployment-name>"
$env:CONTENT_SAFETY_ENDPOINT = "<content-safety-endpoint>"
$env:CONTENT_SAFETY_KEY = "<content-safety-key>"
```

Trong shell POSIX, dùng `export`:

```sh
export AZURE_OPENAI_ENDPOINT="https://<resource-name>.openai.azure.com"
export AZURE_OPENAI_API_KEY="<api-key>"
export AZURE_OPENAI_DEPLOYMENT="<deployment-name>"
```

Với tính năng an toàn nội dung, đặt:
```sh
export CONTENT_SAFETY_ENDPOINT="<your_content_safety_endpoint>"
export CONTENT_SAFETY_KEY="<your_content_safety_key>"
```

Ứng dụng cần thông tin xác thực hợp lệ. Nếu thiếu thiết lập Content Safety, giá trị mẫu sẽ được dùng và không xác thực được. Thiếu endpoint mô hình thì ứng dụng không khởi động. Đừng dán thông tin bí mật vào prompt hay chia sẻ nội dung terminal có chứa chúng.

### Khởi động MCP server máy tính

Trong terminal khác, theo [hướng dẫn server máy tính Java](../../../../03-GettingStarted/01-first-server/solution/java/README.md) để build và chạy server ở localhost:8080. Giữ server chạy khi dùng ứng dụng. Client kết nối đến `http://127.0.0.1:8080/mcp` qua Streamable HTTP.

## Mô tả dự án

Dự án minh họa việc tích hợp Model Context Protocol (MCP) với LangChain4j để gọi dịch vụ máy tính. Các điểm chính:

- Dùng MCP kết nối đến dịch vụ máy tính cho các phép toán cơ bản
- Kiểm tra an toàn nội dung hai lớp, cho cả prompt của người dùng và phản hồi của bot
- Tích hợp với mô hình Microsoft Foundry đã triển khai qua LangChain4j
- Dùng kênh Streamable HTTP cho MCP (`StreamableHttpMcpTransport` của LangChain4j)
- Xây dựng với Java 25 LTS, Spring Boot 4.1.2 và LangChain4j 1.24.1

## Build và kiểm thử

```powershell
mvn clean verify
```

Chạy lệnh từ `04-PracticalImplementation/samples/java/containerapp`, kết quả mong đợi là `BUILD SUCCESS` của Maven. Nếu không tìm thấy Maven hoặc Java, kiểm tra phiên bản đã cài và `PATH`. Nếu tải gói lỗi, kiểm tra kết nối đến registry và thử lại sau khi biết nguyên nhân.

Kiểm thử ngoại tuyến khởi động một server thử trên máy, xác nhận MCP client tìm hiểu, liệt kê và gọi được công cụ với đúng phiên bản và header HTTP. Các bài khác thay mô hình và dịch vụ Content Safety bằng thành phần giả lập, nên kiểm tra được việc lọc đầu vào và đầu ra mà không cần Azure. Danh sách công cụ là cố định, client không đăng ký nhận thay đổi.

Microsoft Entra ID là dịch vụ quản lý danh tính và truy cập của Microsoft. Content Safety thật, lời gọi mô hình Microsoft Foundry, Entra ID và triển khai Azure cần thông tin xác thực riêng và phải kiểm tra riêng. Ứng dụng web mặc định chỉ lắng nghe trên `127.0.0.1`. Hãy xem lại xác thực và các biện pháp bảo vệ HTTP trước khi mở ra ngoài máy.

## Tích hợp Content Safety

Dự án kiểm tra cả đầu vào của người dùng lẫn phản hồi của hệ thống:

1. **Kiểm tra đầu vào**: mọi prompt được phân tích để phát hiện các loại nội dung gây hại như thù ghét, bạo lực, tự gây hại và tình dục trước khi xử lý.

2. **Kiểm tra đầu ra**: hệ thống kiểm tra phản hồi được tạo ra bằng cùng bộ lọc. Phần phân tích hiển thị văn bản đã kiểm tra, kể cả phản hồi bị gắn cờ.

Việc kiểm tra giúp giảm rủi ro nhưng không bảo đảm phát hiện mọi nội dung gây hại. Hãy xem lại các loại nội dung và ngưỡng của dịch vụ cho trường hợp của bạn.

## Giao diện web

Ứng dụng có giao diện web dễ dùng để tương tác với máy tính có kiểm tra an toàn nội dung:

### Tính năng giao diện web

- Biểu mẫu đơn giản, trực quan để nhập prompt tính toán
- Kiểm tra an toàn nội dung hai lớp (đầu vào và đầu ra)
- Phản hồi tức thì về độ an toàn của prompt và phản hồi
- Chỉ báo an toàn theo màu để dễ hiểu
- Thiết kế gọn gàng, hiển thị tốt trên nhiều thiết bị
- Có sẵn prompt an toàn mẫu để hướng dẫn người dùng

### Dùng giao diện web

1. Khởi động ứng dụng:
   ```sh
   mvn spring-boot:run
   ```

2. Mở trình duyệt và vào `http://localhost:8087`

3. Nhập prompt tính toán vào ô văn bản (ví dụ "Calculate the sum of 24.5 and 17.3")

4. Nhấn "Submit" để xử lý

5. Xem kết quả, gồm:
   - Phân tích an toàn nội dung của prompt
   - Kết quả tính (nếu prompt an toàn)
   - Phân tích an toàn nội dung của phản hồi
   - Cảnh báo an toàn nếu đầu vào hoặc đầu ra bị gắn cờ

Với ví dụ trên, phản hồi thành công sẽ có kết quả `41.8` và cả hai phần phân tích an toàn. Cách diễn đạt của mô hình có thể khác. Nếu không khởi động được, kiểm tra biến môi trường và server máy tính có lắng nghe ở cổng 8080 không. Nếu bước kiểm tra hoặc gọi mô hình lỗi, xem lại endpoint, bản triển khai, thông tin xác thực và quyền truy cập dịch vụ liên quan. Đừng để lộ thông tin xác thực khi chia sẻ lỗi. Nhấn Ctrl+C trong từng terminal để dừng cả hai tiến trình. Khi xong, xóa các tài nguyên đám mây chỉ tạo cho bài này.

## Tự kiểm tra và học tiếp

**Tự kiểm tra:** Prompt qua được bước kiểm tra đầu vào có nghĩa là phản hồi an toàn, hoặc người dùng được phép gọi công cụ không? Không. Ứng dụng kiểm tra phản hồi riêng, và việc kiểm tra không cấp quyền hay bảo đảm an toàn.

Ứng dụng kiểm tra prompt, gọi mô hình và máy tính với đầu vào được chấp nhận, rồi kiểm tra phản hồi. Đây là demo trên máy, không phải ranh giới bảo mật cho hệ thống thật. Quay lại [bài tập của bài học](../../../README.md#exercise) hoặc tiếp tục với [thực hành tốt nhất](../../../../08-BestPractices/README.md).
