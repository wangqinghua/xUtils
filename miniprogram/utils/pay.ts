import { Routes, redirectTo } from './nav';

/**
 * 拉起微信支付并跳转结果页。
 * 支付成功 -> payResult success
 * 支付失败 -> payResult fail
 * 用户取消 -> payResult cancel
 */
export async function payOrder(orderId: string): Promise<void> {
  // TODO: 从后端获取支付参数后调用 wx.requestPayment
  // 这里用模拟数据演示流程
  return new Promise<void>((resolve) => {
    wx.showModal({
      title: '模拟支付',
      content: '点击确定模拟支付成功，取消模拟支付取消',
      success(res) {
        if (res.confirm) {
          redirectTo(Routes.payResult(orderId, 'success'));
        } else {
          redirectTo(Routes.payResult(orderId, 'cancel'));
        }
        resolve();
      },
      fail() {
        redirectTo(Routes.payResult(orderId, 'fail'));
        resolve();
      },
    });
  });
}
