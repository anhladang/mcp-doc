# Triển khai MCP server

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian dự kiến:** 60–120 phút, chưa tính thiết lập và tạo tài nguyên. **Chuẩn bị:** học xong [bài Kiểm thử](../08-testing/README.md) và phần bảo mật trong [lộ trình học](../README.md#your-learning-path).

**Lộ trình:** [Bài trước: Kiểm thử](../08-testing/README.md) |
[Bài tiếp theo: Triển khai thực tế](../../04-PracticalImplementation/README.md).

Hãy đóng gói một MCP server theo phiên bản hiện hành trước khi chọn nền tảng để chạy. Chỉ nâng cấp gói là chưa đủ: client khi triển khai phải dùng discovery theo giao thức mới, gửi siêu dữ liệu yêu cầu và header định tuyến HTTP trong mọi lời gọi.

## Mục tiêu bài học

- Chọn giữa tiến trình con trên máy và dịch vụ qua mạng.
- Đóng gói một server có sẵn trong kho mã vào container.
- Xác định các biện pháp phân quyền và kiểm soát mạng cần có trước khi đưa lên đám mây.

## Tiến trình con trên máy

Host dùng stdio tự khởi động server. Build [server TypeScript đầu tiên](../01-first-server/solution/typescript/README.md) bằng Node.js 26.14.0 LTS. Chạy các lệnh sau từ `03-GettingStarted/01-first-server/solution/typescript`:

```sh
npm ci
npm run build
```

Cấu hình host chạy `node` với đường dẫn tuyệt đối đến `build/index.js`. Dùng host hỗ trợ `2026-07-28`. Client tự viết phải cố định phiên bản đó. Đừng ghi thông tin chẩn đoán lúc khởi động ra stdout.

## Container HTTP trên máy

Dùng [máy tính Java](../samples/java/calculator/README.md) có sẵn trong kho mã. Ví dụ này theo giao thức MCP mới, không phải một server thời tiết kiểu cũ không liên quan. Dockerfile của nó build trên Java 25 với Maven 3.9.16.

Từ `03-GettingStarted/samples/java/calculator`, chạy:

```sh
docker build -t mcp-calculator .
docker run --rm -p 127.0.0.1:8080:8080 mcp-calculator --server.address=0.0.0.0
```

Tham số ghi đè địa chỉ cho phép dịch vụ nhận lưu lượng **bên trong container**. Cổng trên máy chủ vẫn chỉ mở cho loopback. Đừng đổi cổng này sang `0.0.0.0` hay đưa lên internet, vì máy tính này không phải dịch vụ từ xa có xác thực.

Kết nối Inspector 2.18.0:

```sh
npx @modelcontextprotocol/inspector@2.18.0 --cli http://127.0.0.1:8080/mcp --transport http --protocol-era modern --method tools/list
```

Streamable HTTP theo giao thức mới dùng các lệnh POST độc lập, không dùng `/sse`, `initialize`, session ID hay luồng thông báo GET riêng. SDK tự đặt `MCP-Protocol-Version`, `Mcp-Method` và, với thao tác có tên, `Mcp-Name` khớp với nội dung JSON-RPC.

## Triển khai lên đám mây

Dịch vụ container, Kubernetes và các nền tảng serverless phù hợp đều chạy được cùng giao thức này. Trước khi mở ví dụ này ra bên ngoài, hãy triển khai và kiểm chứng:

1. HTTPS và phân quyền theo [yêu cầu phân quyền hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).
1. Chính sách Host và Origin đáng tin cậy, khớp chính xác với endpoint đã triển khai.
1. Lưu trữ thông tin bí mật, kiểm tra audience của token và phân quyền cho từng thao tác.
1. Giới hạn yêu cầu, hủy, thời gian chờ, kiểm tra tình trạng và nhật ký qua stderr hoặc hệ thống đo lường.
1. Nơi lưu trữ bền vững dùng chung cho mã tham chiếu trạng thái của ứng dụng khi cần, kèm ràng buộc với bên gọi, thời hạn và phân quyền từng thao tác.

Đừng dùng phiên ở tầng giao thức làm danh tính hay căn cứ phân quyền. Cấu hình client theo endpoint `/mcp` đã triển khai, rồi kiểm tra discovery, mọi công cụ được cung cấp, việc từ chối header định tuyến sai và lỗi phiên bản không được hỗ trợ `-32022`.

**Giới hạn của việc kiểm chứng:** kiểm thử giao thức Java trên máy không cần tài nguyên đám mây. Bạn vẫn phải tự kiểm tra việc build Docker image, tạo tài nguyên trên nền tảng, truy cập công khai và phân quyền thật trên đám mây. Bài này không triển khai lên đám mây và không tạo tài nguyên tính phí.

## Xử lý sự cố

Nếu container không khởi động, xem thông báo của Docker và kiểm tra cổng 8080 có đang bị dùng không. Nếu Inspector không kết nối được, kiểm tra container đang chạy và cổng trên máy đang gắn với loopback.

## Tự kiểm tra

1. Vì sao ví dụ container gắn cổng máy chủ với `127.0.0.1`?
2. Phiên ở tầng giao thức MCP có phải cơ chế xác thực không?

Gắn với loopback giới hạn truy cập từ máy khác. Phiên ở tầng giao thức không phải cơ chế xác thực. Thay vào đó, hãy phân quyền cho từng thao tác.

## Tóm tắt

Chạy server trên máy với phạm vi truy cập hạn chế, và kiểm chứng kênh truyền cùng biện pháp phân quyền trước khi cho truy cập từ xa.

## Tài liệu tham khảo

- [Tổng quan Azure Container Apps](https://learn.microsoft.com/azure/container-apps/overview)
- [Yêu cầu của kênh truyền MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [Thực hành bảo mật MCP tốt nhất](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices)

## Học tiếp

Tiếp tục với [triển khai thực tế](../../04-PracticalImplementation/README.md). Muốn tìm hiểu sâu hơn, xem [các chủ đề server nâng cao](../10-advanced/README.md).
