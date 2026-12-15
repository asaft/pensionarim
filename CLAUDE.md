# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Pensionerim (פנסיונרים) is a Hebrew, right-to-left community site for religious adults aged 50 and over. It covers shidduchim (זיווג שני), communities, Torah classes and lectures, fitness classes, trips with kashrut, chesed and volunteering, a magazine, and a classifieds board. The home page is modeled on motke.co.il, adapted for a religious audience.

It's a pnpm-workspaces monorepo (`pnpm-workspace.yaml`), so use pnpm, not npm. It has two apps:

- `apps/web`: the frontend, written in React 19, Redux Toolkit, React Router v7 (imported from `react-router`, not `react-router-dom`) and Vite. It's plain JavaScript (JSX) with no TypeScript. All `src/...` paths below are relative to `apps/web`.
- `apps/server`: the backend, written in NestJS and TypeScript (ESM), and tested with Vitest. It listens on `PORT`, which defaults to 3001 (3000 is often taken by other local Vite projects). It stores data in PostgreSQL through Sequelize (`@nestjs/sequelize` and `sequelize-typescript`). The connection is set up in `apps/server/src/database/database.module.ts` and reads `DB_*` variables from `apps/server/.env` (copy `.env.example`). Models are loaded automatically when you register them with `SequelizeModule.forFeature([...])` in a feature module. `DB_SYNC=true` creates tables from the models and is for development only. Run `docker compose up -d` from the root to start a local Postgres.

Run `pnpm install` from the repo root only. To add a dependency to one app, use `pnpm add <pkg> --filter server` (or `--filter web`).

## Commands

From the repo root:

- `pnpm dev:web`: start the Vite dev server at http://localhost:5173
- `pnpm dev:server`: start the NestJS API in watch mode
- `pnpm build`: build both apps
- `pnpm test`: run every workspace's tests once
- `pnpm --filter web <script>` or `pnpm --filter server <script>`: run a script in one app (for example `pnpm --filter web preview` or `pnpm --filter server test:e2e`)

Inside an app folder, `pnpm exec vitest run <path>` runs tests for one path, and `-t "<name>"` runs a single test.

The web app has no linter yet. The server uses oxlint, which you run with `pnpm --filter server lint`.

## Architecture

- **Routing** (`src/router.jsx`): a single `createBrowserRouter` tree with `Layout` as the root route. The site sections are defined once in `src/navigation.js`. The router turns each entry into a route, and the header and footer use the same list to build their menus. To add a section, add it there. Section pages that don't have content yet render `ComingSoonPage`.
- **State** (`src/app/store.js`): Redux keeps real app state only. Static content stays out of the store.
  - `accessibility` holds font scale and high contrast. It's saved to `localStorage` by a `store.subscribe` call in `store.js`. `Layout` copies it onto `<html>` as `data-font-scale` and `data-contrast`, and the CSS uses those to change the root font size and the color variables.
  - `shabbat` fetches this week's parasha, candle-lighting and havdalah times for Jerusalem from Hebcal's public API, using `createAsyncThunk`. If the request fails, the widget hides itself.
- **Server data** (`src/app/api.js`): RTK Query, under `/api`, which Vite proxies to the server. `prepareHeaders` sends the Clerk session token (`window.Clerk.session.getToken()`) as a Bearer token.
- **Private zone** (`/account`, `src/pages/AccountPage.jsx`, `src/features/me/`): signed-in members only (`RequireAuth`). Members edit their details and add events. On the server, `MeModule` serves `/me` and `/me/events` behind `ClerkAuthGuard`, which needs `CLERK_SECRET_KEY`. It links a `users` row to the Clerk account through `clerk_id`, and stores the event owner in `events.created_by_user_id`.
- **Notices (מודעות)**: members post them from the private zone (`/me/notifications`) and they start as `pending`. An admin approves or rejects them on the `/notices` page of `apps/admin`, through `/admin/notifications`. Only approved, unexpired notices appear on the site's `/board` page (`GET /notifications`, signed-in members only).
- **Content** (`src/content/homeContent.js`): placeholder data for the home page (entry tiles, recommended cards, members online) until there's a backend or CMS.
- **Styling** (`src/index.css`): one global stylesheet with no CSS framework. Colors are CSS variables on `:root`, and high-contrast mode overrides them. Base sizes are large on purpose for older readers, so use `rem` units so they follow the font-scale setting.

## Conventions

- The whole UI is Hebrew and RTL (`<html lang="he" dir="rtl">`). Use logical CSS properties (`margin-inline`, `inset-inline-start`, `border-start-start-radius`) rather than left and right.
- Keep the content suitable for a religious audience: modest imagery, gender-separated activities where relevant, and kosher travel.
- Accessibility matters a lot for this audience. Keep the skip link, visible focus styles, `aria` labels on controls that only show an icon or a symbol, and the font-size and contrast controls working.
