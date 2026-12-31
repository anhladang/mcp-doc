# Sử dụng MCP server trong ứng dụng GitHub Copilot

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Bài trước** [Tổng quan mô-đun 12](../README.md)

**Trình độ trung cấp.** Dự kiến 45–90 phút, chưa tính thời gian cài đặt, tải các gói phụ thuộc và tạo tài nguyên đám mây.

Trong bài này, bạn sẽ kết nối [ứng dụng GitHub Copilot](https://docs.github.com/en/copilot/how-tos/github-copilot-app/customize-github-copilot-app) với hai server. Một server tra cứu tài liệu trên mạng, còn server kia thực hiện phép tính ngay trên máy bạn.

Ứng dụng Copilot đóng vai trò **host**. Với mỗi server, ứng dụng dùng một MCP client để kết nối và cho phép tác nhân AI sử dụng những công cụ bạn chọn. **Công cụ (tool)** là một thao tác mà server cung cấp, chẳng hạn như cộng hai số. Làm sao biết Copilot thật sự gọi công cụ thay vì tự tính? Bạn sẽ kiểm tra cả lời gọi lẫn kết quả trả về.

Hai bài tập minh họa hai **kênh truyền (transport)**. Với HTTP, ứng dụng kết nối đến một địa chỉ trên mạng (endpoint) thông qua URL. Với **stdio**, ứng dụng khởi chạy server dưới dạng tiến trình trên máy, rồi trao đổi thông điệp qua luồng vào và luồng ra tiêu chuẩn của tiến trình đó.

## Mục tiêu bài học

- Tìm và quản lý các MCP server trong ứng dụng.
- Kết nối với server tra cứu tài liệu từ xa và kiểm tra kết quả do công cụ trả về.
- Đăng ký server stdio trên máy bằng cách chỉ định tệp thực thi và các đối số.
- Biết cách kiểm tra riêng cấu hình kênh truyền, xác thực và khả năng tương thích giao thức.

## Trước khi bắt đầu

Bạn cần cài [ứng dụng GitHub Copilot](https://docs.github.com/en/copilot/get-started/quickstart-copilot-app), đăng nhập bằng tài khoản được phép sử dụng ứng dụng và có quyền thêm MCP server. Bài Microsoft Learn cần kết nối Internet. Bài máy tính cần một phiên làm việc trên máy, bản sao của kho mã này và CPython 3.13.17. Cả hai bài đều không yêu cầu tài nguyên đám mây hay khóa API.

Để chuẩn bị cho bài máy tính, hãy tạo môi trường ảo và cài [các gói phụ thuộc của ví dụ Python](../../03-GettingStarted/samples/python/README.md). Ứng dụng có thể không dùng cùng thư mục làm việc hoặc môi trường ảo mà bạn đã kích hoạt trong terminal. Hãy ghi lại hai đường dẫn tuyệt đối, một đến tệp thực thi Python trong môi trường ảo và một đến `mcp_calculator_server.py`.

Các bước dưới đây dựa trên [hướng dẫn tùy chỉnh ứng dụng](https://docs.github.com/en/copilot/how-tos/github-copilot-app/customize-github-copilot-app). Ảnh minh họa dùng giao diện cũ. Nhóm biên soạn chưa kiểm thử giao diện hiện hành hay kết nối của ứng dụng với hai server này, nên tên trường và thông báo trên máy bạn có thể khác. Nếu chính sách của tổ chức ngăn bạn thực hiện, hãy liên hệ quản trị viên.

## Bước 1. Tìm phần quản lý MCP

1. Trong thanh bên, chọn **Customize** rồi chọn **MCP**.
2. Xem danh sách server có sẵn hoặc chọn thêm server tùy chỉnh.
3. Để quản lý server đã cài, mở **Installed**.

Theo hướng dẫn chính thức, ứng dụng còn có thể dùng các MCP server được cấu hình trong kho mã hoặc qua CLI. Trước khi thay đổi, hãy xem cấu hình áp dụng cho cá nhân bạn hay cho cả kho mã. Mỗi client có thể dùng cấu trúc cấu hình riêng, vì vậy đừng sao chép nguyên thiết lập của VS Code sang ứng dụng.

Trước khi cài, hãy kiểm tra nhà phát hành, mã nguồn, quyền mà server yêu cầu và lệnh khởi chạy. Server cục bộ có thể thực thi mã trên máy bạn. Chỉ bật các công cụ cần cho bài tập và xem kỹ quyền trước khi cho phép chạy. Thêm server không đồng nghĩa với cấp mọi quyền cho server. Sau khi thêm, hãy xem trạng thái và làm theo hướng dẫn tải lại nếu có. Tùy phiên bản, bạn có thể không cần khởi động lại ứng dụng.

## Bước 2. Kết nối với Microsoft Learn

[Microsoft Learn MCP Server](https://learn.microsoft.com/en-us/training/support/mcp) có thể tìm trong tài liệu chính thức, lấy nội dung bài viết và truy xuất mã mẫu. Endpoint công khai của dịch vụ dùng Streamable HTTP và không yêu cầu xác thực. Streamable HTTP có thể trả về một luồng sự kiện theo định dạng Server-Sent Events (SSE). Trong danh sách kênh truyền, mục **SSE** riêng là cơ chế cũ.

1. Vào **Customize** → **MCP**, tìm Microsoft Learn. Nếu thấy, hãy chọn và đọc các yêu cầu hiện ra khi cài đặt. Nếu không thấy, hãy thêm server tùy chỉnh theo bảng dưới đây.

   | Trường | Giá trị |
   | --- | --- |
   | Name | `Microsoft Learn` |
   | Transport | Chọn HTTP (Streamable HTTP). Tránh chọn SSE cũ. |
   | URL | `https://learn.microsoft.com/api/mcp` |
   | Authentication | Chọn None. Để trống thông tin xác thực. |

2. Xác nhận địa chỉ endpoint rồi hoàn tất cài đặt. Mở **Installed** để xem trạng thái kết nối và thông báo lỗi nếu có.
3. Mở cuộc trò chuyện có quyền sử dụng server này. Hãy yêu cầu công cụ tìm hướng dẫn mới nhất về cách thử lại thao tác với Azure Blob Storage trong .NET SDK và gửi kèm các liên kết tìm được. Bạn có thể dùng nguyên văn yêu cầu sau.

   ```text
   Use Microsoft Learn's microsoft_docs_search tool to find the current
   guidance for Azure Blob Storage retries with the .NET SDK.
   Include the documentation links returned by the tool.
   ```

4. Kiểm tra tên công cụ đã gọi, các đối số và liên kết tài liệu được trả về. Nếu chỉ thấy câu trả lời của mô hình, bạn chưa có bằng chứng kết nối thành công. Nếu không dùng được công cụ, hãy kiểm tra trạng thái server, giới hạn do chính sách và thông báo lỗi.

Endpoint này từng trả kết quả với bản giao thức cũ `2025-03-26`. Chưa có kết luận về khả năng hỗ trợ `2026-07-28`. Việc tìm kiếm thành công cũng chưa cho biết ứng dụng của bạn dùng bản nào.

Mở URL trong trình duyệt không kiểm tra được giao tiếp MCP. Theo tài liệu Microsoft Learn, trình duyệt có thể nhận mã HTTP 405. Nếu kết nối thất bại, hãy giữ nguyên chế độ kiểm tra TLS và đừng thêm thông tin xác thực vào endpoint công khai này.

## Bước 3. Kết nối với server stdio trên máy

Dùng [ví dụ máy tính viết bằng Python](../../03-GettingStarted/samples/python/README.md). Server cung cấp bốn công cụ `add`, `subtract`, `multiply` và `divide`. Bạn không cần khóa API hay cơ sở dữ liệu.

1. Trong terminal, chuyển đến thư mục `03-GettingStarted/samples/python` của kho mã gốc. Kích hoạt môi trường ảo như hướng dẫn trong README của ví dụ rồi chạy hai lệnh sau.

   ```powershell
   python -m pip install pytest==9.2.0
   python -m pytest -q test_calculator.py
   ```

   Sau khi kích hoạt môi trường ảo, bạn cũng có thể chạy hai lệnh này trên macOS và Linux. Kết quả mong đợi là `1 passed`. Bài kiểm thử khởi chạy máy tính với tùy chọn `-u` của Python để dữ liệu đầu ra được gửi ngay, không qua bộ đệm. Bước này kiểm tra server qua stdio. Kết nối từ ứng dụng Copilot sẽ được kiểm tra riêng. Hãy xử lý hết lỗi cài gói hoặc kiểm thử trước khi tiếp tục.

2. Trong **Customize** → **MCP**, thêm server tùy chỉnh theo bảng sau. Tên trường có thể khác giữa các phiên bản. Trong ảnh chụp giao diện cũ, tùy chọn stdio được gọi là **Local**.

   | Trường | Giá trị |
   | --- | --- |
   | Name | `Calculator` |
   | Transport | Chọn stdio (Local). Không chọn HTTP hoặc SSE cũ. |
   | Command | Đường dẫn tuyệt đối đến tệp thực thi Python trong môi trường ảo |
   | Arguments | Hai đối số riêng biệt, lần lượt là `-u` và đường dẫn tuyệt đối đến `mcp_calculator_server.py` |
   | Environment variables | Ví dụ này không cần biến môi trường. |

   Trên Windows, đường dẫn trong **Command** có thể là `C:\work\mcp-for-beginners\03-GettingStarted\samples\python\.venv\Scripts\python.exe`. Đối số chỉ đường dẫn đến tập lệnh có thể là `C:\work\mcp-for-beginners\03-GettingStarted\samples\python\mcp_calculator_server.py`.

   Thay cả hai bằng đường dẫn thực tế trên máy bạn. Để riêng lệnh và các đối số, nhất là khi đường dẫn có khoảng trắng. Đặt `-u` trước đường dẫn tập lệnh và nhập theo quy tắc của biểu mẫu sao cho toàn bộ đường dẫn là một đối số duy nhất. Bước này cấu hình tiến trình do ứng dụng khởi chạy, độc lập với tiến trình của bài kiểm thử.

   ![Biểu mẫu thêm server ở phiên bản cũ với các trường Local, lệnh, đối số và biến môi trường.](../../../../12-tooling/01-copilot-app/assets/config-stdio.png)

   Ảnh dùng giá trị minh họa cho server truy cập hệ thống tệp. Hãy dùng giá trị của bài máy tính trong bảng trên. Host tự khởi chạy tiến trình stdio nên bạn không cần nhập URL hay mở thêm cổng HTTP. Nếu dùng hệ điều hành khác, hãy chọn tệp thực thi Python tương ứng trong môi trường ảo.

3. Lưu cấu hình, kiểm tra trạng thái server và danh sách công cụ mà server cung cấp.
4. Trong cuộc trò chuyện có thể sử dụng server này, hãy yêu cầu Copilot gọi công cụ cộng hai số và hiển thị kết quả trực tiếp từ công cụ.

   ```text
   Use the Calculator server's add tool with a=5 and b=3.
   Show the tool result, not a mental calculation.
   ```

5. Xác nhận `add` thực sự chạy với hai đối số trên và trả về `8`. Nếu muốn xem cách ứng dụng hiển thị lỗi, hãy thử gọi `divide` với `a=10` và `b=0`. Kết quả mong đợi lần này là thông báo lỗi.

Với stdio, luồng stdout dành cho thông điệp MCP. Server cần ghi thông tin chẩn đoán vào stderr. Nếu tiến trình trong terminal đang chờ dữ liệu đầu vào, bạn chưa thể biết kết nối thành công hay thất bại. Hãy dùng MCP client để kiểm tra khả năng khám phá tính năng, liệt kê và gọi công cụ.

Nhóm biên soạn chưa kiểm thử kết nối giữa ứng dụng và server tính toán hoặc cách ứng dụng hiển thị lỗi. Bài kiểm thử chạy riêng cũng không cho biết bản giao thức mà ứng dụng trên máy bạn sẽ chọn.

## Bước 4. Cấu hình xác thực và biến môi trường

Nếu HTTP server yêu cầu xác thực, hãy làm theo hướng dẫn của nhà cung cấp. OAuth là giao thức cho phép cấp quyền truy cập có giới hạn vào một dịch vụ. Khi dịch vụ yêu cầu OAuth, hãy ưu tiên quy trình đăng nhập OAuth mà host hỗ trợ. Client ID chỉ giúp nhận diện client. Bạn vẫn cần hoàn tất quy trình cấp quyền để nhận access token.

Nếu nhà cung cấp yêu cầu rõ ràng phải gửi khóa API trong HTTP header, chỉ nhập khóa vào cấu hình của đúng server đó và kiểm tra cách host lưu khóa. Không đưa token vào prompt, ảnh chụp màn hình, mã nguồn hay cấu hình dùng chung. Hãy dùng HTTPS cho endpoint từ xa. Khi phát triển với HTTP, chỉ cho phép server lắng nghe trên địa chỉ loopback của máy chạy client.

![Biểu mẫu HTTP ở phiên bản cũ có trường URL, header và trường OAuth client ID tùy chọn.](../../../../12-tooling/01-copilot-app/assets/config-http.png)

Biểu mẫu cũ chỉ minh họa các trường cấu hình theo kênh truyền. Bạn cần kiểm tra riêng xem ứng dụng có hỗ trợ luồng OAuth của nhà cung cấp hay không. Nhóm biên soạn chưa kiểm thử cách lưu thông tin xác thực, đăng ký OAuth, làm mới token hay kết nối có xác thực.

Với stdio, hãy truyền các biến môi trường cần thiết cho tiến trình con. Tránh đặt bí mật trong đối số dòng lệnh. Tiến trình con có thể không nhận tất cả các biến bạn đã đặt trong shell tương tác. Server tính toán không cần thông tin bí mật, nhưng bạn vẫn nên xem lại quyền của nó.

## Kiểm tra riêng khả năng tương thích giao thức

Dùng [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/) làm mốc đối chiếu. Mỗi host và dịch vụ bên ngoài có thể hỗ trợ các phiên bản khác nhau.

- **[Phiên bản giao thức](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning).** Theo đặc tả này, mỗi yêu cầu mang theo siêu dữ liệu giao thức. Hai bên không cần bắt tay bằng `initialize`. Server triển khai `server/discover` để client có thể hỏi server hỗ trợ những phiên bản và tính năng nào.
- **[Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http).** Gửi yêu cầu bằng POST. Các header chỉ phiên bản và phương thức phải khớp với siêu dữ liệu trong yêu cầu. Khi gọi `tools/call`, bạn còn cần `Mcp-Name`. Giao thức đã bỏ phiên làm việc và luồng SSE mở bằng GET kiểu cũ. Phản hồi cho một yêu cầu vẫn có thể là luồng SSE.
- **[stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio).** Tiến trình con trên máy giao tiếp qua stdin và stdout. Chọn stdio chỉ xác định kênh truyền. Bạn vẫn phải kiểm tra phiên bản giao thức.

Chỉ chọn kênh truyền **SSE** cũ khi bạn chủ động kết nối một dịch vụ cũ với client tương thích. Hãy ghi rõ đó là kết nối dùng giao thức cũ. Đừng nhầm nó với trường hợp Streamable HTTP trả phản hồi dạng SSE.

Bài kiểm thử độc lập của ví dụ máy tính kiểm tra discovery và lời gọi công cụ theo giao thức mới. Để biết ứng dụng thực sự dùng gì, hãy ghi lại bản build của host, phiên bản server, kênh truyền, phiên bản giao thức quan sát được, đối số công cụ và kết quả hoặc lỗi. Phiên bản SDK và đèn trạng thái màu xanh chưa cho biết hai bên đã trao đổi thông điệp như thế nào.

<a id="troubleshooting"></a>

## Khắc phục sự cố

| Hiện tượng | Cách kiểm tra |
| --- | --- |
| Không thấy Microsoft Learn trong danh sách | Dùng URL ở bước 2 để thêm HTTP server tùy chỉnh. Kiểm tra chính sách của tổ chức và quyền truy cập mạng. |
| Server tính toán không khởi động | Kiểm tra đường dẫn tuyệt đối đến Python và tập lệnh, xác nhận đã chọn stdio và cài đủ gói trong đúng môi trường Python. Chạy lại lệnh pytest. |
| Bài kiểm thử hết thời gian chờ ở `server/discover` | Kiểm tra phiên bản Python và SDK rồi chạy lại. Bài kiểm thử đã khởi động server với `-u`. Nếu vẫn thất bại, hãy ghi lại lỗi. |
| Ứng dụng hết thời gian chờ khi kết nối server tính toán | Kiểm tra `-u` có đứng trước đường dẫn tập lệnh trong danh sách đối số hay không. Nếu vẫn lỗi, hãy xem trạng thái server và thông báo lỗi. |
| Không dùng được công cụ trong cuộc trò chuyện | Trong **Installed**, kiểm tra trạng thái server và các công cụ đã bật. Xem ứng dụng có yêu cầu cấp quyền hoặc báo lỗi không. Xác nhận cuộc trò chuyện đang dùng đúng môi trường đã cài server. |
| Có câu trả lời nhưng không thấy lời gọi công cụ | Yêu cầu Copilot gọi đích danh công cụ rồi tìm bản ghi lời gọi. Câu trả lời do mô hình tự tạo chưa chứng minh kết nối thành công. |
| Chia cho 0 trả về lỗi | Đây là hành vi đúng của ví dụ. Hãy thử lại với số chia khác 0 để nhận kết quả hợp lệ. |

Khi xử lý lỗi, đừng tắt kiểm tra TLS hoặc chia sẻ thông tin xác thực.

## Tóm tắt

Bạn đã biết cách cấu hình HTTP server từ xa và server stdio trên máy, đồng thời biết cách xác nhận một công cụ thực sự đã chạy. Khi kết nối dịch vụ của mình, hãy kiểm tra riêng ba yếu tố gồm xác thực, quyền dùng công cụ và khả năng tương thích giao thức.

Hãy thử giải thích vì sao `add` trả kết quả đúng vẫn chưa chứng minh ứng dụng dùng `2026-07-28`. Một kết nối tương thích với giao thức cũ cũng có thể trả về cùng kết quả. Khi thực hành xong, nếu không dùng server tính toán nữa, hãy vào **Customize** → **Installed** để tắt hoặc gỡ server.

Quay lại [tổng quan mô-đun](../README.md#finish-the-journey) để chọn dự án tiếp theo hoặc chia sẻ kinh nghiệm.

## Tài liệu đọc thêm

- [Tùy chỉnh ứng dụng GitHub Copilot](https://docs.github.com/en/copilot/how-tos/github-copilot-app/customize-github-copilot-app)
- [Tài liệu cấu hình kho mã của ứng dụng](https://docs.github.com/en/copilot/reference/github-copilot-app-reference/repository-configuration). Tệp `.github/github-app.yml` chứa thiết lập ứng dụng cho kho mã. Hãy kiểm tra riêng định dạng cấu hình MCP server.
- [Microsoft Learn MCP Server](https://learn.microsoft.com/en-us/training/support/mcp)
- [Các kênh trao đổi của cộng đồng MCP](https://modelcontextprotocol.io/community/communication)
