# Robot Mall

Robot Mall is a bilingual Mongolian and English ecommerce storefront built with Next.js and connected to erxes for catalog, customer, cart, and order functionality.

Production site: [https://escalator-cleaning.vercel.app/mn](https://escalator-cleaning.vercel.app/mn)

## Requirements

- Node.js 20 or newer
- Corepack
- pnpm 10.33.2
- Access to the required erxes tenant and client portal

## Local setup

Clone the repository and enter the project directory:

```bash
git clone https://github.com/temkaworld2/robot-mall.git
cd robot-mall
```

Enable Corepack and install the locked dependencies:

```bash
corepack enable
pnpm install --frozen-lockfile
```

Create a local environment file from the safe template:

```bash
cp .env.example .env.local
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env.local
```

Replace the placeholder values in `.env.local` with the credentials and identifiers for your erxes environment. Never commit `.env.local` or real credentials.

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000/mn](http://localhost:3000/mn). The English locale is available at `/en`.

## Environment variables

The project expects the variables documented in `.env.example`:

- `NEXT_PUBLIC_ERXES_API_URL` and `NEXT_PUBLIC_ERXES_ENDPOINT` configure the erxes GraphQL endpoint.
- `NEXT_PUBLIC_MAIN_API_DOMAIN` configures the erxes API origin used for files and related services.
- `NEXT_PUBLIC_ERXES_CP_TOKEN` and `NEXT_PUBLIC_CP_ID` identify the client portal.
- `NEXT_PUBLIC_CMS_ID` and `ERXES_CMS_ID` identify the CMS.
- `NEXT_PUBLIC_POS_TOKEN` identifies the connected POS/store configuration.
- `NEXT_PUBLIC_STORE_NAME` sets the storefront name.
- `MAMIBOT_SYNC_DELAY_MS` and `MAMIBOT_SYNC_CONCURRENCY` optionally tune product synchronization.

Variables beginning with `NEXT_PUBLIC_` are included in the browser bundle and must only contain values intended for client-side use.

## Commands

```bash
pnpm dev            # Run the local development server
pnpm lint           # Run ESLint
pnpm build          # Create a production build
pnpm start          # Run the production build
pnpm products:sync  # Refresh the Mamibot source catalog
```

## Project structure

```text
messages/       Locale message files
public/         Images, logos, and static assets
scripts/        Catalog synchronization utilities
seed/           Seed and source content
src/app/        Next.js routes and global styles
src/components/ Shared storefront components
src/graphql/    Existing erxes GraphQL operations
src/lib/        Catalog, Apollo, authentication, and utility modules
```

## Production verification

Before publishing changes, run:

```bash
pnpm lint
pnpm build
```

The Vercel project is managed separately. Pushing this repository does not automatically change the existing Vercel deployment unless a Git integration is configured in Vercel.
