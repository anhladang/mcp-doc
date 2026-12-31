# Tích hợp MCP với dịch vụ AI doanh nghiệp

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Dùng Python **3.13.17**, `mcp` **2.3.0**, `openai` **3.44.0**, `azure-identity` **1.27.0**, `azure-ai-projects` **2.10.0** và `azure-ai-ml` **1.35.2**, cố định trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) trước khi quay lại bài này. Để có môi trường kiểm thử trên máy, theo [phần thiết lập của module](../README.md#run-and-validate). Kiểm soát truy cập theo vai trò (RBAC) cấp quyền qua vai trò được gán. Microsoft Foundry cung cấp dịch vụ để xây dựng ứng dụng AI. Azure Machine Learning (Azure ML) cung cấp dịch vụ quản lý tác vụ và mô hình học máy.

## Mục tiêu bài học

- Gọi mô hình Azure OpenAI/Foundry đã cấu hình từ một công cụ MCP.
- Kết nối tác nhân Microsoft Foundry với công cụ qua MCP client chính thức.
- Gửi một pipeline Azure ML do người vận hành cấu hình và cung cấp siêu dữ liệu mô hình.
- Giữ thông tin xác thực đám mây và việc chọn tài nguyên ngoài tầm kiểm soát của mô hình.

## Chọn ví dụ

Các tệp mã nguồn này dùng SDK hiện hành. Kiểm thử của chúng dùng nhà cung cấp giả lập và MCP client chính thức:

| Tích hợp | Mã nguồn | Ranh giới |
| --- | --- | --- |
| Gọi mô hình trực tiếp | [generation_server.py](../../../../05-AdvancedTopics/samples/generation_server.py) | Công cụ MCP gọi một bản triển khai Responses API đã cấu hình |
| Điều phối tác nhân Foundry | [foundry_bridge.py](../../../../05-AdvancedTopics/mcp-foundry-agent-integration/foundry_bridge.py) | Host chuyển lời gọi hàm đã phê duyệt sang MCP giao thức mới |
| Azure Machine Learning | [ml_server.py](../../../../05-AdvancedTopics/samples/ml_server.py) | Server trên máy cung cấp một tác vụ đã được xem xét và đúng một phiên bản mô hình đã đăng ký |

MCP vận chuyển yêu cầu, lược đồ và kết quả. Việc chạy mô hình, trạng thái hội thoại của tác nhân và tài nguyên tính toán ML vẫn là dịch vụ nằm ngoài giao thức. Cả discovery lẫn chú thích công cụ đều không cấp quyền dùng chúng.

## Thiết lập mô hình trực tiếp và tác nhân

Theo [bài gọi trực tiếp nhà cung cấp](../mcp-sampling/README.md) để có endpoint tương thích OpenAI, và [bài tích hợp Foundry](../mcp-foundry-agent-integration/README.md) để có endpoint của dự án. Dùng tên bản triển khai thật trong tài nguyên của bạn, không phải tên mô hình chép từ bài hướng dẫn. Các loại endpoint không thay cho nhau được.

`DefaultAzureCredential` dùng danh tính nhà phát triển được phép của bạn hoặc managed identity của bản triển khai. Chỉ cấp vai trò mà từng dịch vụ cần. Bearer token của dịch vụ mô hình không phải access token MCP, đừng chuyển nó sang tài nguyên khác.

## Cấu hình Azure ML

Ví dụ ML không nhận gói đăng ký, mô hình, đường dẫn tệp hay tác vụ tùy ý trong đối số công cụ. Người vận hành đặt:

| Biến | Giá trị |
| --- | --- |
| `AZURE_SUBSCRIPTION_ID` | Gói đăng ký chứa workspace |
| `AZURE_RESOURCE_GROUP` | Nhóm tài nguyên của workspace |
| `AZURE_ML_WORKSPACE` | Workspace có sẵn |
| `AZURE_ML_JOB_FILE` | Đường dẫn tuyệt đối đến tệp YAML của tác vụ/pipeline đã xem xét |
| `AZURE_ML_MODEL_NAME` | Tên mô hình đã đăng ký |
| `AZURE_ML_MODEL_VERSION` | Đúng phiên bản mô hình đã đăng ký |

Từ `05-AdvancedTopics`, khi đã cài các gói cố định và có danh tính được phép:

```powershell
python samples\ml_server.py
```

Cấu hình MCP host để khởi chạy lệnh stdio đó. `model_metadata` đọc định danh và phiên bản của mô hình đã cấu hình. `submit_pipeline` gọi `MLClient.jobs.create_or_update` với tác vụ nạp bằng `load_job`; công cụ trả tên, ID và trạng thái của lần gửi, không khẳng định đã hoàn thành. Tệp YAML phải trỏ đến tài nguyên tính toán, môi trường và đầu vào được phép.

**Gửi pipeline là tác dụng phụ và có thể mất phí.** Yêu cầu host phê duyệt và có Azure RBAC trước khi chạy. Chú thích phá hủy/không lặp an toàn chỉ là gợi ý, không phải cơ chế ép buộc. Đừng mở tiến trình này thành dịch vụ từ xa không xác thực, và đừng tự động thử lại khi chưa rõ lần gửi trước có thành công không. Triển khai endpoint mô hình trực tuyến mới được cố ý để cho người vận hành, không giấu trong bước tìm mô hình.

## Kiểm chứng và bài tập

```powershell
python -m pytest tests\test_providers.py -q
```

Các bài kiểm thử dùng kiểu dữ liệu của SDK hiện hành và giả lập các thao tác trả phí/đám mây. Chúng không gọi Foundry thật, không tạo tác nhân, không gửi tác vụ Azure ML, không truy cập mô hình và không triển khai. Hãy thử những phần đó với thông tin xác thực và tài nguyên thật; hành vi giả lập không chứng minh quyền thật hay việc mô hình có sẵn.

Chọn một tích hợp và vẽ ranh giới về danh tính, sự đồng ý, lưu giữ dữ liệu và chi phí của nó. Thử một lỗi của nhà cung cấp và một thao tác bị từ chối trước khi chạy thật. Giữ lại ID tác vụ được trả về để người vận hành xem hoặc hủy mà không gửi lại.

## Tự kiểm tra và tóm tắt

Nếu `submit_pipeline` trả ID tác vụ, việc huấn luyện đã xong chưa? Chưa. ID xác nhận đã gửi, không phải đã hoàn thành; hãy xem trạng thái tác vụ riêng. Host phải phê duyệt tác dụng phụ, và thông tin xác thực đám mây tách biệt với phân quyền MCP.

## Tài liệu tham khảo

- [Azure ML SDK 1.35.2](https://learn.microsoft.com/python/api/overview/azure/ai-ml-readme)
- [Gọi hàm trong Foundry](https://learn.microsoft.com/azure/foundry/agents/how-to/tools/function-calling)
- [Hỗ trợ SDK của Azure OpenAI](https://learn.microsoft.com/azure/foundry/openai/supported-languages)

## Học tiếp

**Bài trước:** [tình huống thực tế ở module 09](../../09-CaseStudy/README.md) ·
**Bài tiếp theo:** [nội dung đa phương thức](../mcp-multi-modality/README.md).
