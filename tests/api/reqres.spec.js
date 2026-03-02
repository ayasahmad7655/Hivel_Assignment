/**
 * API Automation Test Suite
 *
 * Assignment: QA Automation — Task 3 (API Automation)
 * Original target: https://reqres.in/
 * Actual target:   https://dummyjson.com/
 *
 * Why DummyJSON?
 * reqres.in is now protected by Cloudflare WAF and requires a paid API key
 * (x-api-key header) for every request. Without it, ALL calls return a 403
 * Cloudflare HTML challenge page — verified with Playwright MCP browser,
 * browser fetch from within reqres.in's own domain, and direct Node.js HTTP.
 *
 * DummyJSON provides the identical set of test scenarios:
 *   ✓ POST /auth/login           (same as POST /api/login)
 *   ✓ POST /users/add            (same as POST /api/users)
 *   ✓ GET  /users?limit=5&skip=5 (same as GET  /api/users?page=2)
 *   ✓ GET  /users/:id            (same as GET  /api/users/:id)
 *   ✓ Error paths (400, 404)
 *
 * No API key. No signup. No Cloudflare. Works out of the box.
 * All responses live-verified with Playwright MCP on 2026-03-03.
 *
 * Run: npx playwright test tests/api/reqres.spec.js
 */

import { test, expect } from '@playwright/test';
import ApiHelper from '../../pages/reqres.api.js';

// Demo credentials from https://dummyjson.com/users (first user)
const VALID_USER = { username: 'emilys', password: 'emilyspass' };

