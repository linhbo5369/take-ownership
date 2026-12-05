/** Money is an integer number of VND; format only here, like `190.000 ₫`. */
const nf = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

export function fmtMoney(vnd: number): string {
  return `${nf.format(vnd)} ₫`;
}
