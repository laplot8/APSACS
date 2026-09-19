# APS&C Garrison Academy Kharian

A full-stack institutional web portal and academic management platform built for **APS&C Garrison Academy Kharian**. Designed for high performance, accessibility, responsive usability, and defense-in-depth security.

---

## Overview

The APS&C Garrison Academy Kharian application provides a comprehensive digital hub for prospective students, enrolled families, alumni, faculty, and school administration. It delivers public informational resources, admissions processing, multimedia galleries, announcements, and an authenticated administrative portal with granular role-based access control (RBAC).

---

## Features

### Public Portal
- **Institutional Homepage**: Dynamic hero banner slider, latest news feed, executive announcements ticker, and academic highlights.
- **Academic Programs & Faculty**: Categorized department profiles, faculty directory with qualifications and achievements.
- **Online Admissions**: Structured admissions application form, dynamic fee schedules, downloadable prospectus, and instructions.
- **Interactive Multimedia Gallery**: Filterable photo and video galleries powered by Cloudinary.
- **Contact & Location**: Validated inquiry form, campus address, telephone contacts, and integrated Google Maps location.
- **Cookie Privacy Consent**: Category-based privacy control (Essential, Preferences, Analytics) with persistent preferences.
- **Search & Navigation**: Accessible navigation system, dynamic search, and responsive mobile drawer.

### Authenticated Community & Admin Portal
- **Role-Based Access Control (RBAC)**: Strict role separation (`SUPER_ADMIN`, `ADMIN`, `PRINCIPAL`, `HEAD_OF_DEPARTMENT`, `TEACHER`, `ALUMNI`, `STUDENT`).
- **Admin Approval Workflow**: Self-registered users default to `PENDING` status and require administrative review and approval before accessing privileged portal functions.
- **Session Management**: Short-lived access tokens (15m) paired with server-rotated SHA-256 hashed refresh tokens (7d) featuring replay/theft detection.
- **Community Feed & Polling**: Role-authorized posts, comments, engagement likes, and interactive community polls.
- **Content Management System (CMS)**: In-dashboard management of hero sliders, announcements, news articles, fee structures, faculty records, and photo galleries.
- **Dynamic Media Management**: Backend-signed direct uploads to Cloudinary with folder allowlisting, magic bytes verification, and secure asset deletion.

### Engineering & Quality Assurance
- **Strict Form Validation**: Unified UX with accessible visual indicators (`*` red star for mandatory fields) and client/server schema validation powered by Zod and React Hook Form.
- **SEO & Indexability**: Fully automated sitemap generator (`sitemap.xml`), robots.txt configuration, JSON-LD structured data, and Open Graph / Twitter metadata.
- **Security Hardening**: OWASP ASVS-aligned controls including Helmet Content Security Policy, strict origin-bounded CORS, tiered rate limiters, prototype pollution guards, and sensitive cache prevention (`no-store`).

---

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Bundler & Tooling**: Vite, PostCSS, Tailwind CSS
- **UI Components**: Radix UI primitives, shadcn/ui patterns, Lucide React icons
- **State & Data Fetching**: TanStack React Query v5
- **Routing**: React Router DOM v6
- **Forms & Validation**: React Hook Form, Zod

### Backend API
- **Runtime**: Node.js (v20+ LTS)
- **Framework**: Express.js with TypeScript
- **ORM & Database Tooling**: Prisma ORM v5
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), Bcrypt password hashing (12 rounds)
- **Security & Middleware**: Helmet, CORS, Express Rate Limit, Multer, Morgan, Winston logger

### Database & Storage
- **Relational Database**: PostgreSQL (configured for Neon serverless / connection pooling)
- **Media Storage**: Cloudinary (dynamic images & videos) with disk fallback for offline development

### Infrastructure & CI/CD
- **Frontend Hosting**: Vercel
- **Backend Hosting**: Render / Vercel Serverless Function
- **Continuous Integration**: GitHub Actions (`.github/workflows/ci.yml`)
- **Dependency Automation**: Dependabot (`.github/dependabot.yml`)

