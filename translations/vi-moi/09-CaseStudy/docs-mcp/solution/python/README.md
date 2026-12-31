# Tìm tài liệu và lập kế hoạch học tập với MCP

Dùng MCP Python SDK chính thức để tìm tài liệu và dựng kế hoạch học theo tuần. Cả hai tình huống dòng lệnh mặc định chạy với một MCP server thật trên máy, không cần thông tin xác thực hay mạng sau khi cài đặt. Cùng các client đó hỗ trợ endpoint Streamable HTTP từ xa.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Lời giải này đi kèm [tình huống tài liệu](../../README.md), một bài trung cấp dự kiến 45–90 phút, chưa tính thiết lập. Trước tiên hãy học xong [bài giới thiệu client](../../../../03-GettingStarted/02-client/README.md). Client yêu cầu tìm kiếm; server trên máy cung cấp một bộ tài liệu nhỏ chọn sẵn. Phần hướng dẫn dưới đây kết nối đến server trên máy qua Streamable HTTP bằng `--server`. Khi không có `--server` (hoặc dùng `--server demo`), client tự khởi động server và giao tiếp qua đầu vào, đầu ra chuẩn (stdio).

## Chuẩn bị và cài đặt

Dùng Python 3.10 trở lên. Ví dụ này đã chạy với Python 3.13.17 và `mcp==2.3.0`. Từ thư mục này:

```shell
python -m venv .venv
```

Kích hoạt môi trường:

```powershell
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

```bash
# macOS or Linux
source .venv/bin/activate
```

```shell
python -m pip install -r requirements.txt
python -m pip check
```

Không cần mô hình Azure OpenAI, thông tin xác thực Azure hay bản triển khai trả phí.
<a id="start-the-offline-server"></a>


## Khởi động server ngoại tuyến

Từ thư mục này, khởi động demo trên loopback trong terminal đã kích hoạt môi trường:

```shell
python -c "from demo_server import server; server.run(transport='streamable-http', host='127.0.0.1', port=8000)"
```

Để nó chạy trong lúc làm bài, và chạy các lệnh client bên dưới trong terminal thứ hai đã kích hoạt, ở cùng thư mục. Dừng server bằng Ctrl+C khi xong. Loopback chỉ nhận kết nối từ máy của bạn; demo không có xác thực và không phải bản triển khai cho hệ thống thật.

## Tình huống 1: tìm tài liệu

Chạy tìm kiếm tương tác:

```shell
python scenario1.py --server http://127.0.0.1:8000/mcp
```

Nhập `Azure Functions`, `Key Vault` hoặc `MCP`; nhập `exit` hoặc `quit` để dừng. Để chạy một truy vấn làm lại được:

```shell
python scenario1.py --server http://127.0.0.1:8000/mcp --query "Azure Functions"
```

Server `demo_server.py` cung cấp công cụ `microsoft_docs_search` bằng `MCPServer`. Nó tìm trong bộ tài liệu nhỏ chọn sẵn và ghi nhãn `OFFLINE DEMO` cho mọi phản hồi; nó không giả vờ lấy nội dung Learn trực tuyến. Chủ đề không khớp trả thông báo rõ ràng "No local references match". Với lệnh một truy vấn, kết quả mong đợi là `MCP 2026-07-28: server discovery verified.` và một kết quả `OFFLINE DEMO` có URL trang tổng quan Azure Functions.

## Tình huống 2: tạo kế hoạch học

```shell
python scenario2.py --server http://127.0.0.1:8000/mcp --topic "Azure Functions" --weeks 4
```

Bỏ các đối số để nhập chủ đề và thời lượng tương tác. Thời lượng giới hạn 1-12 tuần để giới hạn số yêu cầu từ xa. Client tìm kiến thức nền ở tuần 1, bài hướng dẫn ở các tuần giữa, và dự án/ôn tập ở tuần cuối. Kế hoạch một tuần bắt đầu với kiến thức nền.

Kết quả có một phần cho mỗi tuần và nội dung tài liệu của công cụ, gồm URL nguồn nếu có. Đây là kế hoạch dựa trên tìm kiếm, cho kết quả ổn định, **không phải** câu trả lời do LLM tạo hay đề cương chứng chỉ đã kiểm chứng. Kết quả có thể trùng giữa các tuần; demo ngoại tuyến cố ý chỉ có vài tài liệu. Hãy xem nguồn và điều chỉnh bài tập theo mục tiêu của bạn. Với lệnh trên, tìm `# Study plan: Azure Functions` và các phần `## Week 1` đến `## Week 4`. Giá trị 0 tuần bị từ chối trước khi kết nối.
<a id="troubleshooting"></a>


