import type { Address } from '../../types/dto';

Component({
  properties: {
    address: { type: Object, value: null as unknown as Address },
  },
  data: { fullAddress: '' },
  observers: {
    address(value: Address) {
      if (!value) { this.setData({ fullAddress: '' }); return; }
      const full = `${value.province}${value.city}${value.district}${value.detail}`;
      this.setData({ fullAddress: full });
    },
  },
  methods: {
    onTap() { this.triggerEvent('tap', {}); },
  },
});
