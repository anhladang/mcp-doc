# Làm quen với Model Context Protocol (MCP)

[![Video tự chọn giới thiệu Model Context Protocol](../../../images/video-thumbnails/01.png)](https://youtu.be/agBbdiOPLQA)

Bạn có thể học trọn bài này mà không cần xem video. Video có phụ đề tiếng Anh tự động, chưa được kiểm tra độ chính xác. Một số nội dung có thể mô tả phiên bản MCP cũ.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Trước khi trả lời bạn, một trợ lý AI có thể cần tra cứu tài liệu hoặc thực hiện phép tính. Nếu mỗi chức năng lại đòi hỏi một cách kết nối riêng, người viết ứng dụng sẽ phải làm đi làm lại khá nhiều việc. MCP đưa ra một cách chung để ứng dụng trao đổi với các chương trình cung cấp những chức năng đó.

**Thời gian dự kiến** khoảng 20–40 phút cho phần lý thuyết, chưa tính thời gian thiết lập. Bạn có thể đọc bài và làm bài tập suy luận mà không cần cài phần mềm, đăng ký tài khoản, có API key hay biết lập trình. Nếu từng dùng trợ lý AI, bạn sẽ dễ hình dung hơn. Phần thực hành tự chọn trên máy cá nhân cần thêm 45–90 phút, chưa kể thời gian tải các gói phụ thuộc.

## Mục tiêu bài học

Học xong bài này, bạn có thể làm được bốn việc.

- Giải thích MCP kết nối những thành phần nào và vì sao cần một giao thức chung.
- Nhận diện host, client, server và mô hình AI trong một ví dụ đơn giản.
- Phân biệt tool, resource và prompt.
- Xác định khi nào cần kiểm tra quyền và khi nào cần người dùng chấp thuận việc gọi công cụ.

## Model Context Protocol là gì?

**Giao thức** là tập hợp các quy tắc để trao đổi thông điệp. **Model Context Protocol (MCP)** là một giao thức mở giúp ứng dụng AI truy cập dữ liệu và yêu cầu phần mềm khác thực hiện thao tác.

Hãy hình dung bạn nhờ một trợ lý tìm tài liệu. Trong ví dụ này có các thành phần sau.

- **Mô hình ngôn ngữ lớn (LLM)** được huấn luyện để hiểu và tạo văn bản. Mô hình có thể đề xuất tìm kiếm.
- **Công cụ (tool)** là thao tác mà ứng dụng có thể yêu cầu thực hiện, chẳng hạn như tìm kiếm hoặc tính toán.
- **MCP server** là chương trình cung cấp công cụ hoặc dữ liệu.
- **MCP client** là thành phần trong ứng dụng gửi yêu cầu đến server.

Giao diện lập trình ứng dụng (API) là cách để một phần mềm gọi chức năng của thành phần khác. Khi LLM đề xuất một thao tác, ứng dụng sẽ quyết định có thực hiện hay không và sẽ gửi lại cho mô hình những kết quả nào.

---

## Vì sao cần một giao thức chung?

Khi ứng dụng AI ngày càng có nhiều tính năng, một giao thức chung giúp việc xây dựng, thay đổi và tái sử dụng các kết nối trở nên dễ dàng hơn. Cụ thể, MCP giúp bạn làm được những việc sau.

- Dùng chung một giao diện để client trong ứng dụng giao tiếp với các server.
- Hạn chế các giải pháp riêng lẻ dễ gặp lỗi khi hệ thống thay đổi.
- Dùng lại một server tương thích trong nhiều ứng dụng chủ (host).

Bạn có thể theo dõi thay đổi của giao thức và cách dự án được quản trị trong [kho mã chính thức của MCP](https://github.com/modelcontextprotocol/modelcontextprotocol). Dù MCP là giao thức mở, các bên triển khai vẫn có thể hỗ trợ những phiên bản và tính năng tùy chọn khác nhau.

## MCP giúp giảm công việc tích hợp lặp lại như thế nào?

Nếu mỗi công cụ hay nguồn dữ liệu đều có cách kết nối riêng, ứng dụng phải xử lý từng trường hợp. MCP chuẩn hóa các thông điệp trao đổi để giảm bớt phần việc lặp lại này. Người viết server vẫn cần kết nối server với dịch vụ tương ứng, kiểm tra tính tương thích và bảo trì kết nối.

### Lợi ích của giao thức chung

| Lợi ích | Ý nghĩa |
| --- | --- |
| Khả năng tương thích | Các ứng dụng khác nhau có thể giao tiếp theo cùng một cách. |
| Tính nhất quán | Các bên dùng chung định dạng thông điệp. |
| Khả năng tái sử dụng | Nhiều host có thể dùng cùng một server nếu được cấp quyền. |
| Tốc độ phát triển | Thư viện dùng chung giúp giảm lượng mã tích hợp phải viết lại. |

---

<a id="mcp-architecture"></a>

## Kiến trúc MCP

MCP sử dụng mô hình **client–server**. Có ba vai trò cần phân biệt.

- **Host** là ứng dụng bạn trực tiếp sử dụng, chẳng hạn như trình soạn thảo mã hoặc trợ lý AI. Host quản lý việc tương tác với người dùng, quyền truy cập và kết nối với mô hình. Mô hình có thể chạy ngay trên máy hoặc do một dịch vụ bên ngoài cung cấp.
- **Client** là thành phần bên trong host, chịu trách nhiệm gửi yêu cầu theo giao thức MCP đến server.
- **Server** cung cấp công cụ, tài nguyên, mẫu lời nhắc và các tính năng khác của giao thức.

### Server có thể cung cấp những gì?

- **Resource (tài nguyên)** là dữ liệu client có thể đọc, chẳng hạn như một tài liệu.
- **Prompt (mẫu lời nhắc)** là mẫu thông điệp dùng lại được, giúp người dùng hoặc ứng dụng hướng dẫn mô hình.
- **Tool (công cụ)** là thao tác client có thể yêu cầu server thực hiện, như tìm kiếm hoặc tính toán.

Bạn có thể bỏ qua ba chi tiết sau khi làm bài tập lần đầu.

- **Yêu cầu bổ sung thông tin**. Nếu chưa đủ dữ liệu để hoàn thành thao tác, server có thể nhờ host thu thập thêm. Host có thể hỏi người dùng, kiểm tra các quy tắc đang áp dụng rồi gửi yêu cầu mới kèm câu trả lời đã được chấp thuận.
- **Sampling** từng cho phép server nhờ host sử dụng mô hình của host. Từ MCP `2026-07-28`, tính năng này thuộc diện khuyến cáo ngừng sử dụng (deprecated). Khi xây dựng server mới, hãy tránh dùng Sampling. Nếu cần mô hình, server có thể dùng một kết nối riêng đã được phê duyệt đến dịch vụ cung cấp mô hình. Bản thân MCP không chạy mô hình.
- **Roots** từng dùng để chia sẻ vị trí trong hệ thống tệp với server. MCP `2026-07-28` cũng khuyến cáo ngừng dùng Roots. Bạn có thể truyền thông tin qua đầu vào của công cụ, mã định danh tài nguyên hoặc cấu hình server đáng tin cậy.

### Thông điệp được truyền đi như thế nào?

MCP quy định cả định dạng thông điệp lẫn cách chuyển thông điệp giữa các bên.

- **Thông điệp** dùng JSON-RPC 2.0, một chuẩn phổ biến để phần mềm gửi yêu cầu và nhận phản hồi.
- **Kênh truyền (transport)** có thể là luồng vào và luồng ra tiêu chuẩn (stdio) khi host giao tiếp với chương trình trên cùng máy. Với Streamable HTTP, server có thể chạy cùng máy hoặc trên máy khác. Server có thể dùng Server-Sent Events (SSE) để gửi dần từng phần của phản hồi ngay khi có kết quả. Cơ chế HTTP+SSE cũ đã được khuyến cáo ngừng sử dụng cho các triển khai mới.

Bạn chưa cần ghi nhớ từng trường trong thông điệp. Với MCP `2026-07-28`, mỗi yêu cầu đều kèm siêu dữ liệu (metadata) mô tả giao thức và client. Server có thể cho client biết mình hỗ trợ những tính năng nào. Nếu hai bên dùng phiên bản giao thức không tương thích, server trả về lỗi. Ứng dụng tự theo dõi trạng thái của mình và quyết định ai được phép thực hiện từng thao tác.

---

<a id="how-an-mcp-request-works"></a>

## Một yêu cầu MCP được xử lý như thế nào?

Giả sử trợ lý cần dùng server tính toán để trả lời bạn.

1. Bạn đặt câu hỏi trong ứng dụng. Qua MCP client, host tìm hiểu các tính năng server hỗ trợ và lấy danh sách công cụ hiện có.
2. Mô hình nhận phần ngữ cảnh và mô tả công cụ mà host cho phép chia sẻ. Dựa vào đó, mô hình có thể đề xuất gọi một công cụ.
3. Host kiểm tra quy tắc, xin phê duyệt nếu cần rồi gửi yêu cầu qua client. Server cũng tự kiểm tra quyền thực hiện yêu cầu.
4. Server thực hiện phép tính và trả kết quả về host. Host có thể chia sẻ kết quả với mô hình trước khi hiển thị câu trả lời cho bạn.

Sơ đồ dưới đây minh họa cả trường hợp có thêm server thứ hai. Host kết nối với mô hình qua một đường riêng, độc lập với các MCP client.

```mermaid
---
title: How an application uses MCP
description: >-
  An application connects separately to its AI model and to local or remote
  MCP servers.
---
graph TD
    accTitle: How an application uses MCP
    accDescr: The application connects to an AI model separately from two MCP clients. One client connects to a local calculator server over standard input and output; the other connects to a remote search server over Streamable HTTP.
    User[User] <-->|Question and answer| H[Application and permission rules]
    H <-->|Model connection| A[Local or remote AI model]
    subgraph Host["Application's MCP clients"]
        H <-->|MCP messages| C1[MCP client A]
        H <-->|MCP messages| C2[MCP client B]
    end
    C1 <-->|MCP over stdio| S1[Local calculator server]
    C2 <-->|MCP over Streamable HTTP| S2[Remote search server]
```

**Mô tả sơ đồ.** Ứng dụng giao tiếp riêng với mô hình AI. Một MCP client kết nối với server tính toán trên máy, còn client kia kết nối với server tìm kiếm từ xa. Người dùng đặt câu hỏi và nhận câu trả lời qua ứng dụng.

## Khi nào bạn sẽ tự xây dựng server?

MCP server giúp ứng dụng AI dùng thêm công cụ và dữ liệu. Sau bài về các khái niệm cốt lõi, bạn sẽ học cách xây dựng server và client trong phần thực hành nhập môn. Bộ công cụ phát triển phần mềm (SDK) cung cấp các thư viện và ví dụ để làm việc với MCP.

- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Java SDK](https://github.com/modelcontextprotocol/java-sdk)
- [C# SDK](https://github.com/modelcontextprotocol/csharp-sdk)

Sau phần lý thuyết, hãy bắt đầu với [bài xây dựng server đầu tiên](../03-GettingStarted/01-first-server/README.md). Bạn có thể xem thêm [các ví dụ ứng dụng thực tế](../04-PracticalImplementation/README.md) về sau. Hãy làm theo hướng dẫn thiết lập và kiểm tra tương thích trong từng bài. Chỉ nhìn vào phiên bản SDK thì chưa thể biết chắc server có tương thích với giao thức hay không.

## Có thể dùng MCP vào việc gì?

| Nhu cầu | Ví dụ |
| --- | --- |
| Tra cứu thông tin doanh nghiệp | Tìm dữ liệu trong các hệ thống đã được cấp quyền truy cập. |
| Hoàn thành công việc nhiều bước | Phối hợp nhiều công cụ được phép sử dụng. |
| Xử lý văn bản, hình ảnh và âm thanh | Làm việc với các loại nội dung mà hệ thống hỗ trợ. |
| Cập nhật thông tin | Lấy dữ liệu mới từ nguồn cung cấp. |

### Phân biệt giao diện chung của MCP với API gọi mô hình

Có thể hình dung MCP giống cổng USB-C ở chỗ nhiều bên cùng dùng một chuẩn kết nối. Tuy nhiên, phép so sánh này có giới hạn. MCP chuẩn hóa cách client và server giao tiếp với nhau. Cách mô hình tạo câu trả lời và cách từng dịch vụ hoạt động nằm ngoài phạm vi đó. Server vẫn cần mã để kết nối với nguồn dữ liệu. Host vẫn phải kết nối với mô hình ngôn ngữ, kiểm tra quyền và hỗ trợ cùng phiên bản MCP với server.

Một server có thể cung cấp nhiều công cụ. Mỗi công cụ có tên, mô tả và lược đồ đầu vào (input schema) cho biết cần truyền những thông tin gì. Client tương thích có thể lấy danh sách công cụ rồi yêu cầu server chạy một công cụ cụ thể. Vì vậy, hãy phân biệt server với từng thao tác mà server cung cấp.

### Truy cập thông tin

Một server có thể giúp ứng dụng tìm tài liệu trong thư viện nội bộ. Server khác có thể cung cấp công cụ gửi email hoặc cập nhật hồ sơ. Khi làm việc với tài liệu, hãy phân biệt việc đọc một tài liệu có sẵn dưới dạng **resource** với việc gọi **tool** để tìm kiếm tài liệu.

Sau khi server được thiết lập và phê duyệt, host có thể tìm hiểu các tính năng và lấy danh sách công cụ hoặc tài nguyên được phép dùng theo định dạng chuẩn. Bạn vẫn có thể cần cấu hình thêm, đăng nhập, xin người dùng chấp thuận hoặc chọn mô hình tương thích. Hãy coi mô tả và nội dung nhận được là dữ liệu chưa đáng tin cậy. Chúng không có quyền thay đổi các quy tắc của host.

Sơ đồ sau minh họa cách một ứng dụng dùng hai server cho những mục đích khác nhau.

### Ví dụ về ứng dụng kết nối với hai server

```mermaid
---
title: An application connected to two MCP servers
description: >-
  An application connects to its AI model and to two servers that offer
  information and tools.
---
graph TD
    accTitle: An application connected to two MCP servers
    accDescr: The user asks the application a question. The application connects to its AI model and separately connects to two MCP servers that provide information and tools. The application controls which results it shares with the model.
    User <-->|Prompt and response| Host
    Host <-->|Model connection| LLM
    Host <-->|MCP client A| ServerA
    Host <-->|MCP client B| ServerB
    subgraph ServerA["MCP server A"]
        KnowledgeA[Information A]
        ToolsA[Tools]
    end

    subgraph ServerB["MCP server B"]
        KnowledgeB[Information B]
        ToolsB[Tools]
    end
```

**Mô tả sơ đồ.** Người dùng đặt câu hỏi cho ứng dụng. Ứng dụng kết nối riêng với mô hình AI và dùng hai MCP client để giao tiếp với hai server. Mỗi server đều có thể cung cấp thông tin và công cụ. Ứng dụng quyết định kết quả nào được chia sẻ với mô hình.

Host có thể kết hợp dữ liệu và công cụ được phép dùng từ nhiều server. MCP không tự động kết nối các server với nhau. Nếu một server muốn dùng MCP client để kết nối tới server khác, bạn phải thiết lập riêng kết nối, thông tin đăng nhập, quyền hạn và các bước kiểm tra bảo mật.

Quyền truy cập của từng kết nối vẫn độc lập. Chỉ cấp cho mỗi kết nối những quyền thực sự cần thiết. Tuyệt đối không chuyển access token (thông tin xác nhận quyền truy cập) của dịch vụ này sang dịch vụ khác.

### Đọc thêm về việc bổ sung thông tin khi gọi công cụ

Khi thiếu thông tin để hoàn thành một thao tác, server có thể yêu cầu host cung cấp thêm. Host quyết định có nên hỏi người dùng hay không, sau đó kiểm tra xem có được phép gửi câu trả lời đi hay không. Nếu được, host gửi một yêu cầu mới đến server. Khi nhận kết quả, host tiếp tục quyết định phần nào được chia sẻ với mô hình.

## Lợi ích và giới hạn trong thực tế

- **Tra cứu thông tin mới.** Mô hình có thể dùng thông tin ngoài dữ liệu huấn luyện.
- **Thực hiện thao tác chuyên biệt.** Mô hình có thể đề xuất gọi công cụ để làm việc mà bản thân mô hình không thực hiện được.
- **Bổ sung ngữ cảnh.** Dữ liệu truy xuất được có thể giúp trả lời câu hỏi, nhưng cũng có thể thiếu, sai hoặc chứa nội dung độc hại. Cần kiểm tra trước khi dùng.
- **Kiểm soát dữ liệu chia sẻ.** Host có thể hạn chế dữ liệu gửi đến mô hình. Chỉ dùng MCP thì chưa đủ để bảo đảm quyền riêng tư hay ngăn dữ liệu nhạy cảm xuất hiện trong prompt, nhật ký hoặc kết quả của công cụ.

## Thực hành tự chọn với server tính toán trên máy

Bài tập suy luận ở phần sau không yêu cầu cài phần mềm. Nếu muốn quan sát một MCP client giao tiếp với server thật, bạn có thể chạy bài kiểm thử máy tính viết bằng Python trong kho mã. Bài kiểm thử tự khởi động server dưới dạng tiến trình cục bộ, kiểm tra phiên bản giao thức rồi gọi các công cụ tính toán qua stdio. Bạn không cần API key hay dịch vụ đám mây. Xem mã nguồn server và bài kiểm thử trong [`03-GettingStarted/samples/python`](../03-GettingStarted/samples/python/README.md).

**Chuẩn bị.** Bạn cần một bản sao kho mã trên máy, CPython 3.13.17 và kết nối Internet để tải các gói phụ thuộc. Hãy tải và giải nén kho mã hoặc dùng bản đã có trên máy. Bắt đầu từ thư mục gốc chứa `03-GettingStarted`. Ví dụ này dùng MCP Python SDK phiên bản 2.3.0. Các lệnh dưới đây tạo môi trường ảo trong thư mục ví dụ, giúp tách các gói vừa cài khỏi Python của hệ thống. Bạn không cần tự kích hoạt môi trường hay khởi động server.

1. Chuyển vào thư mục ví dụ và kiểm tra phiên bản Python. Bạn cần thấy `Python 3.13.17`.
2. Tạo môi trường riêng, cài các gói phụ thuộc cho ví dụ và bài kiểm thử, sau đó chạy kiểm thử.

**PowerShell trên Windows**

```powershell
cd 03-GettingStarted
cd samples\python
python --version
python -m venv .venv
$d = '.\.venv\Scripts'
$p = "$d\python.exe"
& $p -m pip install `
  -r requirements.txt `
  'pytest>=9.2.0,<10'
& $p -m pytest -q `
  test_calculator.py
```

**Bash trên macOS và Linux**

```bash
cd 03-GettingStarted
cd samples/python
python3 --version
python3 -m venv .venv
p=.venv/bin/python
"$p" -m pip install \
  -r requirements.txt \
  'pytest>=9.2.0,<10'
"$p" -m pytest -q \
  test_calculator.py
```

**Kết quả mong đợi.** Pytest báo `1 passed`. Bài kiểm thử xác nhận client biết được server hỗ trợ MCP `2026-07-28`, sau đó kiểm tra kết quả của phép cộng, trừ, nhân, chia và xác nhận phép chia cho 0 trả về lỗi.

**Nếu gặp sự cố.** Nếu phiên bản Python khác với yêu cầu, hãy cài CPython 3.13.17 và dùng đúng trình thông dịch đó để tạo môi trường. Nếu gặp `ModuleNotFoundError` với `mcp` hoặc `pytest`, hãy chạy lại lệnh `pip install` ở trên rồi dùng Python trong chính môi trường ảo đó để chạy kiểm thử. Nếu không tìm thấy thư mục ví dụ, hãy quay lại thư mục gốc của kho mã và thử lại. Khi kiểm thử thất bại, đọc thông báo để xác định điều kiện kiểm tra nào không thỏa mãn hoặc server gặp lỗi gì. Khi đó chưa thể kết luận rằng kiểm thử đã đạt.

## Bài tập suy luận về đường đi của yêu cầu

Bạn không cần phần mềm hay tài khoản. Hãy tưởng tượng bạn nhờ trợ lý tính `12 + 8`. Host của trợ lý có thể truy cập một MCP server chuyên tính toán.

1. Trong ví dụ này, đâu là host, client, server và mô hình?
2. Hãy lần theo các bước từ lúc bạn đặt câu hỏi đến khi nhận câu trả lời. Ai quyết định có thực hiện phép tính mà mô hình đề xuất hay không?
3. Nếu server còn có công cụ xóa tệp, liệu chỉ cần mô hình đề xuất là có thể cho phép xóa tệp không?

<a id="check-your-understanding"></a>

### Đối chiếu câu trả lời

1. Ứng dụng trợ lý là **host**. MCP **client** trong ứng dụng gửi yêu cầu đến **server** tính toán. **Mô hình** ngôn ngữ hiểu câu hỏi và có thể đề xuất thực hiện phép tính.
2. Host gửi cho mô hình phần mô tả các công cụ được phép dùng. Nếu mô hình đề xuất tính toán, host kiểm tra chính sách và xin phê duyệt nếu cần. Sau đó client gửi yêu cầu đến server. Server trả về `20`. Host có thể chuyển kết quả cho mô hình rồi hiển thị câu trả lời. Trong bài tập này, chúng ta chỉ hình dung quy trình chứ chưa chạy server thật.
3. Không. Host phải áp dụng chính sách của mình và xin phê duyệt khi cần. Server tự kiểm tra quyền truy cập. Kết quả công cụ là dữ liệu chưa được xác thực và không thể được dùng làm chỉ thị bỏ qua các bước kiểm tra đó.

Nếu bạn còn nhầm lẫn giữa client và server, hãy xem lại [kiến trúc MCP](#mcp-architecture) và đọc phần mô tả bên dưới sơ đồ. Nếu chưa rõ ai phê duyệt thao tác, hãy xem lại [cách xử lý một yêu cầu MCP](#how-an-mcp-request-works).

## Những điểm cần nhớ

- **MCP** chuẩn hóa cách client trong ứng dụng giao tiếp với server cung cấp dữ liệu và công cụ. Việc kết nối với mô hình được xử lý riêng.
- Bạn có thể **bổ sung công cụ và dữ liệu** cho ứng dụng dễ dàng hơn.
- Các bên trao đổi thông tin bằng **thông điệp có định dạng thống nhất**.
- Ứng dụng có thể **dùng lại server tương thích** cho nhiều công việc.

## Tài liệu tham khảo

- [Kho mã MCP trên GitHub](https://github.com/modelcontextprotocol)

## Học tiếp

[Bài trước · Tổng quan giáo trình](../README.md) · [Bài tiếp theo · Các khái niệm cốt lõi](../01-CoreConcepts/README.md)
