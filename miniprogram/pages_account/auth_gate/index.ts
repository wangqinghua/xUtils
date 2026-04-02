import { saveToken, markPhoneAuthed } from '../../utils/auth';
import { Routes, switchTab, redirectTo } from '../../utils/nav';

Page({
  data: {
    redirect: '',
    phoneLoading: false,
    wechatLoading: false,
  },

  onLoad(query: Record<string, string>) {
    const redirect = query.redirect ? decodeURIComponent(query.redirect) : '';
    this.setData({ redirect });
  },

  /**
   * 手机号授权回调。
   * 获取到 code 后发给后端，后端返回 token 并标记手机号已授权。
   */
  async onGetPhoneNumber(e: any) {
    if (e.detail?.errMsg && e.detail.errMsg !== 'getPhoneNumber:ok') {
      wx.showToast({ title: '授权已取消', icon: 'none' });
      return;
    }

    this.setData({ phoneLoading: true });
    try {
      // 1) 先获取微信登录 code
      const loginRes = await this.doWechatLogin();
      if (!loginRes) return;

      // 2) 将 encryptedData / iv / code 发给后端（此处模拟）
      //    实际替换为 services/auth.ts 的接口调用
      const token = await this.mockPhoneAuth(loginRes.code, e.detail);
      saveToken(token);
      markPhoneAuthed();

      wx.showToast({ title: '授权成功', icon: 'success' });

      setTimeout(() => {
        this.handleRedirect();
      }, 800);
    } catch (err) {
      console.warn('AuthGate phone auth error:', err);
      wx.showToast({ title: '授权失败，请重试', icon: 'none' });
    } finally {
      this.setData({ phoneLoading: false });
    }
  },

  /** 微信登录（仅获取 openid / session，不要求手机号） */
  async onWechatLogin() {
    this.setData({ wechatLoading: true });
    try {
      const loginRes = await this.doWechatLogin();
      if (!loginRes) return;

      // 模拟：只做微信登录，不授权手机号
      const token = await this.mockWechatLogin(loginRes.code);
      saveToken(token);

      wx.showToast({ title: '登录成功', icon: 'success' });

      setTimeout(() => {
        this.handleRedirect();
      }, 800);
    } catch (err) {
      console.warn('AuthGate wechat login error:', err);
      wx.showToast({ title: '登录失败，请重试', icon: 'none' });
    } finally {
      this.setData({ wechatLoading: false });
    }
  },

  /** 暂不授权 */
  onSkip() {
    this.handleRedirect();
  },

  /** 授权完成后根据 redirect 回跳 */
  handleRedirect() {
    const { redirect } = this.data;
    if (redirect) {
      // redirect 可能是普通页面（navigateTo）或 tabBar 页面（switchTab）
      if (redirect === Routes.home) {
        switchTab(Routes.home);
      } else {
        redirectTo(redirect);
      }
    } else {
      switchTab(Routes.home);
    }
  },

  /** 获取微信 code */
  doWechatLogin(): Promise<{ code: string } | null> {
    return new Promise((resolve) => {
      wx.login({
        success: (res) => resolve({ code: res.code }),
        fail: (err) => {
          console.warn('wx.login failed:', err);
          wx.showToast({ title: '微信登录失败', icon: 'none' });
          resolve(null);
        },
      });
    });
  },

  /** 模拟手机号授权接口（替换为真实后端调用） */
  mockPhoneAuth(_code: string, _detail: any): Promise<string> {
    return Promise.resolve('mock_token_phone_authed');
  },

  /** 模拟微信登录接口（替换为真实后端调用） */
  mockWechatLogin(_code: string): Promise<string> {
    return Promise.resolve('mock_token_wechat_only');
  },
});
