import { proxyApi, proxyOptions } from "@/lib/proxy";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return proxyApi(req, "/health");
}

export function OPTIONS() {
  return proxyOptions();
}
