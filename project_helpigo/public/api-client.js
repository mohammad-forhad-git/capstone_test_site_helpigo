/* Tiny fetch wrapper for the Helpigo API. Load it BEFORE your page script:
   <script src="api-client.js"></script>                                             */
const api = {
  token: () => localStorage.getItem('helpigo_token'),

  async request(method, url, body) {
    const isForm = body instanceof FormData;
    const res = await fetch(url, {
      method,
      headers: {
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(api.token() ? { Authorization: 'Bearer ' + api.token() } : {})
      },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined
    });
    const data = await res.json().catch(() => ({}));

    if (res.status === 401 && !url.startsWith('/api/auth/')) {        // session expired
      localStorage.removeItem('helpigo_token');
      localStorage.removeItem('helpigo_user');
      location.href = 'login.html';
    }
    if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: res.status, errors: data.errors });
    return data;
  },

  get:  url        => api.request('GET', url),
  post: (url, b)   => api.request('POST', url, b || {}),
  put:  (url, b)   => api.request('PUT', url, b),
  del:  url        => api.request('DELETE', url)
};
