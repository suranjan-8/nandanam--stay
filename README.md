# Nandanam Stay — Phase 04 foundation
Standalone Next.js / TypeScript / Tailwind CSS project. No homepage or production backend.

## Windows setup
Install Node.js 22 LTS or newer compatible release. Extract the ZIP and open the `nandanam-stay` folder (the folder containing package.json) in VS Code. Open a terminal there:

```sh
npm install
npm run dev
```
Open the URL printed by Next.js (normally http://localhost:3000).

## Verification
```sh
npm run typecheck
npm run lint
npm run build
```
Internet access is required for npm installation and next/font Google font downloads during build. Dependencies were not installed in the creation environment because registry DNS access failed; build/lint/typecheck are not verified. No lockfile was fabricated. Version ranges are proposed compatible major versions, not verified latest versions.

## Routes
- `/` — public foundation placeholder
- `/booking` — booking foundation placeholder
- `/admin` — administration foundation placeholder
- `/admin/login` — demo access placeholder, NOT authentication

## Architecture
`src/app` route groups, `components` shared primitives and motion, `config` approved business decisions, `types` domain models, `data` property facts and separate fictional rates, `services` replaceable contracts and mock adapters, `stores` client provider, `lib` utilities. See `docs/decisions.md`.

No real reservations or payments, no personal data collection, no database. Mock availability and base-rate quotes are foundation examples only. Full pricing and reservation flows are deferred to their approved frontend phases. Phase 05 homepage has not begun.
