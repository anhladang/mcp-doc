# Xác thực đơn giản

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

**Trình độ:** trung cấp. **Thời gian dự kiến:** 60–120 phút, chưa tính thiết lập.
**Chuẩn bị:** học xong [bài Bảo mật MCP](../../02-Security/README.md) và có một MCP server chạy được trên máy.

**Lộ trình:** [Bài trước: Bảo mật MCP](../../02-Security/README.md) |
[Bài tiếp theo: OAuth cho MCP](../../05-AdvancedTopics/mcp-oauth2-demo/README.md).

Bài này giới thiệu thông tin xác thực và cách kiểm tra token, chuẩn bị cho bài OAuth. Máy chủ phân quyền (authorization server) cấp access token. MCP server đóng vai resource server, kiểm tra token trước khi cho truy cập. Ví dụ Python cần một bên cấp token bên ngoài. Ví dụ TypeScript dùng thông tin xác thực trên máy để dạy học, không phải bản triển khai OAuth hoàn chỉnh.

## “Auth” nghĩa là gì?

“Auth” là cách viết tắt chung cho hai việc: authentication (xác thực) và authorization (phân quyền).

- **Xác thực** xác định bên gọi là ai.
- **Phân quyền** xác định người dùng có được truy cập đúng tài nguyên họ yêu cầu không, chẳng hạn các đơn hàng hay sản phẩm này, hoặc được đọc nhưng không được xóa.

## Thông tin xác thực: cách cho hệ thống biết mình là ai

Client gửi thông tin xác thực (credential) đến server, ví dụ mật khẩu, API key hoặc access token. Một API key hay bearer token không nhất thiết xác định được một người cụ thể.

Thông tin này được gửi qua header "Authorization":

```http
Authorization: Bearer secret123
```

Đây là bearer credential trong một ví dụ đơn giản, không phải HTTP Basic. Basic dùng dạng header khác: `Authorization: Basic <base64(username:password)>`. Trong ứng dụng thật, không bao giờ viết cứng cả hai loại bí mật này vào mã.

Luồng hoạt động: người dùng yêu cầu client lấy dữ liệu. Client gửi yêu cầu kèm thông tin xác thực đến server. Server trả dữ liệu, hoặc trả 401 nếu thông tin không hợp lệ.

```mermaid
sequenceDiagram
   participant User
   participant Client
   participant Server

   User->>Client: show me data
   Client->>Server: show me data, here's my credential
   Server-->>Client: 1a, I know you, here's your data
   Server-->>Client: 1b, I don't know you, 401 
```

