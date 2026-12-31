# Kỹ thuật ngữ cảnh trong hệ sinh thái MCP

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
Các ví dụ chạy được dùng Python **3.13.17** và SDK `mcp` chính thức **2.3.0**, cố định trong [requirements.txt](../../../../05-AdvancedTopics/requirements.txt).

**Giai đoạn 5 · Nâng cao · Dự kiến 60–120 phút**, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây. Học xong [module 09](../../09-CaseStudy/README.md) và [bài ngữ cảnh tường minh](../mcp-root-contexts/README.md). Tách token là chia văn bản thành các đơn vị mà mô hình xử lý; một token không phải lúc nào cũng ứng với một từ.

MCP không ngầm lưu hội thoại và không khởi tạo phiên giao thức. Hãy truyền ngữ cảnh đã chọn trong đối số công cụ hoặc URI tài nguyên, và dùng mã tham chiếu do server cấp, có phân quyền, cho trạng thái ứng dụng giữa các lời gọi. [Bài ngữ cảnh tường minh](../mcp-root-contexts/README.md) trình bày các cách thay cho Roots đã bị khuyến cáo ngừng dùng. Nhật ký vận hành ghi ra stderr hoặc OpenTelemetry, thay vì khả năng Logging của giao thức cũng đã bị khuyến cáo ngừng dùng.

## Tổng quan

Kỹ thuật ngữ cảnh (context engineering) là khái niệm mới trong lĩnh vực AI, nghiên cứu cách thông tin được tổ chức, cung cấp và duy trì trong quá trình client trao đổi với dịch vụ AI. Khi hệ sinh thái Model Context Protocol (MCP) phát triển, việc quản lý ngữ cảnh hiệu quả ngày càng quan trọng. Bài này giới thiệu khái niệm và tìm hiểu cách áp dụng nó khi triển khai MCP.

## Mục tiêu bài học

Sau bài này, bạn có thể:

- Hiểu kỹ thuật ngữ cảnh là gì và vai trò của nó trong ứng dụng MCP
- Nhận ra những khó khăn chính về quản lý ngữ cảnh mà thiết kế MCP giải quyết
- Tìm hiểu các kỹ thuật cải thiện hiệu quả mô hình nhờ xử lý ngữ cảnh tốt hơn
- Cân nhắc cách đo và đánh giá hiệu quả của ngữ cảnh
- Áp dụng các khái niệm này để cải thiện trải nghiệm AI qua MCP

## Giới thiệu kỹ thuật ngữ cảnh

Kỹ thuật ngữ cảnh tập trung vào việc chủ động thiết kế và quản lý luồng thông tin giữa người dùng, ứng dụng và mô hình AI. Khác với các lĩnh vực đã định hình như kỹ thuật viết prompt, nó vẫn đang được cộng đồng định nghĩa trong lúc giải bài toán: đưa đúng thông tin cho mô hình vào đúng thời điểm.

Khi các mô hình ngôn ngữ lớn (LLM) phát triển, vai trò của ngữ cảnh ngày càng rõ. Chất lượng, mức liên quan và cách tổ chức ngữ cảnh ảnh hưởng trực tiếp đến kết quả của mô hình. Kỹ thuật ngữ cảnh nghiên cứu mối quan hệ này và tìm các nguyên tắc để quản lý ngữ cảnh hiệu quả.

> "Năm 2025, các mô hình đã cực kỳ thông minh. Nhưng ngay cả người thông minh nhất cũng không làm tốt việc của mình nếu thiếu bối cảnh về việc được giao... 'Kỹ thuật ngữ cảnh' là bước tiếp theo của kỹ thuật viết prompt. Nó là việc làm điều đó một cách tự động trong một hệ thống động." — Walden Yan, Cognition AI

Kỹ thuật ngữ cảnh có thể gồm:

1. **Chọn ngữ cảnh**: xác định thông tin nào liên quan đến nhiệm vụ
2. **Tổ chức ngữ cảnh**: sắp xếp thông tin để mô hình dễ hiểu nhất
3. **Cung cấp ngữ cảnh**: tối ưu cách và thời điểm gửi thông tin cho mô hình
4. **Duy trì ngữ cảnh**: quản lý trạng thái và sự thay đổi của ngữ cảnh theo thời gian
5. **Đánh giá ngữ cảnh**: đo và cải thiện hiệu quả của ngữ cảnh

