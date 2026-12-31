# Thực hành MCP với cơ sở dữ liệu và truy xuất dữ liệu

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Lộ trình nâng cao tự chọn này tiếp nối module 10 và áp dụng các khái niệm MCP đã học vào một tình huống bán lẻ. Bạn sẽ xây dựng server phân tích bán lẻ chỉ đọc với PostgreSQL, bảo mật cấp dòng (RLS) và tìm sản phẩm bằng Azure OpenAI trong Microsoft Foundry. Dùng **CPython 3.13.17**, **mcp 2.3.0** và **MCP Inspector 2.18.0** (tự chọn). [Các gói cố định](../../../11-MCPServerHandsOnLabs/solution/requirements.txt) và [lời giải chạy được](./solution/README.md) đều nằm trong giáo trình này. Tạo nội dung có truy xuất tăng cường (RAG) dùng dữ liệu tìm được làm căn cứ cho câu trả lời của mô hình. Yêu cầu nhiều lượt (MRTR) cho phép server hỏi client thông tin còn thiếu trước khi hoàn thành thao tác.
<a id="choose-your-next-lab"></a>


## Chọn bài thực hành tiếp theo

13 bài này dùng chung một ứng dụng, không phải các server riêng. Dự kiến 45–90 phút mỗi bài, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Các bài đầu giải thích thiết kế; các bài sau dựa trên phần thiết lập và cơ sở dữ liệu. Bài tập về đám mây và host là tự chọn và cần thêm dịch vụ. Ví dụ dạy học này không phải chứng nhận sẵn sàng vận hành.

| Bài | Trọng tâm | Mã nguồn hoặc bài tập |
| --- | --- | --- |
| [00 Giới thiệu](./00-Introduction/README.md) | Lợi ích của MCP, yêu cầu bán lẻ, kiến trúc, mẫu doanh nghiệp, công nghệ | Bài toán kinh doanh và ranh giới tin cậy |
| [01 Kiến trúc](./01-Architecture/README.md) | Các lớp, nhiều tenant, dùng chung kết nối, vòng đời tài nguyên, lỗi và đánh đổi | `server.py`, `retail.py`, `schema.sql` |
| [02 Bảo mật](./02-Security/README.md) | RLS, danh tính Azure, phân quyền, kiểm tra, kiểm thử và ứng phó sự cố | Kiểm tra danh tính, ngữ cảnh trong phạm vi giao dịch, thiết kế phân quyền HTTP hiện hành |
| [03 Thiết lập](./03-Setup/README.md) | Công cụ, tạo tài nguyên Azure, container, kết nối, xử lý sự cố, quy trình | Thiết lập ngoại tuyến trước; dịch vụ tự chọn do người vận hành kiểm soát |
| [04 Cơ sở dữ liệu](./04-Database/README.md) | Lược đồ bán lẻ, pgvector, RLS, dữ liệu giả lập, hiệu năng, sao lưu và khôi phục | `schema.sql`, `seed.sql`, kiểm chứng trên cơ sở dữ liệu thật |
| [05 Server](./05-MCP-Server/README.md) | SDK server, dùng chung kết nối, xem lược đồ, chạy truy vấn, ngữ cảnh, sức khỏe, kiểm thử trên máy | `MCPServer` chính thức, discovery, lắp ghép stdio |
| [06 Công cụ](./06-Tools/README.md) | Kiểm tra dữ liệu, truy vấn an toàn, xem lược đồ, phân tích, lỗi, tối ưu | Năm công cụ và chọn cửa hàng bằng MRTR |
| [07 Tìm kiếm](./07-Semantic-Search/README.md) | Embedding, pgvector, tìm theo nghĩa/kết hợp, tối ưu, gợi ý | Bộ chuyển đổi nhà cung cấp, nạp dữ liệu, công cụ xếp hạng và gợi ý |
| [08 Kiểm thử](./08-Testing/README.md) | Kiểm thử đơn vị/tích hợp, gỡ lỗi, tải sát thực tế, giám sát, CI | Kiểm thử SDK/thông điệp ngoại tuyến và kiểm thử RLS thật tự chọn |
| [09 VS Code](./09-VS-Code/README.md) | Thiết lập host, chat, gỡ lỗi, prompt, workspace và nhiều server | Cấu hình stdio hiện hành và đối số yêu cầu rõ ràng |
| [10 Triển khai](./10-Deployment/README.md) | Container nhiều giai đoạn, Container Apps, mạng, PostgreSQL sẵn sàng cao, CI/CD, mở rộng, giám sát | Container stdio và bài triển khai từ xa có điều kiện; [bài hai bản sao](./10-Deployment/two-replicas/README.md) tự chọn |
| [11 Giám sát](./11-Monitoring/README.md) | Application Insights, nhật ký, số liệu, cảnh báo, dashboard, sổ tay xử lý | Đo đạc trên máy và bài quan sát đám mây tự chọn |
| [12 Thực hành tốt nhất](./12-Best-Practices/README.md) | Hiệu năng, gia cố bảo mật, mở rộng, vận hành, chi phí, cộng đồng | Bài tổng kết đo được và điều kiện nghiệm thu cho hệ thống thật |

