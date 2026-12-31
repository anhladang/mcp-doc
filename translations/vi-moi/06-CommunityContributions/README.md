# Cộng đồng MCP và cách đóng góp

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ trung cấp.** Phần đọc mất khoảng 20–40 phút. Nếu chọn làm thêm [bài thực hành CSV](samples/python/README.md), bạn cần khoảng 45–90 phút nữa. Cả hai khoảng thời gian đều chưa tính bước thiết lập.

**Chuẩn bị.** Hãy hoàn thành [các chủ đề nâng cao ở mô-đun 05](../05-AdvancedTopics/README.md) hoặc ôn lại những bài cần thiết. Bạn cần hiểu cách MCP client gọi công cụ trên server, đọc được hàm Python và dữ liệu JSON. Nếu làm bài thực hành, bạn cần thêm terminal và Python. README của ví dụ có hướng dẫn thiết lập.

[![Đóng góp cho MCP qua công cụ, tài liệu, mã nguồn và nhiều hình thức khác](../../../images/video-thumbnails/07.png)](https://youtu.be/v1pvCYAWpRE)

Nhấn vào hình để xem video. Nếu video dùng cú pháp SDK hay quy trình đóng góp cũ, hãy theo tài liệu đúng phiên bản được dẫn bên dưới.

## Tổng quan

Bạn có thể đóng góp cho Model Context Protocol (MCP) bằng cách viết tài liệu, báo lỗi, sửa bộ công cụ phát triển phần mềm (SDK) hoặc tự xây dựng và duy trì một server. Trong bài này, bạn sẽ tìm hiểu cách làm việc với cộng đồng và thử một công cụ xử lý CSV. CSV là định dạng văn bản lưu dữ liệu dạng bảng, trong đó các giá trị được phân cách bằng dấu phẩy.

SDK cung cấp thư viện giúp bạn triển khai giao thức. Ví dụ dùng Python SDK `mcp==2.3.0` và CPython `3.13.17`. Phiên bản của gói SDK và phiên bản giao thức được đánh số riêng.

## Mục tiêu bài học

- Tìm đúng nhóm và kênh trao đổi để gửi đóng góp.
- Phân biệt thay đổi đặc tả với thay đổi SDK hoặc server.
- Chạy và tìm hiểu một công cụ MCP do người dùng tự viết.
- Đề xuất một thay đổi cụ thể kèm bằng chứng để người khác có thể kiểm chứng.
- Giải thích cách chia sẻ server bằng các công cụ sẵn có mà không giả định MCP quy định một API đóng gói phần mềm.

## Cộng đồng MCP gồm những ai?

Nhóm duy trì giao thức, nhóm phát triển SDK, tác giả server, bên cung cấp giải pháp tích hợp và người dùng có thể làm việc ở các kho mã khác nhau. Hãy đọc hướng dẫn đóng góp của từng dự án. Bạn mở **issue** để nêu vấn đề hoặc đề xuất ý tưởng, mở **pull request (PR)** để gửi một thay đổi cụ thể cho người khác xem xét. Khi nói về server, hãy nhớ rằng server cung cấp các thao tác gọi là **công cụ (tool)**. Client thay mặt ứng dụng chủ (host) yêu cầu server thực hiện các thao tác đó.

### Kênh trao đổi và tài liệu chính thức

- [Tổ chức MCP trên GitHub](https://github.com/modelcontextprotocol)
- [Tài liệu MCP](https://modelcontextprotocol.io/)
- [Đặc tả MCP](https://modelcontextprotocol.io/specification/2026-07-28/)
- [Các kênh trao đổi của cộng đồng MCP](https://modelcontextprotocol.io/community/communication)
- [Nhóm công tác và nhóm cùng quan tâm đến một chủ đề](https://modelcontextprotocol.io/community/working-interest-groups)
- [Các server tham khảo](https://github.com/modelcontextprotocol/servers)
- [Tổng quan về các SDK chính thức](https://modelcontextprotocol.io/docs/sdk)
- [MCP Registry](https://modelcontextprotocol.io/registry/about)

### Tài nguyên do cộng đồng duy trì

Bạn có thể tìm dự án mới qua các danh mục như [Awesome MCP Servers](https://github.com/wong2/awesome-mcp-servers) và [PulseMCP](https://www.pulsemcp.com/). Việc một server có tên trong danh mục chưa cho biết nó có an toàn, còn được bảo trì hay tương thích với host của bạn hay không. Hãy kiểm tra mã nguồn, lịch sử phát hành, các quyền server yêu cầu và kết quả kiểm thử. Để tìm kênh thảo luận còn hoạt động, hãy xem trang liên lạc chính thức của MCP. Thận trọng với những lời mời hoặc thẻ gắn tên chưa được xác minh.

## Cách đóng góp cho MCP

### Chọn hình thức đóng góp

**Lược đồ (schema)** mô tả cấu trúc dữ liệu. **Kiểm thử hồi quy** giúp phát hiện một lỗi đã biết nếu lỗi đó xuất hiện trở lại.

| Nội dung đóng góp | Thông tin nên gửi kèm |
| --- | --- |
| Đặc tả hoặc lược đồ | Vấn đề, phiên bản liên quan, kết quả thảo luận nhóm và bản thử nghiệm |
| Sửa lỗi SDK | Phiên bản chính xác, cách tái hiện và ca kiểm thử hồi quy thất bại trước khi sửa |
| Tài liệu | Nội dung đính chính có nguồn đối chiếu, liên kết và ví dụ chạy được |
| Công cụ hoặc server mới | Phiên bản, lược đồ, giới hạn, kiểm thử và cách cài đặt |
| Hỗ trợ cộng đồng | Các bước tái hiện đã loại bỏ dữ liệu riêng tư |

Nếu muốn sửa giao thức, hãy theo hướng dẫn đóng góp cho đặc tả. Với lỗi SDK, hãy dùng trang quản lý issue của chính SDK đó. Với lỗi tài liệu, hãy đọc hướng dẫn trong kho tài liệu. Bạn có thể lập kho riêng cho server mới.

Viết tài liệu, phân loại issue, kiểm thử, hướng dẫn người mới và cải thiện khả năng tiếp cận đều có giá trị. Hãy tuân thủ quy tắc ứng xử, giấy phép, yêu cầu đóng góp và quy định về việc khai báo sử dụng AI của từng kho mã.

### Đề xuất thay đổi đặc tả

[Hướng dẫn đóng góp chính thức](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CONTRIBUTING.md) yêu cầu bằng chứng từ một bản triển khai cụ thể và áp dụng [quy trình đề xuất cải tiến đặc tả (SEP)](https://modelcontextprotocol.io/community/sep-guidelines). Trước khi viết bản thảo, hãy trao đổi với nhóm công tác phù hợp. Trước khi chuyển PR của SEP sang trạng thái sẵn sàng để xem xét, bạn cần có người bảo trợ.

Tại thời điểm kiểm tra, chỉ thành viên của tổ chức GitHub `modelcontextprotocol` mới được mở PR trong kho đặc tả. Nếu chưa phải thành viên, bạn có thể dùng mẫu issue hoặc trao đổi qua nhóm công tác để đề xuất được xem xét. Các kho SDK và server độc lập có quy định riêng.

### Thiết lập kho mã bạn muốn đóng góp

Khi làm việc với đặc tả, hãy đọc [hướng dẫn thiết lập hiện hành](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CONTRIBUTING.md#getting-started). Dùng phiên bản Node trong `.nvmrc` và các phiên bản gói phụ thuộc trong tệp khóa của kho đó. Đừng áp dụng yêu cầu môi trường của một SDK khác. Tên các lệnh sau đã được đối chiếu với [`package.json` tại commit `a9a4523`](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/a9a45238191648195b4ebff61afe88d9dfdc0a8b/package.json).

| Công việc | Lệnh trong kho đặc tả |
| --- | --- |
| Kiểm tra mã TypeScript định nghĩa lược đồ | `npm run check:schema:ts` |
| Tạo lại các tệp đầu ra của lược đồ | `npm run generate:schema` |
| Kiểm tra tài liệu | `npm run check:docs` |
| Định dạng mã nguồn và tài liệu | `npm run format` |
| Xem trước tài liệu | `npm run serve:docs` |

Bài thực hành CSV trên máy không dùng các lệnh này. Một số lệnh cần shell tương thích POSIX như Bash. Hãy đọc hướng dẫn của kho đặc tả cho môi trường bạn đang dùng. Đừng sửa thủ công các tệp lược đồ do chương trình tạo ra.

## Thực hành đóng góp với server xử lý CSV trên máy

Công cụ MCP là một thao tác mà server cung cấp. Giao thức không quy định bạn phải kế thừa một lớp trong “thư viện chuẩn” để tạo công cụ. Ví dụ do nhóm biên soạn viết dùng hai API `MCPServer` và `@mcp.tool()` của Python SDK chính thức.

Mở [mã ví dụ và hướng dẫn thiết lập](samples/python/README.md). Nếu chỉ muốn tìm hiểu quy trình đóng góp, bạn có thể chuyển thẳng sang mô-đun 07 mà không cần cài đặt gì. Ví dụ dùng luồng vào và ra tiêu chuẩn (stdio) để hai tiến trình trên cùng máy trao đổi với nhau.

- [Server](../../../06-CommunityContributions/samples/python/csv_server.py) tóm tắt dữ liệu CSV, lọc hàng theo chuỗi ký tự chính xác hoặc chuyển từng hàng thành bản ghi tương thích với JSON.
- [Client](../../../06-CommunityContributions/samples/python/client.py) khởi chạy server qua stdio, gửi yêu cầu khám phá tính năng (discovery), lấy danh sách công cụ và thử từng thao tác.
- [Bộ kiểm thử](../../../06-CommunityContributions/samples/python/test_csv_server.py) kiểm tra cách xử lý CSV, giới hạn đầu vào, lỗi trả về và các yêu cầu thực tế qua giao thức.

Server chỉ nhận văn bản CSV. Nó không tải dữ liệu từ URL, đọc tệp trên máy hay nạp mô hình. Bạn cũng không cần cài pandas. Đầu vào tối đa 16.384 byte theo bảng mã UTF-8, 100 hàng dữ liệu và 32 cột. Server từ chối tên cột trống hoặc trùng nhau và các hàng có số cột không nhất quán. Khi chuyển đổi, mọi giá trị vẫn là chuỗi. Server không tự suy ra kiểu số, thực thi công thức hay sửa tệp.

### Đóng góp bản sửa lỗi

Giả sử bộ lọc CSV nhầm chuỗi tìm kiếm của người dùng với biểu thức chính quy. Khi đó, nhập `.` sẽ khớp với gần như mọi hàng dù bạn chỉ muốn tìm dấu chấm. Ca kiểm thử [`test_literal_filter`](../../../06-CommunityContributions/samples/python/test_csv_server.py) gọi công cụ thật để kiểm tra hành vi mong muốn. Tình huống này chỉ dùng để thực hành, không hàm ý SDK chính thức có lỗi đó.

Khi đóng góp cho dự án có sẵn, hãy làm theo các bước sau.

1. Tái hiện lỗi trên đúng phiên bản được báo cáo.
2. Viết một ca kiểm thử hồi quy chỉ tập trung vào lỗi này. Xác nhận ca kiểm thử thất bại khi chưa sửa mã.
3. Sửa ít nhất có thể và chạy các bước kiểm tra theo quy định của dự án.
4. Nêu nguyên nhân, hành vi mong đợi và kết quả quan sát được trong PR.

<a id="extend-the-tool"></a>

### Mở rộng công cụ

Chọn một tính năng, chẳng hạn cho phép người dùng chỉ lấy một số cột. Hãy quy định rõ đầu vào và đầu ra, giữ nguyên các giới hạn hiện có và từ chối tên cột không tồn tại. Trước khi sửa mã, hãy thêm kiểm thử qua client thật. Đừng báo thành công cho thao tác chưa được triển khai.

Server hiện hỗ trợ tóm tắt, lọc và chuyển đổi dữ liệu. Server chủ ý không công bố thao tác biến đổi (transform). Bạn có thể bổ sung thao tác đó trong bài mở rộng. Không có nhánh xử lý dở dang nào giả vờ trả về thành công.

### Cách phiên bản giao thức hiện hành hoạt động

Trong MCP `2026-07-28`, mỗi yêu cầu đều mang theo thông tin phiên bản, danh tính và khả năng của client. Giao thức không dùng bước bắt tay khởi tạo hay mã phiên MCP. Xem [phiên bản và khả năng tương thích](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning).

Client trong ví dụ gửi `server/discover` để hỏi server hỗ trợ những phiên bản và tính năng nào. Client kiểm tra phản hồi rồi chọn phiên bản đích. Nếu bỏ qua lời gọi này, phiên bản Python client đang dùng có thể tự tạo kết quả discovery trên máy. Gửi yêu cầu tường minh giúp kiểm tra đúng server đang chạy. Tiếp theo, client lấy danh sách công cụ và gọi chúng qua stdio.

Dựa vào chữ ký hàm có chú thích kiểu, SDK tạo và kiểm tra lược đồ đầu vào mô tả những đối số công cụ chấp nhận. Ứng dụng vẫn phải kiểm tra số byte UTF-8 và số hàng. Nếu CSV không hợp lệ, công cụ báo lỗi thay vì tự tạo dữ liệu hay trả về kết quả rỗng kèm trạng thái thành công. Bộ kiểm thử cũng xác nhận server từ chối phiên bản giao thức không được hỗ trợ.

## Tạo và chia sẻ MCP server

### Dùng SDK chính thức

[Trang tổng quan SDK](https://modelcontextprotocol.io/docs/sdk) liệt kê các bản triển khai theo ngôn ngữ và mức độ hỗ trợ. Ví dụ chạy được trong mô-đun này viết bằng Python. Khi chuyển sang ngôn ngữ khác, hãy xem ví dụ hiện hành và tệp khai báo gói của SDK tương ứng. Đừng suy đoán tên API từ tên lớp Python. Hãy làm theo hướng dẫn đóng góp của SDK đó và kiểm tra phiên bản đã chọn trước khi phát hành.

### Chia sẻ mã nguồn và hướng dẫn cài đặt

Kho mã server nên có giấy phép, các gói phụ thuộc đã cố định phiên bản, mã chạy được, bộ kiểm thử và README. Mô tả kênh truyền, các phiên bản giao thức được hỗ trợ, lược đồ đầu vào và đầu ra, các trường hợp lỗi, quyền truy cập và giới hạn tài nguyên. Nêu rõ server chạy trên máy qua stdio hay là dịch vụ từ xa.

Nếu muốn phân phối gói Python, hãy xem [hướng dẫn đóng gói Python](https://packaging.python.org/en/latest/tutorials/packaging-projects/). Làm theo quy trình hiện hành dùng `pyproject.toml` và thử cài gói đã build trong một môi trường sạch. Những tên gói giả định như `mcp_tools` hay `mcp_server` không thay thế được SDK chính thức. Gói dùng trong ví dụ này là `mcp`.

Bài tập không phát hành gói, đăng thông tin lên registry hay triển khai dịch vụ từ xa. Muốn phát hành, bạn cần có định danh gói, thông tin xác thực riêng và quy trình xét duyệt bản phát hành. Tuyệt đối không ghi thông tin xác thực vào mã nguồn hoặc nhật ký.

### Dùng MCP Registry hiện có

[MCP Registry chính thức](https://modelcontextprotocol.io/registry/about) cho phép tra cứu siêu dữ liệu về server và chỉ đến gói cài đặt hoặc server từ xa. Registry không lưu trữ gói hay đăng ký từng lời gọi công cụ. Tại thời điểm biên soạn, tài liệu ghi đây là bản xem trước (preview). Hãy kiểm tra lược đồ hiện hành và [hướng dẫn công bố thông tin](https://modelcontextprotocol.io/registry/quickstart) trước khi gửi siêu dữ liệu.

Bạn có thể giúp cộng đồng cải thiện tài liệu hoặc xây dựng danh mục chỉ đọc dựa trên API đã công bố. Một ví dụ thêm, đọc, sửa và xóa dữ liệu (CRUD) trong bộ nhớ chưa đủ để vận hành registry thật. Việc đăng và xóa thông tin đòi hỏi xác minh danh tính, phân quyền, lưu trữ bền vững, chống lạm dụng và có người chịu trách nhiệm vận hành. Bạn vẫn cần đánh giá từng server dù server đã có tên trong registry.

### Thực hành phân biệt việc tìm thấy server với việc tin cậy server

Bài [Tìm thấy một server chưa đủ để tin cậy nó](discover-vs-trust/README.md) kéo dài 45–60 phút, có phần tự chọn thêm 15 phút. Bạn sẽ so sánh thông tin trên Registry, Server Card, `server/discover` và `tools/list`. Bạn sẽ đối chiếu `server.json` trên máy với lược đồ đã cố định phiên bản và siêu dữ liệu của gói, lưu bản định nghĩa công cụ đã duyệt để yêu cầu duyệt lại khi mô tả thay đổi, đồng thời tách việc khám phá tính năng khỏi cấp quyền. [Bảng so sánh các phần mở rộng](discover-vs-trust/extensions-comparison.md) ghi rõ giai đoạn phát triển đã công bố của Skills, Server Cards và Events. Bài tập không đăng gì lên registry thật.

## Cộng tác và chia sẻ

Mỗi PR nên tập trung vào một thay đổi cụ thể. Hãy phản hồi góp ý trên tinh thần xây dựng. Khi xem xét một PR, hãy đặt các câu hỏi sau.

- **Dễ hiểu.** Người đóng góp khác có thể cài đặt và hiểu ví dụ không?
- **Chính xác.** Bộ kiểm thử có kiểm tra cả hành vi giao thức thực tế và trường hợp lỗi không?
- **Tương thích.** Có ghi rõ SDK, môi trường chạy và phiên bản giao thức không?
- **Quyền hạn.** Có mô tả rõ dữ liệu được truy cập, các dịch vụ bên ngoài được gọi và những thay đổi có thể xảy ra trên hệ thống không?
- **Đầy đủ.** Đã ghi rõ các gói phụ thuộc, giới hạn và lệnh cần chạy chưa?

Nếu phát hiện vấn đề bảo mật, hãy báo riêng theo chính sách bảo mật của dự án. Không đưa chi tiết chưa công bố, token, dữ liệu CSV riêng tư hoặc nhật ký tái hiện có thông tin nhạy cảm vào issue hay PR công khai.

## Những điểm cần nhớ

- Chọn đúng kho mã và tuân thủ quy trình đóng góp hiện hành của kho đó.
- Dùng API của SDK chính thức và ghi rõ ví dụ nào do nhóm biên soạn tự viết.
- Dùng kênh truyền thật để thử cả trường hợp thành công lẫn thất bại.
- Chia sẻ kết quả mà người khác có thể kiểm chứng. Đừng khẳng định ví dụ chạy được nếu bạn chưa thử.
- Phân biệt phân phối gói, tìm kiếm server và gọi công cụ.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

1. Bộ lọc chuỗi chính xác trả về sai hàng. Bạn sẽ báo lỗi ở đâu và cung cấp gì để người bảo trì tái hiện lỗi?
2. Vì sao một server có tên trong registry vẫn chưa chắc an toàn để chạy?
3. Vì sao ví dụ gửi riêng yêu cầu `server/discover`?

<details>
<summary>Gợi ý trả lời</summary>

1. Mở issue trong kho mã của server. Ghi phiên bản, dữ liệu đầu vào nhỏ không nhạy cảm, kết quả mong đợi, kết quả thực tế và các bước tái hiện.
2. Mục đăng ký chỉ mô tả server. Nó không xác minh độc lập mã nguồn, quyền hạn, tình trạng bảo trì hay khả năng tương thích.
3. Yêu cầu này kiểm tra phiên bản và tính năng do server thật công bố, thay vì dựa vào kết quả discovery mà client tự tạo.

</details>

Để luyện tập, hãy chạy [ví dụ CSV tự chọn](samples/python/README.md) rồi thử [mở rộng công cụ](#extend-the-tool). Nếu chia sẻ thay đổi, hãy tuân thủ chính sách đóng góp của dự án.

## Tài liệu đọc thêm

- [Mã nguồn Python SDK `v2.3.0`](https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0)
- [Hướng dẫn đóng góp cho Python SDK](https://github.com/modelcontextprotocol/python-sdk/blob/main/CONTRIBUTING.md)
- [Dự án của cộng đồng MCP](https://github.com/topics/model-context-protocol)

## Học tiếp

[Bài trước · Chủ đề nâng cao](../05-AdvancedTopics/README.md) | [Tự chọn · Ví dụ CSV trên máy](samples/python/README.md) | [Bài tiếp theo · Kinh nghiệm của những nhóm triển khai đầu tiên](../07-LessonsfromEarlyAdoption/README.md)
