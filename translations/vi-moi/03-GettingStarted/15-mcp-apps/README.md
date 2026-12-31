# MCP Apps

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** nâng cao, tự chọn. **Thời gian dự kiến:** 60–120 phút, chưa tính thiết lập. **Chuẩn bị:** đã xây dựng và kiểm thử một server trong [lộ trình học chính](../README.md#your-learning-path).

**Lộ trình tự chọn:** tìm hiểu [elicitation qua MRTR](../../05-AdvancedTopics/mcp-protocol-features/README.md) hoặc quay lại [lộ trình học](../README.md#your-learning-path).

MCP Apps cho phép server cung cấp một giao diện tương tác đi kèm kết quả công cụ. Host tương thích có thể hiển thị giao diện đó, nên người dùng thao tác được với kết quả mà bạn không phải xây riêng một trang web.

## Tổng quan

Bài này giới thiệu phần mở rộng MCP Apps và hướng dẫn xây dựng, chạy thử một ứng dụng đơn giản trong host tương thích.

## Mục tiêu bài học

Với ví dụ TypeScript hoàn chỉnh trong `code/typescript/my-app`, chạy `npm ci` rồi `npm test` từ thư mục đó. Bài kiểm thử build giao diện và dùng client của SDK chính thức qua stdio để gọi mọi công cụ và đọc mọi tài nguyên. Các ví dụ dùng SDK tách gói 2.4.0, phần mở rộng MCP Apps 2.0.4 và giao thức `2026-07-28`.

Học xong bài này, bạn có thể:

- Giải thích MCP Apps là gì.
- Biết khi nào nên dùng MCP Apps.
- Xây dựng và tích hợp MCP App của riêng mình.

## MCP Apps hoạt động thế nào

Ý tưởng của MCP Apps là trả về một phản hồi mà về bản chất là một thành phần giao diện để hiển thị. Thành phần này có thể có cả hình ảnh lẫn tương tác, như nút bấm hay ô nhập liệu. Hãy bắt đầu từ phía server. Để tạo một MCP App, bạn cần tạo một công cụ và một tài nguyên ứng dụng. Hai phần này nối với nhau qua resourceUri. Các đoạn mã dưới đây minh họa từng phần. Hãy dùng [ví dụ hoàn chỉnh](./code/typescript/README.md) để có đủ import, phần đăng ký tài nguyên và hướng dẫn khởi động.

Dưới đây là các tệp liên quan và vai trò của từng tệp:

```text
server.ts -- responsible for registering tools and the component as a UI component
src/
  mcp-app.ts -- wiring up event handlers
mcp-app.html -- the user interface
```

Sơ đồ sau mô tả kiến trúc của thành phần giao diện và logic của nó.

```mermaid
flowchart LR
  subgraph Backend[Backend: MCP Server]
    T["Register tools: registerAppTool()"]
    C["Register component resource: registerAppResource()"]
    U[resourceUri]
    T --- U
    C --- U
  end

  subgraph Parent[Parent Web Page]
    H[Host application]
    IFRAME[IFrame container]
    H -->|Inject MCP App UI| IFRAME
  end

  subgraph Frontend[Frontend: MCP App inside IFrame]
    UI["User interface: mcp-app.html"]
    EH["Event handlers: src/mcp-app.ts"]
    UI --> EH
  end

  IFRAME --> UI
  EH -->|Click triggers server tool call| T
  T -->|Tool result data| EH
  EH -->|Send message to parent page| H
```

Tiếp theo, hãy xem trách nhiệm của phần backend và frontend.

### Phần backend

Có hai việc cần làm:

- Đăng ký các công cụ muốn dùng.
- Định nghĩa thành phần giao diện.

**Đăng ký công cụ**

```typescript
registerAppTool(
    server,
    "get-time",
    {
      title: "Get Time",
      description: "Returns the current server time.",
      inputSchema: zod.object({}),
      _meta: { ui: { resourceUri } }, // Links this tool to its UI resource
    },
    async () => {
      const time = new Date().toISOString();
      return { content: [{ type: "text", text: time }] };
    },
  );

```

Đoạn mã trên cung cấp công cụ `get-time`. Công cụ này không nhận đầu vào và trả về thời gian hiện tại. Nếu cần nhận dữ liệu từ người dùng, bạn có thể khai báo `inputSchema`.

**Đăng ký thành phần giao diện**

Trong cùng tệp, đăng ký thêm thành phần giao diện:

```typescript
const resourceUri = "ui://get-time/mcp-app.html";

// Register the resource, which returns the bundled HTML/JavaScript for the UI.
registerAppResource(
  server,
  resourceUri,
  resourceUri,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => {
    const html = await fs.readFile(path.join(DIST_DIR, "mcp-app.html"), "utf-8");

    return {
    contents: [
        { uri: resourceUri, mimeType: RESOURCE_MIME_TYPE, text: html },
    ],
    };
  },
);
```

Chú ý `resourceUri` nối thành phần giao diện với công cụ. Hàm callback nạp tệp giao diện và trả về thành phần đó.

### Phần frontend

Tương tự backend, frontend có hai phần:

- Giao diện viết bằng HTML thuần.
- Mã xử lý sự kiện, như gọi công cụ hoặc gửi thông điệp đến cửa sổ cha.

**Giao diện người dùng**

```html
<!-- mcp-app.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Get Time App</title>
  </head>
  <body>
    <p>
      <strong>Server Time:</strong> <code id="server-time">Loading...</code>
    </p>
    <button id="get-time-btn">Get Server Time</button>
    <script type="module" src="/src/mcp-app.ts"></script>
  </body>
</html>
```

**Gắn sự kiện**

Phần cuối là xác định thành phần nào cần xử lý sự kiện và làm gì khi sự kiện xảy ra:

```typescript
// mcp-app.ts

import { App } from "@modelcontextprotocol/ext-apps";

// Get element references
const serverTimeEl = document.getElementById("server-time")!;
const getTimeBtn = document.getElementById("get-time-btn")!;

// Create app instance
const app = new App({ name: "Get Time App", version: "1.0.0" });

// Handle tool results from the server. Set before `app.connect()` to avoid
// missing the initial tool result.
app.ontoolresult = (result) => {
  const time = result.content?.find((c) => c.type === "text")?.text;
  serverTimeEl.textContent = time ?? "[ERROR]";
};

// Wire up button click
getTimeBtn.addEventListener("click", async () => {
  // `app.callServerTool()` lets the UI request fresh data from the server
  const result = await app.callServerTool({ name: "get-time", arguments: {} });
  const time = result.content?.find((c) => c.type === "text")?.text;
  serverTimeEl.textContent = time ?? "[ERROR]";
});

// Connect to host
app.connect();
```

Đây là mã thông thường để gắn phần tử DOM với sự kiện. Điểm đáng chú ý là `callServerTool`, lời gọi này sẽ gọi một công cụ ở backend.

## Host có và không hỗ trợ MCP Apps

MCP Apps là phần mở rộng tùy chọn, đã ổn định, tên là `io.modelcontextprotocol/ui`. Host hỗ trợ sẽ khai báo phần mở rộng này trong `io.modelcontextprotocol/clientCapabilities` ở mỗi yêu cầu. [Tổng quan về phần mở rộng](https://modelcontextprotocol.io/extensions/overview#graceful-degradation) quy định: nếu phần mở rộng không được khai báo thì coi như không hỗ trợ, và server có công cụ kèm giao diện vẫn nên trả nội dung văn bản có ý nghĩa cho client không hỗ trợ.

| Bước | Host có khai báo `io.modelcontextprotocol/ui` | Host không có phần mở rộng |
| --- | --- | --- |
| Liệt kê công cụ | Đọc `_meta.ui.resourceUri` và có thể nạp trước tài nguyên `ui://`. | Thấy một công cụ bình thường, không dùng siêu dữ liệu giao diện. |
| Gọi công cụ | Hiển thị tài nguyên giao diện, thường trong iframe sandbox có áp dụng `_meta.ui.csp`, và truyền kết quả vào đó. | Chỉ hiện `content` của công cụ, như chuỗi thời gian từ `get-time`. |
| Thao tác tiếp theo | Ứng dụng gọi `callServerTool()` thông qua host. | Mô hình hoặc người dùng gọi công cụ trực tiếp. |
| Server có thể giả định gì | Chỉ biết phần mở rộng đã được khai báo. Host vẫn có thể quyết định không hiển thị. | Không giả định gì về hiển thị. Kết quả văn bản phải tự đầy đủ. |

Mọi công cụ trong ví dụ đều trả kết quả văn bản, nên vẫn dùng được với host không hiển thị được giao diện. [Bài kiểm thử server](../../../../03-GettingStarted/15-mcp-apps/code/typescript/my-app/server.test.mjs) dùng một client SDK thông thường không khai báo phần mở rộng giao diện, gọi mọi công cụ và kiểm tra văn bản trong từng kết quả. Trong thực tế, đừng chỉ đặt thông tin trong giao diện. Cũng đừng coi việc hỗ trợ giao thức `2026-07-28` là hỗ trợ MCP Apps, mà hãy kiểm tra phần mở rộng được khai báo.

## Xử lý dữ liệu người dùng nhập

Đến giờ, chúng ta có một nút bấm gọi công cụ. Hãy thêm ô nhập liệu và gửi đối số cho công cụ. Ví dụ là chức năng hỏi đáp (FAQ), hoạt động như sau:

- Có một nút và một ô để người dùng gõ từ khóa, ví dụ "Shipping". Khi nhấn, công cụ ở backend tìm trong dữ liệu FAQ.
- Có một công cụ thực hiện việc tìm kiếm đó.

Trước hết, thêm phần backend:

```typescript
const faq: { [key: string]: string } = {
    "shipping": "Our standard shipping time is 3-5 business days.",
    "return policy": "You can return any item within 30 days of purchase.",
    "warranty": "All products come with a 1-year warranty covering manufacturing defects.",
  }

const faqResourceUri = "ui://get-faq/mcp-faq.html";

registerAppTool(
    server,
    "get-faq",
    {
      title: "Search FAQ",
      description: "Searches the FAQ for relevant answers.",
      inputSchema: zod.object({
        query: zod.string().default("shipping"),
      }),
      _meta: { ui: { resourceUri: faqResourceUri } }, // Links this tool to its UI resource
    },
    async ({ query }) => {
      const answer: string = faq[query.toLowerCase()] || "Sorry, I don't have an answer for that.";
      return { content: [{ type: "text", text: answer }] };
    },
  );
```

Ở đây, `inputSchema` nhận một lược đồ `zod`:

```typescript
inputSchema: zod.object({
  query: zod.string().default("shipping"),
})
```

Lược đồ này khai báo tham số đầu vào `query`, không bắt buộc, giá trị mặc định là "shipping".

Tiếp theo, tạo giao diện trong *mcp-app.html*:

```html
<div class="faq">
    <h1>FAQ response</h1>
    <p>FAQ Response: <code id="faq-response">Loading...</code></p>
    <label for="faq-query">FAQ query</label>
    <input type="text" id="faq-query" placeholder="Enter FAQ query" />
    <button id="get-faq-btn">Get FAQ Response</button>
  </div>
```

Nhãn hiển thị cho biết ô nhập dùng để làm gì. Sau đó gắn sự kiện trong *mcp-app.ts*:

```typescript
const getFaqBtn = document.getElementById("get-faq-btn")!;
const faqQueryInput = document.getElementById("faq-query") as HTMLInputElement;
const faqResponseEl = document.getElementById("faq-response")!;

getFaqBtn.addEventListener("click", async () => {
  const query = faqQueryInput.value;
  const result = await app.callServerTool({ name: "get-faq", arguments: { query } });
  const faq = result.content?.find((c) => c.type === "text")?.text;
  faqResponseEl.textContent = faq ?? "[ERROR]";
});
```

Trong đoạn mã trên, chúng ta:

- Lấy tham chiếu đến các phần tử tương tác.
- Khi nhấn nút, đọc giá trị ô nhập rồi gọi `app.callServerTool()` với `name` và `arguments`, trong đó truyền giá trị cho `query`.

Thực chất, `callServerTool` gửi một thông điệp đến cửa sổ cha, và cửa sổ đó gọi MCP server.

### Chạy thử

Khi chạy, bạn sẽ thấy giao diện như dưới đây. Ảnh chỉ để minh họa, giao diện của từng host có thể khác.

![Ô nhập câu hỏi FAQ với phản hồi đang tải và nút Get FAQ Response](../../../../03-GettingStarted/15-mcp-apps/assets/faq.png)

Và khi nhập "warranty":

![Câu hỏi về bảo hành hiển thị phản hồi bảo hành một năm và giờ của server](../../../../03-GettingStarted/15-mcp-apps/assets/faq-input.png)

Để chạy mã này, xem [phần mã nguồn](./code/README.md).

## Thử trong Visual Studio Code

Khi server ví dụ đang chạy, chọn **Copilot** làm đích của phiên trong VS Code. Chạy **MCP: Add Server**, chọn **HTTP** và nhập `http://127.0.0.1:3001/mcp`. Đặt tên server rồi chọn **Global** > **Copilot Global**. Xem kỹ các câu hỏi về độ tin cậy trước khi chấp nhận. Xem [tài liệu cấu hình](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) để biết các nơi lưu cấu hình khác.

Yêu cầu host dùng `get-faq` và xem chi tiết lời gọi công cụ. Lựa chọn của mô hình và giao diện host có thể khác nhau:

![VS Code hỏi quyền chạy công cụ Search FAQ.](../../../../03-GettingStarted/15-mcp-apps/assets/vscode-run.png)

Ví dụ, host có thể hiển thị giao diện FAQ:

![Giao diện FAQ trong VS Code hiển thị phản hồi về bảo hành.](../../../../03-GettingStarted/15-mcp-apps/assets/vscode-ui.png)
<a id="assignment"></a>


## Bài tập về nhà

Tạo trò chơi oẳn tù tì gồm:

Giao diện:

- danh sách thả xuống chứa các lựa chọn
- nút gửi lựa chọn
- nhãn cho biết ai chọn gì và ai thắng

Server:

- có công cụ oẳn tù tì nhận "choice" làm đầu vào, tạo lựa chọn của máy và xác định người thắng

## Lời giải

[Lời giải](./assignment/README.md)

## Tóm tắt

MCP Apps cho phép server cung cấp giao diện cùng với dữ liệu. Host có thể hiển thị giao diện trong iframe và chuyển tiếp thông điệp đến server. Các thư viện cho JavaScript và React giúp quản lý việc trao đổi này.

## Những điểm cần nhớ

- MCP Apps là chuẩn mới, hữu ích khi bạn muốn cung cấp cả dữ liệu lẫn giao diện.
- Host có thể cách ly giao diện ứng dụng trong iframe. Chỉ cách ly thôi không thay thế việc xem xét ứng dụng, quyền của nó và các biện pháp bảo mật của host.

## Tự kiểm tra

Đặt ứng dụng trong iframe có đủ để tin tưởng nó không? Không. Cần xem xét cả ứng dụng, quyền, cách xử lý thông điệp và biện pháp bảo mật của host.

## Học tiếp

Quay lại [lộ trình học](../README.md#your-learning-path).
