export function debounce(fn: Function, delay: number) {
  let timeoutId: number | undefined;
  return (...args: any[]) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}

export interface RangeStats {
  high: number;
  low: number;
  avg: number;
  last: number;
  /** % change from first to last point of the history */
  change: number;
  /** 0-100, where the latest rate sits between low and high */
  position: number;
}

export interface Sparkline {
  line: string;
  area: string;
}

export function formatNumber(n: number | null | undefined, max = 2) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return n.toLocaleString(undefined, { maximumFractionDigits: max });
}

export function formatRate(n: number | null | undefined) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  const digits = n >= 100 ? 2 : n >= 1 ? 4 : 6;
  return n.toLocaleString(undefined, { maximumFractionDigits: digits });
}