Lớp xác thực kiểm tra thông tin trước khi hàm xử lý MCP chạy. [Bài tập Python](#-2--implement-a-middleware-for-the-server) cấu hình SDK để kiểm tra token do bên cấp phát hành và yêu cầu scope `Admin.Write`. Bài cũng kiểm tra rằng yêu cầu thiếu thông tin xác thực nhận challenge 401. [Bài tập client TypeScript](#-3--send-web-request-with-credential-via-header) gửi bearer token đến server dạy học trên máy.

Ví dụ Python cơ bản lại yêu cầu `mcp:read`. Hãy xin token có đúng scope mà server bạn đang chạy yêu cầu.

Server từ chối bằng 401 khi thông tin xác thực bị thiếu hoặc không hợp lệ. Nếu thông tin hợp lệ nhưng thiếu quyền, có thể nhận 403.

## Bài tập: triển khai xác thực

Hãy áp dụng những gì vừa học. Kế hoạch:

Server

- Tạo web server và MCP server.
- Viết middleware cho server.

Client

- Gửi yêu cầu web kèm thông tin xác thực trong header.

### -1- Tạo web server và MCP server

> [!NOTE]
> Các ví dụ TypeScript dùng SDK tách gói 2.4.0 với các yêu cầu `2026-07-28` độc lập, có xác thực. Không có bước bắt tay khởi tạo hay session ID ở tầng giao thức. Xem [Những thay đổi của MCP: đặc tả 2026-07-28](../../01-CoreConcepts/mcp-2026-07-28.md).

Bước đầu tiên là tạo web server và MCP server.

**Python**

Tạo MCP server bằng các giao diện xác thực của Python SDK 2.3.0 và chạy ứng dụng HTTP không lưu trạng thái. Theo [hướng dẫn thiết lập ví dụ cơ bản](./code/basic/python/README.md) hoặc [hướng dẫn thiết lập lời giải](./solution/python/README.md), mỗi phần dùng một môi trường riêng.

```python
"""An OAuth protected MCP resource server; tokens come from an external issuer."""

from datetime import datetime, timezone
import os
from pathlib import Path

from dotenv import load_dotenv
from pydantic import AnyHttpUrl
from mcp.server import MCPServer
from mcp.server.auth.settings import AuthSettings
from mcp.server.transport_security import TransportSecuritySettings

from util import JWTVerifier


def create_server(issuer: str, resource: str, jwks_url: str) -> MCPServer:
    """Configure the verifier and RFC 9728 metadata together."""
    server = MCPServer(
        "Protected clock",
        token_verifier=JWTVerifier(issuer, resource, jwks_url),
        auth=AuthSettings(
            issuer_url=AnyHttpUrl(issuer),
            resource_server_url=AnyHttpUrl(resource),
            required_scopes=["Admin.Write"],
            validate_token_resource=True,
        ),
    )

    @server.tool()
    def get_time() -> dict[str, str | float]:
        """Return the current UTC time to authorized callers."""
        now = datetime.now(timezone.utc)
        return {"current_time": now.isoformat(), "timezone": "UTC", "timestamp": now.timestamp()}

    return server


security = TransportSecuritySettings(
    enable_dns_rebinding_protection=True,
    allowed_hosts=["127.0.0.1:*", "localhost:*"],
    allowed_origins=["http://127.0.0.1:*", "http://localhost:*"],
)


if __name__ == "__main__":
    load_dotenv(Path(__file__).with_name(".env"))
    mcp = create_server(os.environ["OAUTH_ISSUER"], os.environ["MCP_RESOURCE"], os.environ["OAUTH_JWKS_URL"])
    mcp.run(
        transport="streamable-http", host="127.0.0.1", port=8000,
        stateless_http=True, transport_security=security,
    )
```

Trong đoạn mã này, chúng ta:

- Cấu hình bộ kiểm tra token, scope bắt buộc và siêu dữ liệu của tài nguyên được bảo vệ.
- Đăng ký công cụ xem giờ và chạy server trên loopback, có kiểm tra Host và Origin.

**TypeScript**

Tạo một MCP server.

```typescript
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { toNodeHandler } from "@modelcontextprotocol/node";
```

Dùng `createMcpHandler` để tạo server mới cho mỗi yêu cầu. Xác thực trước khi chuyển đến `toNodeHandler`, và không lưu kênh truyền theo phiên:

```typescript
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { localhostHostValidation, toNodeHandler } from "@modelcontextprotocol/node";

const token = process.env.MCP_TOKEN;
if (!token) throw new Error("Set MCP_TOKEN to a random local teaching token");
const expected = Buffer.from(`Bearer ${token}`);
const port = Number(process.env.PORT ?? 8000);
const allowedOrigins = new Set([`http://127.0.0.1:${port}`, `http://localhost:${port}`]);
const validHost = localhostHostValidation();
const handler = toNodeHandler(createMcpHandler(() => {
  const server = new McpServer({ name: "example-server", version: "1.0.0" });
  server.registerTool("get-current-time", { description: "Get the current UTC time" }, async () => ({
    content: [{ type: "text", text: new Date().toISOString() }],
  }));
  return server;
}, { legacy: "reject" }), { onerror: console.error });

createServer(async (req, res) => {
  if (!validHost(req, res)) return;
  if (req.headers.origin && !allowedOrigins.has(req.headers.origin)) {
    res.writeHead(403).end("Forbidden origin");
    return;
  }
  const supplied = Buffer.from(req.headers.authorization ?? "");
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    res.writeHead(401, { "WWW-Authenticate": 'Bearer realm="local-mcp-lesson"' }).end("Unauthorized");
    return;
  }
  if (req.url !== "/mcp") { res.writeHead(404).end("Not found"); return; }
  await handler(req, res);
}).listen(port, "127.0.0.1", () => console.error(`MCP listening on http://127.0.0.1:${port}/mcp`));
```

Hàm này phục vụ HTTP theo từng yêu cầu của giao thức mới. Nó không khởi tạo phiên và không mở luồng GET riêng.

Tiếp theo, kiểm tra thông tin xác thực trước khi xử lý yêu cầu MCP.
<a id="-2--implement-a-middleware-for-the-server"></a>


### -2- Viết middleware cho server

Lớp xác thực kiểm tra header `Authorization` trước khi yêu cầu được liệt kê công cụ, đọc tài nguyên hay dùng tính năng MCP khác. Python SDK có sẵn lớp này, còn ví dụ TypeScript tự kiểm tra token trên máy.

**Python**

SDK cung cấp sẵn lớp xác thực. Khi server đang chạy, thử gửi yêu cầu không có header `Authorization`:

```python
import httpx2

