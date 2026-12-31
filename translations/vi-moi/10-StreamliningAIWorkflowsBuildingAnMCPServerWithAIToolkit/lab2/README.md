# Bài 2: Kết nối tác nhân trình duyệt với công cụ MCP giao thức mới

Xây dựng một tác nhân tự động hóa trình duyệt: tìm công cụ, mở trang bằng Playwright và, nếu muốn, gửi kết quả công cụ đến một mô hình Microsoft Foundry.
Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).
**Trình độ:** trung cấp. **Thời gian:** 45–90 phút, chưa tính thiết lập, tải xuống và tạo tài nguyên đám mây.

## Mục tiêu bài học

- Phân biệt host của tác nhân, MCP client, server và API của nhà cung cấp mô hình.
- Tìm hiểu khả năng của server mà không cần bắt tay khởi tạo kiểu cũ.
- Mở trang và lấy nội dung hiển thị bằng trình duyệt không giao diện thật.
- Chuyển lược đồ và kết quả công cụ MCP có kiểu thành thông điệp của nhà cung cấp mô hình.
- Giới hạn quyền, chi phí và vòng lặp gọi công cụ.

## Chuẩn bị

Học xong [bài 1](../lab1/README.md), rồi cài CPython **3.13.17**. Ví dụ cố định MCP SDK **2.3.0**, Playwright **1.65.2**, OpenAI SDK **3.59.0** và debugpy **1.8.22** (tự chọn). Lệnh cài đặt, cả hai kênh truyền và kiểm thử nằm trong [ví dụ chạy được](code/README.md).

## Công cụ trình duyệt hoạt động thế nào

[Server trình duyệt](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab2/code/browser_server.py) dùng Python SDK và bọc API Chromium của Playwright. Playwright điều khiển trình duyệt từ Python. Công cụ duy nhất của server, `inspect_lesson_page`, nạp một trang đi kèm bằng cách chặn yêu cầu của Playwright; mọi yêu cầu khác của trình duyệt bị hủy. Không cần tài khoản, thu thập dữ liệu web, tải tệp lên hay thay đổi trang thật. Đây là bộ chuyển đổi trình duyệt cố ý giới hạn, không thay cho mọi công cụ của dự án Playwright MCP bên ngoài.

## Chạy và xem tác nhân

1. Làm theo [thiết lập ví dụ](code/README.md#install-and-run) và chạy `agent.py` không có `--model`.
2. Tìm `MCP 2026-07-28` và `"resultType": "complete"` trong đầu ra. Kết quả có cấu trúc có tiêu đề `MCP browser lesson` và ba đề mục: `Browser automation with MCP`, `Discover` và `Inspect`.
3. So văn bản trả về với [lesson.html](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab2/code/lesson.html). Sửa văn bản trong bản trên máy của bạn, chạy lại tác nhân và quan sát đầu ra thay đổi. Sau đó khôi phục văn bản gốc.

Mở [agent.py](../../../../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/lab2/code/agent.py). Kết nối cố định `mode="2026-07-28"` và gửi rõ `client.session.send_discover("2026-07-28")`, rồi kiểm tra và dùng phản hồi. Kết quả discovery lưu đệm hoặc tổng hợp không đủ làm bằng chứng server đã trả lời. SDK ghi phiên bản giao thức và khả năng client vào từng yêu cầu; không có bắt tay khởi tạo hay phiên giao thức ngầm.

Phần tích hợp mô hình liệt kê công cụ, chuyển từng `input_schema` cho nhà cung cấp, ghi ID lời gọi công cụ của trợ lý, gọi công cụ được chọn, rồi trả toàn bộ kết quả có cấu trúc trong thông điệp công cụ tương ứng. Công cụ lạ và đối số sai định dạng báo lỗi rõ. Vòng lặp giới hạn ở tám lượt mô hình.

## Kết nối mô hình hoặc host có giao diện

[Phần dùng mô hình tự chọn](code/README.md#optional-microsoft-foundry-inference) dùng API `/openai/v1/` của Azure OpenAI trong Microsoft Foundry Models. Cung cấp tên bản triển khai của bạn qua `AZURE_OPENAI_DEPLOYMENT`. Chạy với `--model` nghĩa là chấp nhận chi phí gọi mô hình; chạy mặc định thì không.

Với host có giao diện trên máy, khởi động `browser_server.py http` và thêm một server Streamable HTTP tùy chỉnh ở `http://127.0.0.1:3001/mcp`. Dùng [Inspector 2.18.0](../inspector/README.md) hoặc phiên bản Toolkit hỗ trợ giao thức hiện hành. Đừng chọn mọi công cụ từ danh mục bên ngoài chỉ để kết nối được. Hãy kiểm chứng discovery và chỉ bật công cụ cần cho bài.

Nếu host vẫn gửi `initialize`, nó không chứng minh được đường đi giao thức hiện hành của bài. Dùng Python client cố định phiên bản thay vì để hạ phiên bản ngầm. Tác nhân chạy từ xa trên Foundry không truy cập được endpoint loopback này.

## Kiểm thử và suy ngẫm

Từ thư mục module, dùng [lệnh kiểm thử đầy đủ](../README.md#install-and-test-the-complete-module). Bài kiểm thử trình duyệt chạy Chromium thật trên trang đi kèm; kiểm thử nhà cung cấp dùng OpenAI SDK thật với phản hồi HTTP có kiểu và định tuyến công cụ MCP thật. Không dùng thông tin xác thực đám mây.

Hãy giải thích ranh giới nào ngăn nội dung trang trở thành chỉ dẫn, vì sao công cụ này không có tham số URL tùy ý, và các trường `resultType`/`structuredContent` khác thông điệp chat của nhà cung cấp thế nào.

**Đáp án:** Mô hình nhận văn bản trang như dữ liệu công cụ không đáng tin, còn server chỉ cho mở trang đi kèm. Kết quả MCP mô tả lời gọi công cụ; thông điệp của nhà cung cấp mang cuộc trò chuyện và phản hồi công cụ. Chỉ dẫn cho mô hình tự nó không phải ranh giới bắt buộc.

Nếu thiếu Chromium, chạy lại lệnh cài trình duyệt trong môi trường của ví dụ. Với lỗi kết nối hoặc nhà cung cấp, xem [phần xử lý sự cố của ví dụ](code/README.md#troubleshooting).

Bạn đã tìm hiểu một server và xem một trang có giới hạn. Quay lại [bài trước: bài 1](../lab1/README.md), hoặc học tiếp [Bài 3: Xây dựng và gỡ lỗi server thời tiết](../lab3/README.md).
