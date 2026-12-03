export function getActiveToken() {
  const token = localStorage.getItem('vg_token');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) {
      localStorage.removeItem('vg_token');
      localStorage.removeItem('vg_user');
      return null;
    }
  } catch {
    localStorage.removeItem('vg_token');
    localStorage.removeItem('vg_user');
    return null;
  }

  return token;
}
