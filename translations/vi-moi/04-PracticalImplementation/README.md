# Ứng dụng MCP vào thực tế

[![Xây dựng, kiểm thử và triển khai ứng dụng MCP](../../../images/video-thumbnails/05.png)](https://youtu.be/vCN9-mKBDfQ)

Nếu video minh họa cú pháp SDK cũ, hãy dùng mã nguồn theo đúng phiên bản ghi bên dưới.

Trong chương này, bạn sẽ tự xây dựng công cụ, tài nguyên, mẫu prompt và client. Trước tiên, hãy chạy một ví dụ trên máy và quan sát cách client và server trao đổi thông điệp. Sau đó, bạn sẽ tìm hiểu cần bổ sung những biện pháp kiểm soát nào khi triển khai qua mạng.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ trung cấp.** Dành khoảng 60–120 phút thực hành, chưa tính thời gian thiết lập, tải xuống và tạo tài nguyên đám mây.

## Trước khi bắt đầu

Hãy hoàn thành hai bài [kiểm thử](../03-GettingStarted/08-testing/README.md) và [triển khai](../03-GettingStarted/09-deployment/README.md). Bạn cần biết chạy một server trên máy, dùng client gọi công cụ và giải thích vì sao truy cập từ xa cần cả xác thực lẫn phân quyền. Chỉ cần chọn một ngôn ngữ bạn đọc được và cài môi trường chạy tương ứng.

Bốn thuật ngữ sẽ xuất hiện nhiều lần trong bài này.

- **SDK** (bộ công cụ phát triển phần mềm) cung cấp các thư viện giúp bạn xây dựng ứng dụng.
- **stdio** (luồng vào và ra tiêu chuẩn) cho phép client trao đổi thông điệp với một tiến trình do chính client khởi chạy.
- **Bộ nhớ đệm (cache)** lưu kết quả để có thể dùng lại. Siêu dữ liệu đi kèm cho biết client có được dùng lại kết quả hay không và trong bao lâu.
- **Gateway** nằm giữa client và server, có thể kiểm tra hoặc định tuyến các yêu cầu đi qua mạng.

## Mục tiêu bài học

- Triển khai các tính năng MCP bằng SDK chính thức.
- Kiểm thử và gỡ lỗi quá trình giao tiếp giữa client và server thật.
- Xây dựng công cụ, tài nguyên và mẫu prompt dùng lại được.
- Thiết kế quy trình kết hợp nhiều công cụ.
- Giải thích cách phân trang, xử lý lỗi và phân định trách nhiệm khi triển khai từ xa.

## Thực hành với một ví dụ tự chọn

1. Chọn một hàng trong bảng và làm theo hướng dẫn thiết lập, kiểm thử. Nếu muốn xem cả server lẫn client trong cùng một ví dụ, hãy bắt đầu bằng Python.
2. Tìm một công cụ đã đăng ký. Theo dõi các giá trị đầu vào từ lúc client gọi công cụ đến khi nhận kết quả. Nếu ví dụ có tài nguyên hoặc mẫu prompt, hãy tìm cả phần đó trong mã.
3. Chạy ca kiểm thử với đầu vào không hợp lệ. Phân biệt lỗi kiểm tra dữ liệu, lỗi khi chạy công cụ và lỗi kết nối.
4. Quay lại đây để làm bài tập và trả lời câu hỏi cuối bài.

README của mỗi ví dụ dùng lệnh PowerShell. Hãy chạy lệnh từ đúng thư mục ghi trong README. Từng ngôn ngữ có cách thiết lập và các gói phụ thuộc riêng.

| Ví dụ | Phiên bản SDK | Môi trường chạy | Trọng tâm |
| --- | --- | --- | --- |
| [C#](samples/csharp/README.md) | `ModelContextProtocol` `2.4.1` | .NET SDK `10.0.404` | HTTP server và cách điều phối các thành phần trên máy bằng Aspire |
| [Java](samples/java/containerapp/README.md) | Java SDK `2.2.0`, Spring AI `2.1.0` | JDK `25.0.5.1+2`, Maven `3.9.16` | Tích hợp Spring và tách phần gọi dịch vụ của nhà cung cấp |
| [JavaScript](samples/javascript/README.md) | Các gói server/client `2.4.0` | Node.js `26.14.0` | Công cụ sinh văn bản, mẫu URI tài nguyên và sự kiện |
| [TypeScript](samples/typescript/README.md) | Các gói server/client `2.4.0` | Node.js `26.14.0` | Phiên bản có khai báo kiểu và bộ kiểm thử giao thức dùng chung với JavaScript |
| [Python](samples/python/README.md) | `mcp` `2.3.0` | CPython `3.13.17` | Công cụ, tài nguyên, mẫu prompt và client hoàn chỉnh |
| [Phân trang](pagination/README.md) | `mcp` `2.3.0` | CPython `3.13.17` | Giới hạn số mục trên mỗi trang danh mục và kiểm tra con trỏ |
| [Bộ nhớ đệm](caching/README.md) | `mcp` `2.3.0` | CPython `3.13.17` | Gợi ý `ttlMs` và `cacheScope`, các chế độ lưu đệm và kho dữ liệu dùng chung |

Bảng trên nêu các phiên bản dùng làm mốc kiểm tra. Từng host hay dịch vụ bên ngoài có thể hỗ trợ phiên bản giao thức khác. SDK và giao thức được đánh số phiên bản riêng. Hãy xem hướng dẫn thiết lập và kết quả kiểm tra của từng ví dụ.

Công cụ sinh văn bản trong ví dụ Node.js và Python dùng `demo-model` với phản hồi mô phỏng. Vì không gọi nhà cung cấp thật, các ví dụ này chưa cho biết chất lượng mô hình, độ trễ hay số token thực tế. Khi cần, bộ kiểm thử thay thành phần gọi dịch vụ bằng một bản mô phỏng. Bạn phải kiểm tra riêng các lời gọi đến dịch vụ đám mây thật.

### Tài liệu chính thức

- [Tổng quan về SDK](https://modelcontextprotocol.io/docs/sdk)
- [C# SDK](https://github.com/modelcontextprotocol/csharp-sdk)
- [Java SDK](https://github.com/modelcontextprotocol/java-sdk)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)
- [Đặc tả hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/)

## Triển khai các tính năng cơ bản của server

**Tài nguyên (resource)** cung cấp ngữ cảnh qua URI. Hãy lấy danh sách tài nguyên hoặc các mẫu URI, sau đó đọc một URI cụ thể. Ví dụ Python cung cấp `models://` và mẫu `greeting://{name}`. Với dữ liệu không công khai, server vẫn phải kiểm tra quyền truy cập.

**Mẫu prompt** cung cấp các thông điệp mà ứng dụng có thể dùng nhiều lần để gửi cho mô hình. Ví dụ, prompt `review_code` trong Python chèn mã bạn cung cấp vào một yêu cầu rà soát. Việc lấy prompt không tự chạy hay rà soát mã.

**Công cụ (tool)** là thao tác có thể gọi với đầu vào được mô tả bằng lược đồ. Mô hình có thể đề xuất lời gọi. Host kiểm soát việc thực thi, xin người dùng chấp thuận và quản lý quyền truy cập. Khi triển khai, hãy kiểm tra đối số, kiểm tra quyền thực hiện thao tác và trả về lỗi rõ ràng khi thất bại. Dữ liệu đúng lược đồ chưa đủ để cho phép thực thi.

Hãy đọc các tệp nguồn được liên kết trong bài. Tránh sao chép những đoạn mã cũ dùng `.tool(...)`, bước khởi tạo phiên hoặc hàm gọi ngược từ server về client. Các ví dụ Node.js đăng ký tính năng qua SDK dạng mô-đun và dùng điểm vào `serveStdio`. Client Python cố định phiên bản và chủ động gửi yêu cầu khám phá tính năng (discovery). Nhờ vậy, bạn quan sát được phản hồi thật thay vì kết quả mà SDK tự tạo và lưu đệm khi phiên bản đã được cố định.

## Kiểm thử cách xử lý giao thức

Giao thức hiện hành không dùng `initialize`, `notifications/initialized` hay `Mcp-Session-Id`. Mỗi yêu cầu mang theo phiên bản và siêu dữ liệu của client. Server phải triển khai `server/discover`, trả về siêu dữ liệu của mình và từ chối phiên bản không hỗ trợ.

Các bài kiểm thử khởi chạy client và server thật. Một số bài cho hai tiến trình trao đổi qua stdio. Một số khác gửi yêu cầu HTTP tới địa chỉ loopback để lưu lượng chỉ đi trong máy. Có bài kiểm tra cả thông điệp gốc, gồm loại kết quả và siêu dữ liệu về bộ nhớ đệm, để thấy cả những chi tiết có thể không xuất hiện trong giao diện Inspector.

Bộ kiểm thử Node.js dùng chung cài cả hai phiên bản JavaScript và TypeScript, biên dịch TypeScript rồi chạy một lần từ JavaScript. Bộ kiểm thử Python còn khởi chạy các chương trình phân trang và lưu đệm. Xem README tương ứng để biết lệnh chính xác.

**Với server dùng stdio, đừng ghi nhật ký vào stdout.** Hãy tìm nguyên nhân lỗi trước khi thử lại. Nếu một yêu cầu ghi đã thành công nhưng phản hồi bị mất, gửi lại yêu cầu có thể làm dữ liệu bị ghi hai lần. Bạn cần hai biện pháp sau.

- **Khóa thao tác (operation key)** giúp ứng dụng nhận ra các lần gửi lại cùng một yêu cầu ghi. Server phải kiểm tra và lưu khóa này.
- **Đối chiếu kết quả (reconciliation)** nghĩa là kiểm tra xem thay đổi đã có hiệu lực chưa trước khi quyết định bước tiếp theo.

Nếu cần xử lý danh sách lớn, hãy xem [bài tập phân trang](pagination/README.md).

<a id="inspector-cli-setup"></a>

## Thiết lập Inspector CLI

Inspector là công cụ tùy chọn để gửi yêu cầu tới MCP server. Bạn có thể chạy các bài kiểm thử mẫu mà không cần cài Inspector. Nếu muốn dùng, hãy [biên dịch từ mã nguồn](../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/inspector/README.md#build-the-official-cli) phiên bản `2.18.0` rồi đặt đường dẫn tới CLI trong PowerShell.

```powershell
$env:INSPECTOR_CLI = $inspector
```

Trở lại thư mục ví dụ bạn chọn và chạy các lệnh CLI trong hướng dẫn.

- Luôn thêm `--protocol-era modern`. Nếu thiếu tùy chọn này, lệnh chạy trực tiếp sẽ mặc định dùng giao thức cũ.
- `--connect-timeout 15000` đặt thời gian chờ kết nối là 15.000 mili giây, tức 15 giây.
- Để truyền nhiều đối số `key=value`, hãy liệt kê chúng sau một lần ghi `--tool-arg`.

Quy trình trên chỉ biên dịch CLI. Ứng dụng web tương tác cần được thiết lập riêng. Hãy dùng dữ liệu mẫu không nhạy cảm và rà soát các gói phụ thuộc trước khi xử lý dữ liệu riêng tư.

<a id="secure-a-remote-deployment"></a>

## Bảo mật khi triển khai từ xa

Các ví dụ stdio trên máy giả định bạn tin cậy tiến trình được khởi chạy. Cho phép tiến trình nhận kết nối mạng không tự bổ sung xác thực hay phân quyền.

Với Streamable HTTP, mỗi yêu cầu phải có header `Mcp-Method` và, khi cần, `Mcp-Name` khớp với nội dung yêu cầu. Gateway phải giữ nguyên phần thân và siêu dữ liệu bắt buộc, kiểm tra hoặc chuyển tiếp yêu cầu xác thực phù hợp. Không đưa trở lại cơ chế ID phiên hay luồng `/sse` cũ đã bị loại bỏ.

Azure API Management là một ví dụ về gateway có thể áp dụng chính sách và giới hạn tần suất yêu cầu. Server vẫn phải kiểm tra token có được cấp cho chính mình hay không và bên gọi có quyền thực hiện thao tác hay không. Đừng chuyển thẳng token dành cho tài nguyên khác đến dịch vụ phía sau. Hãy loại thông tin xác thực và nội dung yêu cầu nhạy cảm khỏi nhật ký.

Khi ví dụ chạy thành công trên máy, hãy thử lập quy trình triển khai.

1. Chọn ví dụ HTTP và ghi lại cổng, endpoint cùng môi trường chạy thực tế.
2. Đóng gói mã nguồn hiện tại. Đừng mặc nhiên cho rằng một mẫu cũ bên ngoài tương thích với giao thức. Lưu thông tin bí mật trong kho chuyên dụng của nền tảng.
3. Cấu hình HTTPS và phân quyền trước khi cho phép truy cập công khai. Kiểm tra token được cấp đúng cho server này và chỉ có các quyền bên gọi cần.
4. Cấu hình cách gateway xử lý yêu cầu và header. Đặt giới hạn cho kích thước yêu cầu, thời gian thực thi và tần suất truy cập.
5. Dùng client viết bằng SDK để kiểm tra discovery và một thao tác được phép qua gateway. Xác nhận hệ thống từ chối yêu cầu thiếu token, token dành cho dịch vụ khác, quyền không đủ hoặc header phương thức và tên mâu thuẫn với nội dung.
6. Thực hành dọn tài nguyên, luân chuyển thông tin xác thực và quan sát hoạt động hệ thống mà không ghi token hay nội dung riêng tư nguyên văn vào nhật ký.

Các ví dụ cục bộ chưa cấu hình môi trường từ xa, nhà cung cấp danh tính hay chính sách gateway. Kiểm tra riêng từng phần trước khi cho phép truy cập dịch vụ. Tạo tài nguyên có thể mất phí. Hãy dùng gói đăng ký thử nghiệm và dọn tài nguyên sau khi thực hành.

Trước khi triển khai, hãy đọc [đặc tả phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [các bài học bảo mật](../02-Security/README.md).

<a id="exercise"></a>

## Bài tập

Chọn một vấn đề trong lĩnh vực của bạn và thiết kế quy trình xử lý.

1. Liệt kê ba hoặc bốn thao tác hữu ích cùng quyền cần có cho từng thao tác.
2. Vẽ sơ đồ tương tác giữa host, nhà cung cấp mô hình, MCP client và server.
3. Triển khai một thao tác theo đúng cách dùng SDK trong ví dụ chạy được.
4. Thêm prompt hướng dẫn cách dùng mà không cấp thêm quyền.
5. Kiểm thử các trường hợp thành công, đầu vào sai, bị từ chối và gửi lại yêu cầu.
6. Xác định trạng thái nào cần mã tham chiếu tường minh, thời hạn hiệu lực hoặc khóa thao tác.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

1. Tool, resource và prompt khác nhau thế nào?
2. Vì sao đối số đúng lược đồ chưa đủ để cho phép gọi công cụ?
3. Client cần làm gì với con trỏ phân trang?

**Đối chiếu câu trả lời.** Công cụ thực hiện một thao tác, tài nguyên cung cấp ngữ cảnh, còn prompt cung cấp thông điệp dùng lại được. Việc bên gọi có được thực hiện thao tác hay không do bước phân quyền quyết định. Với danh sách phân trang, gửi lại nguyên giá trị con trỏ trong yêu cầu tiếp theo cho đến khi server không trả thêm con trỏ.

## Tóm tắt và hướng học tiếp

Bạn đã theo dõi một thao tác MCP trên máy và tìm hiểu những gì cần thay đổi khi kết nối qua mạng. Bạn có thể thực hành thêm về [phân trang](pagination/README.md) và [bộ nhớ đệm](caching/README.md), rồi áp dụng kiến thức trong các bài về [kinh nghiệm phát triển](../08-BestPractices/README.md) và [tình huống thực tế](../09-CaseStudy/README.md). Nếu muốn đi sâu hơn, hãy xem [các chủ đề nâng cao](../05-AdvancedTopics/README.md).

**Bài trước** [Triển khai MCP server](../03-GettingStarted/09-deployment/README.md).