response = httpx2.post(
    "http://127.0.0.1:8000/mcp",
    headers={
        "Accept": "application/json, text/event-stream",
        "MCP-Protocol-Version": "2026-07-28",
        "Mcp-Method": "server/discover",
    },
    json={
        "jsonrpc": "2.0", "id": 1, "method": "server/discover",
        "params": {"_meta": {
            "io.modelcontextprotocol/protocolVersion": "2026-07-28",
            "io.modelcontextprotocol/clientCapabilities": {},
        }},
    },
)
assert response.status_code == 401
assert "resource_metadata=" in response.headers["WWW-Authenticate"]
```

Server trả 401 vì client chưa xác thực được.

Thông tin xác thực sai cũng phải nhận 401 Unauthorized. Thông tin hợp lệ nhưng thiếu quyền có thể nhận 403 Forbidden. Cấu hình bộ kiểm tra của SDK:

```python
import os
from pydantic import AnyHttpUrl
from mcp.server import MCPServer
from mcp.server.auth.settings import AuthSettings
# Use the verifier in solution/python/util.py, not a fixed-token lookup.
from util import JWTVerifier

issuer = os.environ["OAUTH_ISSUER"]
resource = os.environ["MCP_RESOURCE"]
server = MCPServer(
    "Protected clock",
    token_verifier=JWTVerifier(issuer, resource, os.environ["OAUTH_JWKS_URL"]),
    auth=AuthSettings(
        issuer_url=AnyHttpUrl(issuer), resource_server_url=AnyHttpUrl(resource),
        required_scopes=["Admin.Write"], validate_token_resource=True,
    ),
)
```

Lớp `JWTVerifier` trong lời giải kiểm tra issuer, audience, chữ ký, thời hạn và các claim bắt buộc bằng JWKS (JSON Web Key Set) của bên cấp token:

```python
"""Verify access tokens with the configured authorization server's JWKS."""

import asyncio
import logging
from urllib.parse import urlparse

import jwt
from jwt import PyJWKClient
from jwt.exceptions import InvalidTokenError, PyJWKClientError
from mcp.server.auth.provider import AccessToken, TokenVerifier

logger = logging.getLogger(__name__)


class JWTVerifier(TokenVerifier):
    """An SDK TokenVerifier using RS256, issuer, audience, expiry and scopes."""

    def __init__(self, issuer: str, resource: str, jwks_url: str) -> None:
        parsed = urlparse(jwks_url)
        if parsed.scheme != "https" and not (
            parsed.scheme == "http" and parsed.hostname in {"127.0.0.1", "localhost"}
        ):
            raise ValueError("JWKS requires HTTPS (HTTP is allowed only on loopback)")
        self.issuer = issuer
        self.resource = resource
        self.keys = PyJWKClient(jwks_url, timeout=10)

    async def verify_token(self, token: str) -> AccessToken | None:
        try:
            key = await asyncio.to_thread(self.keys.get_signing_key_from_jwt, token)
            claims = jwt.decode(
                token, key.key, algorithms=["RS256"],
                issuer=self.issuer, audience=self.resource,
                options={"require": ["iss", "aud", "exp", "iat", "sub", "client_id", "scope"]},
            )
            if not all(isinstance(claims[name], str) and claims[name] for name in (
                "iss", "sub", "client_id",
            )) or not isinstance(claims["scope"], str):
                raise jwt.InvalidTokenError("Invalid identity or scope claims")
            return AccessToken(
                token=token, client_id=claims["client_id"], subject=claims["sub"],
                scopes=claims["scope"].split(), expires_at=int(claims["exp"]),
                resource=self.resource, claims=claims,
            )
        except (InvalidTokenError, PyJWKClientError, ValueError, TypeError):
            logger.warning("Access token verification failed")
            return None
