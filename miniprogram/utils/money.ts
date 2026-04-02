/** 将分转换为元字符串，保留两位小数 */
export function formatFen(fen: number): string {
  return (fen / 100).toFixed(2);
}
