# CLAUDE.md -- app-i18n-ts

Shared language layer for Erwin's own TypeScript apps (en, nl, de; English is the source and the
fallback). The rules for apps are in `~/SourceCode/CLAUDE.md` ("Languages in own apps"); user docs
in `README.md` (Dutch, on purpose).

- **Three entries, three runtimes:** `src/index.ts` must not touch React, the DOM or Node APIs (it
  runs in both); `src/react.tsx` is the browser side (React is an optional peer dependency);
  `src/server.ts` reads plain headers and needs neither Fastify nor @fastify/cookie.
- **`dist/` is committed**, like `nextcloud-login-ts`: a `file:` dependency is not built by `npm ci`.
  Run `npm run build` before committing a change to `src/`; `npm run check-dist` catches a stale one.
- **The cookie** `lang` is not HttpOnly (the page writes it) and holds only a locale; every read
  goes through `isLocale`, so a forged value falls back instead of being used.
- **Adding a language** = add it to `LOCALES`, `LOCALE_NAMES`, `INTL_TAG` and `common`; then every
  app's `tsc` lists the catalogs that still need it.
- Consumers: Erwin's own apps, as a git submodule in `vendor/`; Laadsessies is the example to copy.
  This repo is public so that their CI can fetch it without a key: keep names, hosts and secrets out.
