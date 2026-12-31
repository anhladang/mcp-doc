# Các ví dụ MCP client độc lập

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Các ví dụ độc lập này bổ sung cho [bài hướng dẫn client](./README.md). Chọn một ngôn ngữ để xem client tìm hiểu server và gọi công cụ như thế nào. Các ví dụ không có cùng bộ thao tác.

## Bạn sẽ học được gì

Nhận biết kênh truyền, khởi động client và xem kết quả công cụ.

## Chuẩn bị

Học xong bài [server đầu tiên](../01-first-server/README.md) và [client đầu tiên](./README.md). Cài môi trường chạy và các gói phụ thuộc của ví dụ bạn chọn. Client Java kết nối đến server đang chạy sẵn. Các ví dụ khác tự khởi động server qua luồng vào và ra tiêu chuẩn (stdio).

## Danh sách client

### 1. Client Java (`client_example_java.java`)

- **Kênh truyền**: Streamable HTTP
- **Server đích**: `http://127.0.0.1:8080/mcp`
- **Tính năng**:
  - Discovery theo giao thức mới và đọc tính năng của server
  - Liệt kê công cụ
  - Các phép tính (add, subtract, multiply, divide, help)
  - In kết quả công cụ

**Cách chạy:**

Tệp này khai báo lớp `SDKClient` và dùng Java SDK 2.2.0 chính thức theo giao thức mới. Khởi động server Java của bài đầu tiên, rồi từ thư mục này biên dịch bản độc lập bằng Java 25 và Maven 3.9.16. Ví dụ PowerShell sau dùng một thư mục đầu ra tạm, không ghi đè mã nguồn lời giải:

```powershell
mvn -B -ntp -f solution/java/pom.xml dependency:build-classpath "-Dmdep.outputFile=target/classpath.txt"
$classpath = Get-Content solution/java/target/classpath.txt -Raw
$output = Join-Path ([System.IO.Path]::GetTempPath()) ([Guid]::NewGuid().ToString())
New-Item $output -ItemType Directory | Out-Null
Copy-Item client_example_java.java "$output/SDKClient.java"
javac -cp $classpath -d $output "$output/SDKClient.java"
java -cp "$output$([System.IO.Path]::PathSeparator)$classpath" com.microsoft.mcp.sample.client.SDKClient
```

Khi xong, xóa đúng thư mục tạm đó. Kết quả in ra gồm danh sách công cụ, kết quả các phép tính và công cụ trợ giúp.

### 2. Client C# (`client_example_csharp.cs`)

- **Kênh truyền**: stdio (luồng vào và ra tiêu chuẩn)
- **Server đích**: server .NET của bài đầu tiên đã biên dịch, khởi động bằng `dotnet`
- **Tính năng**:
  - Tự động khởi động server qua stdio
  - Liệt kê công cụ
  - Công cụ `add` (C# SDK công bố phương thức `Add` với tên `add`)
  - Lấy kết quả dạng văn bản từ `CallToolResult`

**Cách chạy:** dùng .NET SDK 10.0.404. Từ thư mục này, build server rồi tạo một dự án console bên cạnh ví dụ:

```bash
dotnet build ../01-first-server/solution/dotnet/dotnet.csproj --configuration Debug
dotnet new console -f net10.0 -o csharp-example
cd csharp-example
dotnet add package ModelContextProtocol --version 2.4.1
cp ../client_example_csharp.cs Program.cs
dotnet run
```

Kết quả in ra gồm danh sách công cụ và `Add 5 + 3 = Sum 8`. Hãy chọn thư mục `csharp-example` chưa tồn tại để không ghi đè tệp có sẵn.

### 3. Client TypeScript (`client_example_typescript.ts`)

- **Kênh truyền**: stdio (luồng vào và ra tiêu chuẩn)
- **Server đích**: server TypeScript trong `01-first-server/solution/typescript`
- **Tính năng**:
  - Liệt kê công cụ và gọi công cụ `add`
  - Liệt kê mẫu tài nguyên và đọc `greeting://World`
  - Liệt kê prompt và lấy prompt `review-code`
  - Đóng kết nối để tiến trình kết thúc

**Cách chạy:** với Node.js 26.14.0, client khởi động server bằng `node build/index.js`, nên hãy chạy nó từ dự án TypeScript của server đầu tiên. Trước khi sao chép, kiểm tra để chắc chắn `src/client_example_typescript.ts` chưa tồn tại:

```bash
cd ../01-first-server/solution/typescript
npm ci
cp ../../../02-client/client_example_typescript.ts src/
npm run build
node build/client_example_typescript.js
```

Kết quả gồm `Add 5 + 3 = 8`, một tài nguyên lời chào và prompt review mã. Bản sao vẫn nằm trong thư mục `src` của dự án server đầu tiên.

### 4. Client Python (`client_example_python.py`)

- **Kênh truyền**: stdio (luồng vào và ra tiêu chuẩn)
- **Server đích**: server Python trong `01-first-server/solution/python`
- **Tính năng**:
  - Xử lý bất đồng bộ bằng async/await
  - Tìm hiểu công cụ, gọi `add` và `subtract`
  - Liệt kê mẫu tài nguyên và đọc `greeting://World`

**Cách chạy:** từ thư mục này, dùng CPython 3.13.17 và một môi trường ảo đã cài MCP Python SDK. Xem [hướng dẫn server Python đầu tiên](../01-first-server/solution/python/README.md).

```bash
python -m pip install "mcp==2.3.0"
python client_example_python.py
```

Kết quả gồm danh sách công cụ, kết quả phép cộng, phép trừ và một lời chào. Cách hiển thị chính xác của kết quả có cấu trúc tùy vào SDK.

## Khác biệt chính giữa các ví dụ

| Ngôn ngữ | Kênh truyền | Khởi động server | Cách thực thi | SDK |
| --- | --- | --- | --- | --- |
| Java | Streamable HTTP | Chạy riêng | Đồng bộ | Java MCP SDK |
| C# | stdio | Tự động | Async/await | .NET MCP SDK |
| TypeScript | stdio | Tự động | Async/await | Node MCP SDK |
| Python | stdio | Tự động | AsyncIO | Python MCP SDK |

## Tự kiểm tra

Ví dụ nào cần khởi động server riêng? Client Java. Các client stdio tự khởi động server của mình.

## Tóm tắt

Các client này minh họa discovery và lời gọi công cụ qua HTTP hoặc stdio.

## Học tiếp

Tiếp tục với [bài client có LLM](../03-llm-client/README.md).

## Xử lý sự cố

### Lỗi thường gặp

1. **Kết nối bị từ chối**: với Java, kiểm tra server và endpoint.
2. **Không tìm thấy mô-đun**: cài MCP SDK cần thiết cho ngôn ngữ của bạn.
3. **Không có quyền truy cập**: với stdio, kiểm tra quyền của tệp.
4. **Không tìm thấy công cụ**: kiểm tra server có triển khai công cụ mong đợi không.

### Mẹo gỡ lỗi

1. **Bật nhật ký chi tiết** trong MCP SDK
2. **Xem nhật ký server** để tìm thông báo lỗi
3. **Kiểm tra tên và tham số công cụ** có khớp giữa client và server không
4. **Thử bằng MCP Inspector** trước để xác nhận server hoạt động

## Tài liệu liên quan

- [Bài hướng dẫn client chính](./README.md)
- [Ví dụ MCP server](../01-first-server/README.md)
- [Tích hợp MCP với LLM](../03-llm-client/README.md)
- [Tài liệu MCP chính thức](https://modelcontextprotocol.io/)
