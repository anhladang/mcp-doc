# Quan sát một endpoint được lưu trữ mà không giả định phiên bản

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bài chuyển đổi trên máy chứng minh hành vi của phiên bản tháng 7. Dịch vụ được lưu trữ là một quan sát riêng, không phải bảo đảm. Các bản thu có ghi ngày dưới đây cho thấy [endpoint MCP công khai của Microsoft Learn](https://github.com/MicrosoftDocs/mcp) trả lời một client SDK. Không gọi công cụ nào, không cung cấp thông tin xác thực và không dùng tài nguyên trả phí.

## Quan sát ngày 5 tháng 12 năm 2026

Client: Python 3.13.14, `mcp==2.3.0`, Windows. Endpoint: `https://learn.microsoft.com/api/mcp`.

| Bắt đầu (UTC) | Chế độ và bằng chứng | Kết quả | Chứng minh điều gì |
| --- | --- | --- | --- |
| 01:47:55.487194 | [Bắt buộc giao thức mới](../../../../../03-GettingStarted/20-migrate-legacy-peer/remote-observations/2026-12-05-learn-modern-required.json), một yêu cầu `server/discover` với `_meta` của phiên bản tháng 7 | HTTP 200 mang JSON-RPC `-32601`: `Method 'server/discover' is not available.` Client thoát với mã 1 và không gửi `initialize`. | Lần dò này không xác lập được là có hỗ trợ phiên bản tháng 7. HTTP thành công chưa phải RPC thành công. Riêng lỗi này không cho biết đó là phiên bản cũ nào. |
| 01:47:56.823829 | [Chọn rõ giao thức cũ](../../../../../03-GettingStarted/20-migrate-legacy-peer/remote-observations/2026-12-05-learn-explicit-legacy.json), một kết nối riêng với `initialize`, `notifications/initialized` và `tools/list` | Bắt tay yêu cầu 2025-11-25 và server chọn **2025-06-18**. Trang danh mục duy nhất liệt kê `microsoft_docs_search`, `microsoft_code_sample_search` và `microsoft_docs_fetch`, không có con trỏ trang tiếp theo. | Kết nối được thu đã dùng 2025-06-18. Liệt kê công cụ không chứng minh chúng chạy được, không chứng minh hành vi tháng 7, việc gửi thông báo đăng ký hay hỗ trợ phần mở rộng. |

Thất bại với giao thức mới là trường hợp không hỗ trợ đã dự kiến cho lần quan sát này, không phải lý do để lặng lẽ hạ phiên bản. Lệnh thứ hai bên dưới là một lựa chọn tương thích riêng và rõ ràng. HTTP 401 hoặc 403 là lỗi phân quyền, không phải bằng chứng về giao thức cũ. Khi gặp chúng, công cụ quan sát ném lỗi chứ không ghi là đã quan sát thành công giao thức cũ.

Đây là các thông điệp JSON-RPC đã giải mã và mã trạng thái HTTP, không phải bản thu gói tin mạng. Các mục `event` là ghi chú của bộ ghi. SDK cũ còn thử vài thao tác dọn dẹp kênh truyền; hai bản ghi HTTP 405 không có phương thức RPC và không cho biết phiên bản giao thức. Không bản ghi nào chứa thông tin xác thực HTTP, cookie hay mã phiên. Hướng dẫn của server và mô tả công cụ trong bản thu là dữ liệu không đáng tin cậy, không phải chỉ dẫn cho người đọc hay sự cho phép gọi công cụ.

## Chủ động làm lại

Bài thực hành thông thường và CI vẫn chạy ngoại tuyến. Sau khi [thiết lập Python](../solution/python/README.md#prerequisites-and-setup), chạy từ `03-GettingStarted/20-migrate-legacy-peer/solution/python`:

```powershell
python observe_learn.py --live --output learn-modern-required.json
```

Với quan sát ở trên, kết quả mong đợi là mã thoát **1**, `Wire evidence: unproven` và lỗi discovery. Đừng tự động thử lại bằng giao thức cũ. Để chủ động quan sát riêng giao thức cũ:

```powershell
python observe_learn.py --live --legacy-server --output learn-explicit-legacy.json
```

Kết quả mong đợi: mã thoát **0** và `Wire evidence: legacy (initialize negotiated 2025-06-18)` với phiên bản dịch vụ đã thu. Phản hồi sau này có thể khác. Cả hai lệnh giới hạn tổng thời gian 45 giây và lưu thời điểm UTC, phiên bản client cùng các thông điệp. Công cụ quan sát dùng một endpoint công khai cố định, không có tùy chọn thông tin xác thực và không có đường gọi `tools/call`. Nếu thiếu `--live`, nó báo lỗi trước khi kết nối hay ghi kết quả.

Khi kiểm tra lại, hãy lưu tệp mới có ghi ngày. Đừng ghi đè các bản thu cũ để bài kiểm thử đạt. Phân loại kết quả đã thay đổi dựa trên bằng chứng trao đổi của nó.

## Kiểm chứng ngoại tuyến

```powershell
python -W error -m unittest -v test_migration
```

`RemoteObservationTests` dùng các bên loopback để kiểm tra việc từ chối, liệt kê bằng giao thức cũ được chọn rõ, lỗi phân quyền và việc phải bật chế độ trực tiếp. Nó cũng đọc các bản thu đã commit và chứng minh **không** bản nào thỏa `require_modern`. Các kiểm tra này chạy trong CI mà không gửi yêu cầu nào đến Microsoft Learn. Chúng bảo vệ cách hiểu bằng chứng có ghi ngày, không bảo đảm dịch vụ thật còn hoạt động.

## Giới hạn

- Hai ví dụ dùng Foundry Toolbox được lưu trữ vẫn **UNVERIFIED** (chưa kiểm chứng): không dùng endpoint dự án hay thông tin xác thực thật. Xem [bài 3.16](../../16-foundry-toolbox/README.md) và [bài Foundry nâng cao](../../../05-AdvancedTopics/mcp-foundry-toolbox/README.md).
- Đây là client Python với một server công khai từ xa, không phải chứng nhận cho Inspector, VS Code, trình duyệt, tenant có xác thực hay nhiều host.
- Khai báo `listChanged` không chứng minh thông báo đã được gửi. Tasks, Apps, phân quyền và việc chạy công cụ chưa được thử từ xa.
- [Quan sát ngày 3 tháng 12](../../../09-CaseStudy/docs-mcp/solution/python/README.md#microsoft-learn-explicit-legacy-interoperability) được giữ làm lịch sử. Các bản thu này bổ sung bằng chứng có thể làm lại, không thay đổi phiên bản tháng 7 mà khóa học hướng đến.
