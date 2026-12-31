# Kiểm tra giao thức cho JavaScript và TypeScript

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

## Bạn sẽ học được gì

Đây là tài liệu tham khảo tự chọn, trình độ trung cấp, dùng cùng bài [Kiểm thử và gỡ lỗi](../../08-testing/README.md). Thời gian đã nằm trong 45–90 phút dự kiến của bài đó, chưa tính thiết lập. Bạn sẽ chạy kiểm thử của từng ví dụ, rồi kiểm tra server có trả lời đúng cho một MCP client thật không.

## Chuẩn bị

Học xong [server đầu tiên bằng TypeScript](../../01-first-server/solution/typescript/README.md). Để ôn lại công cụ, tài nguyên và prompt, xem [Khái niệm cốt lõi](../../../01-CoreConcepts/README.md). Dùng Node.js 26.14.0 LTS và npm. Các lệnh dưới đây dùng Bash (Git Bash trên Windows) từ thư mục gốc của kho mã. Đọc [module 02](../../../02-Security/README.md) trước khi làm việc với các ví dụ xác thực. Kiểm thử không cần thông tin xác thực thật.

## Các kiểm tra hoạt động thế nào

Mỗi ví dụ có gói phụ thuộc riêng. Chương trình dùng chung import SDK 2.4.0 từ ví dụ server đầu tiên thay vì cài thêm bản khác. Node adapter là 2.1.2, các ví dụ dùng phần mở rộng MCP Apps cố định ở 2.0.4.

## Bước 1: Cài đặt và build

Cài đúng các gói trong từng lockfile trước khi build. Chương trình khởi động ở thư mục cha của [MCP Apps](../../15-mcp-apps/README.md) cũng build `my-app`, nên cả hai cần được cài gói trước. Chạy khối sau trong Bash:

```bash
(
set -e
cd 03-GettingStarted
projects=(
01-first-server/solution/typescript
02-client/solution/typescript
03-llm-client/solution/typescript
05-stdio-server/solution/typescript
10-advanced/code/typescript
11-simple-auth/code/basic/typescript
11-simple-auth/code/jwt-lab/typescript
11-simple-auth/solution/typescript
15-mcp-apps/assignment/typescript/my-app
15-mcp-apps/code/typescript
15-mcp-apps/code/typescript/my-app
15-mcp-apps/ext-apps/examples/basic-host
samples/javascript
samples/typescript
)
for project in "${projects[@]}"; do
  npm --prefix "$project" ci
done
for project in "${projects[@]}"; do
  if [ "$project" = samples/javascript ]; then
    node --check "$project/index.js"
  else
    npm --prefix "$project" run build
  fi
done
)
```

## Bước 2: Kiểm thử từng ví dụ

Chạy kiểm thử riêng của các ví dụ từ thư mục gốc:

```bash
(
set -e
cd 03-GettingStarted
projects=(
03-llm-client/solution/typescript
10-advanced/code/typescript
11-simple-auth/solution/typescript
15-mcp-apps/code/typescript/my-app
15-mcp-apps/ext-apps/examples/basic-host
samples/javascript
samples/typescript
)
for project in "${projects[@]}"; do
  npm --prefix "$project" test
done
)
```

## Bước 3: Kiểm thử các server cùng nhau

Chạy bộ kiểm thử giao thức dùng chung một lần, từ thư mục gốc:

```sh
node --test 03-GettingStarted/tests/javascript/protocol.test.mjs
```

Phần tổng kết của Node phải có 0 lỗi. Nếu báo thiếu gói SDK hoặc `build/index.js`, xem lỗi nêu ví dụ nào. Chạy xong cả hai vòng lặp ở bước 1 rồi mới chạy lại bước 3.

Chương trình khởi động chín server dùng luồng vào và ra tiêu chuẩn (stdio), ba đích HTTP và một host thử nghiệm cho MCP Apps. Các client dùng phiên bản `2026-07-28` và không lùi về phiên bản cũ. Chúng tìm hiểu tính năng, liệt kê và gọi công cụ, đọc tài nguyên, template và prompt nếu có. Các kiểm tra khác xem trực tiếp thông điệp: ví dụ phiên bản không được hỗ trợ trả `-32022`, tài nguyên không tồn tại trả `-32602`.

Cùng bộ kiểm thử còn chuyển mã và chạy chính tệp độc lập `02-client/client_example_typescript.ts`, bên cạnh client cơ bản đã build.

Kiểm tra HTTP bao gồm header định tuyến, kiểm tra Host và Origin trên máy, lỗi xác thực và các kiểm tra token trong bài [Xác thực đơn giản](../../11-simple-auth/README.md): scope, người dùng, issuer, audience và thời hạn. Chúng cũng xác nhận không có header phiên của giao thức và không có luồng GET riêng. Bài JWT dùng tên tệp được cung cấp rõ ràng, không dùng trạng thái kết nối. Bài thực hành JWT độc lập là bài ký token, không phải MCP server.

Kiểm thử client dùng mô hình giả lập nhà cung cấp nhưng chạy MCP server thật. Không cần thông tin xác thực đám mây, triển khai hay dịch vụ tính phí. Hiển thị trong trình duyệt, gọi nhà cung cấp thật, tích hợp trình soạn thảo ngoài và triển khai container/đám mây cần được kiểm chứng riêng.

## Inspector

Dùng Inspector 2.18.0 với `--protocol-era modern`. Nếu registry trả 404 cho phiên bản này, hãy build [bản phát hành chính thức](https://github.com/modelcontextprotocol/inspector/releases/tag/2.18.0) thay vì dùng gói cũ hơn. Kiểm thử SDK không phải là chạy Inspector.

Inspector đơn giản hóa kết quả nó hiển thị. Kiểm thử dùng chung còn kiểm tra các trường trong thông điệp giao thức gốc.

## Tự kiểm tra

Kiểm thử client dùng mô hình đạt có nghĩa là nhà cung cấp thật đã được cấu hình không? Không. Phản hồi của mô hình là giả lập, nhưng client vẫn gọi một MCP server thật trên máy.

## Tóm tắt và bước tiếp theo

Kiểm thử riêng kiểm tra từng ví dụ. Bộ dùng chung kiểm tra thông điệp client và server trao đổi. Quay lại [Kiểm thử và gỡ lỗi](../../08-testing/README.md) để lên kế hoạch kiểm thử của bạn.
