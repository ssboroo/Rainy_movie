export function pooledUrl(raw?: string) {
  if (!raw || !/^postgres(ql)?:\/\//.test(raw)) return raw;
  const url = new URL(raw);
  for (const [key, value] of Object.entries({ connection_limit: "3", pool_timeout: "8", connect_timeout: "5" })) {
    if (!url.searchParams.has(key)) url.searchParams.set(key, value);
  }
  return url.toString();
}

// Per Node process. Keep only active work, never a history of query strings.
const state = globalThis as typeof globalThis & {
  kinoPending?: Map<string, Promise<unknown>>;
  kinoImporting?: boolean;
};
const pending = state.kinoPending ??= new Map();
export function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  const existing = pending.get(key);
  if (existing) return existing as Promise<T>;
  if (pending.size >= 64) return load();
  const work = Promise.resolve().then(load).finally(() => pending.delete(key));
  pending.set(key, work);
  return work;
}

export async function runImport<T>(job: () => Promise<T>) {
  if (state.kinoImporting) return { skipped: true, reason: "already_running" };
  state.kinoImporting = true;
  try { return await job(); }
  finally { state.kinoImporting = false; }
}

export function botClass(agent: string) {
  if (/googlebot|bingbot|yandexbot|applebot|duckduckbot/i.test(agent)) return "searchBot";
  if (/bot|spider|crawler|scrapy|headless|curl\/|wget\/|python-requests/i.test(agent)) return "otherBot";
  return "other";
}
