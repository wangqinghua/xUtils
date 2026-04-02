import type { OrderItem } from '../../types/dto';

Component({
  properties: {
    items: { type: Array, value: [] as unknown as OrderItem[] },
  },
});
