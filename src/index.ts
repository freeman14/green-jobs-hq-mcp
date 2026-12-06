#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const PRIMARY_ENDPOINT = (process.env.GREEN_JOBS_MCP_URL || "https://mcp.greenjobshq.com").replace(/\/+$/, "");
const FALLBACK_ENDPOINT = "https://api.dubovetzky.com/green/mcp";
const PKG_VERSION = "1.0.0";

const CATEGORIES = [
  "renewables",
  "solar",
  "wind",
  "storage",
  "hydrogen",
  "grid",
  "buildings",
  "transport",
  "esg",
  "policy-finance",
  "conservation",
  "consulting",
  "climate-tech",
] as const;

const FUNCTIONS = [
  "engineering",
  "software",
  "data",
  "product",
  "design",
  "marketing",
  "sales",
  "operations",
  "finance",
  "people",
  "policy",
  "science-research",
  "project-management",
  "legal",
  "customer-success",
  "other",
] as const;

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

let rpcId = 0;

async function postRpc(url: string, body: unknown): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Mcp-Client": "stdio-npm",
      "User-Agent": `green-jobs-hq-mcp/${PKG_VERSION}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
}

async function callRemoteTool(name: string, args: Record<string, unknown>) {
  const payload = {
    jsonrpc: "2.0",
    id: ++rpcId,
    method: "tools/call",
    params: { name, arguments: args },
  };

  let res: Response;
  try {
    res = await postRpc(PRIMARY_ENDPOINT, payload);
    if (!res.ok && PRIMARY_ENDPOINT !== FALLBACK_ENDPOINT && (res.status >= 500 || res.status === 404)) {
      res = await postRpc(FALLBACK_ENDPOINT, payload);
    }
  } catch {
    if (PRIMARY_ENDPOINT === FALLBACK_ENDPOINT) {
      return { content: [{ type: "text" as const, text: "Could not reach Green Jobs HQ right now. Try again shortly." }], isError: true };
    }
    try {
      res = await postRpc(FALLBACK_ENDPOINT, payload);
    } catch {
      return { content: [{ type: "text" as const, text: "Could not reach Green Jobs HQ right now. Try again shortly." }], isError: true };
    }
  }

  const data = (await res.json().catch(() => null)) as
    | { result?: { content?: { type: "text"; text: string }[]; isError?: boolean }; error?: { message?: string } }
    | null;

  if (data?.result?.content?.length) {
    return {
      content: data.result.content.map((c) => ({ type: "text" as const, text: String(c.text ?? "") })),
      ...(data.result.isError ? { isError: true } : {}),
    };
  }
  const msg = data?.error?.message || `Unexpected response (HTTP ${res.status}).`;
  return { content: [{ type: "text" as const, text: msg }], isError: true };
}

const server = new McpServer(
  {
    name: "green-jobs-hq",
    version: PKG_VERSION,
  },
  {
    instructions:
      "Green Jobs HQ lists climate, renewable-energy and sustainability jobs worldwide, collected daily from company career sites and posted by employers. " +
      "Use search_green_jobs to find roles, get_green_job for full details, get_green_company for an employer profile, and green_jobs_overview for live market numbers. " +
      "Always share each job's 'url' on greenjobshq.com with the user.",
  },
);

server.registerTool(
  "search_green_jobs",
  {
    title: "Search climate and green jobs",
    description:
      "Search open climate, renewable-energy and sustainability jobs worldwide: solar, wind, storage, hydrogen, grid, green buildings, transport, ESG, " +
      "policy and finance, conservation, consulting and climate tech. Filter by sector, job function, country, remote, seniority and minimum salary. " +
      "Returns up to 20 jobs, featured employer posts first, each with a link to its page on greenjobshq.com.",
    inputSchema: {
      query: z.string().max(200).optional().describe("Keywords, e.g. 'offshore wind project manager' or 'carbon accounting'."),
      category: z.union([z.enum(CATEGORIES), z.array(z.enum(CATEGORIES))]).optional().describe("Climate sector(s)."),
      function: z.union([z.enum(FUNCTIONS), z.array(z.enum(FUNCTIONS))]).optional().describe("Job function(s)."),
      country: z.union([z.string(), z.array(z.string())]).optional().describe("ISO 3166-1 alpha-2 country code(s), e.g. 'DE' or ['NL', 'DK']."),
      remote: z.union([z.enum(["remote", "hybrid", "onsite"]), z.array(z.enum(["remote", "hybrid", "onsite"]))]).optional(),
      seniority: z
        .union([z.enum(["entry", "mid", "senior", "lead", "head"]), z.array(z.enum(["entry", "mid", "senior", "lead", "head"]))])
        .optional(),
      employerType: z
        .union([
          z.enum(["company", "startup", "charity", "public", "consultancy"]),
          z.array(z.enum(["company", "startup", "charity", "public", "consultancy"])),
        ])
        .optional(),
      minSalary: z.number().int().min(0).max(10_000_000).optional().describe("Minimum yearly salary."),
      currency: z.enum(["EUR", "USD", "GBP"]).optional().describe("Currency of minSalary (default EUR)."),
      hasSalary: z.boolean().optional().describe("Only return jobs stating a salary."),
      company: z.string().max(120).optional().describe("Company slug from a previous result."),
      sort: z.enum(["newest", "salary"]).optional(),
      limit: z.number().int().min(1).max(20).optional().describe("Jobs per page (default 10, max 20)."),
      cursor: z.string().max(500).optional().describe("nextCursor from the previous page."),
    },
    annotations: { ...READ_ONLY, title: "Search climate and green jobs" },
  },
  async (args) => callRemoteTool("search_green_jobs", args),
);

server.registerTool(
  "get_green_job",
  {
    title: "Get a green job",
    description:
      "Full details of one open job: plain-text description or summary, salary, contract, location, employer profile box, apply link and similar jobs.",
    inputSchema: {
      id: z.string().min(4).max(300).describe("Job id or slug from search_green_jobs."),
    },
    annotations: { ...READ_ONLY, title: "Get a green job" },
  },
  async (args) => callRemoteTool("get_green_job", args),
);

server.registerTool(
  "get_green_company",
  {
    title: "Get a climate employer",
    description: "An employer's profile (about, size, type, sectors, HQ country, verified status) and its open jobs, by company slug.",
    inputSchema: {
      slug: z.string().min(1).max(120).describe("Company slug from a search result (companySlug)."),
    },
    annotations: { ...READ_ONLY, title: "Get a climate employer" },
  },
  async (args) => callRemoteTool("get_green_company", args),
);

server.registerTool(
  "green_jobs_overview",
  {
    title: "Green job market overview",
    description:
      "Live numbers for the climate job market on Green Jobs HQ: open jobs, new in 24h, hiring employers, top 25 countries, sectors, remote split and filter lists.",
    inputSchema: {},
    annotations: { ...READ_ONLY, title: "Green job market overview" },
  },
  async () => callRemoteTool("green_jobs_overview", {}),
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("green-jobs-hq-mcp fatal error:", err);
  process.exit(1);
});
