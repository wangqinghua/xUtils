/** 页面路由常量与跳转工具 */

export const Routes = {
  home: '/pages/home/index',

  checkout: (source = 'cart') =>
    `/pages_trade/checkout/index?source=${encodeURIComponent(source)}`,

  orderDetail: (orderId: string) =>
    `/pages_trade/order_detail/index?order_id=${encodeURIComponent(orderId)}`,

  payResult: (orderId: string, result: 'success' | 'fail' | 'cancel') =>
    `/pages_trade/pay_result/index?order_id=${encodeURIComponent(orderId)}&result=${result}`,

  authGate: (redirect?: string) =>
    `/pages_account/auth_gate/index${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`,

  afterSaleList: '/pages_after_sale/after_sale_list/index',

  afterSaleApply: (orderId: string) =>
    `/pages_after_sale/after_sale_apply/index?order_id=${encodeURIComponent(orderId)}`,

  afterSaleDetail: (afterSaleId: string) =>
    `/pages_after_sale/after_sale_detail/index?after_sale_id=${encodeURIComponent(afterSaleId)}`,

  cart: '/pages/home/index',

  addressList: '/pages/home/index',
};

/** 普通跳转（可回退） */
export function navTo(url: string) {
  wx.navigateTo({ url });
}

/** 重定向（替换当前页，不可回退） */
export function redirectTo(url: string) {
  wx.redirectTo({ url });
}

/** switchTab 跳转到 tabBar 页面 */
export function switchTab(url: string) {
  wx.switchTab({ url });
}
