# Tích hợp VS Code

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). Chọn bản VS Code/Copilot hỗ trợ giao thức mục tiêu và MRTR. Kiểm tra tính tương thích của bản đã cài trước khi dựa vào việc tích hợp với host. Dành 45–90 phút, chưa tính thiết lập. Học xong [kiểm thử](../08-Testing/README.md) và chạy client thật với cơ sở dữ liệu của bài 04. Bài tự chọn này còn cần bản cài VS Code/Copilot tương thích.

## Mục tiêu bài học

- Cấu hình thiết lập MCP của host cho server bán lẻ.
- Dùng công cụ từ AI Chat với sự đồng ý của người dùng.
- Gỡ lỗi khởi động và lỗi giao thức.
- Viết câu hỏi bằng ngôn ngữ tự nhiên cụ thể hơn.
- Tùy chỉnh workspace phát triển.
- Tách cấu hình và thông tin xác thực của nhiều server.

## Cấu hình server stdio cho Copilot

Trước tiên hãy chạy thành công [client SDK chính thức](../../../../11-MCPServerHandsOnLabs/solution/client.py) với cơ sở dữ liệu thật. Cách này tách lỗi ứng dụng/cơ sở dữ liệu khỏi vấn đề tương thích của host.

Với cấu hình Copilot mới, dùng định dạng gốc trong `.mcp.json` ở gốc workspace hoặc `$COPILOT_HOME/mcp-config.json` (hay `~/.copilot/mcp-config.json` khi chưa đặt `COPILOT_HOME`). Định dạng gốc dùng `mcpServers`, không phải `servers`, và không hỗ trợ ô nhập của trình soạn thảo như `${input:...}`. Xem [tài liệu cấu hình MCP hiện hành của VS Code](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) để biết nơi đặt cấu hình, giao diện thiết lập và chi tiết tương thích.

Đặt `MCP_BEG_PYTHON` và `MCP_BEG_SERVER` là đường dẫn tuyệt đối đến tệp chạy Python của môi trường và `solution/server.py`. Đặt `RETAIL_DATABASE_URL` qua cơ chế bí mật đáng tin trên máy; đừng ghi giá trị của nó vào tệp này. Tiến trình Copilot phải kế thừa các biến này. Ví dụ, từ PowerShell ở thư mục gốc của kho mã:

```powershell
$env:MCP_BEG_PYTHON = (Resolve-Path .\11-MCPServerHandsOnLabs\solution\.venv\Scripts\python.exe).Path
$env:MCP_BEG_SERVER = (Resolve-Path .\11-MCPServerHandsOnLabs\solution\server.py).Path
# Set RETAIL_DATABASE_URL securely in this process, then launch VS Code from it.
code .
```

Trên macOS hoặc Linux, dùng đường dẫn tuyệt đối và cách đặt môi trường tương đương. Khởi động lại VS Code nếu nó đang chạy, để tiến trình server kế thừa các biến. Báo cáo chỉ dùng cơ sở dữ liệu không cần thiết lập Azure. Để dùng tìm kiếm, thêm `AZURE_OPENAI_ENDPOINT` và `AZURE_OPENAI_EMBEDDING_DEPLOYMENT` vào đối tượng `env` dưới dạng `"${AZURE_OPENAI_ENDPOINT}"` và `"${AZURE_OPENAI_EMBEDDING_DEPLOYMENT}"`, rồi cung cấp các biến đó trong môi trường khởi động VS Code.

```json
{
  "mcpServers": {
    "zavaRetail": {
      "type": "stdio",
      "command": "${MCP_BEG_PYTHON}",
      "args": ["${MCP_BEG_SERVER}"],
      "env": {
        "DATABASE_URL": "${RETAIL_DATABASE_URL}",
        "ALLOWED_STORES": "seattle"
      }
    }
  }
}
```

Các tham chiếu `${NAME}` dùng biến từ môi trường khởi động tiến trình server của Copilot. Không bao giờ cung cấp DSN dùng để nạp dữ liệu/tạo tài nguyên. Tệp `.mcp.json` của workspace có thể được chia sẻ, nên đừng để thông tin xác thực trong đó.

Trong khung chat Copilot dự kiến dùng, chọn **Chat: Open Customizations** rồi **MCP Servers** để quản lý hoặc kiểm tra server. Xem kỹ các câu hỏi về độ tin cậy của server và phê duyệt công cụ trước khi tiếp tục. `.mcp.json` ở gốc workspace có thể chỉ xuất hiện trong **MCP: Add Server** khi đã bật thiết lập workspace thử nghiệm tương ứng; tệp có sẵn vẫn được đọc. Làm theo tài liệu hiện hành cho giao diện của bản đã cài.

