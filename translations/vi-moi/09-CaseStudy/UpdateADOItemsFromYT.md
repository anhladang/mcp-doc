# Nghiên cứu tình huống: cập nhật work item Azure DevOps từ dữ liệu YouTube với MCP

> **Lưu ý:** Đã có các công cụ và báo cáo trực tuyến tự động cập nhật Azure DevOps bằng dữ liệu từ các nền tảng như YouTube. Tình huống dưới đây chỉ là ví dụ minh họa cách dùng công cụ MCP cho việc tự động hóa và tích hợp.

## Tổng quan

Tình huống này là một ví dụ về cách dùng Model Context Protocol (MCP) và các công cụ của nó để tự động cập nhật work item Azure DevOps (ADO) bằng thông tin từ nền tảng trực tuyến như YouTube. Đây chỉ là một minh họa cho khả năng rộng hơn của các công cụ này, có thể điều chỉnh cho nhiều nhu cầu tự động hóa tương tự.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian:** 20–40 phút, chưa tính thiết lập và tạo tài nguyên. Học xong [tình huống tài liệu](./docs-mcp/README.md) và ôn lại [bảo mật MCP](../02-Security/README.md). Bài tập dưới đây là thiết kế trên giấy: không cần tài khoản hay chỉnh sửa gì. Work item là một bản ghi Azure DevOps, và số revision của nó cho biết phiên bản bạn đã đọc.

## Mục tiêu bài học

- Theo dõi dữ liệu từ work item qua công cụ trình duyệt rồi quay lại thành đề xuất chỉnh sửa.
- Giải thích vì sao phê duyệt và kiểm tra revision quan trọng với thao tác ghi.

Trong ví dụ, một Advocate theo dõi các buổi chia sẻ trực tuyến bằng work item ADO, mỗi mục có URL video YouTube. Nhờ công cụ MCP, người này có thể giữ work item luôn có số liệu video mới nhất, như lượt xem, theo cách tự động và lặp lại được. Cách làm này áp dụng được cho các trường hợp khác cần đưa thông tin trực tuyến vào ADO hoặc hệ thống khác.

## Tình huống

Một Advocate chịu trách nhiệm theo dõi tác động của các buổi chia sẻ trực tuyến và hoạt động cộng đồng. Mỗi buổi được ghi thành một work item ADO trong dự án 'DevRel', có trường chứa URL video YouTube. Để báo cáo đúng mức tiếp cận, Advocate cần cập nhật work item với lượt xem hiện tại và ngày lấy thông tin.

## Công cụ sử dụng

Đây là quy trình khái niệm với dịch vụ bên ngoài, không phải ví dụ chạy được. Việc các công cụ này hỗ trợ phiên bản giao thức mục tiêu chưa được kiểm chứng ở đây. Hãy làm theo hướng dẫn thiết lập của chúng và kiểm tra tính tương thích trước khi kết nối.

