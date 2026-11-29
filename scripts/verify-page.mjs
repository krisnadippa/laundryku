// Verifikasi runtime via Chrome DevTools Protocol (WebSocket bawaan Node 22+).
// Usage: node scripts/verify-page.mjs <url> <outPng> [waitMs]
const [, , url, out, waitMsArg] = process.argv;
const waitMs = Number(waitMsArg ?? 6000);
const PORT = process.env.CDP_PORT ?? "9222";

async function getTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await res.json();
      const page = targets.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
      if (page) return page;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("CDP target tidak ditemukan");
}

const target = await getTarget();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const logs = [];

ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
    return;
  }
  if (msg.method === "Runtime.consoleAPICalled") {
    logs.push(
      `[${msg.params.type}] ` +
        msg.params.args
          .map((a) => a.value ?? a.description ?? a.unserializableValue ?? "?")
          .join(" "),
    );
  }
  if (msg.method === "Runtime.exceptionThrown") {
    logs.push(
      `[EXCEPTION] ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`,
    );
  }
  if (msg.method === "Log.entryAdded") {
    const e = msg.params.entry;
    if (e.level === "error" || e.level === "warning") logs.push(`[${e.level}] ${e.text}`);
  }
});

const send = (method, params = {}) =>
  new Promise((resolve) => {
    const msgId = ++id;
    pending.set(msgId, resolve);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });

await new Promise((resolve) => ws.addEventListener("open", resolve));

await send("Runtime.enable");
await send("Log.enable");
await send("Page.enable");
await send("Page.navigate", { url });

await new Promise((r) => setTimeout(r, waitMs));

// Ambil ringkasan scene WebGL
const probe = await send("Runtime.evaluate", {
  expression: `(() => {
    const c = document.querySelector('canvas');
    if (!c) return JSON.stringify({ canvas: false });
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    const r = c.getBoundingClientRect();
    return JSON.stringify({
      canvas: true,
      w: Math.round(r.width), h: Math.round(r.height),
      webgl: !!gl,
      renderer: gl ? gl.getParameter(gl.RENDERER) : null,
    });
  })()`,
  returnByValue: true,
});

const shot = await send("Page.captureScreenshot", {
  format: "png",
  captureBeyondViewport: true,
  ...(process.env.CLIP
    ? {
        clip: {
          x: Number(process.env.CLIP_X ?? 0),
          y: Number(process.env.CLIP_Y ?? 0),
          width: Number(process.env.CLIP_W ?? 400),
          height: Number(process.env.CLIP_H ?? 300),
          scale: Number(process.env.CLIP_SCALE ?? 2),
        },
      }
    : {}),
});
const { writeFileSync } = await import("node:fs");
writeFileSync(out, Buffer.from(shot.result.data, "base64"));

console.log("PROBE:", probe.result?.result?.value);
console.log("LOGS:");
for (const line of logs) console.log("  " + line);
if (logs.length === 0) console.log("  (tidak ada error/warning)");

ws.close();
process.exit(0);