Các mảng này đặc biệt phù hợp với hệ sinh thái MCP, nơi cung cấp cách chuẩn để ứng dụng đưa ngữ cảnh cho LLM.


## Nhìn theo hành trình của ngữ cảnh

Một cách hình dung kỹ thuật ngữ cảnh là theo dõi đường đi của thông tin qua hệ thống MCP:

```mermaid
graph LR
    A[User Input] --> B[Context Assembly]
    B --> C[Model Processing]
    C --> D[Response Generation]
    D --> E[State Management]
    E -->|Next Interaction| A
    
    style A fill:#A8D5BA,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style B fill:#7FB3D5,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style C fill:#F5CBA7,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style D fill:#C39BD3,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style E fill:#F9E79F,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
```

### Các giai đoạn chính trong hành trình của ngữ cảnh:

1. **Người dùng nhập**: thông tin thô từ người dùng (văn bản, hình ảnh, tài liệu)
2. **Lắp ghép ngữ cảnh**: kết hợp đầu vào với ngữ cảnh hệ thống, lịch sử hội thoại và thông tin lấy thêm
3. **Mô hình xử lý**: mô hình AI xử lý ngữ cảnh đã ghép
4. **Tạo phản hồi**: mô hình tạo kết quả dựa trên ngữ cảnh
5. **Quản lý trạng thái**: hệ thống cập nhật trạng thái nội bộ theo lần trao đổi

Cách nhìn này cho thấy ngữ cảnh trong hệ thống AI luôn thay đổi, và đặt ra câu hỏi quan trọng về cách quản lý thông tin ở từng giai đoạn.

## Các nguyên tắc đang hình thành

Khi lĩnh vực này dần định hình, cộng đồng bắt đầu rút ra một số nguyên tắc ban đầu. Chúng có thể giúp bạn lựa chọn khi triển khai MCP:

### Nguyên tắc 1: Chia sẻ ngữ cảnh liên quan và được phép

Giữ bằng chứng cần cho một quyết định nhất quán giữa các thành phần được phép ra quyết định đó. Đừng chia sẻ toàn bộ lịch sử, thông tin xác thực hay tài liệu riêng tư chỉ để tránh phân mảnh. Hãy chọn bằng chứng liên quan, giữ nguồn gốc của nó và áp dụng quyền của từng bên nhận.

```mermaid
graph TD
    subgraph "Fragmented Context Approach"
    A1[Agent 1] --- C1[Context 1]
    A2[Agent 2] --- C2[Context 2]
    A3[Agent 3] --- C3[Context 3]
    end
    
    subgraph "Unified Context Approach"
    B1[Agent] --- D1[Authorized shared evidence]
    end
    
    style A1 fill:#AED6F1,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style A2 fill:#AED6F1,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style A3 fill:#AED6F1,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style B1 fill:#A9DFBF,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style C1 fill:#F5B7B1,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style C2 fill:#F5B7B1,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style C3 fill:#F5B7B1,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style D1 fill:#D7BDE2,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
```

Trong ứng dụng MCP, hãy truyền rõ các gói bằng chứng qua những ranh giới được phép. Tính nhất quán không đứng trên nguyên tắc quyền tối thiểu.

### Nguyên tắc 2: Nhận ra rằng mỗi hành động đều chứa quyết định ngầm

Mỗi hành động của mô hình chứa những quyết định ngầm về cách hiểu ngữ cảnh. Khi nhiều thành phần hành động trên các ngữ cảnh khác nhau, các quyết định ngầm có thể mâu thuẫn và cho kết quả không nhất quán.

Nguyên tắc này ảnh hưởng nhiều đến ứng dụng MCP:
- Ưu tiên xử lý tuần tự với nhiệm vụ phức tạp, thay vì chạy song song trên ngữ cảnh phân mảnh
- Cung cấp cho mỗi điểm quyết định thông tin liên quan mà nó được phép đọc
- Giữ lại các quyết định trước và định danh nguồn, không chuyển tiếp thông tin bí mật

