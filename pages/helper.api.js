export default class API {
  constructor(request) {
    this.request = request;
  }

  async login_Api(username, password) {
     return this.request.post('/api/auth/login', {
      data: { username, password },
    });
  }
  async createBlog(token, data) {
  return this.request.post("/api/blogs", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data
  });
}
}

