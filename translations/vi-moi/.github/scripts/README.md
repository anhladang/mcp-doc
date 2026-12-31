# Cơ sở hạ tầng thẩm định mẫu

Tiến trình `Sample validation` phát hiện ra các biểu hiện phụ thuộc từ các tệp không được theo dõi và tạo ra. Mỗi lần yêu cầu kéo, nó chọn các mẫu có thư mục đã thay đổi, bao gồm các tệp đã xóa và cả hai phía của việc đặt tên lại. Thay đổi thành các tệp README bài học chọn các mẫu hậu duệ. Thay đổi bộ chọn, các bài kiểm thử, sổ đăng ký, tiến trình công việc, cấu hình Dependabot, hoặc chỉ lệnh root sẽ chọn toàn bộ bộ. Rao vặt tới `main` hoặc `leestott-mcp-validation-audit`, và chạy `workflow_dispatch` bằng tay cũng sẽ chạy toàn bộ bộ.

Quy trình làm việc có quyền kho lưu chỉ đọc, không tồn tại thông tin thanh toán, và không sử dụng bí mật hay `pull_request_target`. Các hành động thiết lập chính thức được ghim. Các phiên bản chạy theo bảng mục tiêu đã định ngày trong `AGENTS.md`. Kiểm thử mẫu không được yêu cầu thông tin đăng nhập trực tiếp hoặc triển khai đám mây.

## Hàng tồn kho không phải là kết quả kiểm tra vượt qua

`.github/samples.json` vẽ sơ đồ nguồn gốc 77 ứng viên trong kiểm toán công khai tại phiên bản `6a04e2a000f8c536223d3e869b3f1df9b578c6f6`. Nó cố ý phân biệt các ứng viên nguồn, bài học bố mẹ tập hợp các mẫu trẻ em, bài học ghi sổ, bài học tài liệu hoặc giấy gói phóng tàu của Inspector. Đây không phải là 77 ứng dụng độc lập.

Tất cả các thư mục biểu thị được phát hiện, bao gồm các tệp phụ thuộc tài liệu, nhận được bảo hiểm của Dependabot. Các thư mục phụ thuộc tài liệu được đánh dấu `dependency-only` một cách rõ ràng trong báo cáo lựa chọn đã tải lên, không được báo cáo như các ứng dụng đã được kiểm tra. Các đoạn Markdown nhúng không được thực hiện bởi tiến trình công việc này; phạm vi ghi sổ phải đến từ một hợp đồng bộ bộ gốc rõ ràng, không phải chỉ phân loại hàng tồn kho. Các ứng cử viên mã nguồn không có danh sách vẫn còn hiển thị: các ứng cử viên không được nhóm sẽ thất bại khi được chọn, còn các thành viên bộ điều hợp dùng hợp đồng phụ thuộc chung đã đăng ký rõ ràng của họ. Khóa mồ côi tại `03-GettingStarted/15-mcp-apps/code/typescript/package-lock.json` cũng được báo cáo là `orphan-lock`, vẫn được phụ thuộc bởi Dependabot và không được xác nhận cho đến khi chủ sở hữu sửa chữa hoặc loại bỏ nó. Không có mồ côi nào bị âm thầm loại bỏ.

Mô-đun 03.NET bảy bản đồ dự án để chia sẻ `03-GettingStarted/tests/dotnet` Mô-đun 04.NET dự án bản đồ để `04-PracticalImplementation/samples/csharp/tests`. Mỗi bộ phục hồi và xây dựng các dự án sản xuất và các runner trước khi thực hiện các runner dựa trên sự khẳng định. Danh sách sản xuất vẫn hiển thị như `covered-by-suite`; thay đổi thành viên kích hoạt bộ của nó. Điều này tránh thực hiện cùng một khai thác bảy mẫu bảy lần.

Mô-đun 03 npm xác nhận sử dụng `03-GettingStarted/tests/javascript` như một điều phối viên không biểu thức, không phải là một ứng dụng khác. Nó yêu cầu người chạy thực sự và tất cả 14 biểu thức dự án trước khi cài đặt mọi dự án. Nó xây dựng mỗi dự án, chạy sáu kịch bản kiểm thử dự án hiện có một lần, và chạy bộ giao thức trung tâm một lần. JavaScript có một lệnh xây dựng cú pháp `node --check` rõ ràng; thiếu lệnh xây dựng ở nơi khác thì thất bại, thay vì dùng `--if-present`. Tập lệnh setup/test của Launcher ủy nhiệm con của nó, mà việc cài đặt và thử đã chạy trực tiếp, nên những ủy nhiệm đó không được nhân đôi. Cả ứng dụng phân công mới và trình khởi chạy cũ mồ côi vẫn được ánh xạ. Một thành viên mồ côi chưa được sửa chữa vẫn thất bại trước khi bay.

