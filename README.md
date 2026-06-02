# FinDash

A simplified portfolio management dashboard built for the Performativ frontend tech challenge. It showcases three core views — holdings inventory, transaction activity, and performance stats — with a playful game-shop inspired UI.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4 + shadcn/ui
- TanStack Query + TanStack Table
- Recharts

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Fill in your Performativ challenge credentials in `.env.local`:

```bash
PERFORMATIV_API_KEY=your_api_key
PERFORMATIV_CANDIDATE_ID=your_candidate_id
```

4. Start the dev server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

The browser never calls the Performativ API directly. Next.js route handlers under `app/api/*` proxy requests server-side, keeping credentials out of the client bundle. Client components use TanStack Query hooks in `hooks/` for caching, pagination, and mutation invalidation.

## Views

- **Holdings** — card-based inventory drill-down from `/assetalloc`
- **Transactions** — paginated CRUD table with instrument preview panel
- **Performance** — interactive Recharts time-series with brush zoom

## Scripts

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
```
