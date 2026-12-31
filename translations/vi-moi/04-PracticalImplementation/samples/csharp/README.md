# Máy tính C# qua HTTP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) với C# SDK chính thức 2.4.1.

Dùng [.NET 10 SDK 10.0.404](https://dotnet.microsoft.com/download/dotnet/10.0) (runtime 10.0.15) và bản sao đầy đủ của kho mã. SDK là bộ công cụ và thư viện để xây dựng phần mềm. Kiểm thử tự động dùng chung một hàm hỗ trợ với module 03, nên chỉ sao chép thư mục này là không đủ.

Đây là một lựa chọn trong [bài triển khai thực tế](../../README.md), dự kiến 60–120 phút, chưa tính thiết lập và tải xuống. Trước tiên hãy học xong bài [server đầu tiên](../../../03-GettingStarted/01-first-server/README.md) và biết cách chạy dự án .NET. Bạn sẽ chạy máy tính qua HTTP, gọi các công cụ và xác định những biện pháp cần thêm khi cho truy cập từ xa.

Khác với server chạy qua luồng vào và ra tiêu chuẩn (`stdio`), ví dụ này lắng nghe trên máy qua HTTP. Bản thân kênh mạng không làm server an toàn để mở ra bên ngoài.

Dự án `src/Calculator` dùng lại các công cụ tính toán của ví dụ trước và thêm `next_five_prime_numbers`. Nó dùng `ModelContextProtocol.AspNetCore` để xử lý yêu cầu HTTP. Hàm kiểm tra số nguyên tố là hàm nội bộ, không phải công cụ. Công cụ số nguyên tố nhận số bắt đầu tối đa 1,000,000, lớn hơn sẽ trả lỗi công cụ. Đầu vào âm bắt đầu tìm từ 2. Mỗi yêu cầu kiểm tra tối đa 1,000 số và hỗ trợ hủy, nên đầu vào cực lớn không gây tìm kiếm vô hạn.

Các dự án [Aspire](https://aspire.dev/get-started/what-is-aspire/) điều phối server trên máy và cung cấp bảng điều khiển. Không cần Aspire để chạy trực tiếp máy tính.

Discovery cho client biết server hỗ trợ gì. SDK xử lý discovery và các yêu cầu độc lập: mỗi yêu cầu mang thông tin giao thức cùng header HTTP bắt buộc `Mcp-Method`/`Mcp-Name`. Header là thông tin đính kèm yêu cầu HTTP. Giao thức hiện hành không tạo phiên ở mức kết nối.

## Build và kiểm thử không cần Azure

Từ thư mục gốc của kho mã:

```powershell
dotnet build 04-PracticalImplementation/samples/csharp/Calculator.sln --configuration Debug
if ($LASTEXITCODE -ne 0) { throw "Build failed" }
dotnet run --project 04-PracticalImplementation/samples/csharp/tests/SmokeTests.csproj
if ($LASTEXITCODE -ne 0) { throw "Smoke tests failed" }
```

Các bài kiểm thử kiểm tra phép tính và dùng client SDK chính thức qua HTTP loopback, không ra khỏi máy bạn. Chúng tìm hiểu server, liệt kê và gọi mọi công cụ, kiểm tra lỗi và header HTTP. Chúng còn kiểm tra các trường lưu đệm, cho biết client có được dùng lại kết quả không. Server không cung cấp tài nguyên hay prompt.

Bộ kiểm thử chạy trực tiếp `Calculator`, sau đó khởi động Aspire AppHost và lặp lại các kiểm tra qua địa chỉ HTTP được cấp.

Nếu dùng SDK bản portable, đặt `DOTNET_HOST_PATH` là tệp chạy của nó, `DOTNET_ROOT` là thư mục cài đặt, và thêm thư mục đó vào đầu `PATH` của tiến trình hiện tại. Các tiến trình con của Aspire gọi `dotnet`, và riêng `DOTNET_ROOT` không quyết định tệp SDK nào được chạy. Đừng thay đổi `PATH` của cả máy.

Tổng kết mong đợi:

```text
PASS Aspire-managed calculator: dynamic endpoint and complete MCP HTTP checks.
PASS Module 04: calculator units, standalone and Aspire HTTP MCP tools, protocol 2026-07-28.
```

Để chỉ chạy máy tính mà không có Aspire, dùng lệnh sau từ thư mục này:

```shell
dotnet run --project src/Calculator --launch-profile http
```

Địa chỉ mặc định là `http://127.0.0.1:5058/mcp`. Server chỉ chấp nhận tên Host và địa chỉ trên máy đã cấu hình. Header `Origin` cho biết giao thức, host và cổng của trang đã tạo yêu cầu trong trình duyệt. Yêu cầu có thể bỏ `Origin`, nhưng nếu có thì phải khớp giao thức và địa chỉ của yêu cầu. Đây là demo trên máy, không có xác thực. Trước khi triển khai từ xa, hãy thêm phân quyền và chính sách origin phù hợp. Đặt `AllowedHosts` là tên host triển khai của bạn, không dùng `*`.

Giữ terminal mở khi thử và nhấn Ctrl+C để dừng server. Nếu cổng đang bị dùng, dừng tiến trình kia hoặc cấu hình cổng loopback khác, rồi dùng cùng cổng đó ở client. Nếu build báo lỗi SDK, kiểm tra `dotnet --list-sdks` có SDK cần dùng không.

## Khởi động server trên máy

1. Trong terminal, vào thư mục `04-PracticalImplementation/samples/csharp`.
1. Chạy lệnh sau để khởi động server:

   ```bash
   dotnet watch run --project ./src/AppHost --launch-profile http
   ```

   Cấu hình `http` không cần chứng chỉ HTTPS. Nếu muốn dùng cấu hình `https` mặc định, trước tiên hãy tin cậy chứng chỉ phát triển của .NET bằng `dotnet dev-certs https --trust`.

1. Mở bảng điều khiển Aspire bằng liên kết đăng nhập in trong terminal. Trong danh sách **Resources**, ghi lại URL endpoint của `calc-mcp`. Cổng có thể khác với cổng khi chạy server độc lập.

   ![Ảnh chụp bảng điều khiển Aspire hiển thị máy tính đang chạy và endpoint của nó.](../../../../../04-PracticalImplementation/samples/csharp/images/dotnet-aspire-dashboard.png)

## Thử Streamable HTTP với MCP Inspector

Dùng [Node.js 26.14.0](https://nodejs.org/) và [Inspector CLI build từ mã nguồn](../../README.md#inspector-cli-setup). Khi máy tính độc lập đang chạy, mở terminal PowerShell thứ hai, đặt `INSPECTOR_CLI` như hướng dẫn thiết lập đó, rồi chạy:

```powershell
node $env:INSPECTOR_CLI "http://127.0.0.1:5058/mcp" --transport http --method tools/list --protocol-era modern --connect-timeout 15000 --format json
node $env:INSPECTOR_CLI "http://127.0.0.1:5058/mcp" --transport http --method tools/call --tool-name next_five_prime_numbers --tool-arg startNumber=10 --protocol-era modern --connect-timeout 15000 --format json
```

Danh sách có năm công cụ, lời gọi số nguyên tố trả `[11,13,17,19,23]`. Nếu thử với Aspire, dùng endpoint thật trong bảng điều khiển và thêm `/mcp`. Nếu kết nối lỗi, kiểm tra server đang chạy và cổng khớp.

## Thử với GitHub Copilot Chat trong VS Code

Khi server độc lập đang chạy, chọn môi trường Copilot trong VS Code. Chạy **Chat: Open Customizations**, chọn **MCP Servers**, rồi **Add Server**. Chọn HTTP server và nhập `http://127.0.0.1:5058/mcp`. Khi được hỏi, chọn nơi lưu là `.mcp.json` ở thư mục gốc của workspace, hoặc **Global** > **Copilot Global** cho cấu hình cá nhân.

Hoặc thêm mục sau vào đối tượng `mcpServers` trong `.mcp.json` ở gốc workspace hoặc cấu hình người dùng Copilot. Giữ các mục sẵn có. Xem [tài liệu cấu hình](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) về vị trí tệp và cách thiết lập:

```json
{
  "mcpServers": {
    "calc-mcp": {
      "type": "http",
      "url": "http://127.0.0.1:5058/mcp",
      "tools": ["*"]
    }
  }
}
```

Tệp cũ `.vscode/mcp.json` dùng định dạng `servers` do trình soạn thảo quản lý để tương thích với Local. Các định nghĩa phù hợp có thể được chuyển tiếp cho Copilot, nhưng môi trường Copilot không đọc trực tiếp tệp đó.

Trong chat, yêu cầu "3 prime numbers after 6780" và phê duyệt lời gọi công cụ nếu được hỏi. Kiểm tra các giá trị trả về: công cụ trả năm số nguyên tố, nên trợ lý phải chọn ba số đầu. Nếu không thấy công cụ, kiểm tra server đang chạy và xem trạng thái trong **MCP Servers**. Chỉ thêm cấu hình chưa chứng minh lời gọi công cụ hoạt động. Bạn cũng có thể hỏi bảy số nguyên tố sau 111, hoặc cách chia đều 24 cây kẹo cho ba đứa trẻ, rồi xem trợ lý dùng công cụ nào.

## Cân nhắc triển khai lên Azure

Kiểm thử trên máy không triển khai lên Azure và không gọi dịch vụ đám mây thật. Việc triển khai có thể mất phí. Hãy cấu hình phân quyền trước khi công khai demo này, và kiểm chứng hành vi trên đám mây riêng.

Tệp `azure.yaml` đi kèm mô tả triển khai lên Azure Container Apps, nhưng ví dụ trên máy không có xác thực hay phân quyền từ xa. Đừng công khai nguyên trạng, và đừng dùng URL triển khai mẫu như của bạn. Theo [danh sách kiểm tra khi triển khai từ xa](../../README.md#secure-a-remote-deployment), cấu hình và kiểm chứng kiểm soát truy cập, và chuẩn bị cách dọn dẹp tài nguyên trước khi tạo.

## Học tiếp

**Tự kiểm tra:** Địa chỉ HTTP có cho bên gọi quyền dùng các công cụ này không? Không. HTTP chỉ mang yêu cầu. Server truy cập được từ xa còn phải xác thực bên gọi và phân quyền cho thao tác.

HTTP server cung cấp công cụ tính toán trên máy. Riêng HTTP không bảo vệ chúng trước người dùng từ xa. Quay lại [bài tập của bài học](../../README.md#exercise) hoặc tiếp tục với [thực hành tốt nhất](../../../08-BestPractices/README.md).
