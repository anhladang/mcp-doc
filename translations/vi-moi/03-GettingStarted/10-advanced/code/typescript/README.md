# Hàm xử lý công cụ mức thấp

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Chạy một server trên máy có danh mục công cụ với kiểu dữ liệu rõ ràng và hàm xử lý yêu cầu mức thấp.

## Bạn sẽ học được gì

Liệt kê công cụ và kiểm tra đối số trước khi gọi hàm xử lý.

## Chuẩn bị

Dùng Node.js 26.14.0 LTS và SDK tách gói 2.4.0. Ví dụ giữ một danh mục công cụ có kiểu và gắn hàm xử lý mức thấp cho `tools/list` và `tools/call` qua `McpServer.server`. Zod kiểm tra đối số trước khi callback chạy, còn SDK thêm cấu trúc yêu cầu và phản hồi theo giao thức mới. Hãy xem [bài server nâng cao](../../README.md) trước.

## Cài đặt, build và chạy

Từ thư mục này:

```sh
npm ci
npm run build
npm start
```

Server ghi thông tin khởi động ra stderr và chờ JSON-RPC trên stdin. stdout không có gì không phải là lỗi. Dừng bằng **Ctrl+C**.

## Kiểm thử

```sh
npm test
```

Bài kiểm thử build ví dụ, kiểm tra các callback tính toán và JSON Schema, rồi gọi cả hai công cụ qua client của SDK chính thức đã cố định ở `2026-07-28`.

Với Inspector 2.18.0:

```sh
npx @modelcontextprotocol/inspector@2.18.0 --cli node build/app.js \
  --protocol-era modern --method tools/list
npx @modelcontextprotocol/inspector@2.18.0 --cli node build/app.js \
  --protocol-era modern --method tools/call --tool-name add --tool-arg a=1 b=2
```

Danh sách có `add` và `subtract`, mỗi công cụ yêu cầu hai số `a` và `b`. Lời gọi trả về kết quả văn bản chứa đáp án `3` của callback. Kết quả công cụ có kèm cả đối số đã gửi, nên hãy dùng giá trị không nhạy cảm khi thử.

Dùng `--tool-name add2` để thử công cụ không tồn tại, hoặc `--tool-arg a=1 c=2` để bỏ thiếu `b` bắt buộc. Inspector có thể từ chối tên lạ trước khi gửi, còn lời gọi trực tiếp sẽ nhận kết quả `isError: true` từ server. Đối số không hợp lệ trả về lỗi công cụ kèm chẩn đoán của Zod, không phải kết quả tính toán.

Xem [bộ kiểm thử giao thức dùng chung](../../../tests/javascript/README.md) để kiểm tra nội dung trao đổi thô và để có Inspector từ mã nguồn chính thức khi registry không có đúng phiên bản.

## Xử lý sự cố

Nếu một lệnh không tìm thấy tệp đã build hoặc gói, chạy `npm ci` và `npm run build` trong thư mục này rồi thử lại.

## Tự kiểm tra

Điều gì xảy ra khi bên gọi thiếu một đối số bắt buộc? Bộ kiểm tra báo lỗi công cụ thay vì trả về kết quả tính toán.

## Tóm tắt

Danh mục mô tả các công cụ và kiểm tra đối số trước khi chạy.

## Học tiếp

Quay lại [bài server nâng cao](../../README.md).
