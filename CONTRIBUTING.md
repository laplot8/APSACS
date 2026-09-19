# Contributing to APS&C Garrison Academy Kharian Portal

Thank you for contributing to the APS&C Garrison Academy Kharian web platform. To ensure high code quality, security, and consistent deployments, please follow these guidelines.

---

## 1. Branching Strategy

- `main` is the production branch.
- Feature and fix branches should be branched from `main`:
  ```bash
  git checkout -b feature/your-feature-name
  # or
  git checkout -b fix/your-bugfix-name
  ```

---

## 2. Local Development Workflow

1. Follow the setup steps in [README.md](file:///C:/Users/IT/Desktop/APSACS/README.md) to install dependencies and configure local environment files (`.env` and `backend/.env`).
2. Run frontend and backend servers:
   ```bash
   # Terminal 1: Backend
   cd backend
   npm run dev

   # Terminal 2: Frontend
   npm run dev
   ```

---

## 3. Code Quality & Pre-Commit Verification

Before submitting a Pull Request, run the local verification checks:

```bash
# Frontend checks
npm run typecheck
npm test
npm run seo:audit
node scripts/static-production-audit.mjs
npm run build

# Backend checks
cd backend
npm run typecheck
node scripts/production-check.mjs
npm run build
```

---

## 4. Security & Sensitive Information

- **Never commit `.env` or `.env.*` files.**
- Never hardcode database connection strings, passwords, API secrets, or JWT tokens.
- If introducing a new environment variable, document it with safe placeholders in both `.env.example` and `backend/.env.example`.
- Ensure all public-facing input is validated via Zod schemas.

---

## 5. Submitting a Pull Request

1. Push your branch to GitHub.
2. Open a Pull Request targeting `main`.
3. Fill in the provided [Pull Request Template](file:///C:/Users/IT/Desktop/APSACS/.github/PULL_REQUEST_TEMPLATE.md).
4. Verify all GitHub Actions CI checks pass.