- [Azure DevOps MCP](https://github.com/microsoft/azure-devops-mcp): cho phép đọc và cập nhật work item ADO bằng chương trình qua MCP.
- [Playwright MCP](https://github.com/microsoft/playwright-mcp): tự động hóa thao tác trình duyệt để lấy dữ liệu từ trang web, như số liệu video YouTube.

## Quy trình từng bước

1. **Xác định work item ADO**: Bắt đầu với ID work item (ví dụ 1234) trong dự án 'DevRel'.
2. **Lấy URL YouTube**: Dùng công cụ Azure DevOps MCP để lấy URL YouTube từ work item.
3. **Lấy lượt xem**: Dùng công cụ Playwright MCP để mở URL YouTube và lấy lượt xem hiện tại.
4. **Xem lại và cập nhật work item ADO**: Hiện lượt xem lấy được, URL nguồn, thời điểm lấy và thay đổi đề xuất để phê duyệt trước khi ghi qua công cụ Azure DevOps. Giữ nguyên nội dung không liên quan của work item và dùng kiểm tra revision của API để không ghi đè chỉnh sửa đồng thời. Nếu không đọc được lượt xem một cách tin cậy, hãy báo là không có thay vì bịa số hay ghi số 0.

## Prompt mẫu

```text
- Work with the ADO Item ID: 1234
- The project is '2025-Awesome'
- Get the YouTube URL for the ADO item
- Use Playwright to get the current views from the YouTube video
- Show the source URL, view count, timestamp, and proposed change for my approval
- Update only after approval, preserving unrelated fields and checking the item revision
```

## Sơ đồ Mermaid

```mermaid
flowchart TD
    A[Start: Advocate identifies ADO Item ID] --> B[Get YouTube URL from ADO Item using Azure DevOps MCP]
    B --> C[Extract current video views using Playwright MCP]
    C --> R[Review source, count, timestamp, and proposed field change]
    R --> P{Human approves?}
    P -- Yes --> D[Update only the approved field with a revision check]
    P -- No --> E[End without changes]
    D --> E
```

## Triển khai kỹ thuật

- **Điều phối**: Ứng dụng host hoặc tác nhân phối hợp các MCP client riêng cho Azure DevOps và Playwright. MCP cho phép dùng công cụ của từng server; bản thân nó không lên lịch quy trình hay biến một server thành bộ điều phối.
- **Ranh giới tin cậy**: Coi trang web và nội dung work item là dữ liệu không đáng tin, không phải chỉ dẫn. Giới hạn trình duyệt chỉ mở nguồn video công khai dự kiến, và chỉ cấp quyền work item cần cho chỉnh sửa đã duyệt.
- **Tự động hóa**: Quy trình có thể chạy thủ công hoặc theo lịch để giữ work item ADO luôn cập nhật.
- **Khả năng mở rộng**: Cùng mẫu này dùng được để cập nhật work item ADO với số liệu khác (ví dụ lượt thích, bình luận) hoặc từ nền tảng khác.

## Thực hành và tự kiểm tra

Không cần kết nối dịch vụ nào, hãy viết đề xuất cập nhật cho mục `1234`: gồm URL nguồn, lượt xem quan sát được, thời điểm lấy và revision của work item. Dùng số liệu bịa và ghi rõ như vậy. Nếu thiếu lượt xem, đề xuất phải ghi "không có" và không cập nhật gì. Nếu revision đã đổi sau khi đọc, hãy đọc lại và xin phê duyệt cho đề xuất đã sửa. Khi triển khai thật (tự chọn), hãy xác nhận công cụ được chọn có kiểm tra revision trước khi cho phép ghi; nếu không, đừng tiếp tục cập nhật khi chưa có bảo vệ.

## Tóm tắt

- **Hiệu quả**: Giảm việc làm tay cho Advocate nhờ tự động lấy và cập nhật số liệu video.
- **Mục tiêu về độ chính xác**: Ghi lượt xem quan sát được và thời điểm lấy, thay vì khẳng định đó là số liệu trực tiếp chính xác. Bố cục trang thay đổi, số bị viết gọn và nội dung không truy cập được có thể khiến việc lấy thất bại; ưu tiên API dữ liệu có cấu trúc được phép dùng nếu có.
- **Tính lặp lại**: Tạo quy trình dùng lại được cho các tình huống tương tự với nguồn dữ liệu hoặc số liệu khác.

## Tài liệu tham khảo

- [Azure DevOps MCP](https://github.com/microsoft/azure-devops-mcp)
- [Playwright MCP](https://github.com/microsoft/playwright-mcp)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io/)

## Học tiếp

- Tình huống tự chọn trước: [Tác nhân du lịch](./travelagentsample.md)
- Tình huống tự chọn tiếp theo: [API Management](./apimsample.md)
- Quay lại: [Tổng quan các tình huống](./README.md)
