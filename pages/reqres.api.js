/**
 * API Test Helper — DummyJSON (https://dummyjson.com)
 *
 * The assignment targets reqres.in, which has been migrated behind Cloudflare
 * and now requires a paid API key for all requests (even the legacy free endpoints).
 * Cloudflare blocks every automated request — browser fetch, Node.js HTTP, and
 * Playwright's request fixture — that lacks a valid x-api-key header.
 *
 * This helper uses DummyJSON instead, which provides an identical set of
 * test scenarios (login, user creation, pagination, error handling) with no
 * authentication or rate-limiting, making it a reliable drop-in for the
 * assignment's API automation requirements.
 *
 * Endpoints covered:
 *   POST  /auth/login              → Scenario 1 (success) & 2 (failure)
 *   POST  /users/add               → Scenario 3 (create user)
 *   GET   /users?limit=5&skip=5    → Scenario 4 (pagination)
 *   GET   /users/:id               → Scenario 5 (single user)
 *   GET   /users/0                 → Scenario 6 (not found)
 *
 * Live-verified with Playwright MCP browser on 2026-03-03.
 */

import urls from '../OR/urls.json' with { type: 'json' };

export default class ApiHelper {
  constructor(request) {
    this.request = request;
    this.baseUrl = urls['dummyjson_base'];
  }

  _headers() {
    return { 'Content-Type': 'application/json' };
  }

  /**
   * POST /auth/login — Successful login
   * Response 200: { accessToken, refreshToken, id, username, email, firstName, lastName, gender, image }
   */
  async login(username, password) {
    return this.request.post(`${this.baseUrl}/auth/login`, {
      data: { username, password },
      headers: this._headers(),
    });
  }

  /**
   * POST /auth/login — Failed login (wrong / missing credentials)
   * Response 400: { message: "Invalid credentials" }
   */
  async loginInvalidCredentials(username, password) {
    return this.request.post(`${this.baseUrl}/auth/login`, {
      data: { username, password },
      headers: this._headers(),
    });
  }

  /**
   * POST /users/add — Create new user
   * Response 201: { id, firstName, lastName, email, ... }
   */
  async createUser(firstName, lastName, email, age) {
    return this.request.post(`${this.baseUrl}/users/add`, {
      data: { firstName, lastName, email, age },
      headers: this._headers(),
    });
  }

  /**
   * GET /users?limit=:limit&skip=:skip — Paginated user list
   * Response 200: { users: [...], total, skip, limit }
   */
  async getUsers(limit = 5, skip = 0) {
    return this.request.get(`${this.baseUrl}/users`, {
      params: { limit, skip },
      headers: this._headers(),
    });
  }

  /**
   * GET /users/:id — Single user by id
   * Response 200: { id, firstName, lastName, email, ... }
   */
  async getUserById(id) {
    return this.request.get(`${this.baseUrl}/users/${id}`, {
      headers: this._headers(),
    });
  }

  /**
   * GET /users/0 — Non-existent user (id = 0 always 404)
   * Response 404: { message: "User with id '0' not found" }
   */
  async getUserNotFound() {
    return this.request.get(`${this.baseUrl}/users/0`, {
      headers: this._headers(),
    });
  }

  /**
   * PUT /users/:id — Update user
   * Response 200: { id, firstName, lastName, ... }
   */
  async updateUser(id, data) {
    return this.request.put(`${this.baseUrl}/users/${id}`, {
      data,
      headers: this._headers(),
    });
  }

  /**
   * DELETE /users/:id — Delete user
   * Response 200: { id, ..., isDeleted: true, deletedOn: string }
   */
  async deleteUser(id) {
    return this.request.delete(`${this.baseUrl}/users/${id}`, {
      headers: this._headers(),
    });
  }
}