```

Không đưa thông tin xác thực vào mã nguồn. Khai báo bên cấp token đáng tin cậy và khóa của họ qua cấu hình triển khai đáng tin cậy.

**TypeScript**

HTTP server Node ở trên kiểm tra thông tin xác thực trước khi chuyển tiếp yêu cầu.

Chúng ta cần:

- Đọc yêu cầu để lấy thông tin trong header `Authorization`.
- Kiểm tra thông tin đó. Nếu hợp lệ, cho yêu cầu đi tiếp để làm việc cần làm (như liệt kê công cụ, đọc tài nguyên hoặc thao tác MCP khác).

Trước hết, bắt buộc server phải có token dạy học khi khởi động:

```typescript
const token = process.env.MCP_TOKEN;
if (!token) throw new Error("Set MCP_TOKEN before starting the server");
```

Tiếp theo, so sánh thông tin xác thực của yêu cầu và từ chối nếu thiếu hoặc sai:

```typescript
const supplied = Buffer.from(req.headers.authorization ?? "");
if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
  res.writeHead(401, { "WWW-Authenticate": 'Bearer realm="local-mcp-lesson"' }).end("Unauthorized");
  return;
}
```

Thông tin sai nhận 401. Thông tin hợp lệ nhưng không đủ quyền cho thao tác nhận 403.

Yêu cầu được chấp nhận đi tiếp đến hàm xử lý MCP:

```typescript
// Only authenticated requests reach this adapter.
await handler(req, res);
```

Web server đã có middleware kiểm tra thông tin xác thực mà client gửi lên. Còn phía client thì sao?
<a id="-3--send-web-request-with-credential-via-header"></a>


### -3- Gửi yêu cầu kèm thông tin xác thực trong header

Client phải gửi thông tin xác thực qua header. Vì dùng MCP client, hãy xem cách làm cụ thể.

**Python**

Với client, truyền header chứa thông tin xác thực:

```python
"""Use an issuer-provided token bound to this MCP resource (RFC 8707)."""

import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
import httpx2
from mcp import Client
from mcp.client.streamable_http import streamable_http_client
from mcp.types import DiscoverResult


async def main(env_file: Path | None = None) -> None:
    load_dotenv(env_file or Path(__file__).with_name(".env"))
    async with httpx2.AsyncClient(
        headers={"Authorization": f"Bearer {os.environ['MCP_ACCESS_TOKEN']}"},
        timeout=httpx2.Timeout(30, read=300),
    ) as http:
        transport = streamable_http_client(os.environ["MCP_RESOURCE"], http_client=http)
        async with Client(transport, mode="2026-07-28") as client:
            discovery = DiscoverResult.model_validate(await client.session.send_discover("2026-07-28"))
            client.session.adopt(discovery)
            result = await client.call_tool("get_time", {})
            if result.is_error:
                raise RuntimeError(str(result.content))
            print(result.structured_content)


if __name__ == "__main__":
    asyncio.run(main())
```

Chú ý cách đặt thuộc tính `headers` của HTTP client: `headers={"Authorization": f"Bearer {token}"}`. Trong Python SDK 2.x, header, thời gian chờ và xác thực được cấu hình trên `httpx2.AsyncClient` mà bạn truyền cho `streamable_http_client`.

**TypeScript**

Làm theo hai bước:

1. Đưa thông tin xác thực vào một đối tượng cấu hình.
2. Truyền đối tượng đó cho kênh truyền.

```typescript
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