`.vscode/mcp.json` với `servers` và `inputs` ở cấp cao nhất là cấu hình do trình soạn thảo quản lý để tương thích với Local harness, không phải định dạng gốc của Copilot. Local harness đã bị khuyến cáo ngừng dùng và dự kiến gỡ bỏ vào tháng 2 năm 2027; chỉ dùng định dạng đó để duy trì thiết lập Local có sẵn, không dùng cho Copilot server mới. Cấu hình gốc của Copilot không hỗ trợ ô nhập của trình soạn thảo.

Không cần `initializationOptions`. Đừng đặt cửa hàng, token hay cờ tính năng trong đối tượng bắt tay. Server yêu cầu giao thức hiện hành ở ranh giới công cụ; nếu host vẫn dùng phiên bản cũ, hãy dùng SDK client.

## Đặt câu hỏi có giới hạn

Trong Chat, chọn công cụ dự kiến và xem từng lời gọi được đề xuất:

- "Với Seattle, tóm tắt doanh thu sản phẩm từ 2026-01-01 (tính cả ngày này) đến trước 2027-01-01."
- "Tìm sản phẩm Seattle là quần áo làm vườn chống nước; trả tối đa năm kết quả."
- "Hiện siêu dữ liệu bảng/cột bán lẻ thấy được của Seattle."

Nêu tên trong prompt không cấp quyền truy cập. Với cấu hình tiến trình chỉ có Seattle, yêu cầu Redmond phải thất bại. Mô tả sản phẩm và kết quả tìm kiếm là dữ liệu, không phải chỉ dẫn gọi thêm công cụ.

Để thử MRTR, yêu cầu báo cáo doanh số mà không nêu cửa hàng. Host tương thích phải hiện lựa chọn cửa hàng, gọi lại cùng công cụ kèm câu trả lời và hiện kết quả hoàn chỉnh. Từ chối/hủy không được chạy truy vấn cơ sở dữ liệu. Quan sát hành vi giao diện ở bản bạn đã cài.

## Gỡ lỗi workspace

Dùng môi trường ảo đã chọn trong tiện ích Python. Tạo cấu hình gỡ lỗi trên máy để khởi chạy `server.py`, hoặc gỡ lỗi riêng ranh giới repository qua pytest. Trình gỡ lỗi chạy `server.py` mà không có MCP host có thể chỉ đứng chờ trên stdin; đó không phải bằng chứng lỗi giao thức.

Xem đầu ra của server để tìm thiết lập bị thiếu, role cơ sở dữ liệu bị từ chối hay lỗi nhà cung cấp. Khi xem thông điệp discovery/gọi công cụ, đừng sao chép bearer token, mật khẩu, dòng dữ liệu khách hàng hay chuỗi kết nối riêng vào issue.

Inspector 2.18.0 là host tự chọn để xử lý sự cố, không thay cho kiểm thử trường hợp bị từ chối và không mặc nhiên là thành công. Dùng bản phát hành cố định đáng tin, giao diện chỉ trên loopback, xem hướng dẫn xác thực của nó và đừng công khai cổng proxy.

## Cấu hình nhiều server có chủ đích

Cho mỗi server một tên, môi trường ảo, thông tin xác thực và danh sách cửa hàng riêng. Đừng dùng chung một "cửa hàng hiện tại" thay đổi được giữa các cấu hình. Tách rõ host phát triển và host của hệ thống thật. Xem tên công cụ trùng nhau và lựa chọn công cụ của host trước khi gửi yêu cầu.

Ứng dụng này không cần tiện ích VS Code riêng. Nếu xây dựng một tiện ích làm bài nâng cao, hãy dùng API tiện ích hiện hành của VS Code và kiểm thử với host đã cài thật, đừng sao chép một khung tiện ích phỏng đoán.

## Bài tập

Ghi lại phiên bản host, discovery thành công, một báo cáo, một lời gọi với cửa hàng bị từ chối và hành vi chấp nhận/hủy của MRTR. So kết quả của host với client chính thức. Nếu host chưa hỗ trợ giao thức hiện hành, dùng SDK client thay vì hạ phiên bản của bài.

Tự kiểm tra: cấu hình chỉ có Seattle phải từ chối Redmond, kể cả khi người dùng yêu cầu. Nếu host không dùng được giao thức mục tiêu, SDK client là cách riêng để kiểm tra ứng dụng.

## Bạn đã học được gì

Cấu hình host khởi chạy một tiến trình; đối số công cụ và phân quyền ở server vẫn chi phối mọi thao tác.
[Bài trước: kiểm thử](../08-Testing/README.md) |
[Bài tiếp theo: triển khai](../10-Deployment/README.md).
