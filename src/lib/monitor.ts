import { channel } from "node:diagnostics_channel";
import type { IncomingMessage } from "node:http";
import { botClass } from "./runtime-controls";

export function monitor() {
  const state = globalThis as typeof globalThis & { kinoMonitor?: boolean };
  if (state.kinoMonitor || process.env.NODE_ENV !== "production") return;
  state.kinoMonitor = true;
  const counts = { searchBot: 0, otherBot: 0, other: 0 };
  channel("http.server.request.start").subscribe(message => {
    const { request } = message as { request: IncomingMessage };
    if (/^\/api\/(health|ready)(\?|$)/.test(request.url ?? "")) return;
    counts[botClass(request.headers["user-agent"] ?? "")]++;
  });
  const mib = (value: number) => Math.round(value / 1048576);
  const sample = () => {
    const { rss, heapUsed, external } = process.memoryUsage();
    const limit = process.constrainedMemory?.() || 0;
    const pressure = limit > 0 && rss >= limit * 0.9;
    const report = JSON.stringify({ event: "kinomon.runtime", rssMiB: mib(rss),
      heapMiB: mib(heapUsed), externalMiB: mib(external), limitMiB: limit ? mib(limit) : null,
      pressure, requests: counts });
    if (pressure) console.warn(report);
    else console.info(report);
    counts.searchBot = counts.otherBot = counts.other = 0;
  };
  setInterval(sample, 60000).unref();
  sample();
}
