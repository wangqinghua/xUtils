import type { CartItem } from '../../types/dto';

Component({
  properties: {
    items: { type: Array, value: [] as unknown as CartItem[] },
  },
  methods: {
    onCheck(e: any) {
      const id = e.currentTarget.dataset.id as string;
      const checked = e.detail?.value as boolean;
      this.triggerEvent('check', { cart_item_id: id, checked });
    },
    onQtyChange(e: any) {
      const id = e.currentTarget.dataset.id as string;
      const qty = e.detail?.value as number;
      this.triggerEvent('qty-change', { cart_item_id: id, qty });
    },
    onRemove(e: any) {
      const id = e.currentTarget.dataset.id as string;
      this.triggerEvent('remove', { cart_item_id: id });
    },
  },
});
