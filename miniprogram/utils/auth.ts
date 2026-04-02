import { Routes, redirectTo } from './nav';

/** 从全局 app 实例获取登录状态（简化：直接读 storage） */
function getSession() {
  try {
    const token = wx.getStorageSync('session_token') as string | null;
    const phone = wx.getStorageSync('phone_authed') as boolean | null;
    return { token: token || null, phoneAuthed: !!phone };
  } catch {
    return { token: null, phoneAuthed: false };
  }
}

/**
 * 确保微信登录（有 token）。
 * 未登录则跳转 AuthGate 并携带 redirect，返回 false 表示已拦截。
 */
export function ensureWechatAuthed(redirect?: string): boolean {
  const { token } = getSession();
  if (token) return true;
  redirectTo(Routes.authGate(redirect));
  return false;
}

/**
 * 确保手机号已授权。
 * 未授权则跳转 AuthGate 并携带 redirect，返回 false 表示已拦截。
 */
export function ensurePhoneAuthed(redirect?: string): boolean {
  const { token, phoneAuthed } = getSession();
  if (token && phoneAuthed) return true;
  redirectTo(Routes.authGate(redirect));
  return false;
}

/** 保存登录 token */
export function saveToken(token: string) {
  wx.setStorageSync('session_token', token);
}

/** 标记手机号已授权 */
export function markPhoneAuthed() {
  wx.setStorageSync('phone_authed', true);
}

/** 退出登录 */
export function logout() {
  wx.removeStorageSync('session_token');
  wx.removeStorageSync('phone_authed');
}
