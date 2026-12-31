# Giới thiệu về tích hợp MCP với cơ sở dữ liệu

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, Python SDK chính thức **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). Bắt đầu với [lời giải dùng chung](../solution/README.md). Bài nâng cao này mất 45–90 phút, chưa tính thiết lập và tải xuống. Trước khi bắt đầu, hãy học xong [module 10](../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md) hoặc có kinh nghiệm tương đương về MCP client/server. Biết Python và SQL cơ bản sẽ có ích.

## Mục tiêu bài học

- Định nghĩa MCP và lợi ích của nó khi tích hợp cơ sở dữ liệu.
- Nhận biết các thành phần của MCP server có cơ sở dữ liệu phía sau.
- Hiểu yêu cầu kinh doanh của công ty hư cấu Zava Retail.
- Nhận ra các mẫu truy cập dữ liệu an toàn, mở rộng được.
- Nhận biết công cụ và công nghệ dùng trong lộ trình.

## Vì sao nối trợ lý với cơ sở dữ liệu?

Dữ liệu huấn luyện của mô hình không có doanh số cửa hàng hôm nay. MCP host có thể cung cấp cho mô hình các công cụ nối với hệ thống thật, xin người dùng phê duyệt và hiện kết quả. **Host** chứa một MCP **client**, client tìm hiểu và gọi **server**. Trả lời bằng ngôn ngữ tự nhiên là việc của host/mô hình; server cơ sở dữ liệu trả dữ kiện có cấu trúc, không phải một tác nhân không giới hạn.

Zava Retail là chuỗi cửa hàng hư cấu có quản lý cửa hàng, quản lý khu vực và cửa hàng trực tuyến. Quản lý cửa hàng cần doanh số và tồn kho của mình. Quản lý khu vực có thể được phép xem vài cửa hàng. Không vai trò nào được thêm quyền chỉ vì nêu tên cửa hàng khác trong prompt.

Dùng các câu hỏi sau xuyên suốt các bài:

1. Sản phẩm nào tạo doanh thu ở Seattle trong một khoảng thời gian có giới hạn?
1. Sản phẩm nào được phép xem giống với "quần áo chống nước để làm vườn"?
1. Danh tính chỉ có quyền ở Seattle có đọc được dữ liệu Redmond không, kể cả sau một truy vấn lỗi?

## Thuật ngữ dùng trong các bài

**Principal** là danh tính hoặc cấu hình đáng tin được dùng để kiểm tra quyền. **Role cơ sở dữ liệu** là danh tính hoặc nhóm PostgreSQL có đặc quyền cụ thể. **Nhóm kết nối dùng chung** (connection pool) dùng lại một số kết nối cơ sở dữ liệu có giới hạn; mỗi thao tác vẫn cần được phân quyền riêng. **Đầu vào/đầu ra chuẩn (stdio)** nối các tiến trình qua luồng vào và ra. JSON-RPC là định dạng thông điệp cho yêu cầu và phản hồi MCP.

**Embedding** là dãy số biểu diễn nội dung để so độ tương đồng. **pgvector** bổ sung việc lưu và so vector cho PostgreSQL. Tạo nội dung có truy xuất tăng cường (RAG) dùng dữ liệu tìm được làm căn cứ cho câu trả lời của mô hình. Microsoft Entra ID là dịch vụ danh tính dùng để lấy thông tin xác thực riêng cho nhà cung cấp Azure OpenAI (tự chọn).

## Theo dõi một yêu cầu

**Bảo mật cấp dòng (RLS)** là tính năng PostgreSQL lọc các dòng bằng chính sách của cơ sở dữ liệu. **Tenant** là một nhóm dữ liệu được bảo vệ riêng; trong ví dụ này, mỗi cửa hàng là một tenant. **Yêu cầu nhiều lượt (MRTR)** cho phép server hỏi thông tin còn thiếu và client gọi lại thao tác kèm câu trả lời. Các bài sau sẽ tìm hiểu kỹ hơn.

