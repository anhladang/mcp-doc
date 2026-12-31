# Lời giải bài xây dựng MCP server dùng stdio

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Sau [bài học về stdio](../README.md), hãy chọn một trong các lời giải dưới đây. Mỗi lời giải đều nêu rõ môi trường cần chuẩn bị và cách chạy ví dụ.

Với stdio, client trao đổi thông điệp với một tiến trình trên cùng máy qua luồng vào và luồng ra tiêu chuẩn. Nếu bạn triển khai server riêng, hãy dùng Streamable HTTP. MCP đã khuyến cáo ngừng dùng kênh truyền HTTP+SSE cũ.

## Chọn môi trường chạy

- [TypeScript](./typescript/README.md)
- [Python](./python/README.md)
- [.NET](./dotnet/README.md)

Các ví dụ này minh họa cách gọi công cụ qua stdio. Bạn không cần mở cổng HTTP trên máy, nhưng vẫn phải triển khai công cụ an toàn và kiểm tra quyền thực thi. Hãy làm theo hướng dẫn của từng ví dụ để chọn client hỗ trợ phiên bản giao thức mà bài học sử dụng.

## Học tiếp

Tìm hiểu cách kết nối qua [Streamable HTTP](../../06-http-streaming/README.md).