## Xử lý sự cố

- **`No module named mcp`:** Kích hoạt môi trường ảo và chạy lại các lệnh cài đặt ở trên bằng cùng tệp chạy `python`.
- **PowerShell chặn kích hoạt:** Chạy trực tiếp trình thông dịch của môi trường ảo với `-m pip` để cài và cho cả lệnh server lẫn client ở trên, thay `python` bằng `.\.venv\Scripts\python.exe`.
- **Không có tài liệu trên máy khớp:** Thử `Azure Functions`, `Key Vault` hoặc `MCP`. Demo ngoại tuyến không tìm chủ đề tùy ý.
- **Discovery từ xa thất bại:** Kiểm tra URL và phiên bản nhà cung cấp hỗ trợ. Chỉ dùng `--legacy-server` một cách có chủ ý với endpoint cũ; nó không chứng minh hỗ trợ giao thức hiện hành.
- **Thiếu công cụ tìm kiếm:** Xác nhận server đã chọn cung cấp `microsoft_docs_search`; không phải MCP server nào cũng có công cụ đó.
- **Discovery qua stdio trên máy hết thời gian chờ:** Trên Windows với Python 3.13.14 và `mcp==2.3.0`, demo mặc định đã hết thời gian chờ ở `server/discover` trong một môi trường. Đặt `$env:PYTHONUNBUFFERED = "1"` trong PowerShell giúp một số lời gọi stdio thành công ở môi trường đó, nhưng không loại bỏ mọi lần hết thời gian chờ. Nếu vẫn lỗi, dùng [HTTP server trên loopback](#start-the-offline-server). Kết quả có thể khác ở cấu hình khác.

## Server từ xa dùng giao thức mới

Chọn endpoint giao thức mới của bạn bằng `--server`:

```shell
python scenario1.py --server http://127.0.0.1:8000/mcp --query "MCP"
```

[Server ngoại tuyến](#start-the-offline-server) ở trên là một ví dụ. Hãy giữ nó trên loopback; nó không có xác thực.

Client dùng rõ ràng **MCP 2026-07-28**. Nó gửi `server/discover`, kiểm tra `supportedVersions` của server, dùng kết quả đó, liệt kê công cụ, rồi gọi `microsoft_docs_search`. Chỉ đặt chế độ theo ngày của SDK có thể điền sẵn discovery ở client, nên việc gọi rõ `send_discover` là quan trọng khi kiểm tra server. Giao thức mới không có bắt tay `initialize`. SDK cung cấp siêu dữ liệu từng yêu cầu và header định tuyến HTTP, gồm `Mcp-Method` và `Mcp-Name` cho lời gọi công cụ.

Discovery bị từ chối thì tiến trình thoát với mã khác 0. Client không bao giờ tự hạ phiên bản. Nội dung văn bản không được mặc định là JSON; kết quả chỉ có dữ liệu cấu trúc sẽ được tuần tự hóa; còn lỗi công cụ, kết quả rỗng và nội dung không phải văn bản mà không hỗ trợ đều báo lỗi rõ, thay vì trở thành kế hoạch học thành công.
<a id="microsoft-learn-explicit-legacy-interoperability"></a>


## Microsoft Learn: tương thích ngược được bật rõ ràng

Ngày **3 tháng 12 năm 2026**, một yêu cầu SDK thật đến `https://learn.microsoft.com/api/mcp` trả về `Method 'server/discover' is not available.` Tìm kiếm trực tuyến và kế hoạch hai tuần chỉ thành công khi bật rõ chế độ tương thích cũ, thỏa thuận **2025-06-18**. Điều đó không chứng minh dịch vụ bên ngoài hỗ trợ MCP 2026-07-28.

[Các quan sát nội dung trao đổi ngày 5 tháng 12](../../../../03-GettingStarted/20-migrate-legacy-peer/remote-observations/README.md) lưu lỗi discovery của giao thức mới và một lần bắt tay/liệt kê danh mục kiểu cũ riêng. Chúng lại cho thấy 2025-06-18, không gọi công cụ nào. Các bản thu có ghi ngày này bổ sung cho quan sát ngày 3 tháng 12, không thay thế nó.

```shell
python scenario1.py --server https://learn.microsoft.com/api/mcp --legacy-server --query "Azure Functions best practices"
python scenario2.py --server https://learn.microsoft.com/api/mcp --legacy-server --topic "Azure Functions" --weeks 2
```

Đây là các lời gọi mạng chỉ đọc. `--legacy-server` in phiên bản thực tế đã thỏa thuận ra stderr và yêu cầu chọn endpoint rõ ràng. Chỉ dùng khi bạn chủ ý thử một server cũ bên ngoài, không dùng để chứng nhận hỗ trợ giao thức mới. Khi nhà cung cấp nâng cấp, bỏ cờ này và chạy lại kiểm tra discovery nghiêm ngặt. Các truy vấn Learn này không cần API key hay tài khoản Azure.

## Kiểm chứng ngoại tuyến làm lại được

Từ thư mục gốc của kho mã, sau khi cài requirements của ví dụ:

```shell
python -m unittest discover -s 09-CaseStudy/docs-mcp/solution/python -p "test_*.py" -v
python -m compileall -q 09-CaseStudy/docs-mcp/solution/python
```

Các bài kiểm thử khởi động `MCPServer` thật, dùng `Client` đã cài và chỉ thay đầu ra của nhà cung cấp tài liệu. Kiểm thử HTTP xem các yêu cầu thật gửi qua loopback: discovery, liệt kê/gọi công cụ, siêu dữ liệu phiên bản, `Mcp-Method`, `Mcp-Name`, và việc không có bắt tay khởi tạo hay header phiên. Chúng còn chạy các tiến trình con của công cụ dòng lệnh, chế độ stdio mặc định, nội dung theo tuần, giới hạn đầu vào và việc truyền lỗi. Chúng không liên hệ dịch vụ đám mây.

Kiểm thử ngoại tuyến không chứng minh VS Code, nhà cung cấp có xác thực hay bản triển khai đám mây của bên thứ ba hỗ trợ phiên bản mục tiêu.

## Tình huống 3: tài liệu trong trình soạn thảo

Để thiết lập gốc cho Copilot, xem ví dụ `mcpServers` trong [hướng dẫn trong trình soạn thảo](../scenario3/README.md). [Tệp cấu hình](../../../../../../09-CaseStudy/docs-mcp/solution/scenario3/mcp.json) đi kèm dùng định dạng `servers` do trình soạn thảo quản lý, chỉ để tương thích với Local harness có sẵn; đừng dùng nó làm `.mcp.json` ở gốc workspace. VS Code tự xử lý tính tương thích giao thức, nên chỉ riêng cấu hình không xác nhận hỗ trợ phiên bản mục tiêu.

## Nguồn

- [Python SDK chính thức v2.3.0](https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0)
- [Mã client](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/client/client.py)
- [Mã discovery của phiên](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/client/session.py)
- [Phiên bản trong MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)
- [Microsoft Learn MCP server](https://github.com/MicrosoftDocs/mcp)

## Học tiếp

Quay lại [nghiên cứu tình huống](../../README.md#check-your-understanding) để so tìm kiếm trên máy với từ xa, hoặc thử [nhánh VS Code](../scenario3/README.md) tự chọn.
