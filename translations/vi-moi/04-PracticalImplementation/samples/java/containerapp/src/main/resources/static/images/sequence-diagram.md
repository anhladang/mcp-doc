# Từ yêu cầu tính toán đến kết quả kiểm tra an toàn nội dung

Ứng dụng web kiểm tra nội dung người dùng gửi trước khi gọi công cụ tính toán. Nếu đầu vào an toàn, LangChain4j chuyển yêu cầu qua MCP client đến server tính toán bằng Streamable HTTP. Ứng dụng kiểm tra cả câu trả lời của bot trước khi hiển thị kết quả.

Trong sơ đồ, mỗi nhóm nội dung đều phải có mức độ nghiêm trọng dưới 2 để vượt qua bước kiểm tra. Nếu đầu vào không an toàn, ứng dụng cảnh báo và bỏ qua phép tính. Nếu câu trả lời bị đánh dấu, ứng dụng hiển thị cảnh báo kèm kết quả phân tích. Phần phân tích này có chứa câu trả lời bị đánh dấu.

```mermaid
sequenceDiagram
    actor User
    participant WebApp as Web App<br/>(ContentSafetyController)
    participant SafetyService as Content Safety Service
    participant AzureAPI as Azure Content Safety API
    participant LangChain as LangChain4j
    participant McpClient as MCP Client
    participant McpServer as MCP Calculator Server<br/>(Port 8080)
    participant CalcService as Calculator Service

    %% User Interaction
    User->>WebApp: Enter calculation prompt
    WebApp->>WebApp: Create PromptRequest

    %% Content Safety Check
    WebApp->>SafetyService: processPrompt(prompt)
    SafetyService->>AzureAPI: analyzeText(prompt)
    AzureAPI-->>SafetyService: AnalyzeTextResult
    SafetyService->>SafetyService: Check if content is safe<br/>(severity < 2 for all categories)

    %% Processing Flow - Safe Content
    alt Content is safe
        SafetyService->>LangChain: Pass prompt to Bot.chat()
        LangChain->>McpClient: Process prompt
        McpClient->>McpServer: Call calculator tool via Streamable HTTP
        McpServer->>CalcService: Execute calculation<br/>(add, subtract, multiply, etc.)
        CalcService-->>McpServer: Calculation result
        McpServer-->>McpClient: Tool execution result
        McpClient-->>LangChain: Tool result
        LangChain-->>SafetyService: Bot response
        SafetyService->>AzureAPI: Analyze bot response
        AzureAPI-->>SafetyService: Output safety analysis
        alt Response is safe
            SafetyService-->>WebApp: Return response and both analyses
            WebApp-->>User: Display calculation result and safety info
        else Response is unsafe
            SafetyService-->>WebApp: Return warning and analyses
            WebApp-->>User: Display warning and safety analyses<br/>(analysis includes the flagged response)
        end
    else Content is unsafe
        SafetyService-->>WebApp: Return result map<br/>{isSafe: "false", safetyResult: details}
        WebApp-->>User: Display safety warning<br/>(without calculation)
    end
```
