# Dùng Foundry Toolbox với tác nhân AI chạy trên dịch vụ lưu trữ (Python)

**Bài tự chọn cần dịch vụ đám mây.** Ví dụ này thuộc [bài 5.18](../README.md), nằm ngoài lộ trình miễn phí cho người mới bắt đầu.

> [!WARNING]
> **Cần tài nguyên Azure có tính phí.** Bạn cần một gói đăng ký Azure, một dự án Microsoft Foundry có Toolbox và một mô hình đã triển khai. Các tài nguyên này có thể phát sinh phí ngay cả khi bạn không chạy ví dụ. Hãy [dọn tài nguyên](#clean-up) sau khi hoàn thành.

<!-- Separate callouts. -->

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Lưu ý về phiên bản.** Mốc trên áp dụng cho mã và công cụ chạy trên máy trong giáo trình. Ví dụ chưa xác định được endpoint Foundry Toolbox trên đám mây dùng phiên bản MCP nào. Trước khi dựa vào một tính năng của bản `2026-07-28`, hãy đọc lưu ý trong [bài 5.18](../README.md) và theo dõi [issue #1334](https://github.com/microsoft/mcp-for-beginners/issues/1334).

## Các thành phần của ví dụ

| Tệp | Vai trò |
| --- | --- |
| [`main.py`](../../../../../05-AdvancedTopics/mcp-foundry-toolbox/python/main.py) | Chạy tác nhân tại `http://localhost:8088`, lấy công cụ từ Toolbox bằng `FoundryToolbox`. |
| [`caller.py`](../../../../../05-AdvancedTopics/mcp-foundry-toolbox/python/caller.py) | Gửi câu hỏi đến tác nhân và hỏi ý kiến bạn trước khi chạy công cụ cần phê duyệt. |
| [`approval.py`](../../../../../05-AdvancedTopics/mcp-foundry-toolbox/python/approval.py) | Kiểm tra phê duyệt mà không cần gói bên ngoài nên dễ kiểm thử. |
| [`tests/test_approval.py`](../../../../../05-AdvancedTopics/mcp-foundry-toolbox/python/tests/test_approval.py) | Kiểm thử bước phê duyệt khi ngoại tuyến, không cần Azure. |
| [`.env.example`](../../../../../05-AdvancedTopics/mcp-foundry-toolbox/python/.env.example) | Mẫu cấu hình để sao chép thành `.env`. Không bao giờ commit `.env`. |

<a id="prerequisites"></a>

## Chuẩn bị

- Python 3.13 trở lên.
- Gói đăng ký Azure, dự án Foundry, mô hình trò chuyện đã triển khai và một Toolbox. Để thử quy trình phê duyệt, hãy đặt `require_approval=always` cho một công cụ trong Toolbox. Xem [cách lấy endpoint Toolbox](../../../03-GettingStarted/16-foundry-toolbox/README.md#get-the-toolbox-endpoint).
- [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli) đã đăng nhập bằng `az login` với tài khoản có quyền truy cập dự án.

## Thiết lập

Chạy các lệnh sau từ thư mục `python` của ví dụ.

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
```

Mở `.env` và đặt các biến sau.

- `FOUNDRY_PROJECT_ENDPOINT` là địa chỉ dự án theo mẫu `https://<resource>.services.ai.azure.com/api/projects/<project>`.
- `AZURE_AI_MODEL_DEPLOYMENT_NAME` là tên bản triển khai mô hình.
- `TOOLBOX_NAME` là tên Toolbox. Tác nhân dùng phiên bản mặc định của Toolbox.
- `TOOLBOX_ENDPOINT` là biến tùy chọn để cố định phiên bản qua địa chỉ có dạng `.../toolboxes/<name>/versions/<version>/mcp?api-version=v1`. Nếu đặt biến này, tác nhân sẽ ưu tiên nó hơn `TOOLBOX_NAME`.

## Kiểm thử ngoại tuyến

Bạn có thể kiểm tra các quy tắc phê duyệt mà không cần Azure.

```bash
python -m pytest -q
```

## Chạy tác nhân và chương trình gọi

1. Mở terminal và khởi chạy tác nhân.

   ```bash
   python main.py
   ```

2. Mở terminal thứ hai, kích hoạt cùng môi trường ảo và đặt câu hỏi cần dùng công cụ mà bạn đã đánh dấu phải phê duyệt.

   ```bash
   python caller.py "Use the toolbox to answer: what's on my calendar today?"
   ```

3. Khi tác nhân muốn dùng công cụ đó, chương trình gọi hiển thị tên công cụ, các đối số và câu hỏi `Approve this MCP tool call? (y/N):`. Nhập `n` hoặc nhấn Enter rồi kiểm tra xem công cụ có thực sự bị chặn không. Chạy lại chương trình gọi và nhập `y` để cho phép thực thi.

Nếu bạn chuyển hướng đầu vào qua pipe hoặc chạy mà không có terminal, chương trình tự từ chối mọi yêu cầu phê duyệt mà không hỏi lại. Chương trình không bao giờ gửi `"store": false` vì host cần lưu trạng thái để ghép câu trả lời với đúng yêu cầu. Xem [vì sao mã ứng dụng phải tự kiểm tra phê duyệt](../README.md#approval-is-your-codes-job).

<a id="clean-up"></a>

## Dọn tài nguyên

1. Nhấn Ctrl+C để dừng tác nhân và xóa tệp `.env`. Nếu không cần dùng lại môi trường ảo, hãy thoát khỏi môi trường đó rồi xóa thư mục `.venv`.
2. Xóa Toolbox và các tài nguyên khác đã tạo theo [hướng dẫn dọn tài nguyên sau khi thực hành](../README.md#clean-up-when-you-finish).
