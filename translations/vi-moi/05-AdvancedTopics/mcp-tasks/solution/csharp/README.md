# Thực hành với phần mở rộng Tasks bằng C# (.NET)

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Ví dụ dùng gói chính thức [`ModelContextProtocol.Extensions.Tasks`](https://www.nuget.org/packages/ModelContextProtocol.Extensions.Tasks/2.4.1) để bạn không phải tự triển khai phần mở rộng. Hãy đọc [tổng quan bài học](../../README.md) trước. [Bản Python](../python/README.md) chứa bài thực hành đầy đủ. Bản C# gọn hơn, tập trung vào cách bật Tasks, lấy mã tham chiếu tác vụ, kiểm tra định kỳ, yêu cầu hủy và gắn từng tác vụ với bên đã tạo nó.

<a id="prerequisites"></a>

## Chuẩn bị

| Công cụ hoặc gói | Phiên bản |
| --- | --- |
| .NET SDK | 10.0.404 (đích `net10.0`) |
| `ModelContextProtocol` | 2.4.1 |
| `ModelContextProtocol.Extensions.Tasks` | 2.4.1 |
| `Microsoft.Extensions.Hosting` | 10.0.15 |

Tasks là phần mở rộng được phát hành riêng. Bạn cần cài thêm gói này ngoài gói lõi `ModelContextProtocol`.

## Các tệp trong thư mục

| Tệp | Chức năng |
| --- | --- |
| `TasksReport.csproj` | Cấu hình dự án và cố định phiên bản các gói. |
| `ReportTools.cs` | Công cụ `generate_report` cần nhiều thời gian để chạy. Bản thân công cụ không chứa logic xử lý tác vụ. |
| `OwnedTaskStore.cs` | Lớp bọc `IMcpTaskStore` gắn mỗi tác vụ với bên đã tạo nó. |
| `Program.cs` | Server stdio. Hàm `AddReportServer` đăng ký công cụ rồi gọi `WithTasks(store)`. |
| `SelfTest.cs` | Năm bước kiểm thử chấp nhận với SDK thật, chạy bằng `--self-test`. |

## Chạy chế độ tự kiểm thử

Trong thư mục này, chạy lệnh sau.

```powershell
dotnet run -- --self-test
```

Chương trình chỉ trả mã thoát `0` nếu tất cả các bước đều đạt. Kết quả mong đợi như sau, trong đó ID tác vụ thay đổi sau mỗi lần chạy.

```text
PASS opt-in required: server advertises the extension, but a request without it gets resultType 'complete' inline and no task
PASS task handle and polling: resultType 'task' handle 122b7836…; tasks/get saw Working -> Completed; result matches the inline report
PASS cancel intent: tasks/cancel acknowledged, status reached cancelled, the tool saw its token fire; a completed task stays completed
PASS different caller denied: Bob's tasks/get and tasks/cancel got -32602 'Request failed (remote): Unknown task: '9760939e3786400d922175c6712c0bce'', same as a missing ID; Alice's task still completed
PASS stdio server: a separate server process created, polled and completed a task; an unknown ID gave -32602
PASS Tasks self-test: 5 checks, protocol 2026-07-28, ModelContextProtocol.Extensions.Tasks 2.4.1.
```

Bốn bước đầu kết nối hai bên gọi, Alice và Bob, qua các luồng trong bộ nhớ. Mỗi người dùng một phiên bản server đang chạy riêng nhưng cả hai dùng chung kho tác vụ, tương tự hai người đăng nhập vào cùng hệ thống. Bước cuối khởi chạy chương trình này dưới dạng server stdio trong tiến trình con.

Mỗi client đặt `McpClientOptions.ProtocolVersion` thành `2026-07-28`. Nếu server chỉ hỗ trợ giao thức cũ, lần chạy sẽ thất bại vì client không tự động hạ phiên bản.

## Chạy server

Khi không có `--self-test`, chương trình hoạt động như một MCP server dùng stdio. Hãy cấu hình host để chạy lệnh sau.

```powershell
dotnet run --project 05-AdvancedTopics/mcp-tasks/solution/csharp
```

Nhật ký được ghi vào stderr vì stdout dành riêng cho thông điệp JSON-RPC.

## Cách hoạt động

Server chỉ cần bật phần mở rộng một lần.

```csharp
services.AddMcpServer()
    .WithTools<ReportTools>()
    .WithTasks(store);
```

`WithTasks` công bố khả năng hỗ trợ `io.modelcontextprotocol/tasks` và xử lý `tasks/get`, `tasks/update` cùng `tasks/cancel`. Theo mặc định, mọi công cụ đều có thể chạy dưới dạng tác vụ. Tuy nhiên, từng yêu cầu phải chủ động chọn chế độ đó.

- `CallToolAsync` gọi theo cách thông thường. Kết quả trả về ngay trong phản hồi với `resultType: "complete"`.
- `CallToolAsTaskAsync` thêm phần mở rộng vào yêu cầu. Server trả về `CreateTaskResult` với `resultType: "task"`, ID tác vụ và khoảng chờ giữa hai lần kiểm tra, sau đó chạy công cụ ở chế độ nền.
- `GetTaskAsync(taskId)` trả về `working` cho đến khi tác vụ chuyển sang `completed`, `failed` hoặc `cancelled`. Chờ `PollIntervalMs` mili giây giữa hai lần gọi.
- `CancelTaskAsync(taskId)` chỉ gửi yêu cầu dừng. Hãy tiếp tục kiểm tra để biết trạng thái cuối cùng. Nếu tác vụ đã kết thúc, trạng thái sẽ được giữ nguyên.

## Gắn tác vụ với bên tạo

`InMemoryMcpTaskStore` không theo dõi ai đã tạo tác vụ. Nếu chỉ dùng kho này, bất kỳ client nào biết ID cũng có thể đọc hoặc hủy tác vụ. Vì vậy, mỗi bên gọi có một lớp `OwnedTaskStore` riêng bọc bên ngoài kho dùng chung.

- `CreateTaskAsync` ghi nhận bên gọi là chủ sở hữu.
- `GetTaskAsync` trả về `null` khi tác vụ thuộc người khác. SDK trả lỗi `-32602 Unknown task` giống trường hợp ID không tồn tại, tránh tiết lộ ID của người khác có hợp lệ hay không.
- `SetCancelledAsync` và `ResolveInputRequestsAsync` phát sinh cùng lỗi đó khi bên gọi không phải chủ sở hữu.

Khi từ chối hủy, kho **phải phát sinh ngoại lệ**. Trong SDK 2.4.1, bộ xử lý `tasks/cancel` bỏ qua giá trị `bool` do `SetCancelledAsync` trả về. Nếu công việc đang chạy trên cùng tiến trình server, bộ xử lý sẽ hủy công việc và luôn xác nhận yêu cầu. Ca `different caller denied` sẽ thất bại nếu kho bỏ qua danh tính bên gọi hoặc chỉ trả `false`.

## Giới hạn cần lưu ý

- **Kho trong bộ nhớ** mất dữ liệu khi khởi động lại. [Bản Python](../python/README.md) minh họa cách lưu tác vụ trong SQLite để tiến trình mới có thể tiếp tục.
- **Danh tính bên gọi** là chuỗi cố định `local:stdio` vì ví dụ stdio chỉ phục vụ một người dùng trên máy. Với HTTP, cần xác định bên gọi từ danh tính đã xác thực. Cách liên kết này vẫn **UNVERIFIED** vì ví dụ chưa triển khai hay kiểm thử qua HTTP.
- **Nâng cấp hai gói cùng lúc.** `ModelContextProtocol.Extensions.Tasks` 2.4.1 phụ thuộc chính xác vào `ModelContextProtocol` 2.4.1 (`[2.4.1]`). Cố định cả hai ở cùng phiên bản và đọc [ghi chú phát hành](https://github.com/modelcontextprotocol/csharp-sdk/releases/tag/v2.4.1) trước khi nâng cấp.
- **Nâng cấp client trước.** Từ 2.4.1, kết quả Tasks luôn có trường `ttlMs`. Nếu thời gian lưu không giới hạn, server gửi `"ttlMs": null`. Client Tasks 2.4.0 không đọc được giá trị `null` này ([#2067](https://github.com/modelcontextprotocol/csharp-sdk/pull/2067)). Ví dụ đặt `DefaultTimeToLive` là 15 phút nên server gửi một giá trị số.