### Nguyên tắc 3: Cân bằng độ sâu ngữ cảnh với giới hạn cửa sổ

Khi hội thoại và quy trình dài ra, cửa sổ ngữ cảnh cuối cùng sẽ đầy. Kỹ thuật ngữ cảnh tìm cách cân bằng giữa ngữ cảnh đầy đủ và giới hạn kỹ thuật.

Một số cách đang được thử:
- Nén ngữ cảnh để giữ thông tin thiết yếu mà tốn ít token hơn
- Nạp ngữ cảnh dần theo mức liên quan với nhu cầu hiện tại
- Tóm tắt các lần trao đổi trước nhưng giữ quyết định và dữ kiện quan trọng

## Các khó khăn về ngữ cảnh và thiết kế của MCP

Model Context Protocol (MCP) được thiết kế với những khó khăn riêng của việc quản lý ngữ cảnh trong đầu. Hiểu các khó khăn này giúp giải thích nhiều điểm trong thiết kế giao thức:


### Khó khăn 1: Giới hạn cửa sổ ngữ cảnh
Hầu hết mô hình AI có cửa sổ ngữ cảnh cố định, nên lượng thông tin xử lý cùng lúc bị giới hạn.

**Cách MCP xử lý:** 
- Giao thức hỗ trợ ngữ cảnh có cấu trúc dưới dạng tài nguyên, tham chiếu được hiệu quả
- Tài nguyên có thể phân trang và nạp dần

### Khó khăn 2: Xác định mức liên quan
Khó biết thông tin nào đáng đưa vào ngữ cảnh nhất.

**Cách MCP xử lý:**
- Công cụ linh hoạt cho phép lấy thông tin theo nhu cầu
- Prompt có cấu trúc giúp tổ chức ngữ cảnh nhất quán

### Khó khăn 3: Duy trì ngữ cảnh
Quản lý trạng thái qua nhiều lần trao đổi cần theo dõi ngữ cảnh cẩn thận.

**Cách MCP xử lý:**
- Không có phiên giao thức hay lịch sử hội thoại ngầm
- Trạng thái ứng dụng được truyền rõ qua đối số hoặc mã tham chiếu có phân quyền
- Kiểm tra lại quyền, thời hạn và việc thu hồi khi dùng một mã đã lưu

### Khó khăn 4: Ngữ cảnh đa phương thức
Các loại dữ liệu khác nhau (văn bản, hình ảnh, dữ liệu có cấu trúc) cần cách xử lý khác nhau.

**Cách MCP xử lý:**
- Thiết kế giao thức chứa được nhiều loại nội dung
- Biểu diễn thông tin đa phương thức theo cách chuẩn

### Khó khăn 5: Bảo mật và quyền riêng tư
Ngữ cảnh thường chứa thông tin nhạy cảm cần được bảo vệ.

**Cách MCP xử lý:**
- Ranh giới rõ ràng giữa trách nhiệm của client và server
- Có thể xử lý trên máy để giảm lộ dữ liệu

Hiểu các khó khăn này và cách MCP xử lý là nền tảng để tìm hiểu những kỹ thuật nâng cao hơn.

## Các cách tiếp cận đang hình thành

Khi kỹ thuật ngữ cảnh phát triển, một số cách tiếp cận hứa hẹn đang xuất hiện. Đây là suy nghĩ hiện tại, chưa phải thực hành tốt nhất đã được khẳng định, và có thể thay đổi khi có thêm kinh nghiệm với MCP.

### 1. Xử lý tuần tự trên một luồng

Trái với kiến trúc nhiều tác nhân phân tán ngữ cảnh, một số người nhận thấy xử lý tuần tự trên một luồng cho kết quả nhất quán hơn. Điều này phù hợp với nguyên tắc giữ ngữ cảnh thống nhất. Sơ đồ sau cho thấy một nhiệm vụ đi qua ba bước tuần tự trước khi có kết quả.

```mermaid
graph TD
    A[Task Start] --> B[Process Step 1]
    B --> C[Process Step 2]
    C --> D[Process Step 3]
    D --> E[Result]
    
    style A fill:#A9CCE3,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style B fill:#A3E4D7,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style C fill:#F9E79F,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style D fill:#F5CBA7,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style E fill:#D2B4DE,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
```