---

## Project Structure

```text
APSACS/
├── .github/
│   ├── workflows/ci.yml           # GitHub Actions CI pipeline
│   ├── dependabot.yml             # Automated dependency updates
│   ├── PULL_REQUEST_TEMPLATE.md   # Pull request template
│   └── ISSUE_TEMPLATE/            # Issue report templates
├── api/
│   └── index.ts                   # Vercel serverless function entrypoint
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Prisma schema definition
│   │   ├── seed.ts                # Database seeding script
│   │   └── migrations/            # Version-controlled SQL migrations
│   ├── scripts/
│   │   └── production-check.mjs   # Backend model and route verification script
│   ├── src/
│   │   ├── config/                # Environment, database, and Cloudinary configuration
│   │   ├── controllers/           # API request controllers
│   │   ├── middlewares/           # Auth, RBAC, rate limiting, validation, security
│   │   ├── routes/                # Express router modules
│   │   ├── services/              # Business logic services
│   │   ├── types/                 # TypeScript type definitions
│   │   └── utils/                 # Logger, token, and cryptographic helpers
│   ├── .env.example               # Backend environment variable template
│   ├── package.json               # Backend dependencies & scripts
│   └── tsconfig.json              # Backend TypeScript compiler configuration
├── public/
│   ├── assets/                    # Static school logos and badges
│   ├── robots.txt                 # Search crawler directives
│   └── sitemap.xml                # Search engine sitemap
├── scripts/
│   ├── generate-seo.mjs           # Automated SEO sitemap & robots generator
│   ├── seo-audit.mjs              # SEO verification and metadata audit script
│   └── static-production-audit.mjs# 60-point static production verification suite
├── src/
│   ├── components/                # Modular React UI components
│   ├── contexts/                  # AuthContext, ThemeContext
│   ├── hooks/                     # Custom React hooks
│   ├── lib/                       # API clients and utilities
│   ├── pages/                     # Application routes and page views
│   └── types/                     # Shared frontend TypeScript types
├── .env.example                   # Frontend environment variable template
├── .gitattributes                 # Line ending and binary file configuration
├── .gitignore                     # Repository exclusion rules
├── .nvmrc                         # Node.js LTS version pinning
├── DEPLOYMENT.md                  # Comprehensive production deployment guide
├── package.json                   # Frontend dependencies & build scripts
├── SECURITY.md                    # Responsible disclosure policy and security architecture
├── SECURITY_AUDIT.md              # Security verification and negative test results
├── vercel.json                    # Vercel deployment headers and routing rules
└── vite.config.ts                 # Vite development and bundle configuration
```

---

## Prerequisites

Ensure the following tools are installed before running locally:

