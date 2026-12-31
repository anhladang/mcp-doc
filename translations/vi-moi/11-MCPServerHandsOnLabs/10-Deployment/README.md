# Chiến lược triển khai

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). Giai đoạn này đóng gói [ứng dụng dùng chung trên máy](../solution/README.md), rồi đưa ra một bài nghiệm thu triển khai từ xa riêng. Dành 45–90 phút, chưa tính thiết lập và tạo tài nguyên. Đọc [kiểm thử](../08-Testing/README.md) trước. Build image (tự chọn) cần Docker; truy cập cơ sở dữ liệu thật cần bài 04. Triển khai từ xa là bài thiết kế, cần thêm phần triển khai và tài nguyên Azure được phê duyệt.

## Mục tiêu bài học

- Đóng gói server bằng build container nhiều giai đoạn.
- Lập kế hoạch triển khai Azure Container Apps với mạng an toàn.
- Cấu hình tính sẵn sàng và khôi phục của PostgreSQL.
- Thiết kế quy trình triển khai và điều kiện chuyển môi trường.
- Mở rộng theo giới hạn tài nguyên đã đo.
- Giám sát bản triển khai và tập quay lui.

## Đóng gói ứng dụng stdio

Đọc [Dockerfile](../../../../11-MCPServerHandsOnLabs/solution/Dockerfile) và [.dockerignore](../../../../11-MCPServerHandsOnLabs/solution/.dockerignore). Bản build dùng CPython 3.13.17, cài các gói trực tiếp cố định trong môi trường ảo ở giai đoạn build, và chỉ sao chép mã chạy sang image cuối không dùng root. Nó loại `.env`, tệp kiểm thử, bộ nhớ đệm và môi trường ảo trên máy.

Từ `solution`, trên máy bạn đã chọn cài Docker:

```powershell
docker build --tag zava-mcp:lab .
docker run --rm --interactive --env DATABASE_URL --env ALLOWED_STORES zava-mcp:lab
```

Lệnh thứ hai là tiến trình stdio chờ MCP client. Nó không mở cổng hay tạo dịch vụ HTTP. Hãy để host tương thích khởi chạy `docker run --rm --interactive` có chuyển biến môi trường, hoặc gửi yêu cầu qua client kiểm thử. Đừng dùng pseudo-TTY vì nó có thể làm hỏng khung thông điệp stdio.

Đường đến cơ sở dữ liệu phải truy cập được **từ trong container**; `localhost` của container không phải PostgreSQL trên máy chủ. Dùng kết nối riêng được phê duyệt và cấu hình TLS đúng. Đừng mở cơ sở dữ liệu dùng chung trên mọi giao diện mạng chỉ để ví dụ kết nối được.

Công cụ doanh số/lược đồ/sức khỏe không cần thông tin xác thực nhà cung cấp. Tìm kiếm trong container còn cần thông tin xác thực Entra không tương tác được phê duyệt, hoặc managed identity trên máy chủ phù hợp. Đăng nhập Azure CLI của nhà phát triển trên máy không tự có trong image. Không bao giờ đưa thông tin xác thực vào các lớp image.

Hãy build, chạy và quét container trong môi trường của bạn. Dockerfile đúng cú pháp không chứng minh image gốc, gói nhị phân hay mạng container chạy được trên mọi nền tảng.

## Thiết kế triển khai từ xa trên Container Apps

Azure Container Apps cần một ứng dụng có ingress/listener; tiến trình stdio không phải server mạng. Đừng đặt image này sau ingress công khai rồi gọi là MCP endpoint hoạt động được. **Ingress** là đường yêu cầu mạng đi vào dịch vụ; **listener** nhận các yêu cầu đó trên một cổng.

