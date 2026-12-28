#!/usr/bin/env node
import { handleRpc } from "../server/mcp.js";

function send(msg) {
  const body = JSON.stringify(msg);
  process.stdout.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`);
}

function fail(id, code, message) {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

function parseAndHandle(raw) {
  try {
    handleRpc(JSON.parse(raw))
      .then((reply) => {
        if (reply) send(reply);
      })
      .catch((e) => fail(null, -32000, e.message));
  } catch {
    fail(null, -32700, "parse error");
  }
}

let buf = Buffer.alloc(0);
process.stdin.on("data", (chunk) => {
  buf = Buffer.concat([buf, chunk]);
  while (true) {
    const headerEnd = buf.indexOf("\r\n\r\n");
    if (headerEnd === -1) {
      const nl = buf.indexOf("\n");
      if (nl !== -1 && !buf.slice(0, nl).toString().includes("Content-Length")) {
        const line = buf.slice(0, nl).toString().trim();
        buf = buf.slice(nl + 1);
        if (line) parseAndHandle(line);
        continue;
      }
      break;
    }
    const header = buf.slice(0, headerEnd).toString();
    const match = header.match(/Content-Length:\s*(\d+)/i);
    if (!match) {
      buf = buf.slice(headerEnd + 4);
      continue;
    }
    const len = Number(match[1]);
    const start = headerEnd + 4;
    if (!Number.isFinite(len) || len < 0 || len > 1e6) {
      fail(null, -32700, "parse error");
      buf = Buffer.alloc(0);
      break;
    }
    if (buf.length < start + len) break;
    const body = buf.slice(start, start + len).toString();
    buf = buf.slice(start + len);
    parseAndHandle(body);
  }
});
