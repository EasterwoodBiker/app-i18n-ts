---
summary: app-i18n-ts, the shared language layer (English, Dutch, German) for the own TypeScript apps - imports, submodule setup and catalogs.
status: current
reviewed: 2026-12-12
---

# app-i18n-ts

> Meertaligheid voor Erwins eigen TypeScript-apps: **Engels (bron en terugval), Nederlands en Duits**,
> voor de React-frontend en de Fastify-backend. Geen externe i18n-bibliotheek: getypeerde catalogi,
> zodat `tsc` een ontbrekende vertaling meldt. De afspraken staan in `~/SourceCode/CLAUDE.md`
> ("Languages in own apps").

## Wat erin zit

| Import | Voor | Inhoud |
|---|---|---|
| `app-i18n-ts` | overal | `Locale`, `Shape<T>`, `plural`, `createFormat` (getallen, euro's, datums, maanden in Europe/Amsterdam), `common` (inloggen, geen toegang, laden, fouten) |
| `app-i18n-ts/react` | frontend | `createI18n(catalog)` → `I18nProvider`, `useI18n()` (`t`, `fmt`, `locale`, `setLocale`), `LanguageSelect` |
| `app-i18n-ts/server` | backend | `requestLocale(request)`, `translator(catalog)` |

De taal komt uit de cookie `lang` (gedeeld op `.cifera.nl`, dus één keuze voor alle apps), anders
uit de browsertaal, anders Engels.

## Opnemen in een app

Als submodule in **zowel** `frontend/vendor/app-i18n-ts` als `backend/vendor/app-i18n-ts` (de
Docker-buildcontext is per map), met in beide `package.json`'s
`"app-i18n-ts": "file:vendor/app-i18n-ts"`. In beide Dockerfiles `COPY vendor ./vendor` vóór
`npm ci`. Op de NAS na een `git pull`: `git submodule update --init`.

## Catalogus van een app

```ts
// src/i18n/en.ts: de bron
import { common } from 'app-i18n-ts'
export const en = {
  common: common.en,
  title: 'Charging sessions',
  noSessions: (month: string) => `No charging sessions in ${month}.`,
}
export type Messages = typeof en

// src/i18n/nl.ts: tsc faalt bij een ontbrekende of extra sleutel
import { common, type Shape } from 'app-i18n-ts'
import type { Messages } from './en'
export const nl = {
  common: common.nl,
  title: 'Laadsessies',
  noSessions: (month: string) => `Geen laadsessies in ${month}.`,
} satisfies Shape<Messages>

// src/i18n/index.ts
export const { I18nProvider, useI18n, LanguageSelect } = createI18n({ en, nl, de })
```

In een component: `const { t, fmt } = useI18n()`, dan `t.title`, `fmt.currency(6.29)`,
`fmt.month('2026-10')`. Nooit `'nl-NL'` in code.

Backend: `const msg = translator(catalog)` en `throw new HttpError(400, msg(request).unknownPass)`.

Voorbeeld van een volledige omzetting: Laadsessies.

## Ontwikkelen

```bash
npm install && npm test && npm run typecheck
npm run build          # dist/ hoort in git
npm run check-dist     # faalt als dist/ niet bij src/ past
```
