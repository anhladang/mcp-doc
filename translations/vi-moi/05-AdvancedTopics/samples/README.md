# Các ví dụ MCP nâng cao có thể chạy thử

Các ví dụ này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng Python **3.13.17**, `mcp` **2.3.0**, `openai` **3.44.0**, `azure-identity` **1.27.0**, `azure-ai-projects` **2.10.0** và `azure-ai-ml` **1.35.2**. Xem các phiên bản đã cố định trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt). Bộ kiểm thử dùng `pytest` **9.2.0**.

Trong các ví dụ có yêu cầu qua nhiều lượt (MRTR), server có thể đề nghị bổ sung thông tin. Client thu thập câu trả lời rồi gửi lại yêu cầu kèm thông tin đó.

Làm theo [hướng dẫn thiết lập mô-đun](../README.md#run-and-validate) để tạo và kích hoạt môi trường ảo. Từ thư mục `05-AdvancedTopics`, chạy lệnh sau.

```powershell
python -m pip install -r requirements-test.txt
python -m pytest tests -q
python samples\advanced_client.py
python samples\queue_transport.py
```

| Mã nguồn | Nội dung thực hành | Dịch vụ bên ngoài |
| --- | --- | --- |
| [advanced_server.py](../../../../05-AdvancedTopics/samples/advanced_server.py) và [client](../../../../05-AdvancedTopics/samples/advanced_client.py) | Mã tham chiếu ngữ cảnh, định tuyến, nội dung đa phương tiện, tiến độ, tài nguyên, prompt và MRTR | Không cần. Dùng dữ liệu công khai được tạo để minh họa. |
| [http_server.py](../../../../05-AdvancedTopics/samples/http_server.py) | Streamable HTTP không lưu trạng thái, kiểm tra Host và Origin | Không cần. Chỉ tính toán trên máy, không có xác thực. |
| [queue_transport.py](../../../../05-AdvancedTopics/samples/queue_transport.py) | Bộ chuyển đổi luồng có giới hạn dung lượng và cách giải phóng tài nguyên | Không cần. Dùng hàng đợi SDK trong tiến trình. |
| [generation_server.py](../../../../05-AdvancedTopics/samples/generation_server.py) | Gọi trực tiếp nhà cung cấp thay cho Sampling | Bản triển khai mô hình Foundry đã cấu hình |
| [ml_server.py](../../../../05-AdvancedTopics/samples/ml_server.py) | Tác vụ Azure ML đã rà soát và công cụ truy cập mô hình đã đăng ký | Không gian làm việc, tác vụ và mô hình đã cấu hình |
| [debate.py](../../../../05-AdvancedTopics/samples/debate.py) | Hai tác nhân tranh luận và một tác nhân đánh giá dựa trên cùng dữ liệu MCP | Truyền client của nhà cung cấp vào chương trình |
| [Server tìm kiếm](../../../../05-AdvancedTopics/web-search-mcp/server.py) | Bốn công cụ SerpAPI | Cần khóa SerpAPI khi gọi dịch vụ thật |
| [Cầu nối Foundry](../../../../05-AdvancedTopics/mcp-foundry-agent-integration/foundry_bridge.py) | Thực thi các lời gọi hàm đã phê duyệt của tác nhân qua MCP hiện hành | Dự án Foundry đã cấu hình |

Bộ kiểm thử thay phần gọi dịch vụ đám mây hoặc dịch vụ tính phí bằng mô phỏng. Không dùng mô phỏng này làm phương án dự phòng khi vận hành thật. Các bài kiểm thử trên máy chưa gọi Azure, Foundry, SerpAPI hay hệ thống trung chuyển thông điệp phân tán. Những dịch vụ đó cần tài nguyên và thông tin xác thực riêng. Kiểm thử cục bộ thành công chưa xác nhận quyền truy cập hay khả năng đáp ứng của dịch vụ đám mây.

Server quản lý ngữ cảnh dùng danh tính của người dùng hệ điều hành đã khởi chạy nó. Cách này chỉ phù hợp với stdio trên máy. Đừng mở server đó thành dịch vụ HTTP dùng chung. Để bảo vệ tài nguyên từ xa, hãy xem [ví dụ OAuth](../mcp-oauth2-demo/README.md) và [hướng dẫn bảo mật](../mcp-security/README.md).

Bạn có thể tra API trong tài liệu [Python SDK](https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0), [gọi hàm trong Foundry](https://learn.microsoft.com/azure/foundry/agents/how-to/tools/function-calling) và [Azure ML SDK](https://learn.microsoft.com/python/api/overview/azure/ai-ml-readme).

Quay lại [mục lục mô-đun](../README.md) để chọn bài học và phần thực hành.
