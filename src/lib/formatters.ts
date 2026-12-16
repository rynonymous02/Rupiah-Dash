export function formatRate(val: number, decimals = 2): string {
  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function yToRate(
  y: number,
  chartHeight: number,
  displayCenterRate: number,
  displaySpanRate: number,
): number {
  const norm = 1 - y / chartHeight; // 1 at top, 0 at bottom baseline
  return displayCenterRate + (norm - 0.5) * displaySpanRate;
}

export function rateToY(
  rate: number,
  chartHeight: number,
  displayCenterRate: number,
  displaySpanRate: number,
): number {
  const norm = (rate - displayCenterRate) / displaySpanRate + 0.5;
  return (1 - norm) * chartHeight;
}