12 Mô-đun 03 ánh xạ rễ Python tới `03-GettingStarted/tests/python`. Cài đặt các yêu cầu chung và hai bộ chọn pytest chính xác chạy từ gốc kho mã. Cả phụ thuộc tiện ích tự động cơ bản và phụ thuộc nhà cung cấp Sampling đều thuộc cùng một bộ. Biên dịch cú pháp Python bao gồm Mô-đun 3 trước khi các bài kiểm thử gốc ngoại tuyến của nó chạy.

Các file nguồn `02-client/client_example_*` độc lập là các đầu vào được chia sẻ rõ ràng: TypeScript chọn bộ npm trung tâm, C # chọn bộ Module 03.NET, Java chọn `02-client/solution/java` và Python chọn bộ Python trung tâm. Mỗi runner hiện có biên dịch hoặc thực thi ví dụ client thực của nó. Những file này nằm ngoài thư mục manifest, vì vậy việc chỉnh sửa phải chọn bộ phần mềm proof của nó mà không tạo ra installation/job khác.

Các bộ mô-đun 03 JavaScript/Python và cả hai bộ.NET vẫn giữ thư mục làm việc gốc kho mã do chủ sở hữu chỉ định; các lệnh mặc định khác cho thư mục mẫu của chúng.

Bộ mô-đun 04 Node chạy từ `samples/javascript` trong mô-đun đó. Nó phục hồi cả JavaScript và TypeScript rời với `npm ci --no-audit --no-fund`, kiểm tra `index.js` và `protocol.test.mjs` với `node --check`, xây dựng anh em TypeScript, sau đó chạy `npm test` một lần trong JavaScript. Thử nghiệm khởi chạy cả hai server thực; thay đổi dưới một trong hai lá chọn bộ này, và TypeScript là `covered-by-suite` rõ ràng.

Bộ mô-đun 04 Python chạy từ `samples/python` trong mô-đun đó. Nó cài đặt `requirements-test.txt`, biên dịch `server.py`, `client.py`, `tests`, `../../pagination` và `../../caching`, sau đó chạy `python -m pytest -q tests`. Các server và client không hiển thị thứ tự và bộ nhớ đệm sử dụng các phụ thuộc của bộ này và các kiểm thử subprocess/SDK gốc, không phải là một đơn vị cài đặt hay thực hiện riêng biệt. Thay đổi dưới `samples/python`, `pagination` hay `caching` chọn bộ này.

Bài thực hành đăng ký bài học 3.19 chạy từ `03-GettingStarted/19-subscriptions/solution/python`. Nó cài đặt `requirements.txt`, biên dịch server, client và kiểm tra của nó, sau đó chạy `python -W error -m unittest -v test_subscriptions`. Nó không sử dụng trình hỗ trợ `modern_wire.py` được chia sẻ, vì vậy thay đổi trình hỗ trợ đó không chọn nó.

Bộ môđun 05 Python chạy từ `05-AdvancedTopics`: nó cài đặt `requirements-test.txt`, biên dịch cú pháp Python, chạy `pytest tests -q`, và thực thi `samples/advanced_client.py` và `samples/queue_transport.py`. Tìm kiếm web và Foundry ghi chép các ứng cử viên ánh xạ đến bộ này chứ không phải là một công việc thiếu biểu thức thứ hai. Phân loại tài liệu của kiểm toán gốc mô-đun ban đầu được bảo tồn như bằng chứng lịch sử, trong khi đăng ký bộ ứng dụng rõ ràng thúc đẩy xác thực hiện tại thành có thể thực thi. Các kiểm thử gốc thực thi sổ ghi chép ngoại tuyến với các trình giả lập của nhà cung cấp mẫu; điều này không thiết lập nhà cung cấp trực tiếp, triển khai hoặc phạm vi môi giới. Mẫu Java lồng nhau vẫn là một công việc Maven riêng biệt.

Mẫu đóng góp của Module 06 chạy từ gốc kho mã: cài đặt `06-CommunityContributions/samples/python/requirements-test.txt`, chạy pytest với mẫu đó, sau đó thực hiện `client.py` thực của nó. Giai đoạn xây dựng của nó chỉ là biên dịch cú pháp Python, không phải là xây dựng đóng gói. Các biểu đồ mới được bao phủ bởi mô hình `/06-CommunityContributions/**` pip Dependabot.