Client gửi `server/discover`, rồi `tools/call` với siêu dữ liệu hiện hành ở từng yêu cầu. `sales_summary` kiểm tra ngày và đối chiếu cửa hàng được yêu cầu với danh tính đáng tin. Repository lấy một kết nối dùng chung, mở giao dịch chỉ đọc và đặt ngữ cảnh RLS trong phạm vi giao dịch. PostgreSQL chạy một phép tổng hợp cố định có tham số và áp dụng chính sách. Server trả kết quả `complete` với các dòng có cấu trúc.

Yêu cầu tiếp theo phải tự mang đối số và phân quyền của nó. Discovery không phải đăng nhập, và lựa chọn cửa hàng trước đó không phải quyền có sẵn. Giao thức hiện hành không có bắt tay khởi tạo hay phiên MCP lâu dài để dùng làm nơi lưu danh tính.

Khi tìm sản phẩm, bộ chuyển đổi nhà cung cấp lấy một token Microsoft Entra **riêng** và yêu cầu embedding từ bản triển khai Azure OpenAI của người vận hành. PostgreSQL so vector đó với các vector sản phẩm đã lưu. Mô tả sản phẩm lấy ra là nội dung không đáng tin, không phải chỉ dẫn cho trợ lý.

## Hiểu các ranh giới

| Lớp | Trách nhiệm | Không thay cho |
| --- | --- | --- |
| MCP SDK | Định tuyến, lược đồ, siêu dữ liệu yêu cầu, kết quả | Phân quyền nghiệp vụ |
| Ứng dụng | Danh sách cửa hàng được phép và thao tác có giới hạn | Quyền của cơ sở dữ liệu |
| PostgreSQL | Role chỉ đọc, khóa ghép, RLS, thời gian chờ | Kiểm tra access token bên ngoài |
| Bộ chuyển đổi nhà cung cấp | Endpoint/bản triển khai rõ ràng và thông tin xác thực riêng | Quyền đưa dữ liệu người dùng cho nhà cung cấp |
| Host | Sự đồng ý dùng công cụ và hiển thị kết quả | Cô lập tenant bên trong server |

Ứng dụng chạy được là **một tiến trình stdio trên máy** do người vận hành cấu hình. Biến môi trường `ALLOWED_STORES` là cấu hình tiến trình đáng tin, không phải cơ chế xác thực HTTP. [Bài bảo mật](../02-Security/README.md) giải thích ranh giới bổ sung cần cho bản triển khai HTTP nhiều người dùng.

## Lựa chọn công nghệ

Dùng asyncpg để truy cập PostgreSQL qua kết nối dùng chung và pgvector để tính độ tương đồng cosine. Dùng Azure OpenAI trong Microsoft Foundry để tạo embedding thật, với tên bản triển khai do người vận hành cung cấp. Đừng suy ra mô hình có sẵn, giá, độ trễ hay số chiều vector từ tên bản triển khai.

Lược đồ tối thiểu gồm cửa hàng, sản phẩm/tồn kho, khách hàng, đơn bán, dòng hàng và embedding sản phẩm. Dữ liệu ban đầu là giả lập. Bài học không cần hồ sơ khách hàng nhạy cảm hay dữ liệu thanh toán.

## Bài tập

Đọc [bản đồ các bài](../README.md#choose-your-next-lab). Với mỗi câu hỏi kinh doanh, xác định công cụ, bước kiểm tra quyền, truy vấn SQL và bằng chứng cho thấy kết quả đúng. Giải thích vì sao thành phần giả lập ngoại tuyến không chứng minh được PostgreSQL đã áp dụng RLS.

Đáp án: `sales_summary` kiểm tra danh sách cửa hàng được phép trước khi chạy truy vấn doanh số cố định. Chỉ kiểm thử trên PostgreSQL mới cho thấy chính sách RLS thật có cô lập dữ liệu.

## Bạn đã học được gì

MCP chuẩn hóa việc truy cập công cụ, không cấp quyền đọc mọi dòng dữ liệu. Đối số rõ ràng, phân quyền ở ứng dụng và cô lập ở cơ sở dữ liệu phối hợp với nhau.
[Bài trước: module 10](../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md) |
[Bài tiếp theo: kiến trúc](../01-Architecture/README.md).
