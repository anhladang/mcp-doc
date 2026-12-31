# Xem các server của workshop bằng Inspector

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

MCP Inspector là client tự chọn để liệt kê và gọi các khả năng của server. Dùng nó với [bài 2–4](../README.md#learning-path) sau khi đã cài môi trường Python của module. Bạn cần Inspector **2.18.0**, Node.js **26.14.0 LTS**, Git, và truy cập được kho mã nguồn cùng npm. Giữ Inspector tách khỏi các gói chạy của server Python. Quy trình này dùng mã nguồn chính thức ở phiên bản bất biến `20660ba5501e9a2637f46301782fdb4c595cad7e`, gắn thẻ `2.18.0`.

Cách build từ mã nguồn không phụ thuộc vào việc registry có gói Inspector tương ứng hay không. Nếu kiểm tra gói hoặc cài đặt thất bại, hãy xử lý vấn đề đó trước, đừng thay bằng Inspector cũ hơn.
<a id="build-the-official-cli"></a>


## Build CLI chính thức

Chạy từ thư mục module 10 trong PowerShell. Nếu đường dẫn kho mã trên Windows gần chạm giới hạn độ dài, hãy dùng đường dẫn ngắn hơn:

```powershell
node --version
git clone --branch 2.18.0 --depth 1 `
    https://github.com/modelcontextprotocol/inspector.git .inspector
$revision = git -C .inspector rev-parse HEAD
if ($revision -ne "20660ba5501e9a2637f46301782fdb4c595cad7e") {
    throw "Unexpected Inspector source revision"
}
Push-Location .inspector
$crossSpawn = "https://codeload.github.com/moxystudio/node-cross-spawn/tar.gz/f408280b07671b1c24d22c7282259016da80403a"
npm pkg set "overrides.cross-spawn=$crossSpawn" `
    overrides.shell-quote=1.8.4 overrides.minimatch=11.0.10
if ($LASTEXITCODE -ne 0) { throw "Inspector overrides failed" }
npm install --package-lock-only --ignore-scripts
if ($LASTEXITCODE -ne 0) { throw "Inspector lock update failed" }
npm ci --ignore-scripts
if ($LASTEXITCODE -ne 0) { throw "Inspector root install failed" }
npm audit --audit-level=low
if ($LASTEXITCODE -ne 0) { throw "Inspector dependency review required" }
Push-Location .\clients\cli
npm ci --ignore-scripts
if ($LASTEXITCODE -ne 0) { throw "Inspector CLI install failed" }
npm run build
if ($LASTEXITCODE -ne 0) { throw "Inspector CLI build failed" }
Pop-Location
Pop-Location
$inspector = (Resolve-Path .\.inspector\clients\cli\build\index.js).Path
node $inspector --version
```

Kết quả mong đợi: `2.18.0`. Phiên bản mã nguồn được giữ cố định. Các ghi đè gói cục bộ giữ đúng mã nguồn chính thức bất biến của cross-spawn 7.1.1 và phiên bản shell-quote mà workshop cố định, đồng thời cập nhật minimatch. Lần cập nhật lockfile phạm vi hẹp ghi lại thông tin toàn vẹn của chúng trước `npm ci`; hãy giữ lockfile cục bộ thu được. Lần cài chặn các script vòng đời; bước build là bước rõ ràng đã được xem xét. Đừng chạy `npm audit fix` hay nới lỏng kiểm tra toàn vẹn để cài cho được. Nếu việc kiểm tra gói thất bại hoặc không chạy được, cần xem xét chứ không được coi là sạch. Dùng registry npm được phê duyệt nếu không truy cập được registry chính thức.

## Chạy cả ba bài qua stdio

Đặt `$python` là [môi trường kiểm chứng của module](../README.md#install-and-test-the-complete-module). Chạy từ module 10, không phải từ thư mục tài liệu `inspector` này:

```powershell
$modern = @("--protocol-era", "modern", "--connect-timeout", "15000")
$browser = ".\lab2\code\browser_server.py"
$weather = ".\lab3\code\weather_mcp\src\__init__.py"
$github = ".\lab4\code\github_mcp_server\src\__init__.py"
node $inspector $python $browser stdio --method tools/list @modern
node $inspector $python $browser stdio --method tools/call `
    --tool-name inspect_lesson_page @modern
node $inspector $python $weather stdio --method tools/call `
    --tool-name get_weather --tool-arg location=Seattle @modern
node $inspector $python $weather stdio --method resources/list @modern
node $inspector $python $weather stdio --method resources/read `
    --uri weather://guide @modern
node $inspector $python $weather stdio --method prompts/list @modern
node $inspector $python $weather stdio --method prompts/get `
    --prompt-name weather_report --prompt-args location=Seattle @modern
node $inspector $python $github stdio --method tools/list @modern
```

Chế độ giao thức mới dùng `server/discover`, không dùng `initialize`. Kết quả trình duyệt phải có `MCP browser lesson`, và kết quả thời tiết phải cho biết đó là thời tiết giả lập của Seattle. Inspector chuẩn hóa kết quả CLI và có thể bỏ `resultType: "complete"` của khung phản hồi gốc; các bài kiểm thử SDK thật kiểm tra trường đó. Ví dụ Git/trình soạn thảo cố ý chỉ liệt kê công cụ mà không cấp quyền gây tác dụng phụ. [Các bài kiểm thử tách biệt](../lab4/code/github_mcp_server/README.md#debug-and-test) của nó chạy việc clone thật một kho tạm và ghi lại lời gọi mở trình soạn thảo.

## Chạy qua Streamable HTTP

Mỗi lần khởi động một server bằng lệnh `http` trong tài liệu của nó. Trong terminal khác, quay lại module 10, đặt lại `$inspector` và `$modern`, rồi chạy:

```powershell
$inspector = (Resolve-Path .\.inspector\clients\cli\build\index.js).Path
$modern = @("--protocol-era", "modern", "--connect-timeout", "15000")
node $inspector http://127.0.0.1:3001/mcp --transport http `
    --method tools/list @modern
```

Lặp lại cho server trình duyệt, thời tiết và Git/trình soạn thảo. Dừng từng server trước khi dùng lại cổng của nó. Xem header định tuyến và siêu dữ liệu trong [các bài kiểm thử HTTP bằng SDK thật](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/tests/test_protocol.py); chỉ riêng phản hồi HTTP 200 không chứng minh tuân thủ giao thức.

## Giao diện web và gỡ lỗi trực quan (tự chọn)

Bản build chỉ có CLI ở trên không gồm giao diện web hay trình khởi chạy. Để build chúng từ cùng mã nguồn đã kiểm chứng, cài các dự án con và chạy script build của dự án gốc:

```powershell
Push-Location .inspector
Push-Location .\clients\web
npm pkg set "overrides.cross-spawn=$crossSpawn" overrides.minimatch=11.0.10 `
    overrides.glob=14.0.7 overrides.ws=8.23.0
if ($LASTEXITCODE -ne 0) { throw "Inspector web overrides failed" }
npm install --package-lock-only --ignore-scripts
if ($LASTEXITCODE -ne 0) { throw "Inspector web lock update failed" }
npm ci --ignore-scripts
if ($LASTEXITCODE -ne 0) { throw "Inspector web install failed" }
npm audit --audit-level=low
if ($LASTEXITCODE -ne 0) { throw "Inspector web dependency review required" }
Pop-Location
npm --prefix .\clients\launcher ci --ignore-scripts
if ($LASTEXITCODE -ne 0) { throw "Inspector launcher install failed" }
npm run build:web
if ($LASTEXITCODE -ne 0) { throw "Inspector web build failed" }
npm run build:launcher
if ($LASTEXITCODE -ne 0) { throw "Inspector launcher build failed" }
node .\clients\launcher\build\index.js --web --protocol-era modern `
    --transport http --server-url http://127.0.0.1:3001/mcp
Pop-Location
```

Mở đúng URL cục bộ đầy đủ mà Inspector in ra, gồm cả token nếu có. Giữ kín token và proxy, kết nối đến endpoint loopback, liệt kê các khả năng và gọi công cụ mẫu. Đừng tắt xác thực của Inspector hay công khai proxy.

Các ghi đè cho phần web độc lập với ghi đè ở gốc vì npm coi thư mục đó là dự án riêng. Nếu không dùng được giao diện này, dùng các lệnh CLI ở trên. Dừng trình khởi chạy và server khi xong.

## Xử lý sự cố

- Nếu phiên bản mã nguồn khác, dừng lại và kiểm tra thẻ cùng nguồn tải.
- Nếu cài đặt hoặc kiểm tra gói thất bại, xem lỗi gói hoặc registry được báo; đừng bỏ qua kiểm tra.
- Nếu client không kết nối được qua HTTP, kiểm tra server đang chạy ở URL đã hiện và không có tiến trình khác chiếm cổng.

Quay lại [bài 2](../lab2/README.md), [bài 3](../lab3/README.md) hoặc [bài 4](../lab4/README.md).
