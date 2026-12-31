# Xây dựng quy trình MCP với Microsoft Foundry Toolkit

Bài trước trong lộ trình: [Module 07: Bài học từ những người dùng sớm](../07-LessonsfromEarlyAdoption/README.md).
Hãy áp dụng các khái niệm MCP của bài đó vào một tác nhân trình duyệt, một server thời tiết và một quy trình Git/trình soạn thảo có phân quyền.
Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là phần mở rộng **trung cấp** của lộ trình cho người mới. Trước tiên hãy học xong các bài về MCP client, server và công cụ. Mỗi bài thực hành mất **45–90 phút**, chưa tính cài phần mềm, tải xuống và tạo tài nguyên đám mây. Các bài nối tiếp nhau; trang Inspector là tài liệu tham khảo tự chọn, dùng cho bài 2–4.

**Tác nhân** (agent) là ứng dụng dùng mô hình và công cụ để làm một việc. **Host** chạy tác nhân, MCP **client** nối nó với **server**, và server cung cấp các khả năng như công cụ. Công cụ thực hiện một thao tác; tài nguyên cung cấp dữ liệu; prompt cung cấp mẫu thông điệp dùng lại được. **Bản triển khai** (deployment) là một bản chạy có tên của mô hình tại nhà cung cấp. Ví dụ, trong bài trình duyệt, tác nhân Python là host, `mcp.Client` là client, và bộ chuyển đổi trình duyệt là server. **stdio** nối client và server trên cùng máy qua đầu vào và đầu ra chuẩn. Streamable HTTP dùng yêu cầu HTTP; `127.0.0.1` là địa chỉ loopback của chính máy đó, không phải địa chỉ mạng công khai.
<a id="learning-path"></a>


## Lộ trình học

| Bài | Bạn sẽ học gì | Ví dụ chạy được |
| --- | --- | --- |
| [1: Tìm hiểu mô hình và tác nhân](lab1/README.md) | So sánh các bản triển khai, thiết kế prompt và xác định ranh giới host/client/server | Không có MCP server trong bài chỉ dùng giao diện này |
| [2: Kết nối tác nhân trình duyệt](lab2/README.md) | Tìm công cụ, tự động hóa Chromium và chuyển lời gọi công cụ sang nhà cung cấp mô hình | [Bộ chuyển đổi trình duyệt và tác nhân](lab2/code/README.md) |
| [3: Xây dựng server thời tiết](lab3/README.md) | Cung cấp công cụ có kiểu, tài nguyên và prompt; gỡ lỗi stdio và HTTP | [Ví dụ thời tiết](lab3/code/weather_mcp/README.md) |
| [4: Tự động hóa quy trình phát triển](lab4/README.md) | Phân quyền cho việc clone GitHub và mở trình soạn thảo; kiểm thử mà không ghi ra ngoài | [Ví dụ Git/trình soạn thảo](lab4/code/github_mcp_server/README.md) |