Xử lý tuần tự cho mỗi bước nhận được kết quả của các bước trước. Nó có đáng tin hay hiệu quả hơn xử lý song song không còn tùy nhiệm vụ, nên hãy so sánh cả hai trên cùng tập đánh giá.

### 2. Chia nhỏ và xếp ưu tiên ngữ cảnh

Chia ngữ cảnh lớn thành các phần dễ quản lý và ưu tiên phần quan trọng nhất.

Bắt đầu với [server ngữ cảnh](../../../../05-AdvancedTopics/samples/advanced_server.py) và [client](../../../../05-AdvancedTopics/samples/advanced_client.py) chạy được. Server cung cấp danh mục theo danh sách cho phép và template tài nguyên cho tài liệu. Client chọn một tài liệu và truyền rõ mã tham chiếu giữa các lời gọi công cụ. Dữ liệu kiểm thử này không triển khai việc chia nhỏ, xếp hạng hay sinh nội dung.

Với kho tài liệu lớn hơn, hãy kiểm tra quyền trên tài liệu trước khi xếp hạng, chia thành các đoạn có giới hạn, xếp hạng theo câu hỏi, và giữ định danh nguồn khi ghép ngữ cảnh đã chọn. Đo tỷ lệ tìm đúng và lượng token trên một tập đánh giá cố định. Đây là logic truy xuất của ứng dụng, không phải khả năng của MCP. Chỉ chia sẻ ngữ cảnh liên quan và được phép, không phải mọi tài liệu đang có.

Từ `05-AdvancedTopics`, chạy ví dụ:

```powershell
python samples\advanced_client.py
python -m pytest tests\test_advanced.py -q
```

Ví dụ dùng tài liệu công khai trên máy; nó không truy vấn chỉ mục thật và không đánh giá kết quả của mô hình. Để đánh giá riêng những phần đó, hãy cấu hình nhà cung cấp và so sánh kết quả với một tập dữ liệu đánh giá.

