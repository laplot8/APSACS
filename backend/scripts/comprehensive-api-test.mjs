const BASE_URL = 'http://localhost:5000';
const API_URL = `${BASE_URL}/api/v1`;

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function request(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (e) {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, data: json };
}

async function run() {
  console.log('=== Starting Comprehensive Backend API Tests ===\n');

  // 1. Health
  console.log('[1/7] Health check...');
  const health = await request(`${BASE_URL}/health`);
  assert(health.status === 200, 'GET /health returns 200');
  assert(health.data.success === true, 'Health payload has success: true');

  // 2. Public Content Routes
  console.log('\n[2/7] Testing Public Content Endpoints...');
  const contentEndpoints = [
    '/home-content',
    '/sliders',
    '/announcements',
    '/fee-structure',
    '/programs',
    '/gallery',
    '/gallery/videos',
    '/categories',
    '/departments',
    '/news',
    '/admissions',
    '/settings',
    '/teachers',
  ];

  for (const ep of contentEndpoints) {
    const res = await request(ep);
    assert(res.status === 200, `GET ${ep} returns 200`);
    assert(res.data.success === true, `GET ${ep} payload has success: true`);
  }

  // 3. Contact Form Submission
  console.log('\n[3/7] Testing Contact Form Submission...');
  const contactRes = await request('/messages', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Automated Tester',
      email: 'tester@example.com',
      subject: 'Test Subject Inquiry',
      message: 'This is an automated test message from the test suite.',
    }),
  });
  assert(contactRes.status === 200 || contactRes.status === 201, 'POST /messages returns 200/201');
  assert(contactRes.data.success === true, 'POST /messages success is true');

  // 4. Authentication
  console.log('\n[4/7] Testing Authentication (Admin & Student)...');
  
  // 4a. Invalid login
  const invalidLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@aps.edu.pk', password: 'WrongPassword999!' }),
  });
  assert(invalidLogin.status === 401, 'Invalid password returns 401');

  // 4b. Admin login
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@aps.edu.pk', password: 'AdminPassword123!' }),
  });
  assert(adminLogin.status === 200, 'Admin login returns 200');
  assert(Boolean(adminLogin.data.data?.accessToken), 'Admin login returns accessToken');
  const adminToken = adminLogin.data.data?.accessToken;
  const adminRefresh = adminLogin.data.data?.refreshToken;

  // 4c. Refresh token rotation
  const refreshRes = await request('/auth/refresh-token', {
    method: 'POST',
    body: JSON.stringify({ refreshToken: adminRefresh }),
  });
  assert(refreshRes.status === 200, 'POST /auth/refresh-token returns 200');
  assert(Boolean(refreshRes.data.data?.accessToken), 'Refresh returns new accessToken');
  const activeAdminToken = refreshRes.data.data?.accessToken;

  // 4d. Student registration
  const uniqueSuffix = Date.now();
  const studentEmail = `student_${uniqueSuffix}@aps.edu.pk`;
  const registerRes = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Jane Doe Test',
      email: studentEmail,
      password: 'StudentPassword123!',
      dateOfBirth: '2005-05-15',
      securityQuestion: 'Favorite teacher?',
      securityAnswer: 'Mr. Khan',
      batch: '2024',
      role: 'student',
    }),
  });
  assert(registerRes.status === 200 || registerRes.status === 201, 'Student registration returns 200/201');

  // 5. Admin Operations
  console.log('\n[5/7] Testing Admin Moderation & User Management...');
  const usersRes = await request('/users?limit=50', {
    headers: { Authorization: `Bearer ${activeAdminToken}` },
  });
  assert(usersRes.status === 200, 'GET /users returns 200 for admin');
  const registeredUser = usersRes.data.data?.find((u) => u.email === studentEmail);
  assert(Boolean(registeredUser), 'Registered student found in users list');
  assert(registeredUser?.status === 'PENDING', 'New student is initially in PENDING status');

  if (registeredUser) {
    // Approve user
    const approveRes = await request(`/users/${registeredUser.id}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${activeAdminToken}` },
      body: JSON.stringify({ reason: 'Approved by automated test suite' }),
    });
    assert(approveRes.status === 200, 'POST /users/:id/approve returns 200');
  }

  // Check admin messages
  const messagesRes = await request('/messages', {
    headers: { Authorization: `Bearer ${activeAdminToken}` },
  });
  assert(messagesRes.status === 200, 'GET /messages returns 200 for admin');
  assert(Array.isArray(messagesRes.data.data), 'Messages data is an array');

  // 6. Community & Posts (Student & Admin)
  console.log('\n[6/7] Testing Community Posts, Comments, Polls...');
  
  // Student login
  const studentLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: studentEmail, password: 'StudentPassword123!' }),
  });
  assert(studentLogin.status === 200, 'Approved student login returns 200');
  const studentToken = studentLogin.data.data?.accessToken;

  // Create post as student
  const postRes = await request('/posts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      content: 'Hello everyone! Testing community feed features from automated suite.',
    }),
  });
  assert(postRes.status === 200 || postRes.status === 201, 'POST /posts returns 200/201');
  const createdPost = postRes.data.data;
  assert(Boolean(createdPost?.id), 'Created post has valid id');

  // List posts
  const listPosts = await request('/posts', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert(listPosts.status === 200, 'GET /posts returns 200');
  const foundPost = listPosts.data.data?.find((p) => p.id === createdPost?.id);
  assert(Boolean(foundPost), 'Newly created post is visible in public feed');

  // Like post
  const likeRes = await request(`/posts/${createdPost.id}/like`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${activeAdminToken}` },
  });
  assert(likeRes.status === 200, 'POST /posts/:id/like returns 200');

  // Add comment
  const commentRes = await request(`/posts/${createdPost.id}/comments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${activeAdminToken}` },
    body: JSON.stringify({ content: 'Welcome to the school community!' }),
  });
  assert(commentRes.status === 200 || commentRes.status === 201, 'POST /posts/:id/comments returns 200/201');

  // Create poll as admin
  const pollRes = await request('/polls', {
    method: 'POST',
    headers: { Authorization: `Bearer ${activeAdminToken}` },
    body: JSON.stringify({
      question: 'What is your favorite school subject?',
      options: ['Mathematics', 'Computer Science', 'Physics', 'Literature'],
    }),
  });
  assert(pollRes.status === 200 || pollRes.status === 201, 'POST /polls returns 200/201');
  const createdPoll = pollRes.data.data;
  assert(Boolean(createdPoll?.id), 'Created poll has valid id');

  // Vote on poll as student
  const optionToVote = createdPoll?.options?.[0]?.id;
  const voteRes = await request(`/polls/${createdPoll.id}/vote`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ optionId: optionToVote }),
  });
  assert(voteRes.status === 200, 'POST /polls/:id/vote returns 200');

  // 7. Logout & Cleanup
  console.log('\n[7/7] Testing Logout & Session Revocation...');
  const studentLogout = await request('/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ refreshToken: studentLogin.data.data?.refreshToken }),
  });
  assert(studentLogout.status === 200, 'POST /auth/logout returns 200');

  console.log(`\n=== Test Summary: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
