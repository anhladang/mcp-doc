# Nghiên cứu tình huống: đưa REST API trong API Management ra thành MCP server

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian:** 20–40 phút, chưa tính tạo tài khoản và tài nguyên đám mây. Trước tiên hãy học xong [tình huống tài liệu](./docs-mcp/README.md) và ôn lại [bảo mật](../02-Security/README.md). Bài tập miễn phí bên dưới chỉ cần tình huống ví dụ; phần hướng dẫn trên cổng quản trị (tự chọn) cần subscription Azure, một API Management instance, một REST API đã nhập, VS Code và quyền dùng Copilot. Tài nguyên Azure có thể phát sinh phí.

Endpoint của API là địa chỉ của một thao tác. Gateway đứng trước API và áp dụng các quy tắc đã cấu hình cho yêu cầu. JSON Web Token (JWT) có thể mang các claim dùng để phân quyền; giới hạn tần suất chặn số yêu cầu trong một khoảng thời gian.

## Mục tiêu bài học

- Giải thích cách một thao tác API trở thành công cụ MCP qua gateway.
- Chọn một thao tác chỉ đọc và xác định nhu cầu về quyền và giới hạn tần suất của nó.

Azure API Management đặt một gateway trước các API. Tùy cấu hình, nó có thể kiểm tra thông tin xác thực, giới hạn tần suất và định tuyến yêu cầu đến endpoint phía sau. Nó còn có [các khả năng AI gateway](https://learn.microsoft.com/en-us/azure/api-management/genai-gateway-capabilities).

## Vì sao dùng MCP cùng Azure API Management?

Công cụ MCP có thể dùng một thao tác API có sẵn. API Management cung cấp các thao tác được chọn qua một MCP server, đồng thời áp dụng chính sách gateway bạn cấu hình.

## Tổng quan

Tình huống này tìm hiểu cách đưa các thao tác API được chọn ra thành công cụ MCP.

Quy trình tự chọn trên cổng quản trị theo [hướng dẫn của API Management](https://learn.microsoft.com/en-us/azure/api-management/export-rest-mcp-server). Phải kiểm thử riêng xem bản triển khai của bạn có hỗ trợ phiên bản mục tiêu không. Để kiểm chứng endpoint Streamable HTTP hỗ trợ MCP 2026-07-28, dùng SDK client chỉ chấp nhận giao thức mới để gửi `server/discover`, xem `supportedVersions`, rồi thử `tools/list` và một `tools/call` chỉ đọc. [Client tài liệu](./docs-mcp/solution/python/README.md) minh họa ranh giới discovery đó; bản triển khai APIM còn cần thiết lập xác thực riêng.

## Tính năng chính

- Chọn thao tác nào được đưa ra thành công cụ.
- Cấu hình chính sách, như giới hạn tần suất, cho các thao tác đó.

## Thực hành không cần triển khai

Hãy hình dung một API có `GET /orders/{id}` và `DELETE /orders/{id}`. Chọn thao tác chỉ đọc `GET` cho công cụ đầu tiên. Ghi lại ID đơn hàng bắt buộc, quyền bên gọi cần có và điều gì xảy ra khi không có đơn. Giới hạn tần suất bảo vệ năng lực hệ thống, không cấp quyền truy cập; đừng đưa thao tác xóa ra khi chưa có nhu cầu nghiệp vụ rõ ràng và phê duyệt.

## Tự chọn: nhập một API

Nếu API Management instance của bạn chưa có API, làm theo [Nhập và công bố API phía sau](https://learn.microsoft.com/en-us/azure/api-management/import-and-publish#import-and-publish-a-backend-api).

## Tự chọn: đưa một API ra thành MCP server

Để đưa các endpoint của API ra, làm theo các bước:

1. Mở Azure Portal ở địa chỉ <https://portal.azure.com/?Microsoft_Azure_ApiManagement=mcp>. Đi đến API Management instance của bạn.

1. Ở menu trái, chọn APIs > MCP Servers > + Create new MCP Server.

1. Trong API, chọn một REST API để đưa ra thành MCP server.

1. Chọn một hoặc nhiều API Operations để đưa ra thành công cụ. Bạn có thể chọn tất cả hoặc chỉ vài thao tác.

    ![Chọn các phương thức cần đưa ra](https://learn.microsoft.com/en-us/azure/api-management/media/export-rest-mcp-server/create-mcp-server-small.png)


1. Chọn **Create**.

1. Vào mục menu **APIs** và **MCP Servers**, bạn sẽ thấy:

    ![MCP Server trong khung chính](https://learn.microsoft.com/en-us/azure/api-management/media/export-rest-mcp-server/mcp-server-list.png)

    MCP server đã được tạo và các thao tác API đã thành công cụ. Server nằm trong khung MCP Servers. Cột URL cho biết endpoint của MCP server mà bạn có thể gọi để thử hoặc dùng trong ứng dụng client.

## Tự chọn: cấu hình chính sách

Chính sách là các quy tắc XML áp dụng cho yêu cầu. Ví dụ sau giới hạn số lời gọi theo địa chỉ IP của client. Giới hạn tần suất không thay cho xác thực hay phân quyền.

Cách đặt chính sách giới hạn tần suất cho MCP Server:

1. Trong cổng quản trị, dưới APIs, chọn **MCP Servers**.

1. Chọn MCP server bạn đã tạo.

1. Ở menu trái, dưới MCP, chọn **Policies**.

1. Trong trình soạn chính sách, thêm hoặc sửa chính sách cho các công cụ của MCP server. Chính sách viết bằng XML. Ví dụ, bạn có thể giới hạn số lời gọi đến công cụ (ở đây là 5 lời gọi mỗi 30 giây cho mỗi địa chỉ IP). XML như sau:

    ```xml
     <rate-limit-by-key calls="5" 
       renewal-period="30" 
       counter-key="@(context.Request.IpAddress)" 
       remaining-calls-variable-name="remainingCallsPerIP" 
    />
    ```

    Đây là hình trình soạn chính sách:

    ![Trình soạn chính sách](https://learn.microsoft.com/en-us/azure/api-management/media/export-rest-mcp-server/mcp-server-policies-small.png)
 
## Thử nghiệm

Hãy kiểm tra MCP Server có hoạt động như ý không.

> [!NOTE]
> Azure API Management hiện cung cấp server này qua endpoint Streamable HTTP `/mcp`. Kênh HTTP+SSE `/sse` cũ đã bị khuyến cáo ngừng dùng và chỉ nên dùng với client cũ.

VS Code với GitHub Copilot là ứng dụng host; nó tạo một MCP client cho mỗi server đã cấu hình. Để thiết lập theo cách gốc của Copilot, dùng **MCP: Add Server** và lưu server vào **Copilot Global** hoặc, nếu có, tệp `.mcp.json` ở gốc workspace. Các nơi lưu này dùng lược đồ `mcpServers`:

```json
{
  "mcpServers": {
    "APIM petstore": {
      "type": "http",
      "url": "https://your-apim-service.azure-api.net/petstore-mcp/mcp"
    }
  }
}
```

Đừng dùng `.vscode/mcp.json` cho thiết lập Copilot mới. Tệp do trình soạn thảo quản lý đó dùng lược đồ `servers` cho Local harness đã bị khuyến cáo ngừng dùng. Xem [hướng dẫn cấu hình MCP của VS Code](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) để biết nơi lưu hiện hành và chi tiết tương thích.

Nếu sản phẩm APIM của bạn yêu cầu subscription key, cấu hình **Ocp-Apim-Subscription-Key**. Cơ chế truy cập riêng này của APIM không phải OAuth bearer token. Cung cấp key không có tiền tố `Bearer`, và đừng lưu nó trong tệp cấu hình dùng chung. Cấu hình có thể tham chiếu biến môi trường:

```json
{
  "mcpServers": {
    "APIM petstore": {
      "type": "http",
      "url": "https://your-apim-service.azure-api.net/petstore-mcp/mcp",
      "headers": {
        "Ocp-Apim-Subscription-Key": "${APIM_KEY}"
      }
    }
  }
}
```

Đặt `APIM_KEY` trong môi trường mà Copilot host đọc được. Với bản triển khai MCP được bảo vệ bằng OAuth, làm theo [hướng dẫn bảo mật MCP của APIM](https://learn.microsoft.com/en-us/azure/api-management/secure-mcp-servers) và [đặc tả phân quyền MCP hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization); subscription key không thay cho phân quyền người dùng.

Ảnh chụp APIM ở đây là của cách thiết lập cũ do trình soạn thảo quản lý và có thể không giống giao diện Copilot hiện tại. Các bước giao diện VS Code và endpoint từ xa chưa được kiểm thử trong bài này.

### Dùng Agent mode

Sau khi thêm server vào nơi lưu gốc của Copilot, mở Agent mode và kiểm tra công cụ của nó có trong danh sách không. Giao diện hiện tại có thể khác ảnh chụp, vốn là của quy trình thiết lập cũ.

Sẽ có biểu tượng Tools như sau, liệt kê các công cụ từ server của bạn:

![Công cụ từ server](https://learn.microsoft.com/en-us/azure/api-management/media/export-rest-mcp-server/tools-button-visual-studio-code.png)

1. Bấm biểu tượng công cụ, bạn sẽ thấy danh sách như sau:

    ![Danh sách công cụ](https://learn.microsoft.com/en-us/azure/api-management/media/export-rest-mcp-server/select-tools-visual-studio-code.png)

1. Nhập prompt trong khung chat để gọi công cụ. Ví dụ, nếu bạn đã chọn công cụ lấy thông tin đơn hàng, hãy hỏi tác nhân về một đơn. Prompt mẫu:

    ```text
    get information from order 2
    ```

    Bạn sẽ thấy biểu tượng công cụ hỏi có tiếp tục gọi không. Chọn tiếp tục, bạn sẽ thấy kết quả như sau:

    ![Kết quả của prompt](https://learn.microsoft.com/en-us/azure/api-management/media/export-rest-mcp-server/chat-results-visual-studio-code.png)

    **Kết quả bạn thấy tùy thuộc công cụ đã thiết lập, nhưng về cơ bản bạn nhận được câu trả lời dạng văn bản như trên**

## Kiểm tra và xử lý sự cố

Với công cụ đọc đơn hàng, kết quả mong đợi là thông tin của đơn mà bên gọi được phép đọc, hoặc lỗi rõ ràng nếu đơn không tồn tại. Phản hồi cụ thể tùy hệ thống phía sau; ID đơn trong ví dụ không chắc có thật. Nếu không thấy server trong VS Code, đối chiếu URL và cấu hình với [hướng dẫn cấu hình MCP của VS Code](https://code.visualstudio.com/docs/agents/reference/mcp-configuration). Nếu yêu cầu bị từ chối, kiểm tra subscription và chính sách phân quyền của APIM; không bao giờ dán key vào tệp được quản lý bằng git. Nếu discovery thất bại, kiểm tra phiên bản giao thức mà gateway đã triển khai hỗ trợ, đừng cho rằng cứ có HTTP endpoint là dùng giao thức hiện hành.

## Tóm tắt

Gateway đưa các thao tác API được chọn ra thành công cụ và áp dụng chính sách đã cấu hình. Lựa chọn thao tác, phân quyền và giới hạn tần suất là ba quyết định riêng. Xóa tài nguyên đã tạo cho bài này khi không còn cần, theo quy định dọn dẹp và lưu giữ của tổ chức bạn.


## Tài liệu tham khảo

Tìm hiểu thêm tại:

- [Hướng dẫn về Azure API Management và MCP](https://learn.microsoft.com/en-us/azure/api-management/export-rest-mcp-server)
- [Ví dụ Python: bảo vệ MCP server từ xa bằng Azure API Management (thử nghiệm)](https://github.com/Azure-Samples/remote-mcp-apim-functions-python)

- [Bài thực hành phân quyền MCP client](https://github.com/Azure-Samples/AI-Gateway/tree/main/labs/mcp-client-authorization)

- [Dùng tiện ích Azure API Management cho VS Code để nhập và quản lý API](https://learn.microsoft.com/en-us/azure/api-management/visual-studio-code-tutorial)

- [Đăng ký và tìm MCP server từ xa trong Azure API Center](https://learn.microsoft.com/en-us/azure/api-center/register-discover-mcp-server)
- [AI Gateway](https://github.com/Azure-Samples/AI-Gateway): kho mã rất hay, trình bày nhiều khả năng AI với Azure API Management
- [Các workshop AI Gateway](https://azure-samples.github.io/AI-Gateway/): có workshop dùng Azure Portal, cách tốt để bắt đầu đánh giá các khả năng AI.

## Học tiếp

- Tình huống tự chọn trước: [Azure DevOps và YouTube](./UpdateADOItemsFromYT.md)
- Tình huống tự chọn tiếp theo: [Đăng bài mạng xã hội](./publora-social-publishing.md)
- Quay lại: [Tổng quan các tình huống](./README.md)
