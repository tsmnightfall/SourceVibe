export function parseJwt(token: string | null) {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decodeURIComponent(escape(decoded)));
  } catch (e) {
    return null;
  }
}

export function getUserRole() {
  const token = localStorage.getItem('access_token');
  const payload = parseJwt(token);
  return payload?.role;
}

export function getUserRoleId() {
  const token = localStorage.getItem('access_token');
  const payload = parseJwt(token);
  return payload?.roleId;
}

export function getUserId() {
  const token = localStorage.getItem('access_token');
  const payload = parseJwt(token);
  return payload?.id;
}
