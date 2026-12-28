import { proxyApi, proxyOptions } from "@/lib/proxy";

export const dynamic = "force-dynamic";

async function handle(req: Request, params: Promise<{ path: string[] }>) {
  const { path } = await params;
  return proxyApi(req, `/api/${path.join("/")}`);
}

export async function GET(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return handle(req, ctx.params);
}

export async function POST(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return handle(req, ctx.params);
}

export function OPTIONS() {
  return proxyOptions();
}