## Bắt đầu ở đây

**Bài trước trong lộ trình:** [module 10](../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md).
Nếu đã có kinh nghiệm tương đương chạy MCP server và client, bạn có thể học tiếp giai đoạn tự chọn này. Nên quen với Python, terminal, SQL cơ bản và biến môi trường. Đọc [phần giới thiệu](./00-Introduction/README.md), rồi làm các bài theo thứ tự. Bắt đầu với [kiểm thử ngoại tuyến](./solution/README.md#run-without-external-services) trước khi tạo tài nguyên nào. Cần Python và tải các gói; kiểm thử ngoại tuyến không cần Azure, PostgreSQL, Docker hay VS Code.

Ứng dụng cung cấp các thao tác đọc có tên, có tham số, thay vì cho mô hình viết SQL tùy ý. Bài về truy vấn an toàn vẫn gồm xem lược đồ và phân tích, nhưng không coi bộ lọc từ khóa SQL là ranh giới bảo mật. Cửa hàng được chọn rõ ràng ở mỗi lời gọi; nếu thiếu, server dùng yêu cầu nhiều lượt (MRTR), không dùng trạng thái kết nối.

## Chọn đúng cách kiểm tra

Kiểm thử ngoại tuyến chạy **SDK chính thức thật**, discovery, JSON-RPC qua stdio, `resultType` bắt buộc, từ chối phiên bản, cả năm công cụ, MRTR, kiểm tra đối số, nhật ký vận hành ra stderr, và các ranh giới cơ sở dữ liệu/nhà cung cấp được giả lập. Chúng **không** chứng minh RLS của PostgreSQL, chất lượng xếp hạng pgvector, danh tính Azure, bản triển khai Foundry có sẵn, kết nối với VS Code, việc build container hay hạ tầng Azure.

Kiểm thử cơ sở dữ liệu thật chỉ chạy khi `TEST_DATABASE_URL` trỏ đến một cơ sở dữ liệu thực hành dùng tạm đã tạo và nạp dữ liệu. Nếu không đặt, pytest bỏ qua bài này; hãy dùng cơ sở dữ liệu thật để kiểm tra RLS. Lệnh kiểm thử mặc định không triển khai tài nguyên đám mây, không khởi động Docker và không phát sinh phí.

## Tài liệu chính thức

- [Nhật ký thay đổi của phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [Python SDK 2.3.0](https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.3.0)
- [Phân quyền](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Thực hành bảo mật tốt nhất](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)
- [Cộng đồng MCP](https://modelcontextprotocol.io/community/communication)

Sau bài tổng kết, học tiếp [module 12](../12-tooling/README.md).