Môđun 07 cũng chạy mẫu kịch bản từ gốc kho mã. Nó cài đặt `07-LessonsfromEarlyAdoption/samples/python/requirements-test.txt`, biên dịch cú pháp mẫu, chạy pytest với thư mục `tests` của mẫu, sau đó thực thi `client.py` thực của nó. Phần biểu diễn của nó có pip `/07-LessonsfromEarlyAdoption/**` rõ ràng Ảnh hưởng đến.

Bộ ứng dụng Python chính tắc của môđun 08 chạy từ kho gốc. Nó cài đặt `08-BestPractices/samples/python/requirements.txt`, biên dịch cú pháp trong mẫu đó và `08-BestPractices/reliability-sidecars/python`, và chạy `unittest discover -p "test_*.py" -v` bản địa riêng biệt trong mỗi nhánh. Ví dụ MCP chuẩn mới và các kiểm tra độ tin cậy thư viện tiêu chuẩn được bảo tồn có chung một công việc; hoặc cây con chọn nó. Không có phụ thuộc pytest hay biểu thức riêng lẻ nào được phát minh cho các kiểm tra độ đáng tin cậy. Biểu thức mẫu mới được bao phủ bởi mẫu Phụ thuộc `/08-BestPractices/**` pip hiện có.

Mẫu Python của mô-đun 09 sử dụng bộ bộ thư viện tiêu chuẩn `unittest` gốc, không phải phụ thuộc pytest thêm vào. Từ gốc của kho mã, nó cài đặt `requirements.txt` của mẫu, chạy `pip check`, biên dịch cú pháp mẫu và phát hiện ra `test_*.py` dưới `09-CaseStudy/docs-mcp/solution/python`. Mã thoát zero-test gốc của Python 3.13 được lan truyền thay vì bị bỏ qua. Các bài kiểm thử này sử dụng các server SDK cục bộ; quyền truy cập Microsoft Learn trực tiếp bị loại trừ.

Mô-đun gốc `pyproject.toml` và `uv.lock` cung cấp một bộ Python kinh điển cho bài thực hành 2, 3 và 4. Nó cài đặt `.[dev]` và Playwright Chromium, biên dịch cú pháp Python, và chạy `pytest -q tests` từ root mô-đun. Các đường dẫn gói Inspector lỗi thời vẫn còn trong ánh xạ kiểm toán lịch sử, nhưng biến mất khi các tệp của chúng bị xóa. Một khóa còn lại thực tế vẫn còn được kiểm kê thay vì giả định gỡ bỏ. Bản xây dựng nguồn Inspector tùy chọn không phải là một phần của hợp đồng thử này.

Mô-đun 11 bổ sung một ứng dụng Python chính tắc tại `11-MCPServerHandsOnLabs/solution`, được phát hiện khi có biểu đồ của nó. 13 nguồn gốc bài học tài liệu vẫn giữ nguyên phân loại kiểm toán. Thay đổi bất cứ nơi nào trong Mô-đun số chọn ứng dụng chính tắc vì các bài kiểm thử ngoại tuyến cũng kiểm tra tài liệu bài học và SQL. Hợp đồng lệnh rõ ràng của nó cài đặt `requirements-test.txt`, biên dịch cú pháp Python và chạy pytest; xác nhận Live PostgreSQL vẫn là tùy chọn và không được yêu cầu bởi quy trình làm việc này.

Tệp `sample-selection.json` đã tải lên ghi lưu ánh xạ kiểm tra, mỗi bản kê đã tìm thấy, và phân loại của nó, và các gốc thực hiện đã chọn. Các thư mục bản kê mới được tìm thấy tự động; kiểm tra độ bao phủ bị lỗi nếu ecosystem/directory của chúng nằm ngoài `.github/dependabot.yml`. Các bản dịch đã tạo ra, các cài đặt phụ thuộc và kết xuất xây dựng bị loại khỏi việc tìm thấy.

## Hợp đồng lệnh gốc

Người chạy thực hiện **cài đặt**, **xây dựng**, rồi **kiểm thử**, dừng lại với mã thoát khác số không khi gặp lỗi nào. Thiếu lệnh là lỗi, không bao giờ bỏ qua `--if-present`.

