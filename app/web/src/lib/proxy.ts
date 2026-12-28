function apiBase() {
  return process.env.API_INTERNAL || process.env.NEXT_PUBLIC_API || "http://127.0.0.1:8787";
}

export async function proxyApi(req: Request, path: string) {
  const url = new URL(req.url);
  const target = `${apiBase().replace(/\/$/, "")}${path}${url.search}`;
  const headers = new Headers();
  headers.set("connection", "close");
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const accept = req.headers.get("accept");
  if (accept) headers.set("accept", accept);
  const init: RequestInit = { method: req.method, headers, cache: "no-store" };
  if (req.method !== "GET" && req.method !== "HEAD") init.body = await req.arrayBuffer();
  try {
    const timeout = req.method === "GET" || req.method === "HEAD" ? 12000 : 35000;
    const res = await fetch(target, { ...init, signal: AbortSignal.timeout(timeout) });
    const out = new Headers();
    out.set("content-type", res.headers.get("content-type") || "application/json");
    out.set("access-control-allow-origin", "*");
    out.set("access-control-allow-methods", "GET, POST, OPTIONS");
    out.set("access-control-allow-headers", "content-type, accept, mcp-session-id");
    return new Response(await res.arrayBuffer(), { status: res.status, headers: out });
  } catch {
    return Response.json({ ok: false, error: "unread" }, { status: 502, headers: { "access-control-allow-origin": "*" } });
  }
}

export function proxyOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type, accept, mcp-session-id",
    },
  });
}