const token = process.env.MCP_TOKEN;
if (!token) throw new Error("Set MCP_TOKEN to the same local teaching token as the server");
const client = new Client({ name: "example-client", version: "1.0.0" }, {
  versionNegotiation: { mode: { pin: "2026-07-28" } },
});
try {
  await client.connect(new StreamableHTTPClientTransport(new URL("http://127.0.0.1:8000/mcp"), {
    requestInit: { headers: { Authorization: `Bearer ${token}` } },
  }));
  console.log("Available tools:", (await client.listTools()).tools.map(tool => tool.name));
  console.log("Tool result:", await client.callTool({ name: "get-current-time", arguments: {} }));
} finally {
  await client.close();
}
```

Ở trên, chúng ta tạo đối tượng `options` và đặt header trong thuộc tính `requestInit`.

QUAN TRỌNG: cần cải thiện gì từ đây? Cách làm hiện tại có vài vấn đề. Gửi thông tin xác thực như vậy khá rủi ro nếu không có ít nhất là HTTPS. Kể cả có HTTPS, thông tin vẫn có thể bị đánh cắp. Vì vậy cần có cách thu hồi token dễ dàng và thêm các bước kiểm tra, chẳng hạn yêu cầu đến từ đâu, có quá dồn dập như bot không. Còn nhiều điều khác phải tính đến.

Ví dụ này chỉ là điểm khởi đầu để học, không phải thiết kế xác thực cho hệ thống thật. Tiếp theo, hãy tìm hiểu định dạng JSON Web Token (JWT) và các bước kiểm tra mà thiết kế dựa trên token cần có.

## JSON Web Token (JWT)

JWT chứa các claim và thường được ký để bên nhận kiểm tra tính toàn vẹn. Bản thân JWT không xác thực bên gọi và không bảo đảm phân quyền an toàn:

- **Kiểm tra trước khi dùng.** Kiểm tra chữ ký, thuật toán được phép, issuer, audience, thời hạn và mọi claim khác mà chính sách yêu cầu. Giải mã token không phải là kiểm tra token.
- **Giới hạn quyền.** Kiểm tra scope hoặc vai trò cho từng thao tác. Claim không tự thực thi quyền, và nội dung đã ký không nhất thiết được mã hóa.
- **Bảo vệ thông tin xác thực.** Dùng HTTPS khi ra khỏi loopback, không chia sẻ token và đặt thời hạn ngắn phù hợp với ứng dụng.
- **Tính trước việc thu hồi.** Token tự chứa thông tin không mặc nhiên thu hồi hay tra cứu trạng thái được. Hệ thống danh tính và resource server phải hỗ trợ việc này.

Nhà cung cấp danh tính có thể cấp token trong luồng OAuth và OpenID Connect. Bài tập này chỉ cho thấy cơ chế của token, không phải một luồng OAuth hoàn chỉnh.

## Tìm hiểu cách kiểm tra JWT

Nhìn tổng thể, những thay đổi cần làm là:

- **Biết cách tạo JWT** để client gửi đến server.
- **Kiểm tra JWT**, nếu hợp lệ thì cho client dùng tài nguyên.
- **Lưu token an toàn**, tức là cách cất giữ token.
- **Bảo vệ các route**, và cả từng tính năng MCP cụ thể.
- **Cân nhắc gia hạn token**. Hệ thống danh tính thực tế có thể cấp và xoay vòng refresh token. Bài tập này không triển khai luồng đó.

### -1- Tạo JWT

Một JWT gồm các phần:

- **header**: thuật toán và loại token.
- **payload**: các claim, như sub (người dùng hoặc thực thể mà token đại diện, thường là ID người dùng), exp (thời điểm hết hạn), role (vai trò).
- **signature**: chữ ký, tạo bằng khóa bí mật dùng chung hoặc khóa riêng.

Chúng ta cần tạo header, payload rồi mã hóa thành token.

**Python**

```python
"""JWT mechanics only: a generated RSA key is not an OAuth authorization server."""

from datetime import datetime, timedelta, timezone

from cryptography.hazmat.primitives.asymmetric import rsa
import jwt

ISSUER = "https://issuer.example/"
RESOURCE = "http://127.0.0.1:8000/mcp"


def demonstrate() -> dict[str, object]:
    """Sign and verify a short-lived, resource-bound RS256 token locally."""
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    now = datetime.now(timezone.utc)
    token = jwt.encode(
        {
            "iss": ISSUER, "aud": RESOURCE, "sub": "learner", "client_id": "jwt-lab",
            "scope": "mcp:read", "iat": now, "exp": now + timedelta(minutes=5),
        },
        private_key, algorithm="RS256", headers={"kid": "ephemeral-lab-key"},
    )
    return jwt.decode(
        token, private_key.public_key(), algorithms=["RS256"],
        issuer=ISSUER, audience=RESOURCE,
        options={"require": ["iss", "aud", "sub", "iat", "exp", "client_id", "scope"]},
    )


if __name__ == "__main__":
    print(demonstrate())