[Video workshop](https://youtu.be/r34Csn3rkeQ) gốc và ảnh chụp có từ trước lần chuyển đổi này. Hãy dùng mã và lệnh trong kho mã, đừng dựng lại các tệp mẫu Toolkit cũ.
<a id="versions-and-prerequisites"></a>


## Phiên bản và chuẩn bị

Bộ phiên bản chuẩn để làm lại được là CPython **3.13.17**, MCP Python SDK **2.3.0**, OpenAI Python SDK **3.65.0**, Playwright **1.65.2**, debugpy **1.8.22**, pytest **9.2.0**, và Inspector **2.18.0** (tự chọn) với Node.js **26.14.0 LTS**. Phiên bản thư viện mô hình và trình duyệt là bản có sẵn đã kiểm thử, không khẳng định là bản mới nhất.

Cài Python và Git trước. Với bài dùng giao diện, cài VS Code, tiện ích Python và Python Debugger, cùng [Microsoft Foundry Toolkit](https://github.com/microsoft/foundry-dev-tools). GitHub Copilot là tùy chọn. Các luồng trình duyệt/thời tiết mặc định và kiểm thử tự động không cần tài nguyên hay thông tin xác thực Azure.

**Microsoft Foundry** là tên sản phẩm hiện tại. Nhãn trên giao diện Toolkit và nhà cung cấp có sẵn tùy phiên bản tiện ích và tài khoản. Tên bản triển khai mô hình thuộc về tài nguyên của bạn; đừng dùng tên mô hình trong ảnh chụp cũ. Tác nhân tự chọn dùng [API v1 của Azure OpenAI trong Microsoft Foundry Models](https://learn.microsoft.com/azure/foundry/openai/api-version-lifecycle) tại `/openai/v1/`, không dùng endpoint GitHub Models đã ngừng hay API xem trước theo ngày.
<a id="install-and-test-the-complete-module"></a>


## Cài đặt và kiểm thử toàn bộ module

Chạy các lệnh PowerShell sau từ thư mục này. Đường dẫn môi trường ảo ngắn giúp tránh giới hạn độ dài đường dẫn cũ của Windows trong gói `pywin32`. Hãy tạo môi trường mới thay vì dùng trình thông dịch của dự án khác.

```powershell
python --version
python -m venv "$env:TEMP\mcp10-env"
$python = "$env:TEMP\mcp10-env\Scripts\python.exe"
& $python -m pip install --require-hashes -r requirements.lock
& $python -m playwright install chromium
& $python -m pytest -q tests
& $python .\lab2\code\agent.py
```

Kết quả mong đợi: số bài kiểm thử lớn hơn 0 và không có bài thất bại. Lần chạy mặc định của tác nhân mở Chromium, vào một trang đi kèm và in `resultType: "complete"` với `structuredContent.title` là `MCP browser lesson`. Nó không gọi mô hình. Trên macOS/Linux, dùng `python3`, đường dẫn ngắn như `/tmp/mcp10-env` và `bin/python` của môi trường đó; các gói hệ thống Playwright cần trên Linux có thể yêu cầu `python -m playwright install --with-deps chromium`.

Các lockfile đã commit ghi chính xác phiên bản và hash của gói. Thay cho pip, bạn có thể cài uv **0.13.10** và chạy:

```powershell
$env:UV_PROJECT_ENVIRONMENT = "$env:TEMP\mcp10-uv"
uv sync --frozen --extra dev --python 3.13.17
uv run --frozen python -m playwright install chromium
uv run --frozen python -m pytest -q tests
```

Đây là các bài chạy từ mã nguồn, không phải gói Python để cài đặt. Nếu không truy cập được máy chủ gói, dùng bản sao được phê duyệt hoặc xử lý lỗi TLS; đừng tắt kiểm tra chứng chỉ. Xem [thiết lập Inspector](inspector/README.md) để biết cách build từ mã nguồn (tự chọn).

### Thay đổi gói phụ thuộc

Giữ `pyproject.toml`, `uv.lock` và `requirements.lock` đồng bộ. Sau khi chủ ý đổi gói, dùng đúng phiên bản uv trong tài liệu để tạo lại cả hai lockfile từ thư mục này:

```powershell
uv lock
uv export --frozen --extra dev --no-emit-project -o requirements.lock
```

Cập nhật bộ phiên bản chuẩn ở trên khi cần. Workflow Sample validation kiểm tra tệp khai báo khớp với `uv.lock` và requirements có hash khớp với bản xuất cố định. Sau đó nó thử cả hai cách cài trong tài liệu ở các môi trường sạch riêng, gồm kiểm thử client/server HTTP trên máy và luồng trang cục bộ mặc định của tác nhân trình duyệt. Các kiểm tra này không xác minh việc gọi mô hình thật, đăng nhập Azure hay ghi lên GitHub.

## Hiểu kết nối

Trong các ví dụ này, discovery cho client biết định danh, phiên bản hỗ trợ và khả năng của server. Client dùng `Client(..., mode="2026-07-28")` rồi `client.session.send_discover("2026-07-28")`, kiểm tra phản hồi có kiểu và dùng nó. Cách này bỏ qua bộ nhớ đệm discovery tổng hợp mà chế độ chọn phiên bản cố định tự điền sẵn. Nó kiểm tra phiên bản được công bố và không bao giờ lùi về `initialize`. SDK 2.3.0 xử lý siêu dữ liệu phiên bản, khả năng và định danh client ở từng yêu cầu, header HTTP `Mcp-Method`/`Mcp-Name`, định danh server, gợi ý lưu đệm và `resultType`. Mỗi yêu cầu HTTP tự đầy đủ thông tin; các ví dụ không dùng `Mcp-Session-Id`, SSE tiếp nối được hay trạng thái kết nối ngầm.

Các bài kiểm thử chạy đường đi của SDK cho công cụ, tài nguyên và prompt. Chúng dùng thời tiết giả lập, kho Git tạm trên máy, lời gọi trình soạn thảo được ghi lại và phản hồi nhà cung cấp mô phỏng. Chúng không tạo kho GitHub, không mở trình soạn thảo, không triển khai lên Azure và không tốn phí mô hình.
<a id="connect-and-deploy-safely"></a>


## Kết nối và triển khai an toàn

Ưu tiên stdio cho công cụ trên máy tính cá nhân. HTTP chỉ lắng nghe ở `127.0.0.1`, có bật danh sách Host/Origin được phép. Tác nhân chạy trên đám mây không truy cập được địa chỉ loopback của máy bạn. Các HTTP server trong bài không có xác thực và không phải dịch vụ cho hệ thống thật. Đừng công khai chúng qua đường hầm hay đổi địa chỉ lắng nghe thành `0.0.0.0` cho nhanh.

Với hệ thống thật, hãy triển khai TLS, phân quyền MCP với token gắn audience, quyền công cụ theo người dùng, danh sách origin được phép rõ ràng, hạn mức, thời gian chờ và worker tách biệt. Đừng chuyển thông tin xác thực của nhà cung cấp cho MCP server, và đừng coi văn bản từ server/trang web là quyền để thay đổi dữ liệu. Xem [thực hành bảo mật MCP tốt nhất](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) trước khi triển khai.

## Xử lý sự cố

- Nếu `python --version` không phải 3.13.17, cài phiên bản đó và tạo lại môi trường trước khi cài lockfile.
- Nếu chưa cài Chromium, chạy lại lệnh `playwright install chromium` bằng cùng trình thông dịch `$python` dùng để chạy tác nhân.
- Nếu cổng 3001 đang được dùng, dừng server kia trước khi khởi động server mới, hoặc đặt `PORT` và cập nhật URL của client.
- Nếu `server/discover` hết thời gian chờ, kiểm tra phiên bản Python, môi trường và lỗi của server. Lần chạy chưa thành công khi discovery chưa hoàn tất.
- Kiểm thử bằng dữ liệu giả lập không chứng minh nhà cung cấp thật, việc clone GitHub hay host trên máy hoạt động. Hãy làm riêng các bước chạy thật tự chọn của từng bài.

## Bước tiếp theo

Bắt đầu với [Bài 1](lab1/README.md). Sau bài 4, học tiếp [Module 11: Thực hành MCP server](../11-MCPServerHandsOnLabs/README.md).
