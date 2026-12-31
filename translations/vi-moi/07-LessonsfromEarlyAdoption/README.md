# Kinh nghiệm của những nhóm triển khai MCP đầu tiên

[![Video giới thiệu kinh nghiệm áp dụng MCP giai đoạn đầu](../../../images/video-thumbnails/08.png)](https://youtu.be/jds7dSmNptE)

Nếu video dùng cú pháp SDK cũ, hãy đối chiếu với mã nguồn đúng phiên bản bên dưới.

MCP chuẩn hóa cách truy cập công cụ, tài nguyên và mẫu prompt. Giao thức không tự chọn mô hình, bảo đảm tuân thủ quy định ngành hay bảo đảm mọi thao tác của công cụ đều an toàn. Trong mô-đun này, bạn sẽ phân biệt **tình huống giả định dùng để học** với **dự án thực tế có tài liệu công bố**, rồi chạy một ứng dụng trên máy để thử các tình huống giả định.

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ trung cấp**, có hướng dẫn cho người mới. Phần chính và bài tập trên máy mất khoảng 20–40 phút, chưa tính thiết lập và tải xuống. Các dự án tự chọn cần thêm thời gian.

## Trước khi bắt đầu

Hãy ôn lại [Mô-đun 06 – Cộng đồng và cách đóng góp](../06-CommunityContributions/README.md). Bạn cần hiểu mối liên hệ giữa host, client, server, công cụ, tài nguyên và prompt. Nếu còn lúng túng, xem lại [các khái niệm cốt lõi](../01-CoreConcepts/README.md). Bài tập cần Python và terminal. [Hướng dẫn thiết lập](samples/python/README.md) ghi rõ phiên bản. Bạn không cần tài khoản đám mây hay dữ liệu khách hàng thật.

Các thuật ngữ sau được dùng xuyên suốt bài.

- **Fixture** là bộ dữ liệu cố định dùng để kiểm thử. **Định tuyến mô hình** là chọn nhà cung cấp mô hình để xử lý một yêu cầu. **Phân quyền** là kiểm tra xem một người hay hệ thống đã xác định danh tính có được phép thực hiện thao tác hay không.
- **SDK** là bộ công cụ phát triển phần mềm. **Lược đồ (schema)** mô tả cấu trúc dữ liệu. **Kênh truyền (transport)** chuyển thông điệp giữa client và server.
- **JSON-RPC** là định dạng MCP dùng cho yêu cầu, phản hồi và thông báo. **Siêu dữ liệu (metadata)** là thông tin bổ sung đính kèm thông điệp.
- **Bộ nhớ đệm (cache)** lưu tạm kết quả để dùng lại. **Tenant** là một tổ chức hoặc khách hàng có dữ liệu được quản lý tách biệt với các khách hàng khác.

Bạn nên chạy client trên máy, đọc ba tình huống rồi làm phần tự kiểm tra. Nếu muốn, hãy xem thêm [hướng dẫn về MCP server của Microsoft](microsoft-mcp-servers.md) trước khi chuyển sang [Mô-đun 10 – Xây dựng quy trình với MCP](../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md).

## Mục tiêu bài học

- Phân tích nhu cầu tích hợp trong hỗ trợ khách hàng, y tế và tài chính.
- Xây dựng và chạy ứng dụng MCP có công cụ, tài nguyên và mẫu prompt.
- Phân biệt tính năng giao thức với chính sách của host, nhà cung cấp và hệ thống phân quyền.
- Đánh giá một giải pháp bên ngoài dựa trên tài liệu và kết quả chạy thực tế.
- Thiết kế thử nghiệm về định tuyến, quản lý prompt và tạo nội dung có bước xét duyệt.

## Chạy ứng dụng mẫu

Hãy bắt đầu với [ví dụ Python](samples/python/README.md) dùng SDK chính thức `mcp==2.3.0` và dữ liệu giả lập. Bạn không cần tài khoản, khóa API, hồ sơ bệnh nhân, cơ sở dữ liệu hay tài nguyên trả phí. Bạn cũng không cần tải mô hình.

[Server](../../../07-LessonsfromEarlyAdoption/samples/python/server.py) cung cấp ba công cụ chỉ đọc, một tài nguyên và một mẫu prompt. [Client](../../../07-LessonsfromEarlyAdoption/samples/python/client.py) khởi chạy server qua luồng vào và ra tiêu chuẩn (stdio), tìm hiểu các tính năng được hỗ trợ rồi lần lượt dùng thử. Làm theo README của ví dụ để chạy một lần. Hãy giữ kết quả JSON trên màn hình khi đọc các tình huống bên dưới. Nếu bước discovery hết thời gian chờ, xem phần khắc phục sự cố trong README. Trong lúc tìm nguyên nhân, bạn có thể dựa vào các giá trị dự kiến để học tiếp.

Ba tình huống dùng chung một ngôn ngữ lập trình để bạn dễ so sánh. Nếu muốn xem cách triển khai bằng ngôn ngữ khác, hãy tham khảo [ví dụ C#](https://github.com/microsoft/mcp-for-beginners/tree/f2b321767b9f6197f950dc3e6ff5dd0b57542803/04-PracticalImplementation/samples/csharp) và [ví dụ Java](https://github.com/microsoft/mcp-for-beginners/tree/f2b321767b9f6197f950dc3e6ff5dd0b57542803/04-PracticalImplementation/samples/java/containerapp) ở phiên bản mã nguồn được dẫn. Đó là các ví dụ riêng của mô-đun 04, không triển khai lại ba tình huống của mô-đun 07.

### Những thay đổi của giao thức

[Nhật ký thay đổi ngày 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) mô tả các thay đổi liên quan. SDK xử lý thông điệp giao thức để mã ứng dụng tập trung vào công cụ và dữ liệu.

- Mỗi yêu cầu tự mang đủ thông tin, không cần bước bắt tay `initialize`/`notifications/initialized` hay phiên làm việc ở tầng giao thức.
- `server/discover` cho biết phiên bản và tính năng server hỗ trợ.
- Trường `_meta` trên mỗi yêu cầu chứa phiên bản giao thức và các khả năng của client. Trường `resultType` xác định loại kết quả. Với kết quả có thể lưu vào bộ nhớ đệm, `ttlMs` cho biết kết quả còn mới trong bao nhiêu mili giây và `cacheScope` cho biết phạm vi dùng chung hay riêng.
- Tài nguyên không tồn tại trả về lỗi JSON-RPC `-32602`. Phiên bản không được hỗ trợ trả về `-32022`.
- Yêu cầu Streamable HTTP cần header `Mcp-Method` và trong một số trường hợp cần cả `Mcp-Name`. Ví dụ dùng stdio nên **không kiểm thử header HTTP hoặc phân quyền từ xa**.
- Tránh dùng Roots, Sampling và Logging trong ứng dụng mới vì MCP đã khuyến cáo ngừng sử dụng. Hãy để ứng dụng gọi nhà cung cấp mô hình và ghi thông tin chẩn đoán của server stdio vào stderr.

SDK đảm nhiệm việc đóng gói thông điệp. Trong Python, chỉ cấu hình `Client(mode="2026-07-28")` chưa chứng minh client đã hỏi server, vì chế độ này khởi tạo sẵn kết quả discovery cục bộ. Client mẫu gửi yêu cầu đến tiến trình con rồi kiểm tra và áp dụng phản hồi. SDK vẫn có thể hỗ trợ client cũ. Ví dụ này không kiểm tra việc từ chối client cũ.

<a id="three-illustrative-scenarios"></a>

## Ba tình huống minh họa

Đây là **tình huống hư cấu dùng để đào tạo**. Chúng không mô tả khách hàng thật, kể cả khách hàng ẩn danh. Không có số liệu chứng minh tiết kiệm chi phí, cải thiện kết quả lâm sàng, rút ngắn thời gian triển khai hay chứng nhận tuân thủ đi kèm.

### Tình huống 1 – Hỗ trợ khách hàng trong doanh nghiệp

**Bài toán.** Nhiều nhóm hỗ trợ muốn trả lời nhất quán dù đang thử các nhà cung cấp mô hình khác nhau. Kho kiến thức chung cần độc lập với dữ liệu huấn luyện của mô hình. Quyền đọc tài liệu không được kéo theo quyền sửa tài khoản khách hàng.

**Thiết kế.** Cung cấp các bài hướng dẫn đã duyệt qua công cụ chỉ đọc, hiển thị phiên bản từng bài và chuẩn bị mẫu prompt dùng lại để rà soát câu trả lời. Host chọn mô hình và trình bản trả lời dự kiến cho người duyệt. Nếu sau này thêm công cụ ghi phiếu hỗ trợ, bạn cần quy định riêng cách phân quyền và xác nhận. Viết yêu cầu xin phép trong prompt chưa đủ để buộc hệ thống thực hiện bước đó.

**Thử trên máy.** Tìm mục `support` trong kết quả JSON. Client gọi `lookup_support_article` với `topic="billing"`. Kết quả có bài `KB-DEMO-001`, phiên bản bài, hướng dẫn cố định và `requires_human_review=true`. Chủ đề `account_access` cảnh báo không được hỏi mật khẩu hoặc access token. Nếu chủ đề không tồn tại, công cụ báo lỗi rõ ràng.

Prompt `review_support_response` chứa bài đã chọn cùng phiên bản. Lấy prompt không tự chạy mô hình hay gửi trả lời cho khách hàng. Tài nguyên `training://scenarios` mô tả bộ dữ liệu cố định và phạm vi dữ liệu được phép sử dụng.

**Bài học.** MCP chuẩn hóa cách ứng dụng lấy ngữ cảnh đã duyệt. Ứng dụng vẫn phải định tuyến mô hình, lưu thông tin xác thực, tách biệt bộ nhớ đệm, buộc thực hiện bước xét duyệt và quản lý quyền trên hệ thống phiếu hỗ trợ. Chú thích công cụ chỉ là gợi ý.

**Bài tập thiết kế.** Đề xuất khóa bộ nhớ đệm gồm tenant, phiên bản bài viết, ngữ cảnh phân quyền và cấu hình mô hình. Giải thích cách vô hiệu hóa câu trả lời đã lưu khi thu hồi quyền truy cập. Đừng lưu nội dung khách hàng chỉ vì hai yêu cầu trông giống nhau.

**Cách đánh giá.** Dùng cùng bộ câu hỏi giả lập và tiêu chí chấm cho mỗi nhà cung cấp. Ghi riêng độ chính xác, mức độ dẫn nguồn, độ trễ, số token và đơn giá thực tế dùng để tính chi phí. Ví dụ không gọi mô hình nên chưa có bằng chứng về chi phí mô hình hay chất lượng câu trả lời.

### Tình huống 2 – Tra cứu tài liệu y tế và rà soát chuyên môn

**Bài toán.** Một nhóm lâm sàng muốn tập rà soát bản tóm tắt do AI tạo mà không để lộ dữ liệu bệnh nhân hay nhầm lẫn giữa tra cứu tài liệu với chẩn đoán.

**Thiết kế.** Bắt đầu bằng một ca giả định cố định, có nguồn gốc rõ ràng. Triển khai thực tế đòi hỏi xác minh danh tính, phân quyền theo từng hồ sơ, giới hạn truy cập ở mức tối thiểu cần thiết, quy định thời gian lưu dữ liệu và bảo vệ các bản ghi phục vụ kiểm toán. Cơ sở y tế phải tự đánh giá yêu cầu pháp lý, chuyên môn và hợp đồng có liên quan. Một thiết lập SDK không thể chứng nhận tuân thủ HIPAA.

**Thử trên máy.** Tìm mục `healthcare`. Client gọi `get_training_case` với `case_id="DEMO-001"`. Kết quả mô tả quy trình giả định gồm ba bước rà soát. Xác nhận đang dùng đúng dữ liệu mẫu, đối chiếu với nguồn đã duyệt và nhờ người có chuyên môn lâm sàng đánh giá phần diễn giải. Công cụ không nhận triệu chứng, bệnh sử, mã bệnh nhân hay truy vấn tùy ý. Truyền mã ca khác hoặc thiếu đối số bắt buộc sẽ gây lỗi.

**Bài học.** Xác định rõ phạm vi dữ liệu trước khi kết nối với hồ sơ sức khỏe điện tử (EHR). Ví dụ chỉ lấy tài liệu đào tạo. Nó không chẩn đoán, đề xuất điều trị, tích hợp EHR hay chứng minh hiệu quả lâm sàng.

**Bài tập thiết kế.** Vẽ ranh giới phân quyền giữa host, MCP server và kho EHR. Xác định nơi kiểm tra quyền của nhân viên y tế trong **từng yêu cầu**. Mô tả những sự kiện hữu ích cho kiểm toán mà không đưa nội dung hồ sơ vào nhật ký chẩn đoán phần mềm.

**Cách đánh giá.** Dùng dữ liệu giả lập được chuyên gia lâm sàng phê duyệt để đánh giá mức độ bám sát nguồn và thông tin bị bỏ sót. Nhóm chưa nghiên cứu lâm sàng, triển khai thực tế hay đánh giá tuân thủ nên không thể kết luận về độ an toàn, hiệu quả thực tế hay tuân thủ pháp luật.

### Tình huống 3 – Tính toán rủi ro tài chính

**Bài toán.** Nhiều phòng ban cần lặp lại cùng một phép tính với đầu vào rõ ràng và công thức truy vết được. Những con số mô hình đưa ra khi chưa được kiểm tra không đáp ứng yêu cầu đó.

**Thiết kế.** Viết phép tính cho kết quả xác định trong mã ứng dụng. Qua MCP, giới hạn đầu vào và trả kết quả có cấu trúc. Quản lý phiên bản công thức riêng với phiên bản giao thức và lưu đủ thông tin nguồn để người khác có thể kiểm tra.

**Thử trên máy.** Tìm mục `finance`. Client gọi `estimate_demo_expected_loss` với các đối số dạng chuỗi sau.

```json
{
  "exposure_usd": "1000.00",
  "default_probability": "0.02",
  "recovery_rate": "0.40"
}
```

Trong ví dụ, tổn thất kỳ vọng bằng giá trị chịu rủi ro nhân với xác suất vỡ nợ rồi nhân với (1 − tỷ lệ thu hồi). Kết quả là `"12.00"` USD. Đầu ra có các chuỗi đầu vào, `formula_version="demo-el-v1"`, `synthetic=true` và ghi chú nêu rõ đây chỉ là công thức minh họa, chưa được hiệu chỉnh thành mô hình rủi ro và không dùng làm lời khuyên tài chính.

Số tiền là chuỗi thập phân từ 0 đến `999999999.99`, tối đa hai chữ số sau dấu thập phân. Xác suất và tỷ lệ thu hồi nằm trong đoạn từ 0 đến 1, tối đa bốn chữ số sau dấu thập phân. Ứng dụng từ chối ký pháp khoa học, giá trị không hữu hạn và dữ liệu ngoài khoảng cho phép. Kiểu `Decimal` tránh sai lệch do số dấu phẩy động nhị phân. Kết quả làm tròn đến cent theo quy tắc đúng nửa cent thì làm tròn lên (round-half-up).

**Bài học.** Kết quả lặp lại được chưa chứng minh mô hình đã hiệu chỉnh đúng, công bằng, được cơ quan quản lý chấp thuận hoặc phù hợp để cho vay hay đầu tư. Những kết luận đó cần bằng chứng độc lập và cơ chế quản trị riêng.

**Bài tập thiết kế.** Dùng dữ liệu giả lập để thêm phiên bản công thức thứ hai. Yêu cầu chọn rõ phiên bản và viết ca kiểm thử hồi quy ở các ngưỡng làm tròn. Giải thích cách kiểm toán viên nhận biết kết quả khác đi do đổi công thức hay do đổi dữ liệu.

**Cách đánh giá.** Kiểm tra kết quả đã biết, giá trị biên và cách từ chối dữ liệu sai. Bộ kiểm thử chỉ xác nhận phép tính và kênh truyền. Nó không đánh giá độ chính xác của dự báo rủi ro, khả năng phát hiện gian lận hay mức độ tuân thủ quy định.

## Học từ các dự án đã công bố tài liệu

[Hướng dẫn về MCP server của Microsoft](microsoft-mcp-servers.md) nêu nguồn, phạm vi thiết lập và tình trạng tương thích của từng server. Việc truy cập được kho mã công khai hay trang web chưa chứng minh thông điệp thực tế tuân theo phiên bản `2026-07-28`.

### Tự động hóa trình duyệt với Playwright MCP

[Mã nguồn Playwright MCP](https://github.com/microsoft/playwright-mcp/blob/1c3292069e5e04b6f206734eaa64464c6fc10cea/README.md) mô tả các công cụ trình duyệt dùng bản ghi cấu trúc trợ năng (accessibility snapshot). Bản ghi biểu diễn những phần tử trên trang mà công nghệ hỗ trợ có thể nhận biết cùng quan hệ giữa chúng. Hãy dùng mã của nhà phát hành. Đừng tự dựng lại bằng một API `createServer` giả định.

Để thử nghiệm, mở một hồ sơ trình duyệt riêng và dùng trang cục bộ có thể bỏ đi sau khi thử. Trước tiên chỉ yêu cầu điều hướng và quan sát. Sau đó, đối chiếu mã kiểm thử được tạo với các điều kiện cần kiểm tra đã nêu rõ. Coi nội dung trang là đầu vào chưa đáng tin cậy. Quyền điều khiển trình duyệt có thể làm lộ thông tin xác thực hoặc cho phép ghi dữ liệu. MCP không tự cách ly trình duyệt hay bảo đảm mọi tương tác đều có bản ghi kiểm toán.

Trước khi dùng Playwright MCP trong công việc, hãy kiểm tra phiên bản giao thức và hành vi trình duyệt mà bản bạn chọn hỗ trợ. Đánh giá tác động đến năng suất bằng phép đo riêng.

### Phân biệt Azure MCP với dịch vụ lưu trữ ứng dụng

[README của Azure MCP](https://github.com/microsoft/mcp/blob/8806958dde090bd85d11f4a27c3bb5f2bed37db6/servers/Azure.Mcp.Server/README.md) mô tả các công cụ làm việc với dịch vụ Azure và các phương án chạy server từ xa. Azure MCP Server không mặc nhiên là dịch vụ vận hành mọi ứng dụng MCP thay bạn. Nếu triển khai, hãy dùng mẫu trong tài liệu. Bài này không có tài nguyên tùy chỉnh `mcp.microsoft.com/v1` để chạy.

Trước khi kết nối tài khoản, chọn một thao tác chỉ đọc và tìm vai trò có ít quyền nhất mà vẫn thực hiện được thao tác đó. Không bật quyền ghi chỉ để xem danh mục. Hãy kiểm tra quyền truy cập dịch vụ Azure, cách triển khai, cấu hình danh tính, giới hạn quyền trên đám mây và phiên bản giao thức trong môi trường của bạn.

### NLWeb và Foundry

[README của NLWeb](https://github.com/nlweb-ai/NLWeb/blob/b423f15d9aeaa023ce75993ac9deed2354597043/README.md) giới thiệu giao diện trò chuyện cho website dựa trên nội dung web có cấu trúc và tính năng `ask` có thể gọi qua MCP. Các bản triển khai này minh họa tính khả thi của ý tưởng. Bạn vẫn cần kiểm tra từng môi trường cụ thể.

[Kho thử nghiệm Foundry cũ](https://github.com/microsoft-foundry/mcp-foundry/blob/93bc2600ad0e65f6aac4de319347236be8bed580/README.md) hiện dẫn đến bản xem trước của Foundry MCP Server từ xa. Không áp dụng hướng dẫn khởi chạy thử nghiệm cũ cho dịch vụ hiện hành. Hãy kiểm tra phiên bản giao thức được hỗ trợ và mức độ sẵn sàng vận hành của bản triển khai cụ thể. Không nên giả định hai dự án đã đo lường hiệu quả với khách hàng.

## Dự án thực hành

Đây là đề bài mở rộng để bạn tự triển khai, chưa có lời giải hoàn chỉnh hay kết quả kiểm thử. Hãy bắt đầu trên máy với dữ liệu và dịch vụ mô phỏng.

### Dự án 1 – Định tuyến giữa nhiều nhà cung cấp

**Mục tiêu.** Giữ nguyên một giao diện MCP khi so sánh ba bộ chuyển đổi (adapter) cho mô hình.

Đặt chính sách định tuyến ở host, dùng mã định danh rõ ràng cho nhà cung cấp và mô hình. Bắt đầu với ba dịch vụ mô phỏng cục bộ có kết quả xác định. Thử các trường hợp dịch vụ không khả dụng, hết thời gian chờ và định dạng phản hồi khác nhau. Không đưa thông tin xác thực vào prompt hay kho mã. Chỉ thêm bộ nhớ đệm tách theo tenant sau khi đã quy định cách vô hiệu hóa dữ liệu cũ. Ghi nhận quyết định định tuyến, độ trễ và lỗi mà không ghi nội dung yêu cầu nhạy cảm.

**Tiêu chí nghiệm thu.** Chạy cùng bộ dữ liệu qua từng adapter, cho biết bên nào xử lý mỗi yêu cầu, kiểm tra lỗi quá thời gian có được chuyển về bên gọi hay không và chứng minh dữ liệu đệm không lọt sang tenant hay phạm vi quyền khác. Nếu dùng bảng theo dõi, hãy hiển thị số liệu đo được, không tự ước đoán mức tiết kiệm.

### Dự án 2 – Quản lý phiên bản prompt đã duyệt

**Mục tiêu.** Quản lý phiên bản, xét duyệt và lấy prompt qua một API nhất quán.

Bổ sung kho prompt có phiên bản vào tình huống hỗ trợ khách hàng. Tách bản nháp khỏi bản đã duyệt, buộc quy trình phê duyệt diễn ra trong mã ứng dụng và kiểm tra quyền đọc riêng với quyền sửa. Ghi lại phiên bản prompt trong kết quả đánh giá. Với MCP hiện hành, danh mục công cụ phải độc lập với các yêu cầu trước đó trên cùng kết nối. Kiểm tra quyền truy cập dữ liệu được bảo vệ khi thực thi.

**Tiêu chí nghiệm thu.** Chứng minh hệ thống từ chối thay đổi trái phép, không thể trả bản nháp dưới dạng bản đã duyệt và có thể lặp lại đánh giá với phiên bản chỉ định. Chỉ dùng kho kiểm thử cục bộ.

### Dự án 3 – Tạo nội dung có người xét duyệt

**Mục tiêu.** Xây dựng quy trình tạo nội dung có xét duyệt, phản hồi và truy vết nguồn.

Dùng công cụ hỗ trợ và mẫu prompt để chuẩn bị ngữ cảnh cho mô hình mô phỏng trên máy. Tách nội dung truy xuất khỏi chỉ dẫn đáng tin cậy. Lưu phiên bản nguồn, cấu hình mô hình và quyết định của người duyệt cùng từng bản nháp. Việc công bố phải là thao tác riêng, cần cấp quyền rõ ràng. Trong bài tập, không gửi email thật, ghi vào hệ thống phiếu hỗ trợ thật hay đăng lên mạng xã hội.

**Tiêu chí nghiệm thu.** Minh họa việc tạo bản nháp, cả hai nhánh duyệt và từ chối, cùng trường hợp đầu vào chứa chỉ dẫn gây hiểu nhầm. Ngoài độ trôi chảy của câu chữ, hãy đo mức độ chính xác so với các bài hướng dẫn cố định.

## Câu hỏi nghiên cứu tiếp theo

Đây là những vấn đề còn cần tìm hiểu. Giao thức chưa bảo đảm sẵn các kết quả này.

- Khi nhiều tổ chức cùng dùng hệ thống, quyền truy cập và thời hạn dữ liệu đệm nên phối hợp ra sao?
- Trong quy trình đa phương thức nào, dùng tài nguyên MCP sẽ có lợi hơn truyền dữ liệu vào công cụ?
- Trước khi bật server vừa nâng cấp, host có thể so sánh thay đổi lược đồ, quyền và phiên bản bằng cách nào?
- Ngoài mô tả của nhà phát hành, registry nên yêu cầu thêm bằng chứng gì?
- Khi triển khai ở biên mạng (edge), nên cân đối giới hạn tài nguyên và độ trễ phản hồi như thế nào?

Hãy đối chiếu đề xuất với [đặc tả hiện hành](https://modelcontextprotocol.io/specification/2026-07-28/) và [các phần mở rộng](https://modelcontextprotocol.io/extensions/overview). Đừng giới thiệu một quy trình chứng nhận hay phần mở rộng về tuân thủ mới ở mức đề xuất như tính năng đã có.

<a id="check-your-understanding"></a>

## Kiểm tra kiến thức

1. Trường nào trong kết quả client cho biết ca y tế là dữ liệu giả lập? Vì sao kết quả đó chưa chứng minh hiệu quả lâm sàng?
2. Kiểm tra `finance.expected_loss_usd` có bằng `"12.00"` không. Tính 1.000 × 0,02 × (1 − 0,40) rồi đối chiếu.
3. Nếu prompt yêu cầu người duyệt, ứng dụng còn phải làm gì trước khi công bố câu trả lời?

**Đối chiếu.** Trường `synthetic` trong đối tượng y tế có giá trị `true`. Một ví dụ hư cấu không thể thay cho nghiên cứu lâm sàng. Phép tính cho kết quả 12 USD. Ứng dụng phải tự thực thi quy trình xét duyệt và kiểm tra quyền. Chỉ dẫn trong prompt không thể tự ngăn thao tác ghi.

## Bài tập mở rộng

1. Thay đổi chính sách ứng dụng của một tình huống nhưng giữ nguyên giao diện MCP. Xác định những ca kiểm thử cần đổi và những ca phải giữ nguyên.
2. Viết đặc tả kỹ thuật cho một dự án thực hành. Nêu phạm vi dữ liệu, cách xử lý lỗi và tiêu chí nghiệm thu có thể kiểm thử bằng mã.
3. Chọn một server bên ngoài từ tài liệu đi kèm. Ghi chính xác bản phát hành, phiên bản host, kênh truyền, phản hồi discovery và kết quả của một công cụ chỉ đọc. Nếu không thể chạy bước nào, hãy ghi lại lý do.
4. Đề xuất thử nghiệm trong ngành khác. Tách mục tiêu minh họa khỏi kết quả đã đo và nêu bằng chứng nào sẽ bác bỏ giả thuyết của bạn.

## Tài liệu đọc thêm

- [Python SDK chính thức v2.3.0](https://github.com/modelcontextprotocol/python-sdk/tree/2118f14f8a19bc158d8a1cf90af58d85d187f849)
- [Vòng đời giao thức 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/lifecycle)
- [Phân quyền trong phiên bản 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Danh mục dự án MCP của Microsoft](https://github.com/microsoft/mcp)

## Tóm tắt và bước tiếp theo

Ví dụ dùng MCP để cung cấp tài liệu giả lập và thực hiện phép tính cho kết quả xác định. Ứng dụng vẫn quản lý quyền, xét duyệt và các lời gọi mô hình. Tài liệu mô tả server bên ngoài chưa đủ để xác nhận mức độ an toàn hoặc tương thích.

Bạn có thể xem thêm [hướng dẫn về server của Microsoft](microsoft-mcp-servers.md) hoặc tiếp tục lộ trình với [Mô-đun 10 – Xây dựng quy trình với MCP](../10-StreamliningAIWorkflowsBuildingAnMCPServerWithAIToolkit/README.md).
