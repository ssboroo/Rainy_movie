# Kinomon production checks

Use HTTP GET /api/health for liveness and /api/ready for readiness on port 3000. Only readiness checks PostgreSQL. Keep both uncached. Inspect the kinomon.runtime JSON log every minute for process RSS, heap, external allocations and request totals. Bot categories use the reported user agent and can be inaccurate. No IP, URLs or raw headers are recorded by this monitor.

The default Prisma pool uses 3 connections per process. Explicit URL parameters override these defaults. Import exclusion and duplicate read coalescing apply to a single Node process. Revisit locking before adding replicas.

## Cloudflare Cache Rule

Requires proxied DNS and valid origin TLS. Keep the default full query string in the key. Set eligible for cache with origin cache control and bypass on missing cache headers. Do not create a catch-all HTML rule. Next.js handles HTML and flight variants at the origin.

```
(http.host eq "kinomon.cc" and http.request.method in {"GET" "HEAD"}
 and not any(http.request.headers.names[*] eq "authorization")
 and not any(http.request.headers.names[*] eq "cookie")
 and (http.request.uri.path in {"/api/feed" "/api/catalog" "/api/movies"}
 or starts_with(http.request.uri.path, "/api/poster/")))
```

After activation request the same public catalog URL twice and verify CF-Cache-Status HIT. Confirm health, ready, auth, watchlist, progress, admin, cron and personal routes never return HIT. To roll back, disable the rule and purge only the affected URLs.
