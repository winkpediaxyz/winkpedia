import { LLMS_TEXT } from "@/lib/llmsText";

export const dynamic = "force-dynamic";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type, accept",
};

export function GET() {
  return new Response(LLMS_TEXT, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      ...cors,
    },
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}
