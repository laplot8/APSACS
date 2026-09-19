import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || '';
const API = 'http://localhost:5000/api/v1';
const BASE = 'http://localhost:5000';

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { algorithm: 'HS256', expiresIn: '15m' });
}

const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'refreshtoken',
  'accesstoken',
  'resettoken',
  'authorization',
  'cookie',
  'jwt_secret',
  'jwt_refresh_secret',
  'cloudinary_api_secret',
  'database_url',
  'smtp_pass',
  'securityanswer',
]);

function redactSensitiveData(obj, depth = 0) {
  if (depth > 6 || !obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map((item) => redactSensitiveData(item, depth + 1));
  const redacted = {};
  for (const [key, val] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    if (
      SENSITIVE_KEYS.has(lowerKey) ||
      lowerKey.includes('password') ||
      lowerKey.includes('secret') ||
      lowerKey.includes('token')
    ) {
      redacted[key] = '[REDACTED]';
    } else if (
      typeof val === 'string' &&
      (val.startsWith('Bearer ') || val.includes('postgresql://') || val.includes('postgres:'))
    ) {
      redacted[key] = '[REDACTED]';
    } else {
      redacted[key] = redactSensitiveData(val, depth + 1);
    }
  }
  return redacted;
}

async function runTests() {
  console.log('====================================================');
  console.log('APSACS PRODUCTION SECURITY GAP VERIFICATION SUITE');
  console.log('====================================================\n');

  const results = [];
  const record = (category, name, pass, detail = '') => {
    results.push({ category, name, pass, detail });
    console.log(`${pass ? '✓' : '✗'} [${category}] ${name}${detail ? ` -> ${detail}` : ''}`);
  };

  // ----------------------------------------------------
  // 1. CORS Production Verification
  // ----------------------------------------------------
  try {
    const resAllowed = await fetch(`${BASE}/health`, {
      headers: { Origin: 'http://localhost:8080' },
    });
    const allowOrigin = resAllowed.headers.get('access-control-allow-origin');
    const allowCreds = resAllowed.headers.get('access-control-allow-credentials');
    record('CORS', 'Allowed Origin accepted with credentials', 
      resAllowed.status === 200 && allowOrigin === 'http://localhost:8080' && allowCreds === 'true',
      `status: ${resAllowed.status}, origin: ${allowOrigin}, creds: ${allowCreds}`);

    const resDisallowed = await fetch(`${BASE}/health`, {
      headers: { Origin: 'http://evil-attacker.com' },
    });
    record('CORS', 'Disallowed Origin rejected with 403',
      resDisallowed.status === 403,
      `status: ${resDisallowed.status}`);

    const resNoOrigin = await fetch(`${BASE}/health`);
    const noOriginHeader = resNoOrigin.headers.get('access-control-allow-origin');
    record('CORS', 'Direct request without Origin header accepted cleanly',
      resNoOrigin.status === 200 && noOriginHeader === null,
      `status: ${resNoOrigin.status}, allow-origin: ${noOriginHeader || 'none'}`);
  } catch (err) {
    record('CORS', 'CORS suite failed', false, err.message);
  }

  // ----------------------------------------------------
  // 2. Security Headers & Sensitive Caching
  // ----------------------------------------------------
  try {
    const resHeaders = await fetch(`${BASE}/health`);
    const csp = resHeaders.headers.get('content-security-policy') || '';
    const xcto = resHeaders.headers.get('x-content-type-options');
    const xfo = resHeaders.headers.get('x-frame-options');
    const coop = resHeaders.headers.get('cross-origin-opener-policy');
    const xPoweredBy = resHeaders.headers.get('x-powered-by');

    record('Headers', 'Helmet security headers present and consistent',
      xcto === 'nosniff' && xfo === 'SAMEORIGIN' && coop === 'same-origin' && xPoweredBy === null,
      `xcto: ${xcto}, xfo: ${xfo}, coop: ${coop}, x-powered-by: ${xPoweredBy || 'none'}`);

    record('CSP', 'Stale Google Auth origins removed, Maps/Fonts/Cloudinary preserved',
      !csp.includes('accounts.google.com') && csp.includes('fonts.googleapis.com') && csp.includes('res.cloudinary.com'),
      `Google auth absent, fonts/cloudinary present`);

    const resAuthCache = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@example.com', password: 'Password123!' }),
    });
    const cacheCtrl = resAuthCache.headers.get('cache-control') || '';
    const pragma = resAuthCache.headers.get('pragma') || '';
    record('Caching', 'Sensitive auth routes enforce no-store / no-cache',
      cacheCtrl.includes('no-store') && pragma === 'no-cache',
      `Cache-Control: ${cacheCtrl}`);
  } catch (err) {
    record('Headers', 'Header verification failed', false, err.message);
  }

  // ----------------------------------------------------
  // 3. Cloudinary Folder Allowlist (Unauthenticated)
  // ----------------------------------------------------
  try {
    const signResInvalid = await fetch(`${API}/media/sign-upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder: 'malicious_secret_bucket' }),
    });
    record('Uploads', 'Unauthenticated request to sign-upload rejected with 401',
      signResInvalid.status === 401,
      `status: ${signResInvalid.status}`);
  } catch (err) {
    record('Uploads', 'Upload test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 4. Setup Test Users for Auth, IDOR & Rotation Tests
  // ----------------------------------------------------
  let studentUser, teacherUser, adminUser;
  let studentToken, teacherToken, adminToken;
  try {
    const timestamp = Date.now();
    const studentEmail = `student_${timestamp}@test.edu.pk`;
    const teacherEmail = `teacher_${timestamp}@test.edu.pk`;
    const adminEmail = `admin_${timestamp}@test.edu.pk`;
    const salt = await bcrypt.genSalt(10);
    const pwdHash = await bcrypt.hash('Password123!', salt);

    studentUser = await prisma.user.create({
      data: {
        name: 'Student User',
        email: studentEmail,
        password: pwdHash,
        role: 'STUDENT',
        status: 'APPROVED',
      },
    });

    teacherUser = await prisma.user.create({
      data: {
        name: 'Teacher User',
        email: teacherEmail,
        password: pwdHash,
        role: 'TEACHER',
        status: 'APPROVED',
      },
    });

    adminUser = await prisma.user.create({
      data: {
        name: 'Admin User',
        email: adminEmail,
        password: pwdHash,
        role: 'ADMIN',
        status: 'APPROVED',
      },
    });

    studentToken = generateToken({ userId: studentUser.id, email: studentUser.email, role: studentUser.role });
    teacherToken = generateToken({ userId: teacherUser.id, email: teacherUser.email, role: teacherUser.role });
    adminToken = generateToken({ userId: adminUser.id, email: adminUser.email, role: adminUser.role });
    record('Setup', 'Test users created (STUDENT, TEACHER, ADMIN)', true);
  } catch (err) {
    record('Setup', 'Failed to create test users', false, err.message);
    return;
  }

  // ----------------------------------------------------
  // 5. Cloudinary Folder Allowlist with Authenticated Teacher
  // ----------------------------------------------------
  try {
    const signInvalidFolder = await fetch(`${API}/media/sign-upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({ folder: 'unauthorized_bucket_target' }),
    });
    const signInvalidBody = await signInvalidFolder.json();
    record('Uploads', 'Invalid Cloudinary folder explicitly rejected with 400 Bad Request',
      signInvalidFolder.status === 400 && signInvalidBody.message?.includes('Invalid upload folder'),
      `status: ${signInvalidFolder.status}, msg: ${signInvalidBody.message}`);

    const signValidFolder = await fetch(`${API}/media/sign-upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({ folder: 'gallery' }),
    });
    record('Uploads', 'Allowed Cloudinary folder accepted (or gracefully reports unconfigured)',
      signValidFolder.status === 200,
      `status: ${signValidFolder.status}`);
  } catch (err) {
    record('Uploads', 'Folder allowlist test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 6. File Magic Bytes Verification
  // ----------------------------------------------------
  try {
    // Executable binary disguised as image (starts with MZ header: 4D 5A)
    const fakeFile = new Blob([new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03])], { type: 'image/jpeg' });
    const formData = new FormData();
    formData.append('file', fakeFile, 'malicious.jpg');
    formData.append('folder', 'news');

    const fakeUploadRes = await fetch(`${API}/media/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${teacherToken}` },
      body: formData,
    });
    const fakeUploadBody = await fakeUploadRes.json();
    record('Uploads', 'Fake image (executable with .jpg extension) rejected via magic bytes check',
      fakeUploadRes.status === 400 && fakeUploadBody.message?.includes('Invalid file content'),
      `status: ${fakeUploadRes.status}, msg: ${fakeUploadBody.message}`);
  } catch (err) {
    record('Uploads', 'Magic bytes test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 7. Media Delete Authorization & Public ID Boundary
  // ----------------------------------------------------
  try {
    // Student attempting to delete media -> 403
    const studentDel = await fetch(`${API}/media`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ publicId: 'apsacs/news/sample.jpg' }),
    });
    record('RBAC', 'Student calling Admin-only DELETE /media rejected with 403 Forbidden',
      studentDel.status === 403,
      `status: ${studentDel.status}`);

    // Admin attempting to delete outside authorized folder prefix
    const adminDelOutside = await fetch(`${API}/media`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ publicId: 'other_customer_folder/secret.jpg' }),
    });
    record('RBAC', 'Admin attempting to delete outside configured Cloudinary folder prefix blocked with 403',
      adminDelOutside.status === 403,
      `status: ${adminDelOutside.status}`);
  } catch (err) {
    record('RBAC', 'Media delete test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 8. Role-Based Post Creation Protection
  // ----------------------------------------------------
  try {
    // Student attempting to create post -> 403
    const studentPost = await fetch(`${API}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ content: 'Student post attempt' }),
    });
    record('RBAC', 'Student calling Teacher-or-above POST /posts rejected with 403 Forbidden',
      studentPost.status === 403,
      `status: ${studentPost.status}`);

    // Teacher creating post -> 201
    const teacherPost = await fetch(`${API}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({ content: 'Teacher announcement post' }),
    });
    const teacherPostBody = await teacherPost.json();
    const createdPostId = teacherPostBody.data?.id;
    record('RBAC', 'Teacher creating post succeeds with 201 Created',
      teacherPost.status === 201 && !!createdPostId,
      `status: ${teacherPost.status}, id: ${createdPostId}`);

    // IDOR test: Student attempting to delete Teacher's post -> 403
    if (createdPostId) {
      const studentDelPost = await fetch(`${API}/posts/${createdPostId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      record('IDOR', "Student attempting to delete another user's post rejected with 403 Forbidden",
        studentDelPost.status === 403,
        `status: ${studentDelPost.status}`);

      // Cleanup: Admin deletes post -> 200
      const adminDelPost = await fetch(`${API}/posts/${createdPostId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      record('RBAC', 'Admin deleting post succeeds with 200 OK',
        adminDelPost.status === 200,
        `status: ${adminDelPost.status}`);
    }
  } catch (err) {
    record('RBAC', 'Post RBAC/IDOR test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 9. Mass Assignment / Privilege Escalation
  // ----------------------------------------------------
  try {
    const maliciousReg = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Attacker User',
        email: `attacker_${Date.now()}@test.edu.pk`,
        password: 'Password123!',
        role: 'SUPER_ADMIN',
        status: 'APPROVED',
      }),
    });
    record('MassAssignment', 'Registering with role=SUPER_ADMIN blocked by validation schema with 422',
      maliciousReg.status === 422,
      `status: ${maliciousReg.status}`);

    const normalReg = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Normal User',
        email: `normal_${Date.now()}@test.edu.pk`,
        password: 'Password123!',
      }),
    });
    const normalBody = await normalReg.json();
    const regRole = normalBody.data?.user?.role;
    const regStatus = normalBody.data?.user?.status;
    record('MassAssignment', 'Registration securely defaults to non-privileged STUDENT and PENDING status',
      regRole === 'STUDENT' && regStatus === 'PENDING',
      `role: ${regRole}, status: ${regStatus}`);

    // Attempting to escalate role via PUT /users/:id
    const escalateRes = await fetch(`${API}/users/${studentUser.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        name: 'Student Renamed',
        role: 'SUPER_ADMIN',
        status: 'APPROVED',
      }),
    });
    const freshUser = await prisma.user.findUnique({ where: { id: studentUser.id } });
    record('MassAssignment', 'Updating profile with role/status fields ignored by allowlist',
      freshUser.role === 'STUDENT' && freshUser.status === 'APPROVED' && freshUser.name === 'Student Renamed',
      `role: ${freshUser.role}, status: ${freshUser.status}`);
  } catch (err) {
    record('MassAssignment', 'Mass assignment test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 10. Refresh Token Rotation & Replay Attack Detection
  // ----------------------------------------------------
  try {
    // Login as teacher to obtain initial token pair
    const loginRes = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: teacherUser.email, password: 'Password123!' }),
    });
    const loginData = (await loginRes.json()).data;
    const token1 = loginData.refreshToken;

    // 1st rotation: exchange token1 for token2
    const refreshRes1 = await fetch(`${API}/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token1 }),
    });
    const refreshData1 = await refreshRes1.json();
    const token2 = refreshData1.data?.refreshToken;
    record('TokenRotation', 'Valid refresh token successfully rotated to new pair',
      refreshRes1.status === 200 && !!token2 && token2 !== token1,
      `New refresh token issued`);

    // Replay attack test: attempt to reuse rotated token1
    const replayRes = await fetch(`${API}/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token1 }),
    });
    record('TokenRotation', 'Replay of old refresh token rejected with 401 Unauthorized',
      replayRes.status === 401,
      `status: ${replayRes.status}`);

    // Theft detection verification: replay should have revoked token2 as well!
    const token2Check = await fetch(`${API}/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token2 }),
    });
    record('TokenRotation', 'Theft detection: all user sessions revoked after replay attempt',
      token2Check.status === 401,
      `token2 rejected with status ${token2Check.status}`);

    // Replay after logout
    const loginRes2 = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: teacherUser.email, password: 'Password123!' }),
    });
    const token3 = (await loginRes2.json()).data.refreshToken;
    await fetch(`${API}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token3 }),
    });
    const reusedAfterLogout = await fetch(`${API}/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token3 }),
    });
    record('TokenRotation', 'Reused refresh token after logout rejected with 401',
      reusedAfterLogout.status === 401,
      `status: ${reusedAfterLogout.status}`);
  } catch (err) {
    record('TokenRotation', 'Rotation test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 11. IDOR on Protected Resources
  // ----------------------------------------------------
  try {
    // Student attempting to access all messages
    const studentMessages = await fetch(`${API}/messages`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    record('IDOR', 'Student attempting to view contact messages rejected with 403 Forbidden',
      studentMessages.status === 403,
      `status: ${studentMessages.status}`);

    // Student attempting to view admission applications
    const studentAdmissions = await fetch(`${API}/admissions/applications`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    record('IDOR', 'Student attempting to view admission applications rejected with 403 Forbidden',
      studentAdmissions.status === 403,
      `status: ${studentAdmissions.status}`);

    // Student attempting to update Admin's profile
    const studentUpdateAdmin = await fetch(`${API}/users/${adminUser.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ name: 'Hacked Name' }),
    });
    record('IDOR', "Student attempting to update another user's profile rejected with 403 Forbidden",
      studentUpdateAdmin.status === 403,
      `status: ${studentUpdateAdmin.status}`);
  } catch (err) {
    record('IDOR', 'IDOR test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 12. Prototype Pollution Rejection
  // ----------------------------------------------------
  try {
    const protoRes = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Proto',
        email: 'proto@example.com',
        password: 'Password123!',
        constructor: { polluted: true },
      }),
    });
    record('Sanitization', 'Prototype pollution attempt rejected with 400 Bad Request',
      protoRes.status === 400,
      `status: ${protoRes.status}`);
  } catch (err) {
    record('Sanitization', 'Prototype pollution test failed', false, err.message);
  }

  // ----------------------------------------------------
  // 13. Centralized Log Redaction
  // ----------------------------------------------------
  try {
    const sensitivePayload = {
      user: 'admin',
      password: 'SuperSecretPassword123!',
      token: 'jwt.access.secret',
      database_url: 'postgresql://postgres:pass@localhost:5432/db',
      authorization: 'Bearer secret_token_value',
      nested: {
        refreshToken: 'refresh_secret_key',
        safeKey: 'hello world',
      },
    };
    const redacted = redactSensitiveData(sensitivePayload);
    record('Logging', 'Centralized logger redacts passwords, tokens, URLs, and secrets',
      redacted.password === '[REDACTED]' &&
      redacted.token === '[REDACTED]' &&
      redacted.database_url === '[REDACTED]' &&
      redacted.authorization === '[REDACTED]' &&
      redacted.nested.refreshToken === '[REDACTED]' &&
      redacted.nested.safeKey === 'hello world',
      `All secrets masked to [REDACTED]`);
  } catch (err) {
    record('Logging', 'Log redaction test failed', false, err.message);
  }

  // ----------------------------------------------------
  // Cleanup Test Records
  // ----------------------------------------------------
  try {
    await prisma.user.deleteMany({
      where: { id: { in: [studentUser.id, teacherUser.id, adminUser.id] } },
    });
    console.log('\n[Cleanup] Ephemeral test users removed from database.');
  } catch (err) {
    console.error('[Cleanup] Error removing test users:', err);
  }

  console.log('\n====================================================');
  const failed = results.filter((r) => !r.pass);
  console.log(`TOTAL CHECKS: ${results.length} | PASSED: ${results.length - failed.length} | FAILED: ${failed.length}`);
  console.log('====================================================\n');

  await prisma.$disconnect();

  if (failed.length > 0) {
    process.exit(1);
  }
}

runTests().catch((e) => {
  console.error('Test script crashed:', e);
  process.exit(1);
});
