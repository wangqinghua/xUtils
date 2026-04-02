export interface ApiError {
  code: string;
  message: string;
  statusCode?: number;
}

/** 简单 HTTP 工具，实际项目中替换为真实实现 */
export async function request<T>(options: {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: object;
}): Promise<T> {
  const token = wx.getStorageSync('session_token') as string | null;
  return new Promise<T>((resolve, reject) => {
    wx.request({
      url: options.url,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data as T);
        } else {
          const data = res.data as any;
          reject({
            code: data?.code || 'HTTP_ERROR',
            message: data?.message || '请求失败',
            statusCode: res.statusCode,
          } as ApiError);
        }
      },
      fail(err) {
        reject({
          code: 'NETWORK_ERROR',
          message: err.errMsg || '网络错误',
        } as ApiError);
      },
    });
  });
}