Mẫu môđun độc lập 02 theo lệnh khôi phục chính xác của chủ sở hữu, `npm ci --no-audit --no-fund`, sau đó `npm run build` và `npm test`. Lệnh khôi phục đó không phải là kiểm toán bảo mật phụ thuộc. Kịch bản `test:inspector` tùy chọn của nó yêu cầu một Inspector được xây dựng nguồn được xác minh riêng thông qua `INSPECTOR_CLI` và không được đưa vào hợp đồng kiểm thử gốc này.

| Hệ sinh thái | Cài đặt / xây dựng / thử mặc định |
|---|---|
| npm | `npm ci` / `npm run build` / `npm test` |
| pip | Cài đặt dự án hoặc yêu cầu cục bộ và cài đặt biên dịch cú pháp pytest / `compileall` / `pytest -q` |
| Maven | `dependency:go-offline` / `clean package -DskipTests` / `verify -DfailIfNoTests=true` |
| NuGet | Phục hồi và xây dựng dự án / kiểm thử một dự án kiểm thử thực tế, không bao giờ là một dự án sản xuất |
| Hàng hóa | Bị khoá fetch / build bị khoá / kiểm thử bị khoá, thất bại nếu phát hiện kiểm thử tìm thấy không có kiểm thử |

Lệnh VSTest cũng yêu cầu kết quả TRX mới với các kiểm thử đã thực hiện. môi trường chạy Python đã cấu hình từ chối phát hiện `unittest` rỗng. Bộ khói của giao diện điều khiển.NET thoát khi gặp lỗi khẳng định. Java sử dụng Maven 3.9.16 từ kho mã Apache chính thức, kiểm tra với [Tổng kiểm tra SHA-512](https://archive.apache.org/dist/maven/maven-3/3.9.16/binaries/apache-maven-3.9.16-bin.tar.gz.sha512) của nó. Phục hồi phân chia phụ thuộc, đóng gói sạch và xác minh bảo tồn vòng đời `mvn -B -ntp clean verify` đã xác minh của chủ sở hữu mẫu trong khi làm cho mỗi pha có thể nhìn thấy. Lỗi Java tải lên `target/surefire-reports` khi có báo cáo đó. Đây không phải là quét phụ thuộc-vulnerability: một nguồn cấp NVD không sẵn sàng không phải là bằng chứng của quét sạch.

Biên dịch cú pháp Python không phải là một bản xây dựng đóng gói. Các mẫu cần xây dựng bánh xe, các dự án thử dùng chung, hay các lệnh khác phải khai báo chúng một cách rõ ràng. Việc giải quyết quan hệ phụ thuộc được điều chỉnh bởi các biểu thức và khóa riêng của mỗi mẫu; các hàm chốt không cho rằng mọi quan hệ phụ thuộc của mẫu bị khóa.

Ghi đè lên một gốc nguồn trong đối tượng `commands` của registry với chính xác ba pha không rỗng, mỗi pha chứa một hoặc nhiều mảng đối số:

```json
{
  "install": [["dotnet", "restore", "../../tests/Example.Tests.csproj"]],
  "build": [["dotnet", "build", "../../tests/Example.Tests.csproj", "--no-restore"]],
  "test": [["dotnet", "test", "../../tests/Example.Tests.csproj", "--no-build"]]
}
```

Lệnh chạy từ thư mục của mẫu đó, trừ khi bộ của nó đặt `working_directory` một cách rõ ràng. Giữ cho các cạnh phụ thuộc của người trợ giúp trong `shared_inputs` được đồng bộ với các đè. Đặc biệt, `03-GettingStarted/tests/dotnet/ProtocolSmoke.cs` ảnh hưởng đến cả hai mô-đun 03 và 04. Đừng thay thế một bản xây dựng hay một lời gọi zero-test cho một kiểm tra hành vi.

## Kiểm tra cục bộ

```powershell
python -m unittest discover -s .github/scripts -p "test_*.py" -v
python .github/scripts/samples_ci.py --full --report sample-selection.json
python .github/scripts/samples_ci.py --base <full-base-sha> --head <full-head-sha>
python .github/scripts/samples_ci.py --run 03-GettingStarted/samples/python
```

Giữ các báo cáo đã tạo bên ngoài thanh ghi khi không chuẩn bị tạo tác phẩm CI. Bộ chọn và các kiểm tra hồi quy của nó chỉ cần thư viện chuẩn Python. Chạy một mẫu cần có môi trường chạy và bộ quản lý gói tương ứng. Một kiểm tra bộ chọn thành công thiết lập hành vi cơ sở hạ tầng, không phải sự phù hợp với mẫu hay chạy đầy đủ thành công.
