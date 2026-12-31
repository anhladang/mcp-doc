# Chạy ví dụ MCP App

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Chạy một MCP server trên máy, cung cấp giao diện tương tác cho host tương thích.

## Bạn sẽ học được gì

Khởi động server, kết nối host và xem kết quả công cụ cùng giao diện của nó.

## Chuẩn bị

Học xong [bài MCP Apps](../../README.md), dùng Node.js 26.14.0 LTS và một bản sao đầy đủ của kho mã. Bạn cần VS Code có Copilot, hoặc host cơ bản đi kèm và một trình duyệt.

## Cài đặt

1. Vào thư mục *my-app*
1. Chạy `npm ci` để cài các gói phụ thuộc của frontend và backend theo lockfile.

Build phần khai báo của backend và giao diện frontend trước khi khởi động server:

```sh
npm run build
```

Bước build kiểm tra kiểu của backend và ghi gói giao diện vào `dist/mcp-app.html`. Tệp được tạo ra không commit. Chạy `npm test` để build lại và thử server mà không cần host có giao diện.

## Chạy backend

`npm start` chạy hai tiến trình: Vite build lại giao diện (`mcp-app.html`) mỗi khi có thay đổi, và `tsx` chạy server (`main.ts`). Script này cũng chạy được trên Windows.

Ứng dụng có hai phần: backend và host.

Khởi động backend:

```sh
npm start
```

Backend chạy tại `http://127.0.0.1:3001/mcp`. Nó cung cấp `get-time`, `get-faq`, `play-rps`, `get-app-info`, `simple-click` và một công cụ của ứng dụng tên là `ping` (không phải phương thức ping đã bị loại khỏi giao thức). Trừ `ping`, tất cả đều liên kết đến một tài nguyên giao diện (`ui://...`) để host hiển thị.

Ví dụ chỉ chạy trên loopback và chấp nhận nguồn trình duyệt `http://127.0.0.1:8080` và `http://localhost:8080`. Đừng công khai cổng được chuyển tiếp. Triển khai từ xa cần khai báo rõ Host/Origin đáng tin cậy, HTTPS và xác thực. Việc triển khai không nằm trong bài này.

## Cách 1: Thử ứng dụng trong Visual Studio Code

Khi backend đang chạy, chọn **Copilot** làm đích của phiên trong VS Code. Chạy **MCP: Add Server**, chọn **HTTP** và nhập `http://127.0.0.1:3001/mcp`. Đặt tên server, chọn **Global** > **Copilot Global** và xem kỹ các câu hỏi về độ tin cậy.

Yêu cầu Copilot dùng công cụ `get-faq` của server và xem kết quả. Host hỗ trợ MCP Apps có thể hiển thị giao diện đi kèm, như ví dụ VS Code cũ sau:

![Giao diện FAQ hiển thị phản hồi về bảo hành và một ô nhập câu hỏi.](../../../../../../03-GettingStarted/15-mcp-apps/assets/vscode-ui.png)

## Cách 2: Thử ứng dụng với một host

Bài này có sẵn một bản sao host cơ bản từ <https://github.com/modelcontextprotocol/ext-apps>, đặt tại [*ext-apps/examples/basic-host*](../../ext-apps/examples/basic-host/README.md). Nó cài và build độc lập, nên bạn không cần tải kho mã gốc. Kho mã đó có thêm host khác nếu bạn muốn thử.

Giữ backend ở bước trước chạy, rồi trong một terminal khác:

1. Vào thư mục *03-GettingStarted/15-mcp-apps/ext-apps/examples/basic-host*.

1. Cài gói phụ thuộc:

    ```sh
    npm ci
    ```

1. Build và khởi động host:

    ```sh
    npm start
    ```

    Host chạy tại `http://localhost:8080` (phần sandbox ở cổng 8081). Mở trong trình duyệt, nó sẽ kết nối đến backend tại `http://127.0.0.1:3001/mcp`. Host hiển thị ô chọn server và công cụ:

    ![Host cơ bản đang chọn get-time, có nút Call Tool.](../../../../../../03-GettingStarted/15-mcp-apps/assets/mcp-app.png)

Host đi kèm cố định `2026-07-28` và không thử lại bằng kênh SSE cũ. Dùng Node.js 26.14.0 LTS và một MCP Apps host hỗ trợ phiên bản giao thức này.

## Chạy thử ứng dụng

Hãy thử như sau:

- Chọn `get-time` rồi nhấn **Call Tool**. Thời gian trả về thay đổi theo từng lần:

    ![Kết quả công cụ hiển thị thời gian và dấu hiệu giao diện đang tải.](../../../../../../03-GettingStarted/15-mcp-apps/assets/tool-result.png)

Kiểm tra kết quả công cụ và giao diện hiển thị trước khi tiếp tục.

## Xử lý sự cố

Nếu host không kết nối được, kiểm tra backend còn chạy tại `http://127.0.0.1:3001/mcp` không. Nếu giao diện không hiện, kiểm tra host có hỗ trợ MCP Apps không và xem kết quả công cụ.

## Tự kiểm tra

Ví dụ này có xác thực dùng được cho hệ thống thật không? Không. Nó chỉ chạy trên loopback và cần thêm biện pháp bảo vệ trước khi triển khai từ xa.

## Tóm tắt

MCP Apps host có thể hiển thị tài nguyên giao diện gắn với một công cụ.

## Học tiếp

Xem [host cơ bản](../../ext-apps/examples/basic-host/README.md) để biết nó hiển thị giao diện ứng dụng như thế nào.
