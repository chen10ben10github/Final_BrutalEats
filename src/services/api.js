export async function request(url, options = {}) {
  const token = sessionStorage.getItem('brutaleats-token');
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(url, {
    ...options,
    headers,
  });
  if (response.status === 401 && token) {
    sessionStorage.removeItem('brutaleats-token');
    window.dispatchEvent(new Event('brutaleats:unauthorized'));
  }
  if (response.status === 204) return { success: true };

  const data = await response.json().catch(() => {
    throw new Error(`The server returned an invalid response (${response.status})`);
  });

  if (!response.ok) {
    const error = new Error(data.error || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
}