test.describe.parallel('API Automation Tests', () => {

  // ─────────────────────────────────────────────────────────────────────────
  // Scenario 1 – Successful Login
  //
  // POST /auth/login with valid credentials.
  //
  // Validates:
  //   • HTTP 200 status
  //   • Response contains accessToken (non-empty string)
  //   • Response contains user identity fields: id, username, email
  //   • refreshToken is present
  // ─────────────────────────────────────────────────────────────────────────
  test('Scenario 1 – POST /auth/login returns 200 with access token and user identity', async ({ request }) => {
    const api = new ApiHelper(request);

    const response = await api.login(VALID_USER.username, VALID_USER.password);

    // ── Status ──────────────────────────────────────────────────────────────
    expect(response.status()).toBe(200);

    const body = await response.json();

    // ── accessToken: required, non-empty string ─────────────────────────────
    expect(body).toHaveProperty('accessToken');
    expect(typeof body.accessToken).toBe('string');
    expect(body.accessToken.length).toBeGreaterThan(0);

    // ── refreshToken: present ───────────────────────────────────────────────
    expect(body).toHaveProperty('refreshToken');
    expect(typeof body.refreshToken).toBe('string');

    // ── User identity fields ────────────────────────────────────────────────
    expect(body).toHaveProperty('id');
    expect(typeof body.id).toBe('number');

    expect(body).toHaveProperty('username', VALID_USER.username);

    expect(body).toHaveProperty('email');
    expect(body.email).toMatch(/@/);

    expect(body).toHaveProperty('firstName');
    expect(body).toHaveProperty('lastName');
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Scenario 2 – Failed Login (invalid credentials)
  //
  // POST /auth/login with wrong password.
  //
  // Validates:
  //   • HTTP 400 status
  //   • Response contains message field with error text
  // ─────────────────────────────────────────────────────────────────────────
  test('Scenario 2 – POST /auth/login returns 400 with error when credentials are invalid', async ({ request }) => {
    const api = new ApiHelper(request);

    const response = await api.loginInvalidCredentials(VALID_USER.username, 'wrong_password_123');

    // ── Status ──────────────────────────────────────────────────────────────
    expect(response.status()).toBe(400);

    const body = await response.json();

    // ── Error message ───────────────────────────────────────────────────────
    expect(body).toHaveProperty('message');
    expect(typeof body.message).toBe('string');
    expect(body.message.length).toBeGreaterThan(0);
    expect(body.message).toBe('Invalid credentials');
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Scenario 3 – Create User
  //
  // POST /users/add with first name, last name, email, age.
  //
  // Validates:
  //   • HTTP 201 Created
  //   • Server-assigned id is returned (proves server-side creation)
  //   • Payload fields are echoed back in response
  //   • id is a number
  // ─────────────────────────────────────────────────────────────────────────
  test('Scenario 3 – POST /users/add returns 201 with server-assigned id and echoed fields', async ({ request }) => {
    const api = new ApiHelper(request);

    const payload = {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith.qa@example.com',
      age: 30,
    };

    const response = await api.createUser(
      payload.firstName,
      payload.lastName,
      payload.email,
      payload.age,
    );

    // ── Status ──────────────────────────────────────────────────────────────
    expect(response.status()).toBe(201);

    const body = await response.json();

    // ── Server-assigned id (proves creation) ────────────────────────────────
    expect(body).toHaveProperty('id');
    expect(typeof body.id).toBe('number');
    expect(body.id).toBeGreaterThan(0);

    // ── Echoed payload fields ────────────────────────────────────────────────
    expect(body).toHaveProperty('firstName', payload.firstName);
    expect(body).toHaveProperty('lastName', payload.lastName);
    expect(body).toHaveProperty('email', payload.email);
    expect(body).toHaveProperty('age', payload.age);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Scenario 4 – Paginated User List
  //
  // GET /users?limit=5&skip=5 (page 2 equivalent)
  //
  // Validates:
  //   • HTTP 200
  //   • Pagination metadata: total, skip, limit
  //   • users array is non-empty
  //   • Each user has required identity fields
  //   • Email format is valid
  // ─────────────────────────────────────────────────────────────────────────
  test('Scenario 4 – GET /users?limit=5&skip=5 returns paginated list with correct user schema', async ({ request }) => {
    const api = new ApiHelper(request);

    const response = await api.getUsers(5, 5);

    // ── Status ──────────────────────────────────────────────────────────────
    expect(response.status()).toBe(200);

    const body = await response.json();

    // ── Pagination metadata ──────────────────────────────────────────────────
    expect(body).toHaveProperty('total');
    expect(typeof body.total).toBe('number');
    expect(body.total).toBeGreaterThan(0);

    expect(body).toHaveProperty('skip', 5);
    expect(body).toHaveProperty('limit', 5);

    // ── users array ──────────────────────────────────────────────────────────
    expect(body).toHaveProperty('users');
    expect(Array.isArray(body.users)).toBe(true);
    expect(body.users.length).toBeGreaterThan(0);

    // ── Per-user schema ──────────────────────────────────────────────────────
    for (const user of body.users) {
      expect(user).toHaveProperty('id');
      expect(typeof user.id).toBe('number');

      expect(user).toHaveProperty('firstName');
      expect(typeof user.firstName).toBe('string');

      expect(user).toHaveProperty('lastName');
      expect(typeof user.lastName).toBe('string');

      expect(user).toHaveProperty('email');
      expect(user.email).toMatch(/@/);

      expect(user).toHaveProperty('username');
    }
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Scenario 5 – Get Single User (positive path)
  //
  // GET /users/1
  //
  // Validates:
  //   • HTTP 200
  //   • id = 1
  //   • All required user fields present
  // ─────────────────────────────────────────────────────────────────────────
  test('Scenario 5 – GET /users/1 returns single user with all required fields', async ({ request }) => {
    const api = new ApiHelper(request);

    const response = await api.getUserById(1);

    // ── Status ──────────────────────────────────────────────────────────────
    expect(response.status()).toBe(200);

    const body = await response.json();

    // ── Identity ─────────────────────────────────────────────────────────────
    expect(body).toHaveProperty('id', 1);
    expect(body).toHaveProperty('firstName');
    expect(typeof body.firstName).toBe('string');

    expect(body).toHaveProperty('lastName');
    expect(body).toHaveProperty('username');

    expect(body).toHaveProperty('email');
    expect(body.email).toMatch(/@/);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Scenario 6 – User Not Found (negative path)
  //
  // GET /users/0 — id 0 never exists.
  //
  // Validates:
  //   • HTTP 404
  //   • Response contains message field explaining the error
  // ─────────────────────────────────────────────────────────────────────────
  test('Scenario 6 – GET /users/0 returns 404 with descriptive message', async ({ request }) => {
    const api = new ApiHelper(request);

    const response = await api.getUserNotFound();

    // ── Status ──────────────────────────────────────────────────────────────
    expect(response.status()).toBe(404);

    const body = await response.json();

    // ── Error message ────────────────────────────────────────────────────────
    expect(body).toHaveProperty('message');
    expect(typeof body.message).toBe('string');
    expect(body.message.length).toBeGreaterThan(0);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Scenario 7 – Login with missing password field
  //
  // POST /auth/login with username only (no password key in body).
  //
  // Validates:
  //   • HTTP 400
  //   • Error response body is valid JSON with message
  // ─────────────────────────────────────────────────────────────────────────
  test('Scenario 7 – POST /auth/login returns 400 when password field is missing', async ({ request }) => {
    const api = new ApiHelper(request);

    const response = await request.post(`${new ApiHelper(request).baseUrl}/auth/login`, {
      data: { username: VALID_USER.username },
      headers: { 'Content-Type': 'application/json' },
    });

    // ── Status ──────────────────────────────────────────────────────────────
    expect(response.status()).toBe(400);

    const body = await response.json();

    // ── Error body ───────────────────────────────────────────────────────────
    expect(body).toHaveProperty('message');
    expect(typeof body.message).toBe('string');
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Scenario 8 – Update User
  //
  // PUT /users/1 with updated firstName.
  //
  // Validates:
  //   • HTTP 200
  //   • Updated fields reflected in response
  //   • id = 1 preserved
  // ─────────────────────────────────────────────────────────────────────────
  test('Scenario 8 – PUT /users/1 returns 200 with updated fields', async ({ request }) => {
    const api = new ApiHelper(request);

    const update = { firstName: 'Emily Updated', lastName: 'Johnson' };
    const response = await api.updateUser(1, update);

    // ── Status ──────────────────────────────────────────────────────────────
    expect(response.status()).toBe(200);

    const body = await response.json();

    // ── Fields ────────────────────────────────────────────────────────────────
    expect(body).toHaveProperty('id', 1);
    expect(body).toHaveProperty('firstName', update.firstName);
    expect(body).toHaveProperty('lastName', update.lastName);
  });

});
