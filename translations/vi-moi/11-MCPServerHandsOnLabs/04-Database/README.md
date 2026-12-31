# Thiết kế cơ sở dữ liệu và lược đồ

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17**, **mcp 2.3.0** và Inspector **2.18.0** (tự chọn). SQL trong bài là để thiết lập cơ sở dữ liệu, không phải một MCP server riêng. Dành 45–90 phút, chưa tính cài đặt và tạo tài nguyên. Hoàn thành [thiết lập](../03-Setup/README.md); bài tập thật còn cần một bản PostgreSQL dùng tạm, pgvector, `psql` và một role có quyền tạo.

## Mục tiêu bài học

- Thiết kế lược đồ bán lẻ nhiều tenant.
- Dùng PostgreSQL với pgvector.
- Cấu hình RLS để cô lập dữ liệu.
- Tạo dữ liệu kiểm thử giả lập.
- Tối ưu truy vấn bán lẻ dựa trên kế hoạch đã đo.
- Triển khai và kiểm chứng quy trình sao lưu/khôi phục.

## Tạo mô hình bán lẻ nhất quán

Đọc [schema.sql](../../../../11-MCPServerHandsOnLabs/solution/schema.sql) từ đầu đến cuối trước khi áp dụng. Nó tạo sáu bảng có khóa tenant:

| Bảng | Mục đích | Quan hệ quan trọng |
| --- | --- | --- |
| `stores` | Danh sách tenant | Khóa chính `store_id` |
| `products` | Danh mục, giá và tồn kho | `(store_id, product_id)` |
| `customers` | Bản ghi khách hàng giả lập | `(store_id, customer_id)` |
| `sales` | Giao dịch mua có ngày của khách | Khóa ngoại ghép đến khách hàng |
| `sale_items` | Số lượng và giá sản phẩm lúc bán | Khóa ngoại ghép đến đơn bán và sản phẩm |
| `product_embeddings` | Vector tìm kiếm | Khóa ngoại ghép đến sản phẩm |

Giá lúc bán nằm ở dòng hàng, để việc đổi giá danh mục về sau không làm sai doanh thu quá khứ. Ràng buộc số ngăn giá và tồn kho âm, và số lượng bán không dương. Khóa ghép ngăn tham chiếu chéo cửa hàng, kể cả khi các cửa hàng dùng trùng ID sản phẩm/khách hàng.

Cả sáu bảng đều bật và ép RLS. Chính sách SELECT so `store_id` với thiết lập trong phạm vi giao dịch, và không trả dòng nào nếu thiết lập đó thiếu hoặc rỗng. Role `mcp_reader` chỉ có quyền SELECT.

## Tạo cơ sở dữ liệu thực hành dùng tạm

Dùng một bản PostgreSQL tách biệt có pgvector, lắng nghe trên loopback có mật khẩu hoặc dịch vụ riêng được phê duyệt. Đừng bật xác thực trust, công khai máy dùng chung hay dùng lại cơ sở dữ liệu của hệ thống thật.

Với vai trò người vận hành, tạo một **cơ sở dữ liệu riêng mới, rỗng** bằng công cụ được phê duyệt. Ví dụ, khi đã cài `createdb` và `psql` của PostgreSQL, trước tiên chọn đúng máy và người dùng có quyền tạo qua cấu hình libpq được bảo vệ. Danh tính này cần quyền tạo cơ sở dữ liệu, role và extension. Trên cụm dùng chung, kiểm tra trước tên role `mcp_reader` và `mcp_ingest` chưa được dùng: role có hiệu lực trên toàn cụm.

Các lệnh sau chạy từ `solution`. Dùng cách nhập mật khẩu khi được hỏi hoặc tệp thông tin xác thực được bảo vệ, đừng ghi mật khẩu trong lệnh:

```powershell
createdb --maintenance-db=postgres zava_lab
if ($LASTEXITCODE -ne 0) { throw "Database creation failed" }
psql -X -v ON_ERROR_STOP=1 -d zava_lab -f schema.sql
if ($LASTEXITCODE -ne 0) { throw "Schema setup failed" }
psql -X -v ON_ERROR_STOP=1 -d zava_lab -f seed.sql
if ($LASTEXITCODE -ne 0) { throw "Seed setup failed" }
```

`createdb` thường không in gì khi thành công; mỗi lệnh `psql` kết thúc bằng `COMMIT`. Dừng lại nếu lệnh nào lỗi. Các tệp này tạo đối tượng; chúng không xóa cơ sở dữ liệu có sẵn hay lặng lẽ ghi đè bài thực hành trước. Việc nạp dữ liệu cần superuser vì RLS bị ép áp dụng cho cả chủ sở hữu thông thường.

Trong cụm riêng đó, tạo một tài khoản không phải chủ sở hữu, kế thừa `mcp_reader`. Nhập mật khẩu tương tác, đừng ghi mật khẩu trong SQL đã commit:

```sql
CREATE ROLE zava_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS
    IN ROLE mcp_reader;
```