```

Trong đoạn mã trên, chúng ta đã:

- Ký token bằng RS256 với một khóa riêng RSA vừa sinh ra.
- Thêm các claim issuer, audience, subject, client ID, scope, thời điểm cấp và thời điểm hết hạn, rồi xác minh token bằng khóa công khai tương ứng.

**TypeScript**

Cần vài gói phụ thuộc để tạo JWT. Theo [hướng dẫn lời giải TypeScript](./solution/typescript/README.md) để thiết lập. Chương trình tạo token ghi đè `.env.token` mà không in token ra và không sửa `.env`. Đừng chia sẻ token hay commit tệp này. Trên hệ thống POSIX, chương trình giới hạn quyền tệp mới và tệp sẵn có chỉ cho chủ sở hữu trước khi ghi. Trên Windows, bạn phải tự giới hạn ACL của tệp, vì bit quyền POSIX không có tác dụng bảo vệ ACL của Windows.

Gói phụ thuộc

```sh

npm install jsonwebtoken
npm install --save-dev @types/jsonwebtoken
```

Giờ tạo header, payload rồi tạo token:

```typescript
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from "node:url";
import { config } from "dotenv";

config();
const secretKey = process.env.JWT_SECRET;
if (!secretKey || Buffer.byteLength(secretKey) < 32) {
    throw new Error("Set JWT_SECRET to at least 32 random bytes for this local lesson");
}

export function createToken() {
    // Define the payload
    const payload = {
        sub: '1234567890',
        name: 'User usersson',
        admin: true,
        iat: Math.floor(Date.now() / 1000), // Issued at
        exp: Math.floor(Date.now() / 1000) + 60 * 60, // Expires in 1 hour
        scopes: ["Admin.Write", "User.Read"]
    };

    // Define the header (optional, jsonwebtoken sets defaults)
    const header = {
        alg: 'HS256',
        typ: 'JWT'
    };

    // Create the token
    const token = jwt.sign(payload, secretKey, {
        algorithm: 'HS256',
        header: header,
        issuer: "local-mcp-lesson",
        audience: "http://127.0.0.1:8000/mcp"
    });

    const fd = fs.openSync(path.join(process.cwd(), '.env.token'), 'w', 0o600);
    try {
        if (process.platform !== "win32") fs.fchmodSync(fd, 0o600);
        fs.writeFileSync(fd, `token=${token}\n`);
    } finally {
        fs.closeSync(fd);
    }
    console.log('Token stored in .env.token; keep this file private.');
}

export function verifyToken(token: string): { name: string; scopes: string[] } | null {
    try {
        const decoded = jwt.verify(token, secretKey, {
            algorithms: ["HS256"],
            issuer: "local-mcp-lesson",
            audience: "http://127.0.0.1:8000/mcp",
        });
        if (typeof decoded === "string" || typeof decoded.name !== "string"
            || !Array.isArray(decoded.scopes) || !decoded.scopes.every(scope => typeof scope === "string")) {
            console.error("Token has invalid name or scopes");
            return null;
        }
        return { name: decoded.name, scopes: decoded.scopes };
    } catch (err) {
        console.error('Token verification failed:', err);
        return null;
    }
}

