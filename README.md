# Green Jobs HQ MCP Server

[![Green Jobs HQ MCP connector](https://glama.ai/mcp/connectors/com.greenjobshq/green-jobs-hq/badges/score.svg)](https://glama.ai/mcp/connectors/com.greenjobshq/green-jobs-hq)
[![Glama MCP Server](https://glama.ai/mcp/servers/@freeman14/green-jobs-hq-mcp/badge)](https://glama.ai/mcp/servers/@freeman14/green-jobs-hq-mcp)

Search live climate, renewable-energy, clean-tech, and sustainability jobs worldwide directly inside **Claude**, **ChatGPT**, **Cursor**, **VS Code**, **Cline**, **Windsurf**, or any Model Context Protocol (MCP) client.

- **Remote MCP endpoint (zero install):** `https://mcp.greenjobshq.com` (Streamable HTTP, stateless JSON-RPC 2.0)
- **Live browser explorer & docs:** [greenjobshq.com/mcp](https://greenjobshq.com/mcp)
- **Glama MCP Server listing:** [glama.ai/mcp/servers/@freeman14/green-jobs-hq-mcp](https://glama.ai/mcp/servers/@freeman14/green-jobs-hq-mcp) (browse tools, check quality score, or test online with MCP Inspector)
- **Authentication:** None — free, read-only, no API key required
- **Server discovery card:** [`https://mcp.greenjobshq.com/.well-known/mcp/server-card.json`](https://mcp.greenjobshq.com/.well-known/mcp/server-card.json)

---

## Quick start (Remote Streamable HTTP — recommended)

### Claude.ai & Claude Desktop
1. Open **Settings → Connectors → Add custom connector**.
2. Name it **Green Jobs HQ** and paste `https://mcp.greenjobshq.com`.
3. Leave authentication empty and save.

Or in `claude_desktop_config.json`:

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

### Claude Code

```bash
claude mcp add --transport http green-jobs-hq https://mcp.greenjobshq.com
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "green-jobs-hq": {
      "url": "https://mcp.greenjobshq.com"
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "green-jobs-hq": {
      "type": "http",
      "url": "https://mcp.greenjobshq.com"
    }
  }
}
```

### ChatGPT
Open **Settings → Apps & Connectors → Add connector**, enter `https://mcp.greenjobshq.com` as the MCP Server URL, set authentication to **None**, and save.

### Local stdio (for clients that require stdio)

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

---

## Tools

All tools are read-only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`) and return direct links to job and employer pages on [greenjobshq.com](https://greenjobshq.com).

| Tool | Description |
|---|---|
| `search_green_jobs` | Search open climate jobs worldwide by keywords, sector (`renewables`, `solar`, `wind`, `storage`, `hydrogen`, `grid`, `buildings`, `transport`, `esg`, `policy-finance`, `conservation`, `consulting`, `climate-tech`), job function (`engineering`, `software`, `data`, `product`, `design`, `marketing`, `sales`, `operations`, `finance`, `people`, `policy`, `science-research`, `project-management`, `legal`, `customer-success`, `other`), ISO2 country code, remote/hybrid/onsite, seniority, employer type, and minimum salary. |
| `get_green_job` | Read full details for one open job: plain-text description, salary, contract type, working hours, employer summary, apply link, and similar jobs. |
| `get_green_company` | Read a climate employer's profile (about, sectors, size, employer type, HQ country, verified status) and its open roles. |
| `green_jobs_overview` | Live global climate hiring snapshot: total open jobs, new in 24h, hiring employers, top 25 countries, sector counts, remote split, and valid filter lists. |

---

## Example prompts

- *"Find remote climate software engineering jobs in Europe paying at least €75,000."*
- *"Give me a snapshot of the global climate job market right now — top countries, biggest sectors, and remote share."*
- *"Show me offshore wind project management roles in Germany, the UK, or Denmark, then summarise the best match."*
- *"Search for battery energy storage (BESS) engineering roles and tell me which employers are hiring the most."*

---

## Development

```bash
npm install
npm run build
npm start
```

Set `GREEN_JOBS_MCP_URL` to override the upstream endpoint (defaults to `https://mcp.greenjobshq.com`).

## License

MIT — built for [Green Jobs HQ](https://greenjobshq.com).