Kiểm tra kết quả có các mục danh mục `security` và `weather`, sau đó là tài liệu thời tiết đã chọn và một bản tóm tắt cho người mới. Mã tham chiếu ngữ cảnh trỏ đến trạng thái do server giữ, không phải thông tin xác thực hay phiên giao thức. Nếu client không import được `mcp`, kích hoạt môi trường theo [phần thiết lập của module](../README.md#run-and-validate) rồi chạy lại.

Thử tự trả lời: nếu câu hỏi về thời tiết, bạn nên chọn tài liệu nào, và có nên gửi cả danh mục làm ngữ cảnh riêng tư không? Chọn `weather` và chỉ gửi thông tin liên quan, được phép. Danh mục là dữ liệu giả lập, nên chọn đúng không chứng minh chất lượng của hệ thống truy xuất thật.

### 3. Nạp ngữ cảnh dần

Nạp ngữ cảnh khi cần thay vì nạp hết một lần. Trong sơ đồ sau, ứng dụng gửi yêu cầu đầu tiên, server hỏi mô hình với ngữ cảnh tối thiểu, và nếu cần thì bổ sung ngữ cảnh trước khi trả phản hồi cuối cho người dùng.

```mermaid
sequenceDiagram
    participant User
    participant App
    participant MCP Server
    participant AI Model

    User->>App: Ask Question
    App->>MCP Server: Initial Request
    MCP Server->>AI Model: Minimal Context
    AI Model->>MCP Server: Initial Response
    
    alt Needs More Context
        MCP Server->>MCP Server: Identify Missing Context
        MCP Server->>MCP Server: Load Additional Context
        MCP Server->>AI Model: Enhanced Context
        AI Model->>MCP Server: Final Response
    end
    
    MCP Server->>App: Response
    App->>User: Answer
```

Cách này bắt đầu với ngữ cảnh tối thiểu và chỉ mở rộng khi cần. Nó có thể giảm đáng kể lượng token cho câu hỏi đơn giản mà vẫn xử lý được câu hỏi phức tạp.

### 4. Nén và tóm tắt ngữ cảnh

Giảm kích thước ngữ cảnh nhưng giữ thông tin thiết yếu.

```mermaid
graph TD
    A[Full Context] --> B[Compression Model]
    B --> C[Compressed Context]
    C --> D[Main Processing Model]
    D --> E[Response]
    
    style A fill:#A9CCE3,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style B fill:#A3E4D7,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style C fill:#F5CBA7,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style D fill:#D2B4DE,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style E fill:#F9E79F,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
```

Nén ngữ cảnh tập trung vào:
- Loại bỏ thông tin thừa
- Tóm tắt nội dung dài
- Trích các dữ kiện và chi tiết chính
- Giữ những phần quan trọng của ngữ cảnh
- Tối ưu lượng token

Cách này đặc biệt hữu ích khi cần giữ hội thoại dài trong cửa sổ ngữ cảnh hoặc xử lý tài liệu lớn. Một số người dùng mô hình chuyên dụng chỉ để nén ngữ cảnh và tóm tắt lịch sử hội thoại.


## Những điều nên cân nhắc khi thử nghiệm

Khi tìm hiểu lĩnh vực mới này, có vài điều đáng lưu ý khi triển khai MCP. Đây không phải quy định, mà là những hướng thử nghiệm có thể cải thiện trường hợp cụ thể của bạn.

### Xác định mục tiêu của ngữ cảnh

Trước khi xây dựng giải pháp quản lý ngữ cảnh phức tạp, hãy nói rõ bạn muốn đạt điều gì:
- Mô hình cần thông tin cụ thể nào để làm tốt?
- Thông tin nào là thiết yếu, thông tin nào là bổ sung?
- Bạn bị giới hạn hiệu năng ra sao (độ trễ, giới hạn token, chi phí)?

### Thử chia ngữ cảnh theo lớp

Một số người thành công khi sắp xếp ngữ cảnh theo các lớp:
- **Lớp lõi**: thông tin thiết yếu mà mô hình luôn cần
- **Lớp tình huống**: ngữ cảnh riêng của lần trao đổi hiện tại
- **Lớp hỗ trợ**: thông tin bổ sung có thể hữu ích
- **Lớp dự phòng**: thông tin chỉ lấy khi cần

### Tìm hiểu các chiến lược truy xuất

Hiệu quả của ngữ cảnh thường phụ thuộc vào cách bạn lấy thông tin. Embedding là biểu diễn dạng số dùng để so sánh mức gần nhau về nghĩa.

- Tìm kiếm theo nghĩa và embedding để tìm thông tin liên quan về khái niệm
- Tìm theo từ khóa cho chi tiết cụ thể
- Cách kết hợp nhiều phương pháp truy xuất
- Lọc theo siêu dữ liệu để thu hẹp phạm vi theo loại, ngày hoặc nguồn

### Thử nghiệm độ mạch lạc của ngữ cảnh

Cấu trúc và mạch của ngữ cảnh có thể ảnh hưởng đến khả năng hiểu của mô hình:
- Gom thông tin liên quan lại với nhau
- Định dạng và tổ chức nhất quán
- Giữ thứ tự logic hoặc thời gian khi phù hợp
- Tránh thông tin mâu thuẫn

### Cân nhắc ưu nhược điểm của kiến trúc nhiều tác nhân

Kiến trúc nhiều tác nhân phổ biến trong nhiều framework AI, nhưng gây không ít khó khăn cho việc quản lý ngữ cảnh:
- Ngữ cảnh phân mảnh có thể khiến các tác nhân quyết định không nhất quán
- Xử lý song song có thể tạo xung đột khó dung hòa
- Chi phí trao đổi giữa các tác nhân có thể làm mất phần hiệu năng đạt được
- Cần quản lý trạng thái phức tạp để giữ mạch lạc

Trong nhiều trường hợp, một tác nhân với ngữ cảnh được quản lý đầy đủ có thể cho kết quả đáng tin hơn nhiều tác nhân chuyên biệt với ngữ cảnh phân mảnh.

### Xây dựng cách đánh giá

Để cải thiện kỹ thuật ngữ cảnh theo thời gian, hãy nghĩ cách đo thành công:
- Thử A/B các cấu trúc ngữ cảnh khác nhau
- Theo dõi lượng token và thời gian phản hồi
- Theo dõi mức hài lòng và tỷ lệ hoàn thành nhiệm vụ
- Phân tích khi nào và vì sao chiến lược ngữ cảnh thất bại

Đây là những hướng đang được tìm hiểu tích cực. Khi lĩnh vực trưởng thành hơn, các mẫu và thực hành rõ ràng hơn có lẽ sẽ xuất hiện.

## Đo hiệu quả của ngữ cảnh: khung đang hình thành

Cộng đồng đang bắt đầu tìm cách đo hiệu quả của kỹ thuật ngữ cảnh. Chưa có khung chuẩn nào, nhưng một số chỉ số đang được cân nhắc.

### Các khía cạnh có thể đo


#### 1. Hiệu quả đầu vào

- **Tỷ lệ ngữ cảnh trên phản hồi**: cần bao nhiêu ngữ cảnh so với độ dài phản hồi?
- **Mức sử dụng token**: bao nhiêu phần trăm token ngữ cảnh có vẻ ảnh hưởng đến phản hồi?
- **Mức thu gọn**: có thể nén thông tin thô hiệu quả đến đâu?

#### 2. Hiệu năng

- **Ảnh hưởng đến độ trễ**: quản lý ngữ cảnh ảnh hưởng thế nào đến thời gian phản hồi?
- **Tiết kiệm token**: đã dùng token hợp lý chưa?
- **Độ chính xác truy xuất**: thông tin lấy về liên quan đến đâu?
- **Tài nguyên tính toán**: cần những tài nguyên nào?

#### 3. Chất lượng

- **Mức liên quan của phản hồi**: phản hồi trả lời đúng câu hỏi đến đâu?
- **Độ chính xác dữ kiện**: quản lý ngữ cảnh có làm thông tin đúng hơn không?
- **Tính nhất quán**: các câu hỏi tương tự có cho phản hồi nhất quán không?
- **Tỷ lệ bịa đặt**: ngữ cảnh tốt hơn có giảm việc mô hình bịa thông tin không?

#### 4. Trải nghiệm người dùng

- **Tỷ lệ hỏi lại**: người dùng phải hỏi làm rõ bao nhiêu lần?
- **Hoàn thành nhiệm vụ**: người dùng có đạt được mục tiêu không?
- **Mức hài lòng**: người dùng đánh giá trải nghiệm ra sao?

### Các cách đo để thử nghiệm

Khi thử kỹ thuật ngữ cảnh trong MCP, hãy cân nhắc:

1. **So sánh với mốc**: lập mốc bằng cách làm đơn giản trước khi thử cách phức tạp hơn

2. **Thay đổi từng bước**: mỗi lần chỉ đổi một yếu tố để tách riêng tác động của nó

3. **Đánh giá lấy người dùng làm trung tâm**: kết hợp số liệu với nhận xét của người dùng

4. **Phân tích thất bại**: xem các trường hợp chiến lược thất bại để tìm chỗ cải thiện

5. **Đánh giá nhiều chiều**: cân nhắc đánh đổi giữa hiệu quả, chất lượng và trải nghiệm

Cách đo thử nghiệm, nhiều mặt này phù hợp với một lĩnh vực còn mới.

## Lời kết

Kỹ thuật ngữ cảnh là lĩnh vực mới có thể trở thành yếu tố then chốt của ứng dụng MCP. Khi suy nghĩ kỹ về cách thông tin đi qua hệ thống, bạn có thể tạo ra trải nghiệm AI hiệu quả, chính xác và có giá trị hơn.

Các kỹ thuật trong bài là suy nghĩ ban đầu, chưa phải thực hành đã được khẳng định. Lĩnh vực này có thể rõ ràng hơn khi AI phát triển và hiểu biết của chúng ta sâu hơn. Hiện tại, thử nghiệm kết hợp đo lường cẩn thận có vẻ là cách làm hiệu quả nhất.

## Các hướng phát triển có thể có

Kỹ thuật ngữ cảnh còn ở giai đoạn đầu, nhưng một số hướng hứa hẹn đang xuất hiện:

- Các nguyên tắc kỹ thuật ngữ cảnh có thể ảnh hưởng lớn đến hiệu năng mô hình, hiệu quả, trải nghiệm và độ tin cậy
- Cách làm một luồng với ngữ cảnh đầy đủ có thể vượt kiến trúc nhiều tác nhân trong nhiều trường hợp
- Mô hình nén ngữ cảnh chuyên dụng có thể trở thành thành phần chuẩn trong quy trình AI
- Mâu thuẫn giữa ngữ cảnh đầy đủ và giới hạn token có thể thúc đẩy đổi mới trong cách xử lý ngữ cảnh
- Khi mô hình giao tiếp hiệu quả hơn, gần với con người hơn, việc hợp tác thật sự giữa nhiều tác nhân có thể khả thi hơn
- Các triển khai MCP có thể chuẩn hóa những mẫu quản lý ngữ cảnh rút ra từ thử nghiệm hiện nay

Sơ đồ sau minh họa một vòng lặp: khám phá dẫn đến các mẫu mới, kiểm chứng biến chúng thành thực hành ổn định, áp dụng cho bài toán mới, rồi đổi mới đưa trở lại khám phá.

```mermaid
graph TD
    A[Early Explorations] -->|Experimentation| B[Emerging Patterns]
    B -->|Validation| C[Established Practices]
    C -->|Application| D[New Challenges]
    D -->|Innovation| A
    
    style A fill:#AED6F1,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style B fill:#A9DFBF,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style C fill:#F4D03F,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
    style D fill:#F5B7B1,stroke:#000000,stroke-width:2px,color:#000000,font-weight:bold
```

## Tài liệu tham khảo

### Tài liệu MCP chính thức
- [Trang web Model Context Protocol](https://modelcontextprotocol.io/)
- [Đặc tả Model Context Protocol](https://github.com/modelcontextprotocol/modelcontextprotocol)
- [Tài liệu MCP](https://modelcontextprotocol.io/docs)
- [MCP C# SDK](https://github.com/modelcontextprotocol/csharp-sdk)
- [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [MCP Inspector](https://github.com/modelcontextprotocol/inspector) - công cụ kiểm thử MCP server có giao diện

### Bài viết về kỹ thuật ngữ cảnh
- [Don't Build Multi-Agents: Principles of Context Engineering](https://cognition.ai/blog/dont-build-multi-agents) - Walden Yan bàn về các nguyên tắc kỹ thuật ngữ cảnh
- [A Practical Guide to Building Agents](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf) - hướng dẫn thiết kế tác nhân hiệu quả của OpenAI
- [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) - cách phát triển tác nhân của Anthropic

### Nghiên cứu liên quan
- [Dynamic Retrieval Augmentation for Large Language Models](https://arxiv.org/abs/2310.01487) - nghiên cứu về truy xuất động
- [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172) - nghiên cứu quan trọng về cách mô hình xử lý ngữ cảnh dài
- [Hierarchical Text-Conditioned Image Generation with CLIP Latents](https://arxiv.org/abs/2204.06125) - bài báo DALL-E 2, có góc nhìn về cách tổ chức ngữ cảnh
- [Exploring the Role of Context in Large Language Model Architectures](https://aclanthology.org/2023.findings-emnlp.124/) - nghiên cứu gần đây về xử lý ngữ cảnh
- [Multi-Agent Collaboration: A Survey](https://arxiv.org/abs/2304.03442) - nghiên cứu về hệ thống nhiều tác nhân và khó khăn của chúng

### Tài liệu khác
- [Quản lý lịch sử hội thoại và cửa sổ ngữ cảnh](https://learn.microsoft.com/azure/foundry/openai/how-to/chatgpt)
- [GraphRAG: chọn cộng đồng động](https://www.microsoft.com/en-us/research/blog/graphrag-improving-global-search-via-dynamic-community-selection/)
- [Tài liệu Semantic Kernel](https://github.com/microsoft/semantic-kernel)
- [Microsoft Foundry Toolkit cho Visual Studio Code](https://github.com/microsoft/foundry-dev-tools)

## Học tiếp

**Bài trước:** [tích hợp tác nhân Foundry](../mcp-foundry-agent-integration/README.md) ·
**Bài tiếp theo:** [kênh truyền tùy chỉnh cho MCP](../mcp-transport/README.md).
