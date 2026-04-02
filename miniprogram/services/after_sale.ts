import { request } from './http';
import type { AfterSale } from '../types/dto';

export interface ApplyAfterSaleRequest {
  order_id: string;
  items: Array<{ order_item_id?: string; product_id?: string; qty?: number }>;
  reason: string;
  description: string | null;
  images: string[] | null;
}

export function applyAfterSale(data: ApplyAfterSaleRequest): Promise<{ after_sale: AfterSale }> {
  return request({ url: '/api/after-sales', method: 'POST', data });
}

export function getAfterSaleDetail(afterSaleId: string): Promise<{ after_sale: AfterSale }> {
  return request({ url: `/api/after-sales/${afterSaleId}` });
}

export function listAfterSales(): Promise<{ list: AfterSale[] }> {
  return request({ url: '/api/after-sales' });
}

export function uploadFiles(localPaths: string[]): Promise<string[]> {
  const uploads = localPaths.map(
    (path) =>
      new Promise<string>((resolve, reject) => {
        wx.uploadFile({
          url: '/api/upload',
          filePath: path,
          name: 'file',
          success: (res) => {
            const data = JSON.parse(res.data) as { url: string };
            resolve(data.url);
          },
          fail: reject,
        });
      }),
  );
  return Promise.all(uploads);
}
