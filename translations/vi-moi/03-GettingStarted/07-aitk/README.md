# Dùng server với Microsoft Foundry Toolkit cho Visual Studio Code

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** cơ bản, tự chọn. **Thời gian dự kiến:** 45–90 phút, chưa tính thiết lập. **Chuẩn bị:** học xong [bài server đầu tiên](../01-first-server/README.md).

**Lộ trình tự chọn:** đi từ [bài server đầu tiên](../01-first-server/README.md), sau đó quay lại [lộ trình học](../README.md#your-learning-path).

Khi xây dựng tác nhân AI, câu trả lời thông minh thôi chưa đủ, tác nhân còn cần khả năng hành động. Đó là lúc cần đến Model Context Protocol (MCP). MCP cho tác nhân một cách thống nhất để dùng công cụ và dịch vụ bên ngoài. Hãy hình dung bạn đưa cho tác nhân một hộp đồ nghề mà nó *thực sự* dùng được. Đây chỉ là cách ví von, không phải sản phẩm Microsoft Foundry Toolbox. Xem [phân biệt Toolkit, Toolbox và bridge](#toolkit-vs-toolbox-vs-bridge).

Giả sử bạn kết nối tác nhân với MCP server máy tính. Tác nhân lập tức làm được phép toán chỉ từ một câu như “47 nhân 89 bằng bao nhiêu?”, không cần viết cứng logic hay tự xây API.

## Tổng quan

Bài này hướng dẫn cách kết nối một MCP server máy tính với tác nhân bằng [Microsoft Foundry Toolkit cho Visual Studio Code](https://aka.ms/AIToolkit), để tác nhân làm toán theo yêu cầu bằng ngôn ngữ tự nhiên.

Microsoft Foundry Toolkit giúp việc phát triển và kiểm thử ứng dụng AI tạo sinh gọn gàng hơn, với cả mô hình chạy trên máy lẫn trên đám mây.

*Lưu ý*: Toolkit hiện hỗ trợ mẫu MCP bằng Python và TypeScript.
<a id="toolkit-vs-toolbox-vs-bridge"></a>


## Phân biệt Toolkit, Toolbox và bridge

Ba tên gần giống nhau nhưng khác nghĩa ([bảng thuật ngữ](../../00-Introduction/glossary.md#foundry-toolkit)).

| Tên | Là gì | Dùng khi | Tìm hiểu thêm |
| --- | --- | --- | --- |
| **Foundry Toolkit** | Tiện ích VS Code, dùng trong bài này | Bạn phát triển tác nhân và MCP server ngay trong trình soạn thảo | [Tổng quan Toolkit](https://learn.microsoft.com/en-us/azure/foundry/how-to/develop/get-started-projects-visual-studio-code) |
| **Foundry Toolbox** | Một endpoint MCP được quản lý trong dự án Foundry, gom nhiều công cụ: MCP server, OpenAPI, A2A, tìm kiếm web... | Nhiều tác nhân cần chung một endpoint có quản trị. Cần Azure (tài nguyên tính phí) | [Tổng quan Toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview) |
| **MCP bridge** | Một mô hình trong khóa học: mã host của bạn đưa công cụ MCP cho tác nhân Foundry dưới dạng function tool | Bạn muốn mã của mình phê duyệt và chạy từng lời gọi | [Bài 5.13](../../05-AdvancedTopics/mcp-foundry-agent-integration/README.md) và [gọi hàm](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/function-calling) |

Toolkit có thể tạo sẵn mã khởi đầu cho một toolbox. Công cụ trong Toolbox được đánh dấu `require_approval=always` không chặn `tools/call`, nên mã của tác nhân phải [tự hỏi người dùng trước](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent#enforce-tool-approval).

> **Lưu ý về giao thức:** khả năng tương thích của Toolbox với MCP 2026-07-28 chưa được kiểm thử, nên khóa học không khẳng định điều này. Theo dõi tại [#1334](https://github.com/microsoft/mcp-for-beginners/issues/1334).

## Mục tiêu bài học

Học xong bài này, bạn có thể:

- Dùng MCP server qua Microsoft Foundry Toolkit.
- Cấu hình tác nhân để nó tìm thấy và sử dụng công cụ của MCP server.
- Dùng công cụ MCP bằng ngôn ngữ tự nhiên.

## Cách làm

Các bước chính:

- Tạo tác nhân và viết system prompt.
- Tạo MCP server có công cụ máy tính.
- Kết nối Agent Builder với MCP server.
- Kiểm thử việc tác nhân gọi công cụ bằng ngôn ngữ tự nhiên.

Đã nắm quy trình, giờ hãy cấu hình một tác nhân AI dùng công cụ bên ngoài qua MCP!

## Chuẩn bị

- [Visual Studio Code](https://code.visualstudio.com/)
- [Microsoft Foundry Toolkit cho Visual Studio Code](https://aka.ms/AIToolkit)
- Python 3.13.17 và một dự án Microsoft Foundry đã triển khai mô hình. Việc gọi mô hình có thể phát sinh chi phí.

## Bài tập: dùng server

Trong bài tập này, bạn xây dựng, chạy và nâng cấp một tác nhân AI có công cụ từ MCP server, ngay trong Visual Studio Code với Microsoft Foundry Toolkit.

### -0- Chuẩn bị: thêm bản triển khai GPT-5.1 trên Microsoft Foundry

Tạo tài nguyên Microsoft Foundry, triển khai **GPT-5.1** và thêm vào **My Models**. Khi chọn mô hình, hãy xem [lịch ngừng hỗ trợ mô hình](https://learn.microsoft.com/azure/foundry/openai/concepts/model-retirement-schedule).

1. Mở **Microsoft Foundry Toolkit** từ **Activity Bar**.
1. Trong mục **Catalog**, chọn **Models** để mở **Model Catalog** trong một thẻ mới.
1. Kết nối dự án Microsoft Foundry và chọn bản triển khai **GPT-5.1**.
1. Nhấn **+ Add** để thêm vào danh sách **My Models**.
1. Trong **Activity Bar**, kiểm tra bản triển khai đã xuất hiện trong danh sách.

### -1- Tạo tác nhân

**Agent (Prompt) Builder** cho phép tạo và tùy chỉnh tác nhân AI. Ở bước này, bạn tạo một tác nhân mới và chọn mô hình cho nó.

1. Mở **Microsoft Foundry Toolkit** từ **Activity Bar**.
1. Trong mục **Tools**, chọn **Agent (Prompt) Builder** để mở trong một thẻ mới.
1. Nhấn nút **+ New Agent**. Tiện ích mở trình hướng dẫn thiết lập trong **Command Palette**.
1. Nhập tên **Calculator Agent** rồi nhấn **Enter**.
1. Trong **Agent (Prompt) Builder**, chọn bản triển khai **GPT-5.1** trên Foundry.

### -2- Tạo system prompt cho tác nhân

Đã có khung tác nhân, giờ xác định tính cách và mục đích của nó. Bạn sẽ dùng tính năng **Generate system prompt** để mô tả hành vi mong muốn (ở đây là một tác nhân máy tính) và để mô hình viết system prompt.

1. Trong mục **Prompts**, nhấn **Generate system prompt**. Trình tạo prompt mở ra và dùng AI để viết system prompt.
1. Trong cửa sổ **Generate a prompt**, nhập: `You are a helpful and efficient math assistant. When given a problem involving basic arithmetic, you respond with the correct result.`
1. Nhấn **Generate**. Thông báo ở góc dưới bên phải cho biết prompt đang được tạo. Khi xong, prompt hiện trong ô **System prompt** của **Agent (Prompt) Builder**.
1. Xem lại **System prompt** và sửa nếu cần.

### -3- Tạo MCP server

System prompt đã định hướng cách tác nhân trả lời. Giờ hãy cho nó khả năng thực tế. Bạn sẽ tạo một MCP server máy tính có công cụ cộng, trừ, nhân, chia, để tác nhân tính toán ngay khi nhận yêu cầu bằng ngôn ngữ tự nhiên.

![Ảnh chụp phần dưới của giao diện Calculator Agent trong Microsoft Foundry Toolkit cho Visual Studio Code.](../../../../03-GettingStarted/07-aitk/assets/aitk-add-mcp-server.png)

Microsoft Foundry Toolkit có sẵn mẫu để tạo MCP server. Chúng ta dùng mẫu Python cho server máy tính.

Trong bài thực hành này, chỉ để server lắng nghe trên loopback. Đừng đưa dữ liệu nhạy cảm vào prompt hay chia sẻ thông tin xác thực, vì nhà cung cấp mô hình nhận được prompt.

*Lưu ý*: Toolkit hiện hỗ trợ mẫu MCP bằng Python và TypeScript.

1. Trong mục **Tools** của **Agent (Prompt) Builder**, nhấn **+ MCP Server**. Tiện ích mở trình hướng dẫn thiết lập trong **Command Palette**.
1. Chọn **+ Add Server**.
1. Chọn **Create a New MCP Server**.
1. Chọn mẫu **python-weather**.
1. Chọn **Default folder** để lưu mẫu MCP server.
1. Nhập tên server: **Calculator**
1. Một cửa sổ Visual Studio Code mới mở ra. Chọn **Yes, I trust the authors**.
1. Trong terminal (**Terminal** > **New Terminal**), tạo môi trường ảo: `python -m venv .venv`
1. Trong terminal, kích hoạt môi trường ảo:
    1. Windows PowerShell - `.\.venv\Scripts\Activate.ps1`
    1. macOS/Linux - `source .venv/bin/activate`
1. Mở **pyproject.toml** và bảo đảm gói `mcp` được cố định ở Python SDK 2.x dùng trong bài: `"mcp[cli]>=2.3.0,<3"`.
1. Trong terminal, cài gói phụ thuộc: `pip install -e .[dev]`
1. Trong **Explorer** của **Activity Bar**, mở thư mục **src** và chọn **server.py**.
1. Thay mã trong **server.py** bằng đoạn sau rồi lưu:

    ```python
    """Calculator tools for an MCP server."""

    from mcp.server import MCPServer
    from mcp.server.mcpserver.exceptions import ToolError

    server = MCPServer("calculator")

    @server.tool()
    def add(a: float, b: float) -> float:
        """Add two numbers together and return the result."""
        return a + b

    @server.tool()
    def subtract(a: float, b: float) -> float:
        """Subtract b from a and return the result."""
        return a - b

    @server.tool()
    def multiply(a: float, b: float) -> float:
        """Multiply two numbers together and return the result."""
        return a * b

    @server.tool()
    def divide(a: float, b: float) -> float:
        """Divide a by b, or raise ToolError if b is zero."""
        if b == 0:
            raise ToolError("Cannot divide by zero")
        return a / b
    ```

1. Mở **src/\_\_init\_\_.py**. Trong mcp 2.x, `host` và `port` được truyền cho `server.run()` thay vì đặt trong `server.settings`. Nếu mẫu có `server.settings.port = port` và `server.settings.host = "127.0.0.1"`, xóa hai dòng đó rồi sửa lời gọi `server.run(...)` trong cùng nhánh để server dùng Streamable HTTP (endpoint `/mcp`) thay cho kênh SSE đã bị khuyến cáo ngừng dùng:

    ```python
    server.run(transport="streamable-http", host="127.0.0.1", port=port, stateless_http=True)
    ```

1. Mở **.aitk/mcp.json**. Nếu mục server dùng `"type": "sse"` với URL kết thúc bằng `/sse`, sửa lại để Agent Builder kết nối đến endpoint Streamable HTTP (giữ nguyên tên server và cổng do mẫu tạo ra):

    ```json
    {
      "type": "http",
      "url": "http://127.0.0.1:3001/mcp"
    }
    ```

### -4- Chạy tác nhân với MCP server máy tính

Tác nhân đã có công cụ, giờ hãy dùng thử! Bạn sẽ gửi prompt và kiểm tra tác nhân có dùng đúng công cụ của MCP server máy tính không.

![Ảnh chụp Calculator Agent gọi các công cụ máy tính MCP trong Microsoft Foundry Toolkit.](../../../../03-GettingStarted/07-aitk/assets/aitk-agent-response-with-tools.png)

MCP server máy tính chạy trên máy của bạn. **Agent Builder** chứa MCP client kết nối đến server này.

1. Nhấn `F5` để bắt đầu gỡ lỗi MCP server. **Agent (Prompt) Builder** mở trong một thẻ mới. Trạng thái server hiện trong terminal.
1. Trong ô **User prompt** của **Agent (Prompt) Builder**, nhập: `I bought 3 items priced at $25 each, and then used a $20 discount. How much did I pay?`
1. Nhấn **Run** để tác nhân trả lời.
1. Xem kết quả. Đáp án đúng là **$55**.
1. Xem chi tiết lời gọi công cụ. Mô hình có thể chọn công cụ khác hoặc trả lời mà không dùng công cụ. Nếu có dùng, diễn biến có thể như sau:
    - Tác nhân chọn công cụ **multiply** và **subtract**.
    - Giá trị `a` và `b` được gán cho công cụ **multiply**.
    - Giá trị `a` và `b` được gán cho công cụ **subtract**.
    - Phản hồi của từng công cụ nằm trong **Tool Response** tương ứng.
    - Câu trả lời cuối cùng của mô hình nằm trong **Model Response** cuối.
1. Gửi thêm prompt để thử tiếp. Bạn có thể nhấn vào ô **User prompt** và thay nội dung.
1. Khi xong, dừng server trong **terminal** bằng **CTRL/CMD+C**.

## Xử lý sự cố

Nếu cài gói phụ thuộc thất bại, kiểm tra phiên bản Python và thông báo trong terminal, kích hoạt môi trường ảo rồi thử lại. Nếu tác nhân không kết nối được, kiểm tra cổng được tạo ra và thông báo của server trong terminal.

## Bài tập về nhà

Thử thêm một công cụ vào **server.py** (ví dụ: trả về căn bậc hai của một số). Gửi thêm prompt cần đến công cụ mới hoặc công cụ sẵn có. Nhớ khởi động lại server để nạp công cụ vừa thêm.

## Lời giải

[Lời giải](./solution/README.md)

## Những điểm cần nhớ

- Microsoft Foundry Toolkit dùng được MCP server và công cụ của chúng.
- Bạn có thể thêm công cụ vào MCP server để mở rộng khả năng của tác nhân theo nhu cầu.
- Microsoft Foundry Toolkit có mẫu MCP server để tạo công cụ riêng.

## Tự kiểm tra

Sau khi thêm công cụ vào server đang chạy, cần làm gì? Khởi động lại server, rồi kiểm tra xem host có tìm thấy và gọi được công cụ mới không.

## Tài liệu tham khảo

- [Tài liệu Microsoft Foundry Toolkit](https://aka.ms/AIToolkit/doc)

## Học tiếp

Quay lại [lộ trình học](../README.md#your-learning-path) để tiếp tục các bài chính và phần bảo mật.
