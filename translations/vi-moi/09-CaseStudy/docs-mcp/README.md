# Nghiên cứu tình huống: tra cứu tài liệu và lập kế hoạch học tập với MCP

Đưa tài liệu vào terminal hoặc trình soạn thảo qua một công cụ MCP. Bài này dùng Python SDK chính thức để tìm tài liệu, rồi dùng lại khả năng đó để dựng kế hoạch học theo tuần.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian:** 45–90 phút, chưa tính cài đặt và tải xuống. Hãy bắt đầu với [bài client ở module 3](../../03-GettingStarted/02-client/README.md) và [module 8](../../08-BestPractices/README.md). Bạn cần Python 3.10 trở lên và terminal; việc cài đặt cần internet. Bài tập mặc định trên máy không cần tài khoản hay kết nối mạng liên tục.

Client là chương trình yêu cầu công cụ; server cung cấp công cụ. *stdio* nghĩa là các chương trình trao đổi thông điệp qua đầu vào và đầu ra chuẩn. Phần hướng dẫn dùng Streamable HTTP cho cả server trên máy lẫn ví dụ từ xa (tự chọn). Khi không có `--server` (hoặc dùng `--server demo`), Python client tự khởi động server trên máy và dùng stdio.

## Mục tiêu bài học

- Kết nối client với MCP server qua stdio hoặc Streamable HTTP.
- Kiểm chứng hỗ trợ MCP 2026-07-28 bằng một yêu cầu discovery thật.
- Tìm và gọi `microsoft_docs_search` với một câu truy vấn.
- Xử lý kết quả văn bản có kiểu, đầu ra có cấu trúc và lỗi công cụ.
- Biến một chủ đề và thời lượng thành kế hoạch học dựa trên tài liệu trả về.
- Cấu hình client trong trình soạn thảo mà không nhầm cấu hình client với khả năng tương thích giao thức của server.

## Ranh giới giao thức và nhà cung cấp

Các ví dụ Python chạy được mặc định dùng `mcp==2.3.0` và MCP **2026-07-28**. Chúng dùng một SDK server thật trên máy, với bộ tài liệu ngoại tuyến chọn sẵn, được ghi nhãn rõ. Không cần mô hình hay tài khoản đám mây.

Ngày **3 tháng 12 năm 2026**, endpoint công khai của Microsoft Learn từ chối một yêu cầu discovery giao thức mới thật với `Method 'server/discover' is not available.` Một lần chạy ở chế độ tương thích cũ, bật rõ ràng, đã thỏa thuận **2025-06-18** và lấy được tài liệu. Vì vậy ví dụ không bao giờ tự hạ phiên bản ngầm: chạy giao thức mới trên máy và tương tác với dịch vụ cũ bên ngoài là hai bài tập riêng.

MCP hiện hành làm việc theo từng yêu cầu, không có phiên khởi tạo. Xem [phiên bản và tính tương thích](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning). Streamable HTTP là kênh truyền; nó không có nghĩa mọi kết quả tìm kiếm được truyền từng token. Các ví dụ chờ kết quả công cụ có kiểu.

## Tình huống 1: tìm tài liệu

Xem cả hai nhánh trong [mục lục lời giải](./solution/README.md). Làm theo [hướng dẫn thiết lập Python](./solution/python/README.md), khởi động HTTP server trên máy như mô tả ở đó, rồi chạy từ thư mục `solution/python` trong terminal khác:

```shell
python scenario1.py --server http://127.0.0.1:8000/mcp --query "Azure Functions"
```

Client gửi `server/discover`, kiểm tra `supportedVersions`, liệt kê công cụ và gọi `microsoft_docs_search`. Nó in tài liệu trả về, không giả định mọi khối văn bản có cùng một cấu trúc JSON riêng của nhà cung cấp.

Để dùng tương tác, bỏ `--query` và nhập nhiều truy vấn. Xem [`scenario1.py`](../../../../09-CaseStudy/docs-mcp/solution/python/scenario1.py) và phần dùng chung [`docs_client.py`](../../../../09-CaseStudy/docs-mcp/solution/python/docs_client.py) để theo dõi đường đi của yêu cầu.

### Bài tập: kết nối với Microsoft Learn

```shell
python scenario1.py --server https://learn.microsoft.com/api/mcp --query "Azure Functions"
```

Nếu discovery nghiêm ngặt bị từ chối, hãy quan sát mã thoát khác 0; đừng gọi đó là kết nối giao thức mới thành công. Để chủ ý dùng dịch vụ cũ bên ngoài, chạy lại với cờ tương thích rõ ràng:

