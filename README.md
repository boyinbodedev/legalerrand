# LegalErrand Monorepo

## Structure

- `apps/web`: Next.js 16+ frontend (Tailwind CSS, shadcn/ui, Framer Motion, Formik, Yup, TanStack Query)
- `packages/api`: NestJS backend API
- `packages/types`: Shared types for fullstack type safety

## Getting Started

1. Install dependencies:
   ```sh
   pnpm install
   ```
2. Start the frontend:
   ```sh
   cd apps/web && pnpm dev
   ```
3. Start the backend:
   ```sh
   cd packages/api && pnpm start:dev
   ```

## Notes
- No Supabase. Use your own Postgres or other DB for backend.
- Use pnpm workspaces for dependency management.
- See each app/package for further setup.
