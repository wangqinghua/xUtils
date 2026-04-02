import type { Address } from '../../types/dto';
import type { OrderSource } from '../../types/enums';
import type { ApiError } from '../../services/http';
import { ensurePhoneAuthed } from '../../utils/auth';
import { Routes, navTo, redirectTo } from '../../utils/nav';
import { payOrder } from '../../utils/pay';
import { listAddresses } from '../../services/address';
import { previewOrder, createOrder } from '../../services/order';
import { getCart } from '../../services/cart';

type PageState = 'loading' | 'ready' | 'error';
type DraftItem = { product_id: string; sku_id: string; qty: number };

Page({
  data: {
    pageState: 'loading' as PageState,
    source: 'cart' as OrderSource,
    items: [] as DraftItem[],
    address: null as Address | null,
    itemsPreview: [] as any[],
    totalAmountFen: 0,
    freightFen: 0,
    payableAmountFen: 0,
    remark: '',
    submitting: false,
    submitDisabled: true,
  },

  async onLoad(query: Record<string, string>) {
    const source = (query.source as OrderSource) || 'cart';
    this.setData({ source });
    const ok = ensurePhoneAuthed(Routes.checkout(source));
    if (!ok) return;
    await this.loadAll();
  },

  async onShow() {
    if (this.data.pageState === 'ready') {
      await this.loadAddressOnly();
      await this.runPreviewIfPossible();
    }
  },

  async loadAll() {
    this.setData({ pageState: 'loading' });
    try {
      await this.loadItemsFromSource();
      await this.loadAddressOnly();
      await this.runPreviewIfPossible();
      this.setData({ pageState: 'ready' });
    } catch (e) {
      const err = e as ApiError;
      if ((err as any).code !== 'NO_ITEMS' && (err as any).code !== 'UNSUPPORTED_SOURCE') {
        this.setData({ pageState: 'error' });
      }
    } finally {
      this.recalcSubmitDisabled();
    }
  },

  async loadItemsFromSource() {
    if (this.data.source === 'cart') {
      const cart = await getCart();
      const checked = (cart.items || []).filter((x) => x.checked);
      const items: DraftItem[] = checked.map((x) => ({
        product_id: x.product_id,
        sku_id: x.sku_id,
        qty: x.qty,
      }));
      if (items.length === 0) {
        wx.showToast({ title: '请先选择要结算的商品', icon: 'none' });
        redirectTo(Routes.cart);
        throw { code: 'NO_ITEMS' };
      }
      this.setData({ items });
      return;
    }
    wx.showToast({ title: '暂不支持该下单方式', icon: 'none' });
    redirectTo(Routes.home);
    throw { code: 'UNSUPPORTED_SOURCE' };
  },

  async loadAddressOnly() {
    const res = await listAddresses();
    const list = res.list || [];
    const addr = list.find((x) => x.is_default) || list[0] || null;
    this.setData({ address: addr });
  },

  async runPreviewIfPossible() {
    if (!this.data.address) {
      this.setData({ itemsPreview: [], totalAmountFen: 0, freightFen: 0, payableAmountFen: 0 });
      return;
    }
    const res = await previewOrder({
      source: this.data.source,
      items: this.data.items,
      address_id: this.data.address.address_id,
    });
    this.setData({
      itemsPreview: res.items || [],
      totalAmountFen: res.total_amount_fen || 0,
      freightFen: res.freight_fen || 0,
      payableAmountFen: res.payable_amount_fen || 0,
    });
    if (res.warnings && res.warnings.length > 0) {
      wx.showToast({ title: res.warnings[0], icon: 'none' });
    }
  },

  onRetry() { this.loadAll(); },
  onChooseAddress() { navTo(Routes.addressList); },
  onRemarkChange(e: any) { this.setData({ remark: e.detail?.value || '' }); },

  recalcSubmitDisabled() {
    const disabled = !this.data.address || this.data.submitting || this.data.items.length === 0;
    this.setData({ submitDisabled: disabled });
  },

  async onSubmit() {
    if (this.data.submitDisabled) return;
    if (!this.data.address) return;
    this.setData({ submitting: true });
    this.recalcSubmitDisabled();
    try {
      const res = await createOrder({
        source: this.data.source,
        items: this.data.items,
        address_id: this.data.address.address_id,
        remark: this.data.remark || null,
      });
      await payOrder(res.order.order_id);
    } catch (e) {
      const err = e as ApiError;
      if (err.code === 'ADDRESS_REQUIRED') {
        wx.showToast({ title: '请先选择收货地址', icon: 'none' });
      } else if (err.code === 'OUT_OF_STOCK') {
        wx.showToast({ title: '库存不足，请修改数量', icon: 'none' });
      } else if (err.code === 'PRICE_CHANGED') {
        wx.showToast({ title: '价格有变动，请重新确认', icon: 'none' });
        await this.runPreviewIfPossible();
      } else {
        wx.showToast({ title: '提交失败，请重试', icon: 'none' });
      }
    } finally {
      this.setData({ submitting: false });
      this.recalcSubmitDisabled();
    }
  },
});