Trong psql, chạy `\password zava_app`, rồi cấp CONNECT trên cơ sở dữ liệu thực hành theo chính sách truy cập của bạn. Giữ role tạo tài nguyên và role nạp dữ liệu tách khỏi `zava_app`. Xác minh tài khoản chạy không tạo được đối tượng trong `public` hay `retail`; thu hồi quyền tạo trong lược đồ public nếu mặc định của cụm vẫn cấp.

Cho giai đoạn embedding, tạo một tài khoản **khác** kế thừa `mcp_ingest` và đặt mật khẩu tương tác:

```sql
CREATE ROLE zava_ingest LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS
    IN ROLE mcp_ingest;
```

Lược đồ cấp cho nhóm này quyền đọc cùng INSERT/UPDATE chỉ trên embedding, với chính sách ghi theo cửa hàng. Nó không cấp quyền ghi doanh số/khách hàng, cũng không cho tài khoản chạy vào nhóm. Chỉ dùng tài khoản này cho `INGEST_DATABASE_URL`.

Tệp dữ liệu ban đầu có hai cửa hàng, ba sản phẩm, khách hàng giả lập và doanh số có tổng biết trước. Nó **không có embedding bịa**. Chạy nó bằng superuser riêng để tạo tài nguyên; việc ép RLS không phải lý do để cấp quyền ghi cho role chạy.

## Kiểm chứng việc cô lập thật

Cấu hình `TEST_DATABASE_URL` với tài khoản chạy bị giới hạn và chạy [bài kiểm thử RLS thật](../solution/README.md#verify-real-postgresql-isolation). Nó kiểm tra khi thiếu ngữ cảnh, cả hai cửa hàng trên nhóm chỉ có một kết nối, yêu cầu đồng thời, dọn dẹp sau rollback và việc ghi bị từ chối.

Giao dịch giả lập ngoại tuyến không chứng minh RLS. Bộ phân tích PostgreSQL không chứng minh đã có extension pgvector hay quyền và chính sách của role hoạt động. Hãy chạy bài kiểm thử thật trên cơ sở dữ liệu của bạn để kiểm tra.

## Hiểu cách lưu vector và chỉ mục

Ví dụ dùng `vector(1536)`, khoảng cách cosine và chỉ mục HNSW. Đây là lựa chọn lược đồ rõ ràng, không khẳng định gì về đầu ra của mọi mô hình. Embedding khi nạp và khi truy vấn phải dùng cùng bản triển khai/cấu hình mô hình và số chiều. Xem [tìm kiếm theo nghĩa](../07-Semantic-Search/README.md) trước khi tạo vector. Khoảng cách cosine so hướng của các vector. Hierarchical Navigable Small World (HNSW) là chỉ mục để tìm nhanh các vector gần nhau.

Truy vấn doanh số có giới hạn dùng chỉ mục `(store_id, sold_on)`. Mô tả sản phẩm có Generalized Inverted Index (GIN) để tìm toàn văn. Truy vấn xếp hạng kết hợp đơn giản có thể không tận dụng tốt chỉ mục văn bản hay vector; hãy giữ xếp hạng chính xác cho bài thực hành nhỏ, rồi đánh giá việc lấy ứng viên/gộp kết quả và kế hoạch theo tenant trên dữ liệu thật.

Dùng `EXPLAIN (ANALYZE, BUFFERS)` với các truy vấn chỉ đọc tiêu biểu trong cơ sở dữ liệu kiểm thử. So kế hoạch và kết quả trước/sau khi thêm chỉ mục. Đừng ép `enable_seqscan=off`, đừng đặt thiết lập đặc quyền trên kết nối thường, và đừng nêu con số thông lượng khi chưa đo.

## Bài tập sao lưu và khôi phục

Dùng `pg_dump` được phê duyệt, chỉ sao lưu cơ sở dữ liệu thực hành riêng của bạn ở định dạng custom. Khôi phục vào một **cơ sở dữ liệu tạm rỗng khác** bằng `pg_restore` và dừng khi có lỗi. Role là đối tượng cấp cụm; hãy chủ động tạo lại thành viên role bị giới hạn và xem lại quyền sau khi khôi phục.

Trên cơ sở dữ liệu đã khôi phục, kiểm tra số dòng, tổng doanh thu biết trước, số chiều vector, việc RLS từ chối khi thiếu ngữ cảnh và kết quả của cửa hàng được phép. Có tệp trên đĩa không phải là khôi phục thành công. Bảo vệ tệp sao lưu như dữ liệu nhạy cảm và theo chính sách lưu giữ của tổ chức.

Tự kiểm tra: tài khoản chạy không được là chủ bảng hay bỏ qua RLS. Dữ liệu ban đầu có doanh thu Seattle `"160.00"` cho hai áo mưa; bài kiểm thử thật xác minh con số này trên cơ sở dữ liệu thật.

## Bạn đã học được gì

Tính toàn vẹn của lược đồ, quyền tối thiểu, RLS và phạm vi giao dịch củng cố lẫn nhau. [Bài trước: thiết lập](../03-Setup/README.md) |
[Bài tiếp theo: triển khai server](../05-MCP-Server/README.md).
