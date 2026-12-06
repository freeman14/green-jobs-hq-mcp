# Installing Green Jobs HQ MCP Server

Green Jobs HQ provides a free, read-only Model Context Protocol (MCP) server for live climate, renewable-energy, and sustainability jobs worldwide. No API key or account is required.

## Option 1 — Remote Streamable HTTP (Recommended, zero install)

Add this entry to your MCP client configuration:

```json
{
  "mcpServers": {
    "green-jobs-hq": {
      "type": "http",
      "url": "https://mcp.greenjobshq.com"
    }
  }
}
```

## Option 2 — Local stdio via npx

If your client only supports local stdio MCP servers, add:

```json
{
  "mcpServers": {
    "green-jobs-hq": {
      "command": "npx",
      "args": ["-y", "github:freeman14/green-jobs-hq-mcp"]
    }
  }
}
```

No environment variables are required. Once configured, verify by calling `green_jobs_overview` or `search_green_jobs`.
