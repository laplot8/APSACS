# Security Policy & Architecture

APS&C Garrison Academy Kharian takes application security, data confidentiality, and student privacy seriously. This document details our security architecture, vulnerability reporting process, and compliance controls following OWASP ASVS (Application Security Verification Standard) guidelines.

---

## 1. Supported Versions

We provide security updates and patches for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

---

## 2. Reporting a Vulnerability

If you discover a potential security vulnerability in this project:

1. **Do NOT open a public GitHub issue.**
2. Send an email with full details to: `security@aps.edu.pk` (or project administrator).
3. Include:
   - Description of the vulnerability
   - Affected endpoint, route, or component
   - Step-by-step reproduction instructions or Proof-of-Concept (PoC)
   - Impact assessment
4. **Response Timeline**:
   - Initial acknowledgement: within 24–48 hours
   - Status update / triage: within 72 hours
   - Fix deployment: prioritized based on CVSS severity

---

## 3. Core Security Controls & Architecture

### 3.1 Authentication & Token Lifecycle
- **Access Tokens**: Short-lived (15 minutes), signed using JSON Web Tokens (JWT) pinned to HMAC SHA-256 (`HS256`). Algorithm switching and `none` algorithm attacks are explicitly disallowed.
- **Refresh Tokens & Rotation**:
  - Refresh tokens are long-lived (7 days) and stored in PostgreSQL only as irreversible SHA-256 hashes (`tokenHash`). Plaintext refresh tokens are never persisted.
  - Automatic token rotation is enforced upon each refresh request.
  - **Theft / Replay Detection**: If a previously revoked refresh token is presented, the server revokes all active sessions for that user account immediately, mitigating replay attacks.
- **Password Storage**: Passwords hashed using `bcrypt` with work factor / cost of 12 rounds. Plaintext passwords are never logged, stored, or returned.
- **Account Status Enforcement**: Every authenticated request actively verifies that the user is `APPROVED` (or `SUPER_ADMIN`). Suspended, rejected, or pending accounts cannot execute protected actions even with a valid access token.

### 3.2 Role-Based Access Control (RBAC) & IDOR Defenses
- **Role Hierarchy**: `SUPER_ADMIN` > `ADMIN` > `PRINCIPAL` > `HEAD_OF_DEPARTMENT` > `TEACHER` > `ALUMNI` / `STUDENT`.
- **Self-Registration Isolation**: Public registration strictly forces accounts into `STUDENT` or `ALUMNI` roles with `PENDING` approval status. Privileged roles (`TEACHER`, `ADMIN`, `SUPER_ADMIN`) cannot be self-assigned.
- **Direct Object Reference (IDOR) Protections**:
  - User updates verify `req.user.id === targetId || isAdmin`.
  - Notification updates/deletions verify ownership or admin rights.
  - Post comments and community posts enforce author ownership or admin role.
- **Mass Assignment Defense**: Updating user profiles or content utilizes strict allowlists of permissible fields, preventing unauthorized modification of roles, statuses, or credentials.

### 3.3 Input Validation & Sanitization
- **Runtime Schema Validation**: All public and state-modifying endpoints are strictly validated using `Zod` schemas before executing controller logic.
- **Prototype Pollution Prevention**: Custom middleware inspects all request payloads (`body`, `query`, `params`) and blocks dangerous prototype manipulation keys (`__proto__`, `constructor`, `prototype`) and NoSQL-style query injection keys (`$`, `.`).
- **File Upload Defenses**:
  - Direct Cloudinary uploads require backend-generated cryptographic signatures with strict folder allowlists (`sliders`, `gallery`, `news`, `teachers`, `admissions`, etc.).
  - Local upload fallbacks enforce strict MIME validation, randomized collision-resistant filenames, and path traversal guards (`path.resolve`, `path.basename`).

### 3.4 Rate Limiting & Abuse Prevention
- **General API Limiter**: 300 requests per 15-minute window per IP.
- **Authentication Limiter**: 20 requests per 15-minute window per IP (skips successful attempts).
- **Password Recovery Limiter**: 10 attempts per 15-minute window for password resets and security challenge verifications.
- **Contact Message Limiter**: 10 messages per 15-minute window to eliminate automated spam.
- **Admission Application Limiter**: 15 applications per 15-minute window.
- **Media Upload Limiter**: 60 upload operations per 15-minute window per authenticated user.

### 3.5 Security Headers & Content Security Policy (CSP)
Powered by `helmet` and Vercel edge configuration:
- `Content-Security-Policy`: Strictly bounds script, image, media, frame, and connect sources to trusted origins (Cloudinary, Google APIs, local origin).
- `Strict-Transport-Security (HSTS)`: `max-age=31536000; includeSubDomains; preload` in production.
- `X-Content-Type-Options`: `nosniff`
- `X-Frame-Options`: `SAMEORIGIN`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=()`
- `Cross-Origin-Opener-Policy`: `same-origin` (strictly isolates the browsing context to same-origin)
- `X-Powered-By`: Disabled

---

## 4. Production Security Checklist

When deploying to production:
- [ ] Ensure `NODE_ENV=production`.
- [ ] Provide 32+ character cryptographically random secrets for `JWT_SECRET` and `JWT_REFRESH_SECRET` (they must be distinct).
- [ ] Use SSL/TLS for PostgreSQL connections (`sslmode=require`).
- [ ] Configure production Cloudinary API credentials.
- [ ] Restrict `FRONTEND_URLS` to authorized domain(s).
- [ ] Review pending user registrations in the Admin Dashboard regularly.
- [ ] Enable Dependabot alerts and automated dependency auditing in GitHub repository settings.
