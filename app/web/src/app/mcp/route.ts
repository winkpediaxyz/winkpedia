import { proxyApi, proxyOptions } from "@/lib/proxy";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return proxyApi(req, "/mcp");
}

export async function POST(req: Request) {
  return proxyApi(req, "/mcp");
}

export function OPTIONS() {
  return proxyOptions();
}
