import type { Order } from '../../types/dto';
import type { ApiError } from '../../services/http';
import { getOrderDetail, cancelOrder } from '../../services/order';
import { ensureWechatAuthed, ensurePhoneAuthed } from '../../utils/auth';
import { formatDateTime } from '../../utils/datetime';
import { Routes, navTo } from '../../utils/nav';
import { payOrder } from '../../utils/pay';

type PageState = 'loading' | 'ready' | 'error';

Page({
  data: {
    pageState: 'loading' as PageState,
    orderId: '',
    order: null as Order | null,
    statusText: '',
    createdAtText: '',
    showPayBtn: false,
    showCancelBtn: false,
    showAfterSaleBtn: false,
    showAfterSaleHint: false,
    showLogistics: false,
    paying: false,
    cancelling: false,
  },

  onLoad(query: Record<string, string>) {
    const orderId = query.order_id || '';
    this.setData({ orderId });
    const ok = ensureWechatAuthed(Routes.orderDetail(orderId));
    if (!ok) return;
    this.loadData();
  },

  async loadData() {
    if (!this.data.orderId) { this.setData({ pageState: 'error' }); return; }
    this.setData({ pageState: 'loading' });
    try {
      const res = await getOrderDetail(this.data.orderId);
      const order = res.order;
      const statusText = mapOrderStatus(order.status);
      const createdAtText = formatDateTime(order.created_at);
      const showPayBtn = order.status === 'pending_pay';
      const showCancelBtn = order.status === 'pending_pay';
      const showAfterSaleBtn = ['paid', 'shipped', 'completed'].includes(order.status);
      const showAfterSaleHint = ['refunding', 'refunded'].includes(order.status);
      const showLogistics = ['shipped', 'completed'].includes(order.status);
      this.setData({ order, statusText, createdAtText, showPayBtn, showCancelBtn, showAfterSaleBtn, showAfterSaleHint, showLogistics, pageState: 'ready' });
    } catch (e) {
      console.warn('OrderDetail load error:', e as ApiError);
      this.setData({ pageState: 'error' });
    }
  },

  onRetry() { this.loadData(); },

  async onPay() {
    if (!this.data.order) return;
    const ok = ensurePhoneAuthed(Routes.orderDetail(this.data.order.order_id));
    if (!ok) return;
    this.setData({ paying: true });
    try { await payOrder(this.data.order.order_id); }
    finally { this.setData({ paying: false }); }
  },

  async onCancel() {
    if (!this.data.order) return;
    const ok = await confirm('确认取消该订单？');
    if (!ok) return;
    this.setData({ cancelling: true });
    try {
      await cancelOrder(this.data.order.order_id, null);
      wx.showToast({ title: '已取消', icon: 'none' });
      await this.loadData();
    } catch (e) {
      const err = e as ApiError;
      if (err.code === 'CANNOT_CANCEL') wx.showToast({ title: '当前状态不可取消', icon: 'none' });
      else wx.showToast({ title: '取消失败，请重试', icon: 'none' });
    } finally { this.setData({ cancelling: false }); }
  },

  onAfterSale() {
    if (!this.data.order) return;
    const ok = ensurePhoneAuthed(Routes.orderDetail(this.data.order.order_id));
    if (!ok) return;
    navTo(Routes.afterSaleApply(this.data.order.order_id));
  },
});

function mapOrderStatus(status: Order['status']): string {
  const map: Record<string, string> = {
    pending_pay: '待支付', paid: '已支付（待发货）', shipped: '已发货',
    completed: '已完成', canceled: '已取消', refunding: '退款中', refunded: '已退款',
  };
  return map[status] || String(status);
}

function confirm(content: string): Promise<boolean> {
  return new Promise((resolve) => {
    wx.showModal({ title: '提示', content, success: (res) => resolve(!!res.confirm), fail: () => resolve(false) });
  });
}