// if run as script, create a token
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    createToken();
}
```

Token này:

Được ký bằng HS256.
Có hiệu lực 1 giờ.
Gồm các claim như sub, name, admin, iat và exp.

### -2- Kiểm tra token

Server cần kiểm tra để chắc chắn token client gửi lên là hợp lệ, từ cấu trúc đến thời hạn. Bạn cũng nên thêm các bước khác, như kiểm tra người dùng có tồn tại trong hệ thống không.

Để kiểm tra, cần giải mã token để đọc nội dung rồi xét tính hợp lệ:

**Python**

```python
# After defining demonstrate() from the JWT lab:
claims = demonstrate()
print(claims)
```

Hàm `demonstrate` xác minh chữ ký bằng khóa công khai và kiểm tra các claim đã cấu hình. Nếu không hợp lệ, hàm ném ngoại lệ.

**TypeScript**

Gọi `jwt.verify` để lấy nội dung token đã giải mã. Nếu lời gọi thất bại, token sai cấu trúc hoặc không còn hiệu lực.

```typescript
const claims = verifyToken(token);
if (!claims) throw new Error("Invalid or expired token");
```

LƯU Ý: như đã nói, nên kiểm tra thêm để chắc chắn token ứng với một người dùng trong hệ thống và người đó thực sự có những quyền được ghi.

Tiếp theo, hãy tìm hiểu kiểm soát truy cập theo vai trò, hay RBAC.

## Thêm kiểm soát truy cập theo vai trò

Ý tưởng là các vai trò khác nhau có quyền khác nhau. Ví dụ, quản trị viên làm được mọi việc, người dùng thường được đọc và ghi, còn khách chỉ được đọc. Có thể có các mức quyền sau:

- Admin.Write
- User.Read
- Guest.Read

Vai trò và scope của OAuth không giống nhau. Hệ thống danh tính có thể ánh xạ vai trò sang scope, nhưng các ví dụ dưới đây kiểm tra scope chứ không làm việc ánh xạ đó. Kiểm tra ở mức endpoint áp dụng cho mọi yêu cầu. Ngoài ra vẫn phải phân quyền chi tiết cho từng thao tác.

**Python**

[Cấu hình bộ kiểm tra ở trên](#-2--implement-a-middleware-for-the-server) dùng `required_scopes=["Admin.Write"]` cho toàn endpoint. Đổi thiết lập này nếu muốn yêu cầu scope khác. Đây không phải kiểm tra quyền theo từng công cụ.

Chạy server trên máy, có kiểm tra Host và Origin:

```python
from mcp.server.transport_security import TransportSecuritySettings

security = TransportSecuritySettings(
    enable_dns_rebinding_protection=True,
    allowed_hosts=["127.0.0.1:*", "localhost:*"],
    allowed_origins=["http://127.0.0.1:*", "http://localhost:*"],
)
server.run(
    transport="streamable-http", host="127.0.0.1", port=8000,
    stateless_http=True, transport_security=security,
)
```

**TypeScript**

Hàm xử lý HTTP Node này kiểm tra token trước khi chuyển tiếp từng yêu cầu.

```typescript
import { createServer } from "node:http";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { localhostHostValidation, toNodeHandler } from "@modelcontextprotocol/node";
import { config } from "dotenv";
import { z } from "zod";
import { verifyToken } from "./util.js";

config();
const port = Number(process.env.PORT ?? 8000);
const allowedOrigins = new Set([`http://127.0.0.1:${port}`, `http://localhost:${port}`]);
const validHost = localhostHostValidation();
const handler = toNodeHandler(createMcpHandler(() => {
  const server = new McpServer({ name: "authorized-files", version: "1.0.0" });
  server.registerTool("process-files", {
    description: "Process the explicitly supplied filenames for this request",
    inputSchema: z.object({ files: z.array(z.enum(["sales1.csv", "sales2.csv", "sales3.csv"])) }),
  }, async ({ files }) => ({
    content: [{ type: "text", text: `Files processed: ${new Set(files).size}` }],
  }));
  return server;
}, { legacy: "reject" }), { onerror: console.error });

createServer(async (req, res) => {
  if (!validHost(req, res)) return;
  if (req.headers.origin && !allowedOrigins.has(req.headers.origin)) {
    res.writeHead(403).end("Forbidden origin"); return;
  }
  const authorization = req.headers.authorization;
  const claims = authorization?.startsWith("Bearer ") ? verifyToken(authorization.slice(7)) : null;
  if (!claims) {
    res.writeHead(401, { "WWW-Authenticate": 'Bearer realm="local-jwt-lesson"' }).end("Unauthorized"); return;
  }
  if (!["user1", "User usersson"].includes(claims.name) || !claims.scopes.includes("User.Read")) {
    res.writeHead(403).end("Forbidden: unknown user or insufficient scopes"); return;
  }
  if (req.url !== "/mcp") { res.writeHead(404).end("Not found"); return; }
  await handler(req, res);
}).listen(port, "127.0.0.1", () => console.error(`MCP listening on http://127.0.0.1:${port}/mcp`));
```

Hàm dùng `verifyToken`, sau đó kiểm tra một danh sách nhỏ người dùng viết sẵn cho việc dạy học và scope `User.Read`. Ứng dụng thật cần dữ liệu danh tính đáng tin cậy và quy tắc phân quyền phù hợp cho từng thao tác.

Client gửi JWT đã tạo đến server trên máy:

```typescript
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { readGeneratedToken } from "./token-file.js";

