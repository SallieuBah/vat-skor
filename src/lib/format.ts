const nf = (digits: number) =>
  new Intl.NumberFormat("tr-TR", { maximumFractionDigits: digits, minimumFractionDigits: 0 });

export const fmt = (n: number, digits = 0) => nf(digits).format(n);
export const fmtTl = (n: number) => `${fmt(n)} TL`;
export const fmtPct = (n: number, digits = 0) => `%${fmt(Math.abs(n), digits)}`;
