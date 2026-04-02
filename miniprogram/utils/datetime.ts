/** 格式化时间戳为可读字符串（yyyy-MM-dd HH:mm:ss） */
export function formatDateTime(timestamp: string | number | null | undefined): string {
  if (!timestamp) return '';
  const d = new Date(timestamp as string | number);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