const token = readGeneratedToken();
const client = new Client({ name: "example-client", version: "1.0.0" }, {
  versionNegotiation: { mode: { pin: "2026-07-28" } },
});
try {
  await client.connect(new StreamableHTTPClientTransport(new URL("http://127.0.0.1:8000/mcp"), {
    requestInit: { headers: { Authorization: `Bearer ${token}` } },
  }));
  console.log("Available tools:", await client.listTools());
  console.log("Result:", await client.callTool({
    name: "process-files", arguments: { files: ["sales1.csv", "sales2.csv", "sales3.csv"] },
  }));
} finally {
  await client.close();
}
```

Tiếp theo, kiểm tra quyền cho một công cụ MCP cụ thể.

### -3- Thêm RBAC cho MCP

Quyền có thể cần khác nhau theo công cụ, tài nguyên hoặc prompt. Ví dụ này kiểm tra scope của token, không kiểm tra trực tiếp vai trò. Hệ thống theo vai trò còn cần một bảng ánh xạ đáng tin cậy từ vai trò sang quyền. Python SDK cho phép hàm xử lý công cụ đọc access token đã xác minh:

```python
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.mcpserver.exceptions import ToolError

def require_scope(required: str) -> None:
    token = get_access_token()
    if token is None or required not in token.scopes:
        raise ToolError("Insufficient permission")

@server.tool()
def admin_status() -> str:
    require_scope("Admin.Write")
    return "The authenticated caller has Admin.Write."
```

Hàm TypeScript ở trên kiểm tra `User.Read` cho toàn endpoint, không phân quyền theo từng công cụ. Trước khi thực hiện thao tác cần đặc quyền, hãy thêm bước kiểm tra riêng cho yêu cầu đó thay vì chỉ dựa vào kiểm tra ở mức endpoint.

### Tổng kết phần này

Hãy áp dụng việc xác thực và kiểm tra scope trong các bài tập dưới đây.

## Bài tập 1: Xây dựng MCP server và client dùng bearer credential

Áp dụng những gì đã học về cách gửi thông tin xác thực qua header.

## Lời giải 1

[Lời giải 1](./code/README.md)

## Bài tập 2: Nâng cấp lời giải bài 1 để dùng JWT

Lấy lời giải đầu tiên và cải tiến nó: thay bearer credential cố định trên máy bằng phần thực hành JWT.

## Lời giải 2

[Lời giải 2](./solution/README.md)

## Thử thách

Thêm kiểm tra scope cho từng công cụ như trong phần “Thêm RBAC cho MCP”. Để kiểm soát theo vai trò, hãy định nghĩa và thực thi thêm một bảng ánh xạ đáng tin cậy từ vai trò sang quyền.

## Tóm tắt

Bài này giới thiệu xác thực, phân quyền, JSON Web Token (JWT) và kiểm soát truy cập theo vai trò (RBAC). Các ví dụ trên máy dùng để dạy học, không thay thế được hệ thống danh tính và phân quyền thực tế.

Bạn đã có nền tảng với JWT tự tạo. Khi hệ thống lớn lên, nên chuyển sang mô hình danh tính theo tiêu chuẩn. Dùng một nhà cung cấp danh tính như Entra hoặc Keycloak giúp giao việc cấp, kiểm tra và quản lý vòng đời token cho nền tảng đáng tin cậy, để bạn tập trung vào logic và trải nghiệm của ứng dụng.

Chủ đề này có trong [bài nâng cao về Entra](../../05-AdvancedTopics/mcp-security-entra/README.md).

## Tự kiểm tra

1. Xác thực và phân quyền khác nhau thế nào?
2. Có token rồi thì bên gọi có được dùng mọi công cụ không?

Xác thực cho biết bên gọi là ai. Phân quyền quyết định bên đó được làm gì. Hãy kiểm tra quyền cho từng công cụ, vì chỉ có token thì chưa đủ để dùng mọi thao tác.

## Học tiếp

- Bài tiếp theo: [OAuth cho MCP](../../05-AdvancedTopics/mcp-oauth2-demo/README.md), sau đó là [bảo mật với Microsoft Entra](../../05-AdvancedTopics/mcp-security-entra/README.md).
- Tự chọn: [Thiết lập các MCP host khác](../12-mcp-hosts/README.md).
