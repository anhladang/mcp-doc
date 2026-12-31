# Bài 4: Tự động hóa quy trình GitHub và VS Code

Xây dựng các công cụ MCP để clone một kho GitHub được cho phép rõ ràng và mở thư mục thu được trong VS Code, bằng MCP SDK **2.3.0**.
Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
**Trình độ:** trung cấp. **Thời gian:** 45–90 phút, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây.

## Mục tiêu bài học

- Tách ý định của mô hình khỏi sự cho phép của người vận hành.
- Giới hạn quyền truy cập hệ thống tệp và tiến trình trước khi thêm công cụ cho tác nhân.
- Trả kết quả có kiểu và lỗi thực thi rõ ràng.
- Kiểm thử công cụ có tác dụng phụ qua đường đi MCP thật với dữ liệu tách biệt.
- Phân biệt mã dạy học trên máy với dịch vụ có xác thực cho hệ thống thật.

## Chuẩn bị

Học xong [bài 1-3](../README.md#learning-path). Cài CPython **3.13.17** và Git. Muốn mở trình soạn thảo thật còn cần VS Code hoặc VS Code Insiders và sự phê duyệt rõ ràng của người vận hành. Gỡ lỗi dùng debugpy **1.8.22** (tự chọn) và [Inspector **2.18.0**](../inspector/README.md). Kiểm thử không cần gói mô hình nào.

## Thiết kế công cụ

Đọc [src/server.py](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab4/code/github_mcp_server/src/server.py). Nó cung cấp `git_clone_repo` và `open_in_vscode`; công cụ thời tiết sao chép sang đã được bỏ. Các công cụ trả về mô hình Pydantic để client nhận đầu ra máy đọc được.

Người vận hành (người chạy server) cấu hình một `MCP_WORKSPACE` riêng đã có sẵn. Danh sách cho phép (allowlist) là tập giá trị được phép nêu rõ. Mọi thư mục được yêu cầu phải nằm hẳn bên trong workspace đó. Việc clone còn yêu cầu URL GitHub HTTPS khớp chính xác với một mục trong `MCP_ALLOWED_REPOSITORIES`. Thư mục đích đã tồn tại sẽ bị từ chối. Tiến trình Git không tải submodule và có thời gian chờ giới hạn. Không dùng shell.

Mở dự án là một tác dụng phụ riêng. Nó yêu cầu `MCP_ALLOW_EDITOR=1` và một tệp chạy gốc đáng tin trong `MCP_VSCODE_EXE` hoặc `MCP_VSCODE_INSIDERS_EXE`. Công cụ không biến đường dẫn do mô hình đưa thành lệnh shell, cũng không dựa vào liên kết tệp của Windows.

Chú thích như `destructiveHint: false` là siêu dữ liệu mô tả, không cấp quyền. Bản triển khai có xác thực vẫn cần quyền theo người dùng và bước xác nhận trước khi clone hay mở trình soạn thảo.

## Chạy ví dụ

Làm theo [thiết lập và lệnh chính xác của ví dụ](code/github_mcp_server/README.md). Mặc định, discovery hoạt động nhưng cả hai công cụ từ chối tác dụng phụ. Giữ mặc định đó khi xem lược đồ và kết quả lỗi trong Inspector. Thử `git_clone_repo` với một URL GitHub HTTPS và thư mục tương đối mới mà không cấu hình danh sách cho phép. Kết quả mong đợi: lỗi nói kho mã không có trong `MCP_ALLOWED_REPOSITORIES`; không có lần clone nào bắt đầu.

Với Agent Builder hoặc Copilot agent mode trên máy, tự thêm endpoint Streamable HTTP, hoặc cấu hình tiến trình stdio. Chỉ dùng phiên bản host hỗ trợ giao thức mục tiêu và chỉ phê duyệt công cụ dự kiến. Chọn mô hình có trong tài khoản của bạn; đừng dựa vào tên mô hình trong workshop cũ.

Sau khi người vận hành cấu hình workspace, danh sách kho mã và trình soạn thảo, một prompt mẫu là:

```text
Clone the approved repository into a new lesson-project folder.
Show the result and ask before opening that folder in the editor.
Don't change, commit, push, or deploy anything in the cloned repository.
```

Prompt không thay cho bước xác nhận do host bắt buộc. Đừng đưa thông tin xác thực hay chạy prompt này với kho mã thật trong khi kiểm chứng tự động.

## Kiểm thử mà không thay đổi bên ngoài

Từ [môi trường kiểm chứng ở gốc module](../README.md#install-and-test-the-complete-module):

```powershell
& $python -m pytest -q tests\test_tools.py tests\test_protocol.py
```

Bài kiểm thử Git tạo và clone một kho tạm trên máy. Nó chỉ thay nguồn GitHub từ xa, nên hành vi thật của Git và hệ thống tệp vẫn chạy trong phạm vi dữ liệu thử. Bài kiểm thử trình soạn thảo ghi lại chính xác lời gọi tiến trình mà không mở ứng dụng. Các trường hợp trùng thư mục đích, URL không hợp lệ, thoát khỏi đường dẫn, thiếu quyền và hết thời gian chờ đều trả lỗi rõ ràng qua MCP.

Các bài này không chứng minh việc clone GitHub thật hay giao diện trên máy. Chỉ chạy những kiểm tra đó khi có phép riêng, trong thư mục riêng. Xem [ranh giới cho hệ thống thật](../README.md#connect-and-deploy-safely) trước khi triển khai bất kỳ dịch vụ nào khởi chạy tiến trình.

## Kiểm tra và xử lý sự cố

Vì sao prompt mẫu không đủ để cấp quyền? Mô hình có thể yêu cầu công cụ, nhưng server áp dụng workspace, danh sách URL và công tắc trình soạn thảo; host cho hệ thống thật còn cần xác nhận theo từng người dùng. Nếu lời gọi bị từ chối sau khi đã phê duyệt, kiểm tra URL chính xác, workspace đã tồn tại và thư mục tương đối theo [hướng dẫn của ví dụ](code/github_mcp_server/README.md#troubleshooting).

## Kết quả của workshop

Bạn đã thực hành chọn mô hình, tìm công cụ bằng giao thức mới, tự động hóa trình duyệt, các khả năng thời tiết có kiểu, và công cụ quy trình có phân quyền.
Bài trước: [Bài 3: Xây dựng và gỡ lỗi server thời tiết](../lab3/README.md).
Học tiếp [Module 11](../../11-MCPServerHandsOnLabs/README.md), hoặc xem lại [tổng quan module 10](../README.md).
