export const saveAuth = (token, user) => {
  localStorage.setItem('deskguard_token', token);
  localStorage.setItem('deskguard_user', JSON.stringify(user));
}

export const logout = () => {
  localStorage.removeItem('deskguard_token');
  localStorage.removeItem('deskguard_user');
  window.location.href = '/login';
}

export const getToken = () => localStorage.getItem('deskguard_token');
export const getUser = () => {
  try { return JSON.parse(localStorage.getItem('deskguard_user')); } catch { return null }
}