Với bài mở rộng từ xa, trước tiên hãy triển khai và kiểm thử [ranh giới phân quyền HTTP](../02-Security/README.md#design-a-remote-http-authorization-boundary). Dùng ứng dụng Streamable HTTP không lưu trạng thái hiện hành của SDK chính thức, với danh tính theo từng yêu cầu. Để siêu dữ liệu phân quyền công khai theo yêu cầu, bảo vệ đường dẫn công cụ và kiểm tra Host/Origin ở lớp phù hợp. Đừng dùng việc gắn kết nối, cookie phiên hay tenant chung của cả tiến trình để mang quyền.

Dùng công cụ Azure được phê duyệt và mẫu hạ tầng đã xem xét:

1. Chọn đúng subscription/resource group, khu vực, mạng riêng, registry và ngân sách. Xem các thay đổi đề xuất trước khi tạo tài nguyên.
1. Build/quét image cho phần mở rộng HTTP có xác thực; ghi digest bất biến, các gói đã phân giải, phiên bản mã nguồn và bằng chứng về giao thức.
1. Tạo PostgreSQL Flexible Server với kết nối riêng và TLS, bật phiên bản extension pgvector được phê duyệt, và tách danh tính tạo tài nguyên, nạp dữ liệu và chạy chỉ đọc.
1. Cấu hình managed identity để truy cập Azure OpenAI và tham chiếu secret cho thông tin xác thực còn lại. Đừng lưu chuỗi kết nối trong git.
1. Cấu hình listener/cổng đích của Container Apps, chính sách ingress rõ ràng, thời gian chờ yêu cầu, giới hạn tài nguyên và siêu dữ liệu máy chủ phân quyền.
1. Triển khai lên môi trường thử bị giới hạn và chạy kiểm thử giao thức, token, Origin/Host, cô lập tenant, hủy và lỗi phụ thuộc.
1. Chỉ chuyển môi trường khi các kiểm tra đó đạt; giữ image/cấu hình trước để quay lui. Xóa tài nguyên bài tập không dùng theo quy trình được duyệt.

Đây là các việc do người vận hành thực hiện, không phải lệnh tạo tài nguyên đã chạy hay mẫu hạ tầng sẵn sàng vận hành. Kiểm thử mặc định của bài không tạo tài nguyên Azure hay bản triển khai tính phí nào.

## Giới hạn việc mở rộng và tính sẵn sàng

Tính tổng số kết nối có thể có bằng **số bản sao nhân số kết nối tối đa của mỗi nhóm**, chừa chỗ cho quản trị, chuyển đổi lược đồ và nạp dữ liệu. Mở rộng dựa trên công việc đồng thời, thời gian chờ kết nối, độ trễ và hạn mức nhà cung cấp đã đo, không chỉ dựa vào số CPU. Tránh thử lại dồn dập sau khi nhà cung cấp giới hạn tần suất hay cơ sở dữ liệu chuyển dự phòng.

Bật tính sẵn sàng cao (HA), khôi phục theo thời điểm, khung bảo trì và thời hạn giữ bản sao lưu của PostgreSQL theo yêu cầu của tổ chức. Kiểm thử khôi phục và chuyển dự phòng trên đúng gói dịch vụ; có HA không bảo đảm ứng dụng đúng. Giao dịch chỉ đọc của ứng dụng vẫn cần chính sách thử lại và hủy an toàn.

## Xác định quy trình triển khai

Dùng CI để cài/kiểm thử ứng dụng, phân tích SQL/cấu hình, build và quét image, rồi phát hành thành phẩm bất biến. Giữ việc triển khai trong giai đoạn được bảo vệ, có phê duyệt môi trường rõ ràng, danh tính giới hạn và tiêu chí quay lui. Đừng đưa bí mật được bảo vệ cho job chạy mã không đáng tin.

Sau khi triển khai, giám sát tỷ lệ lỗi công cụ, độ trễ p95, thời gian chờ kết nối cơ sở dữ liệu, việc nhà cung cấp giới hạn tần suất và các lần từ chối do cô lập cửa hàng. Kiểm chứng lại phiên bản giao thức ở ingress thật; kiểm thử SDK trên máy không chứng minh hành vi của gateway.

## Bài tập

Viết hồ sơ nghiệm thu cho một bản triển khai thử: phiên bản mã nguồn, digest image, thiết lập dịch vụ, issuer/audience/scope phân quyền, role cơ sở dữ liệu, giới hạn bản sao và kết nối, các kiểm thử trường hợp bị từ chối đã chạy, bằng chứng khôi phục và người chịu trách nhiệm quay lui. Đừng gọi bản triển khai là sẵn sàng vận hành khi chưa hoàn thành các kiểm tra bắt buộc.

Tự kiểm tra: image có sẵn dùng stdio và không có listener HTTP. Chỉ thêm ingress công khai không biến nó thành MCP server có xác thực.

## Tự chọn: chạy cùng một lời gọi trên hai bản sao thật

[Chạy cùng một lời gọi trên hai bản sao thật](two-replicas/README.md) (45-60 phút) khởi động hai tiến trình server riêng sau một proxy luân phiên, với một kho dùng chung. Bạn thay một bản sao giữa chừng, thử lại an toàn bằng khóa thao tác, theo dõi một trace W3C qua cả hai bản sao và biến số lượng đo được thành dữ liệu tính chi phí. Mẫu Azure Container Apps là tự chọn và có giới hạn ngân sách; các kiểm tra được chấm chạy trên máy.

## Bạn đã học được gì

Đóng gói, phục vụ qua mạng, xác thực và vận hành đám mây là các việc khác nhau. [Bài trước: tích hợp VS Code](../09-VS-Code/README.md) |
[Bài tiếp theo: giám sát](../11-Monitoring/README.md).