- **Node.js**: `v20.x` or higher (LTS recommended). Use `.nvmrc` (`nvm use`).
- **npm**: `v10.x` or higher
- **PostgreSQL Database**: A hosted PostgreSQL instance (e.g. [Neon](https://neon.tech/)) or a local PostgreSQL server (`v14+`).
- **Cloudinary Account**: Free tier account from [Cloudinary](https://cloudinary.com/) for media management.

---

## Installation

1. **Clone the repository**:
   ```bash
   git clone <REPOSITORY_URL>
   cd APSACS
   ```

2. **Install frontend dependencies**:
   ```bash
   npm install
   ```

3. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   cd ..
   ```

---

## Environment Variables

The project separates client-side configuration from backend secrets.

### 1. Frontend Configuration (`.env`)
Copy the root template:
```bash
cp .env.example .env
```
Fill in the public values:
```env
# Public domain without trailing slash
VITE_SITE_URL=http://localhost:8080

# Backend API URL (local development default)
VITE_API_URL=http://localhost:5000/api/v1
```

> **Security Note**: Never place API secrets, database credentials, or private tokens in the frontend `.env`. All `VITE_*` variables are bundled into client-side JavaScript.

### 2. Backend Configuration (`backend/.env`)
Copy the backend template:
```bash
cp backend/.env.example backend/.env
```
Configure required backend environment variables:
```env
NODE_ENV=development
PORT=5000
API_PREFIX=/api/v1

# PostgreSQL Connection (Neon pooled connection string)
DATABASE_URL="postgresql://user:password@ep-host.pooler.neon.tech/neondb?sslmode=require"

# JWT Authentication Secrets (minimum 32 characters in production)
JWT_SECRET=your_long_random_access_secret_minimum_32_characters
JWT_REFRESH_SECRET=your_long_random_refresh_secret_must_differ
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12

# Allowed CORS Origins (comma-separated)
FRONTEND_URLS=http://localhost:8080,http://localhost:5173

# Cloudinary Media Storage
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
CLOUDINARY_FOLDER=apsacs
```

---

## Database Setup

Prisma ORM is used for database modeling and schema migrations.

1. **Generate Prisma Client**:
   ```bash
   cd backend
   npx prisma generate
   ```

2. **Apply Database Migrations**:
   For production or remote databases (e.g. Neon):
   ```bash
   npx prisma migrate deploy
   ```
   For local development schema iteration:
   ```bash
   npx prisma migrate dev
   ```

3. **Seed Initial Baseline Data**:
   Populates default system settings, department taxonomy, categories, sample sliders, and the initial administrator account:
   ```bash
   npm run seed
   ```

> **Neon Connection Pooler Note**: Neon provides pooled connection strings (`...-pooler...`). For Prisma schema migrations that require session-level advisory locks, Prisma Client connects cleanly over the pooled connection when configured with `sslmode=require`.

---

## Running Locally

Run both frontend and backend concurrently in separate terminals:

### Terminal 1: Backend API Server
```bash
cd backend
npm run dev
```
- The backend server listens on `http://localhost:5000`.
- Health check available at: `http://localhost:5000/health`.

### Terminal 2: Frontend Vite Server
```bash
npm run dev
```
- The frontend client starts on `http://localhost:8080`.

---

## Production Build

### Build Frontend
```bash
npm run build
```
Generates optimized static assets in the `dist/` directory.

### Build Backend
```bash
cd backend
npm run build
```
Compiles TypeScript into production JavaScript in `backend/dist/`.

---

## Testing & Quality Assurance

Run the comprehensive quality and audit suite:

```bash
# 1. Frontend TypeScript Typecheck
npm run typecheck

# 2. Frontend Unit Tests (Vitest)
npm test

# 3. Static Production Audit (60 automated checks)
node scripts/static-production-audit.mjs

# 4. SEO Indexability & Metadata Audit
npm run seo:audit

# 5. Backend TypeScript Typecheck
cd backend
npm run typecheck

# 6. Backend Production Verification (15 model and route checks)
node scripts/production-check.mjs
```

---

## Deployment

The application is engineered for production deployment across modern platforms:

- **Frontend**: Hosted on [Vercel](https://vercel.com/) with edge rewrite rules configured in `vercel.json`.
- **Backend API**: Hosted on [Render](https://render.com/) or via Vercel Serverless Functions (`api/index.ts`).
- **Database**: Hosted on [Neon](https://neon.tech/) Serverless PostgreSQL.
- **Media Storage**: Managed via [Cloudinary](https://cloudinary.com/).
- **CI/CD**: Managed automatically via GitHub Actions (`.github/workflows/ci.yml`).

For step-by-step production setup, DNS configuration, and environment mapping, see [DEPLOYMENT.md](file:///C:/Users/IT/Desktop/APSACS/DEPLOYMENT.md).

---

## Security

Security policies and vulnerability disclosure procedures are documented in [SECURITY.md](file:///C:/Users/IT/Desktop/APSACS/SECURITY.md). Automated negative security test reports and architecture audits are tracked in [SECURITY_AUDIT.md](file:///C:/Users/IT/Desktop/APSACS/SECURITY_AUDIT.md).

If you discover a security vulnerability, please report it responsibly by contacting `security@aps.edu.pk` or the project administrator. Do not disclose vulnerabilities in public GitHub issues.

---

## License

No license has been selected yet; repository licensing requires project owner confirmation.
