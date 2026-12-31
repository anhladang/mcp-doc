# Gọi mô hình trực tiếp

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17**, `mcp` **2.3.0**, `openai` **3.65.0** và `azure-identity` **1.27.1**, cố định trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và chuẩn bị [môi trường kiểm thử trên máy](../README.md#run-and-validate).
Nhà cung cấp mô hình là dịch vụ tạo ra phản hồi của mô hình. Responses API là giao diện của nhà cung cấp dùng trong bài để yêu cầu tạo nội dung.

## Mục tiêu bài học

- Chọn tham số tạo nội dung cho việc trích xuất, giải thích và gợi ý tưởng.
- Giới hạn kích thước đầu vào, đầu ra, độ trễ và chi phí.
- Tích hợp trực tiếp với nhà cung cấp thay cho MCP Sampling đã bị khuyến cáo ngừng dùng.
- Phân biệt mục tiêu tái lập kết quả với những điều dịch vụ mô hình không bảo đảm.
- Giữ phê duyệt của con người và thông tin xác thực ngoài đầu vào không đáng tin của mô hình.

## Kiến trúc

[Server tạo nội dung](../../../../05-AdvancedTopics/samples/generation_server.py) cung cấp công cụ `generate` qua MCP SDK chính thức. Nó gọi một bản triển khai mô hình Microsoft Foundry đã cấu hình qua Responses API tương thích OpenAI. MCP vận chuyển yêu cầu và kết quả công cụ, không chọn hay chạy mô hình.

| Nhiệm vụ | Mức suy luận | Số token đầu ra tối đa |
| --- | --- | --- |
| `extract` | `none` | 256 |
| `explain` | `low` | 512 |
| `brainstorm` | `medium` | 768 |

Đây là thiết lập sẵn của ứng dụng, không phải trường của MCP hay tham số mọi mô hình đều hỗ trợ. Ví dụ dùng mức suy luận của GPT-5 qua Responses API; hãy chọn bản triển khai hỗ trợ cả hai. Mức cao hơn có thể tăng độ trễ và lượng token suy luận. Giới hạn `max_output_tokens` gồm cả phần suy luận lẫn phần hiển thị, nên phản hồi có thể dở dang nếu giới hạn quá nhỏ. Tham số không được hỗ trợ phải báo lỗi rõ; đừng lặng lẽ thử lại với mô hình khác hay bỏ các giới hạn.

Mức suy luận quyết định mô hình suy luận nhiều hay ít; nó không điều khiển độ ngẫu nhiên và **không bảo đảm kết quả giống nhau**. Thay đổi phiên bản của nhà cung cấp, hạ tầng và các phép tính không ổn định đều có thể làm đổi phản hồi. Hãy cố định phiên bản triển khai khi được hỗ trợ, ghi lại đầu vào đánh giá cùng định danh của nhà cung cấp, và so sánh chỉ số chất lượng thay vì hứa tái lập đến từng byte.

## Chạy với bản triển khai của bạn

Gọi mô hình có thể mất phí; hãy dùng bản triển khai được phép và có ngân sách.

Từ `05-AdvancedTopics`, cài các gói cố định, đăng nhập bằng `az login`, rồi đặt endpoint và **tên bản triển khai thật của bạn**:

```powershell
$env:FOUNDRY_INFERENCE_ENDPOINT = "https://YOUR-RESOURCE.openai.azure.com/openai/v1/"
$env:FOUNDRY_MODEL_DEPLOYMENT = "YOUR-DEPLOYMENT-NAME"
python samples\generation_server.py
```

Endpoint phải là HTTPS và kết thúc bằng `/openai/v1/`. `DefaultAzureCredential` lấy token cho dịch vụ Foundry; không có API key hay access token người dùng nào nằm trong đối số công cụ. Chỉ cấp vai trò gọi mô hình cần thiết. Chạy tiến trình stdio này từ một MCP host, hoặc cấu hình host khởi chạy nó. Đừng gửi prompt tự do có chứa thông tin xác thực hay dữ liệu cá nhân.

Server kiểm tra độ dài đầu vào và loại nhiệm vụ, chuyển đúng bản triển khai và thiết lập có giới hạn, và từ chối phản hồi dở dang hoặc rỗng. Lỗi của nhà cung cấp trở thành lỗi công cụ MCP thay vì câu trả lời bịa. Hãy xem lại lỗi và chính sách thử lại trước khi tự động thử lại một thao tác trả phí.

## Kiểm thử không cần đám mây

```powershell
python -m pytest tests\test_providers.py -q
```

Các bài kiểm thử truyền nhà cung cấp giả lập vào và xác nhận tham số yêu cầu thật của SDK, cách xử lý phản hồi dở dang và việc truyền lỗi. Chúng không gọi Foundry thật, việc đó cần bản triển khai và thông tin xác thực. Kiểm thử giả lập không chứng minh khu vực có dịch vụ, mô hình được hỗ trợ hay quyền thật.

## Sự kiểm soát của con người

Thiết lập tạo nội dung không phải sự đồng ý, và lời gọi mô hình không miễn phí. Hãy tách riêng ba vấn đề:

| Vấn đề | Được dạy ở đâu |
| --- | --- |
| **Chi phí**: giới hạn token, độ trễ, số yêu cầu đồng thời và chi tiêu cho nhà cung cấp | [Mở rộng quy mô: giới hạn chi phí](../mcp-scaling/README.md) và các thiết lập ở trên |
| **Sự đồng ý**: phê duyệt trước khi công cụ gửi tin, tiêu tiền hoặc sửa dữ liệu | [Thực hành bảo mật: đánh giá một yêu cầu công cụ](../../02-Security/README.md#practice-assess-a-tool-request) |
| **Thiếu thông tin**: server cần một giá trị không nhạy cảm từ người dùng | [3.18 yêu cầu nhiều lượt](../../03-GettingStarted/18-multi-round-trip/README.md) |

Chỉ dùng bài 3.18 để lấy thông tin còn thiếu. Server trả `resultType: "input_required"` với một yêu cầu elicitation, và client gọi lại kèm câu trả lời của người dùng. Câu trả lời đó là dữ liệu đầu vào, không phải phê duyệt tiêu tiền, và cũng không phải MCP Sampling: bài này tự gọi nhà cung cấp mô hình. Dùng stderr hoặc OpenTelemetry cho nhật ký vận hành; nếu còn duy trì nhật ký của giao thức, tuân theo `io.modelcontextprotocol/logLevel` ở từng yêu cầu và không phát nhật ký giao thức khi thiếu nó.

## Bài tập

Thêm một thiết lập tóm tắt có kiểm thử, với giới hạn đầu ra nhỏ hơn. Đánh giá nó trên cùng đầu vào với `explain`, đo độ trễ và chất lượng, và ghi lại phiên bản triển khai. Giải thích vì sao đổi mức suy luận không bảo đảm đúng hay cho kết quả giống nhau.

## Ghi chú về phiên bản cũ

MCP Sampling bị khuyến cáo ngừng dùng trong `2026-07-28`; bản triển khai mới nên gọi thẳng API của nhà cung cấp. Khi còn duy trì để tương thích, yêu cầu sampling dùng MRTR thay vì lời gọi `sampling/createMessage` do server chủ động gửi. Đừng thêm khả năng sampling vào ví dụ.

## Tự kiểm tra và tóm tắt

Đặt mức suy luận là `none` có bảo đảm câu trả lời luôn giống nhau không? Không. Bản triển khai và nhà cung cấp vẫn có thể tạo khác biệt. MCP mang yêu cầu công cụ; nhà cung cấp thực hiện việc tạo nội dung và phải tự kiểm soát quyền truy cập cùng chi phí.

## Tài liệu tham khảo

- [Tính năng bị khuyến cáo ngừng dùng](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
- [Endpoint Foundry tương thích OpenAI](https://learn.microsoft.com/azure/ai-foundry/openai/how-to/switching-endpoints)

## Học tiếp

**Bài trước:** [định tuyến](../mcp-routing/README.md) ·
**Bài tiếp theo:** [mở rộng quy mô](../mcp-scaling/README.md).
