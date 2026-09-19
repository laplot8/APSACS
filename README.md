# APS&C Garrison Academy Kharian Website & Community Portal

[![Production Status](https://img.shields.io/badge/status-production_ready-brightgreen.svg)](https://apsacsgak.vercel.app)
[![Frontend](https://img.shields.io/badge/frontend-Vercel-black.svg)](https://apsacsgak.vercel.app)
[![Backend](https://img.shields.io/badge/backend-Render-blue.svg)](https://apsacs.onrender.com)
[![Database](https://img.shields.io/badge/database-Neon_PostgreSQL-00e599.svg)](https://neon.tech)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A modern, high-performance web platform and community portal built for **Army Public School & College (APS&C) Garrison Academy Kharian**. The system comprises a decoupled React/TypeScript frontend deployed on Vercel and a secure Node.js/Express/Prisma REST API deployed on Render with PostgreSQL database storage on Neon.

---

## 🔗 Production Links

- **Live Frontend Application:** [https://apsacsgak.vercel.app](https://apsacsgak.vercel.app)
- **Live Backend API Base:** [https://apsacs.onrender.com/api/v1](https://apsacs.onrender.com/api/v1)
- **API Health Check:** [https://apsacs.onrender.com/health](https://apsacs.onrender.com/health)
- **Sitemap XML:** [https://apsacsgak.vercel.app/sitemap.xml](https://apsacsgak.vercel.app/sitemap.xml)
- **Robots TXT:** [https://apsacsgak.vercel.app/robots.txt](https://apsacsgak.vercel.app/robots.txt)

---

## ✨ Core Features

- **Public School Pages:** Complete informational pages for Home, About Us, Admissions, News & Events, Faculty & Staff, School Photo Gallery, Contact Us, Privacy Policy, and Terms & Conditions.
- **Consolidated Bootstrap API:** Optimized single `/api/v1/home-content/bootstrap` endpoint delivering all initial homepage data in a single HTTP request to eliminate round-trip latency.
- **Responsive Image Architecture:** High-efficiency WebP image encoding with HTML `<picture>` element fallbacks, preloaded hero slides, and zero visual quality degradation.
- **Community Portal & Dashboard:** Role-based portal system supporting Student, Teacher, Parent, and Admin dashboards with secure authentication.
- **Dynamic Content Management:** Admin control panel for managing hero sliders, announcements, upcoming programs, news articles, fee structures, and gallery categories.
- **Complete SEO Engine:** Dynamic Open Graph tags, Twitter Cards, canonical links, XML sitemap generation, structured data (JSON-LD School & EducationalOrganization schemas), and Google Search Console indexation.
- **Accessibility & UX:** WCAG AAA high-contrast text ratios, semantic HTML button/anchor nesting, keyboard navigation, and smooth UI transitions.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript 5
- **Build Tool:** Vite 5
- **Styling & UI:** Tailwind CSS, shadcn/ui component library, Lucide React icons
- **State & Routing:** React Router v6, React Context API, local storage caching
- **Testing & Auditing:** Vitest, custom SEO and static production audit scripts

### Backend
- **Runtime:** Node.js 20 LTS with Express 4
- **ORM & Database:** Prisma ORM 5 with PostgreSQL (Hosted on Neon)
- **Security & Middleware:** Helmet, CORS, Express Rate Limit, Morgan logging, Winston logger
- **Authentication:** JWT (JSON Web Tokens) with hashed refresh tokens & bcrypt password hashing
- **Media Storage:** Cloudinary integration for dynamic image uploads

---

## 🏗️ System Architecture

The project strictly follows a decoupled client-server architecture:

```
                  ┌──────────────────────────────┐
                  │    User Web Browser (Client) │
                  └──────────────┬───────────────┘
                                 │
                 HTTP/HTTPS      │      Consolidated REST API
             (Static Web Assets) │      (JSON Data / Auth)
                                 ▼
         ┌──────────────────────────────┐     ┌──────────────────────────────┐
         │       Vercel Frontend        │     │        Render Backend        │
         │   https://apsacsgak.vercel.app│     │   https://apsacs.onrender.com│
         └──────────────────────────────┘     └──────────────┬───────────────┘
                                                             │
                                                             ▼
                                              ┌──────────────────────────────┐
                                              │      Neon PostgreSQL DB      │
                                              └──────────────────────────────┘
```

- **Vercel:** Hosts the static production build of the Vite React single-page application.
- **Render:** Hosts the Node.js/Express API service handling database operations, authentication, and content management.
- **Neon:** Cloud serverless PostgreSQL database backing the backend Prisma ORM.

---

## 📁 Project Structure

```
APSACS/
├── backend/                       # Express / Prisma REST API Backend
│   ├── prisma/                    # Database schema and migrations
│   ├── scripts/                   # Production check & db helper scripts
│   ├── src/                       # TypeScript backend source
│   │   ├── controllers/           # API controllers
│   │   ├── middleware/            # Auth, rate-limiting, error handling
│   │   ├── routes/                # Express API routes
│   │   ├── services/              # Business logic & database calls
│   │   └── utils/                 # Utility functions & logging
│   └── package.json               # Backend dependencies & scripts
├── public/                        # Static assets, WebP images, sitemap, robots
├── scripts/                       # Verification, build & SEO audit scripts
├── src/                           # Vite React Frontend
│   ├── assets/                    # Optimized WebP and media assets
│   ├── components/                # UI components (Header, Footer, Dashboard, etc.)
│   ├── config/                    # Site & SEO configuration
│   ├── hooks/                     # Custom React hooks
│   ├── pages/                     # Public and portal routes
│   └── test/                      # Frontend unit test specifications
├── DEPLOYMENT.md                  # Comprehensive deployment guide
├── FINAL_PRODUCTION_AUDIT.md      # Production audit report
├── MAINTENANCE.md                 # System maintenance manual
├── CHANGES.md                     # Detailed changelog
└── package.json                   # Frontend dependencies & root scripts
```

---

## 🚀 Local Setup & Installation

### Prerequisites
- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher
- **PostgreSQL:** Local instance or Neon cloud URL

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/umarazamdev/APSACS.git
cd APSACS

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in both the root directory and the `backend/` directory:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

### 3. Run Development Servers
```bash
# Start backend API (from backend directory)
cd backend
npm run dev

# Start frontend (from root directory)
npm run dev
```

The frontend will be available at `http://localhost:8080` (or `http://localhost:5173`) and the backend API at `http://localhost:5000/api/v1`.

---

## 🔐 Environment Variables

### Frontend Variables (`.env`)
```env
VITE_API_URL=https://apsacs.onrender.com/api/v1
VITE_SITE_URL=https://apsacsgak.vercel.app
```

### Backend Variables (`backend/.env`)
```env
PORT=5000
NODE_ENV=production
API_PREFIX=/api/v1
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret
FRONTEND_URLS=https://apsacsgak.vercel.app,http://localhost:8080
```

---

## 🧪 Build & Verification Commands

The repository includes complete static and runtime verification tools:

```bash
# 1. TypeScript Compilation Check
npm run typecheck

# 2. Vitest Unit Test Suite
npm run test

# 3. SEO Structure & Metadata Audit
node scripts/seo-audit.mjs

# 4. Static Production Audit (58 Checks)
node scripts/static-production-audit.mjs

# 5. Production Vite Build & Sitemap Generation
npm run build

# 6. Backend Typecheck
npm --prefix backend run typecheck

# 7. Backend Production Checks
npm --prefix backend run test
```

---

## 📊 SEO & Google Search Console

- **Indexed Routes:** 9 canonical public pages (`/`, `/about`, `/admissions`, `/news`, `/teachers`, `/gallery`, `/contact`, `/privacy-policy`, `/terms-and-conditions`).
- **Sitemap Submission:** Successfully configured and discovered in Google Search Console under property `https://apsacsgak.vercel.app/`.
- **Search Console Ownership:** Verified via HTML verification file preserved in `public/`.

---

## 📜 Credits & Attribution

- **Institution:** Army Public School & College (APS&C) Garrison Academy Kharian.
- **Digital Infrastructure & Platform Attribution:** Developed and maintained in accordance with official institutional standards. Attribution preserved via [Hantalyze](https://hantalyze.com).

---

## 📄 License

This project is released under the **MIT License**.