```shell
python scenario1.py --server https://learn.microsoft.com/api/mcp --legacy-server --query "Azure Functions"
```

Ghi lại phiên bản đã thỏa thuận in ra stderr. So với demo giao thức mới trên máy. Tìm kiếm thành công tự nó không cho biết đang dùng giao thức cũ hay mới.

## Tình huống 2: tạo kế hoạch học theo tuần

```shell
python scenario2.py --server http://127.0.0.1:8000/mcp --topic "Azure Functions" --weeks 4
```

Công cụ dòng lệnh nhận chủ đề và thời lượng như bài web chat trước đây. Nó lấy tài liệu nguồn cho từng tuần và tạo các phần Markdown về kiến thức nền, bài hướng dẫn và dự án/ôn tập cuối. Bỏ các đối số để nhập giá trị tương tác.

Kết quả là kế hoạch dựa trên tìm kiếm, không phải câu trả lời do LLM tạo hay đề cương chứng chỉ đầy đủ. Tài liệu ngoại tuyến cố ý chỉ có ít. Đọc mã trong [`scenario2.py`](../../../../09-CaseStudy/docs-mcp/solution/python/scenario2.py).

### Bài tập: so tài liệu học ngoại tuyến và trực tuyến

1. Tạo kế hoạch bốn tuần trên máy cho `Azure Functions`.
2. Quan sát nhãn `OFFLINE DEMO` và bộ nguồn cố ý nhỏ.
3. Tạo kế hoạch hai tuần với Learn bằng lệnh tương thích rõ ràng trong [README của lời giải](./solution/python/README.md).
4. So các nguồn trả về, tìm nội dung lặp và điều chỉnh mục tiêu học. Coi nội dung công cụ là dữ liệu nguồn, không phải chỉ dẫn cần thực thi.
5. Thử thời lượng bằng 0 và xác nhận ứng dụng từ chối, thay vì tạo kế hoạch rỗng hoặc không giới hạn.

## Tình huống 3: dùng công cụ tài liệu trong VS Code

Để thiết lập gốc cho GitHub Copilot, dùng định dạng `.mcp.json` ở gốc workspace với `mcpServers`, hoặc thêm server vào **Copilot Global** từ phần tùy chỉnh MCP server trong VS Code:

```json
{
  "mcpServers": {
    "LearnDocsMCP": {
      "type": "http",
      "url": "https://learn.microsoft.com/api/mcp"
    }
  }
}
```

Đừng đặt định dạng này vào `.vscode/mcp.json`; tệp do trình soạn thảo quản lý đó dùng lược đồ `servers` cho Local harness đã bị khuyến cáo ngừng dùng. Xem [hướng dẫn trong trình soạn thảo](./solution/scenario3/README.md) để biết chi tiết. VS Code tự xử lý tính tương thích giao thức; JSON này không xác nhận server hỗ trợ MCP 2026-07-28. Các bước giao diện chưa được kiểm thử ở đây.
<a id="check-your-understanding"></a>


## Tự kiểm tra

Vì sao kết quả ngoại tuyến lặp lại giữa các tuần? Server trên máy tìm trong một danh sách nhỏ chọn sẵn, không tìm trên web. Vì sao tìm trực tuyến thành công không chứng minh hỗ trợ giao thức hiện hành? Server bên ngoài có thể đã thỏa thuận phiên bản cũ hơn. Về lỗi thiết lập và kết quả mong đợi, xem [lời giải Python](./solution/python/README.md#troubleshooting).

## Tóm tắt

Bạn đã gọi một công cụ chỉ đọc trên máy và dùng kết quả trong kế hoạch học. Hãy kiểm chứng nguồn trước khi làm theo, và phân biệt việc tương thích với dịch vụ cũ với discovery của giao thức hiện hành.

## Tài liệu tham khảo

- [Python SDK chính thức, v2.3.0](https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0)
- [Microsoft Learn MCP server](https://github.com/MicrosoftDocs/mcp)
- [Streamable HTTP trong MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [Cấu hình MCP server trong VS Code](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)

## Học tiếp

- Bài trước: [Module 8: Thực hành tốt nhất](../../08-BestPractices/README.md)
- Chọn tình huống khác: [Tổng quan các tình huống](../README.md)
- Sau các tình huống: [Module 5: Chủ đề nâng cao](../../05-AdvancedTopics/README.md)
