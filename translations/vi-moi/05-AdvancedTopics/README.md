# Các chủ đề nâng cao về MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Các ví dụ Python dùng **3.13.17** và SDK chính thức `mcp` **2.3.0**. Ví dụ OAuth dùng Java **25.0.5.1+2**, Spring AI **2.1.0** và MCP Java SDK **2.2.0**. Bạn có thể tra phiên bản các gói của nhà cung cấp trong [danh sách ví dụ chạy được](./samples/README.md) và phiên bản Maven, Spring Boot trong [hướng dẫn thiết lập OAuth](./mcp-oauth2-demo/README.md).

[![MCP nâng cao – bảo mật, mở rộng và tác nhân AI đa phương thức](../../../images/video-thumbnails/06.png)](https://youtu.be/4yjmGvJzYdY)

Nhấn vào hình để xem video bài học.

Mô-đun này hướng dẫn cách kết hợp nhiều dạng dữ liệu, mở rộng hệ thống, bảo mật ứng dụng MCP và tích hợp với các dịch vụ AI trong doanh nghiệp.

## Nên học mô-đun này khi nào?

Bạn sẽ quay lại trang này hai lần trong lộ trình học. Số thư mục không quyết định thứ tự học từng bài.

1. **Chặng 3 – Phân quyền.** Hoàn thành [mô-đun 02 về bảo mật](../02-Security/README.md) và [bài xác thực cơ bản](../03-GettingStarted/11-simple-auth/README.md). Tiếp theo, học [OAuth](./mcp-oauth2-demo/README.md) rồi [Microsoft Entra ID](./mcp-security-entra/README.md). Sau đó quay lại phần [kiểm thử](../03-GettingStarted/08-testing/README.md) và triển khai.
2. **Chặng 5 – Học chuyên sâu.** Sau [mô-đun 09](../09-CaseStudy/README.md), hãy quay lại đây để chọn các bài còn lại theo mục tiêu của bạn. Có thể bắt đầu từ [tích hợp Azure](./mcp-integration/README.md) hoặc chọn một chủ đề trong bảng.

OAuth và Entra ở mức trung cấp, các bài khác ở mức nâng cao. Dành khoảng **60–120 phút mỗi bài**, chưa tính thời gian thiết lập, tải xuống và tạo tài nguyên đám mây. Trang mục lục này không tính thành bài riêng.

## Tổng quan

Hãy thử các ví dụ trên máy để hiểu giao thức hoạt động ra sao. Trước khi triển khai, bạn còn cần đánh giá riêng cơ chế quản lý danh tính, tính sẵn sàng của dịch vụ và khả năng chịu tải.

Các ví dụ chạy được sử dụng cơ chế khám phá tính năng (discovery) hiện hành và gửi siêu dữ liệu trong từng yêu cầu. Bạn không cần bắt tay khởi tạo hay mở phiên giao thức. Các ví dụ cũ về Roots và Sampling đã được thay bằng cách truyền ngữ cảnh tường minh và gọi trực tiếp nhà cung cấp mô hình.

Tasks hiện là phần mở rộng tùy chọn, đã tách khỏi nhóm tính năng thử nghiệm trong lõi. Với yêu cầu qua nhiều lượt (MRTR), server có thể hỏi thêm thông tin để client gửi lại thao tác kèm câu trả lời.

## Mục tiêu học tập

- Xử lý nhiều dạng dữ liệu trong ứng dụng MCP.
- Thiết kế kiến trúc có thể mở rộng khi nhu cầu tăng cao.
- Áp dụng các biện pháp bảo mật phù hợp với nguyên tắc của MCP.
- Tích hợp MCP với hệ thống và framework AI của doanh nghiệp.
- Cải thiện hiệu năng và độ tin cậy khi vận hành thực tế.

<a id="lessons-and-sample-projects"></a>

## Bài học và dự án mẫu

| Bài học | Nội dung thực hành |
| --- | --- |
| [5.1 Tích hợp Azure](./mcp-integration/README.md) | Kết nối MCP server với dịch vụ trên Azure. |
| [5.2 Đa phương thức](./mcp-multi-modality/README.md) | Xử lý âm thanh, hình ảnh và phản hồi kết hợp nhiều dạng nội dung. |
| [5.3 Phân quyền bằng OAuth 2.0](./mcp-oauth2-demo/README.md) | Giới hạn quyền theo tài nguyên và thử các công cụ MCP thật trên máy. Cần cấu hình và kiểm tra riêng nếu triển khai lên Azure. |
| [5.4 Truyền ngữ cảnh tường minh](./mcp-root-contexts/README.md) | Dùng đối số, URI tài nguyên và mã tham chiếu do server cấp có kiểm soát quyền truy cập. |
| [5.5 Định tuyến](./mcp-routing/README.md) | So sánh các cách định tuyến yêu cầu. |
| [5.6 Gọi trực tiếp mô hình](./mcp-sampling/README.md) | Thay Sampling đã lỗi thời bằng lời gọi đến nhà cung cấp được cấu hình rõ ràng và có giới hạn sử dụng. |
| [5.7 Mở rộng hệ thống](./mcp-scaling/README.md) | Tìm cách đáp ứng khi tải tăng. |
| [5.8 Bảo mật](./mcp-security/README.md) | Bảo vệ MCP server. |
| [5.9 Tìm kiếm trên web](./web-search-mcp/README.md) | Tích hợp SerpAPI vào server và client Python để tìm trang web, tin tức, sản phẩm và câu trả lời theo thời gian thực. Phối hợp nhiều công cụ, gọi API bên ngoài và xử lý lỗi. |
| [5.10 Truyền dữ liệu theo thời gian thực](./mcp-realtimestreaming/README.md) | Chuyển dữ liệu đến ứng dụng ngay khi có để người dùng và doanh nghiệp có thể ra quyết định kịp thời. |
| [5.11 Tìm kiếm web theo thời gian thực](./mcp-realtimesearch/README.md) | Quản lý ngữ cảnh theo chuẩn chung giữa mô hình AI, công cụ tìm kiếm và ứng dụng. |
| [5.12 Xác thực bằng Microsoft Entra ID](./mcp-security-entra/README.md) | Quản lý danh tính và quyền truy cập trên đám mây để chỉ người dùng và ứng dụng được phép mới tương tác với server. |
| [5.13 Tích hợp tác nhân Microsoft Foundry](./mcp-foundry-agent-integration/README.md) | Kết nối tác nhân với MCP server để điều phối công cụ và truy cập nguồn dữ liệu bên ngoài qua giao diện chuẩn. |
| [5.14 Thiết kế ngữ cảnh](./mcp-contextengineering/README.md) | Tối ưu lượng thông tin, điều chỉnh ngữ cảnh khi tình huống thay đổi và viết prompt hiệu quả. |
| [5.15 Kênh truyền tùy chỉnh](./mcp-transport/README.md) | Xây dựng kênh truyền phù hợp với nhu cầu giao tiếp đặc thù. |
| [5.16 Tìm hiểu sâu các tính năng giao thức](./mcp-protocol-features/README.md) | Thông báo tiến độ, hủy yêu cầu, dùng mẫu tài nguyên và xử lý lỗi. |
| [5.17 Tranh luận giữa các tác nhân](./mcp-adversarial-agents/README.md) | Cho hai tác nhân bảo vệ quan điểm đối lập bằng cùng một bộ công cụ MCP để phát hiện thông tin bịa đặt, xem xét trường hợp biên và đánh giá đúng mức độ chắc chắn. |
| [5.18 Tác nhân trên đám mây dùng Foundry Toolbox](./mcp-foundry-toolbox/README.md) | **Tự chọn, cần tài nguyên Azure có tính phí.** Dùng Python hoặc .NET để lấy công cụ từ Toolbox, xin phê duyệt khi cần, cố định phiên bản và tìm công cụ. |
| [5.19 Các phần mở rộng beta](./mcp-beta-extensions/README.md) | **Tự chọn.** So sánh giai đoạn phát triển và mốc thời gian của Skills, Server Cards và Events. Thử Events trên máy bằng truy vấn định kỳ. Không tính năng nào trong ba tính năng này là phần bắt buộc của lõi. |
| [5.20 Phần mở rộng Tasks](./mcp-tasks/README.md) | Thương lượng việc dùng phần mở rộng beta. Với công cụ chạy lâu, trả về mã tham chiếu tác vụ có thể dùng lại sau khi khởi động lại. Kiểm tra tiến độ, bổ sung dữ liệu qua `tasks/update`, hủy hoặc tiếp tục tác vụ. Chỉ dùng Tasks khi đã chủ động bật. |
| [5.21 Chính sách tại gateway](./mcp-gateway-policy/README.md) | Phân quyền cho đúng yêu cầu được chuyển tiếp. Đối chiếu header định tuyến và `Mcp-Param-*` với thân yêu cầu, kiểm tra token, xin thêm quyền, truyền ngữ cảnh truy vết W3C và thử lại an toàn khi mất phản hồi ghi. Ví dụ Python, TypeScript và chính sách APIM tự chọn. |
| [5.22 Phân quyền trong doanh nghiệp](./mcp-enterprise-auth/README.md) | **Tự chọn.** Xác định ai cấp token và token dành cho ai khi người dùng ủy quyền, dịch vụ dùng client credentials hoặc doanh nghiệp quản lý phân quyền qua trao đổi ID-JAG. Dùng Python hoặc TypeScript với bên cấp token trên máy. |

<a id="run-and-validate"></a>

## Chạy và kiểm tra ví dụ

Với ví dụ Python cục bộ, mở PowerShell trong `05-AdvancedTopics`, tạo và kích hoạt môi trường ảo rồi chạy ví dụ.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
$env:PYTHONUNBUFFERED = "1"
python -m pip install -r requirements-test.txt
python -m pytest tests -q
python samples\advanced_client.py
python samples\queue_transport.py
```

Client in phiên bản giao thức đã chọn, các công cụ, một tài nguyên và kết quả quan sát trong giới hạn đã đặt. Lệnh kiểm thử cho biết số ca đạt và thất bại. Nếu chính sách PowerShell chặn kích hoạt môi trường ảo, thay `python` trong từng lệnh bằng `.\.venv\Scripts\python.exe`. Nếu không cài được gói, hãy kiểm tra phiên bản Python và đọc thông báo lỗi trước khi thử lại.

Trên Windows với Python 3.13.14, cả client stdio và notebook ngoại tuyến đều hết thời gian chờ ở bước discovery khi chưa đặt `PYTHONUNBUFFERED=1`. Sau khi đặt biến như trên, cả hai đều chạy được. Chưa rõ nguyên nhân và cách này có thể cho kết quả khác với Python 3.13.17. Nếu vẫn hết thời gian chờ, hãy ghi nhận lỗi rồi chuyển sang bài tập dùng hàng đợi trong cùng tiến trình. Đừng tính lần chạy bị lỗi là thành công.

[Danh sách ví dụ](./samples/README.md) liên kết từng bài với mã nguồn tương ứng. Bộ kiểm thử dùng MCP client chính thức và mô phỏng phần gọi nhà cung cấp bên ngoài. [Notebook ngoại tuyến](./mcp-foundry-agent-integration/mcp_support_local.ipynb) không cần thông tin đăng nhập đám mây. Khi học tích hợp tác nhân, hãy dùng cầu nối Python cùng bài tập giao thức ngoại tuyến.

**UNVERIFIED – chưa xác minh.** Do thiếu tài nguyên và thông tin xác thực, nhóm biên soạn chưa thử kết nối thật tới Azure, Foundry, nhà cung cấp danh tính bên ngoài, SerpAPI hay triển khai dịch vụ trung chuyển thông điệp. Khả năng chịu tải cũng chưa được đo. Hãy đo trên chính hệ thống của bạn.

Các ví dụ ghi rõ khi dùng dữ liệu mô phỏng trên máy. Không dùng dữ liệu đó thay thế cho dịch vụ thật khi xảy ra lỗi. Ví dụ tính toán qua HTTP chỉ chạy cục bộ và chưa có biện pháp bảo vệ. Hãy tham khảo ví dụ OAuth và [yêu cầu phân quyền hiện hành](./mcp-security/README.md) khi cần bảo vệ kênh truyền.

## Tài liệu tra cứu

- [Tài liệu MCP](https://modelcontextprotocol.io/)
- [Đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/)
- [Kho mã trên GitHub](https://github.com/modelcontextprotocol)
- [Rủi ro theo Open Worldwide Application Security Project (OWASP)][owasp] và cách giảm thiểu
- [Workshop Sherpa](https://azure-samples.github.io/sherpa/) để thực hành bảo mật

[owasp]: https://microsoft.github.io/mcp-azure-security-guide/mcp/

## Những điểm cần nhớ

- MCP đa phương thức giúp ứng dụng AI làm việc với nhiều dạng nội dung ngoài văn bản.
- Dựa vào số liệu đo để quyết định tăng số bản sao hoặc tăng tài nguyên cho mỗi bản sao.
- Phối hợp nhiều biện pháp bảo mật để bảo vệ dữ liệu và kiểm soát truy cập.
- Xác định rõ phần nào của ứng dụng chịu trách nhiệm gọi Azure OpenAI và Microsoft Foundry.
- Tối ưu kiến trúc và chủ động quản lý tài nguyên.

<a id="exercise"></a>

## Bài tập

Chọn một tình huống cụ thể và thiết kế hệ thống MCP cho doanh nghiệp.

1. Xác định các dạng dữ liệu cần xử lý.
2. Liệt kê biện pháp bảo vệ dữ liệu nhạy cảm.
3. Thiết kế kiến trúc có thể mở rộng theo tải.
4. Chỉ rõ nơi hệ thống kết nối với các dịch vụ AI của doanh nghiệp.
5. Ghi lại các nút thắt hiệu năng có thể gặp và cách khắc phục.

## Tài liệu đọc thêm

- [Tài liệu Azure OpenAI](https://learn.microsoft.com/en-us/azure/ai-services/openai/)
- [Tài liệu Microsoft Foundry](https://learn.microsoft.com/azure/foundry/)

---

## Học tiếp

Ở chặng 3, hãy bắt đầu với [OAuth](./mcp-oauth2-demo/README.md). Ở chặng 5, bạn có thể bắt đầu bằng [tích hợp Azure](./mcp-integration/README.md) hoặc chọn chủ đề khác trong bảng. Sau khi hoàn thành những bài đã chọn, hãy học tiếp [cách đóng góp cho cộng đồng](../06-CommunityContributions/README.md).
