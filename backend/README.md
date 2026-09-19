# APS&C Garrison Academy Kharian — Backend Service

Express.js, TypeScript, and Prisma ORM REST API service for the APS&C Garrison Academy Kharian portal.

---

## Quick Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   ```bash
   cp .env.example .env
   ```
   Provide `DATABASE_URL` (PostgreSQL / Neon), `JWT_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URLS`, and Cloudinary keys in `.env`.

3. **Database Client & Migrations**:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

4. **Seed Baseline Data & Admin**:
   ```bash
   npm run seed
   ```

5. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Listens on `http://localhost:5000`. Health check at `GET /health`.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server with nodemon and ts-node |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production server from `dist/server.js` |
| `npm run typecheck` | Verify TypeScript compilation (`tsc --noEmit`) |
| `npm test` | Run backend production and model checks |
| `npm run prisma:generate` | Regenerate Prisma Client |
| `npm run prisma:migrate` | Run Prisma migration in development |
| `npm run prisma:studio` | Open Prisma Studio browser UI |
| `npm run seed` | Seed database with initial settings and admin user |

For full deployment documentation, see [DEPLOYMENT.md](../DEPLOYMENT.md).
