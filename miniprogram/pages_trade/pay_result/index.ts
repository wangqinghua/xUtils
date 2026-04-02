import { Routes, navTo, switchTab } from '../../utils/nav';

type PayResult = 'success' | 'fail' | 'cancel';

const RESULT_CONFIG: Record<PayResult, { title: string; desc: string }> = {
  success: {
    title: '支付成功',
    desc: '您的订单已支付，商家将尽快为您发货',
  },
  fail: {
    title: '支付失败',
    desc: '支付遇到问题，请稍后重试或联系客服',
  },
  cancel: {
    title: '支付已取消',
    desc: '您已取消此次支付，可前往订单详情重新发起支付',
  },
};

Page({
  data: {
    orderId: '',
    result: 'success' as PayResult,
    resultTitle: '',
    resultDesc: '',
  },

  onLoad(query: Record<string, string>) {
    const orderId = query.order_id || '';
    const raw = query.result as string;
    const result: PayResult =
      raw === 'success' || raw === 'fail' || raw === 'cancel' ? raw : 'fail';

    const config = RESULT_CONFIG[result];

    this.setData({
      orderId,
      result,
      resultTitle: config.title,
      resultDesc: config.desc,
    });

    // 设置导航栏标题
    wx.setNavigationBarTitle({ title: config.title });
  },

  /** 跳转订单详情（携带 order_id） */
  onViewOrder() {
    const { orderId } = this.data;
    if (!orderId) {
      wx.showToast({ title: '订单号不存在', icon: 'none' });
      return;
    }
    navTo(Routes.orderDetail(orderId));
  },

  /** switchTab 返回首页 */
  onGoHome() {
    switchTab(Routes.home);
  },
});
