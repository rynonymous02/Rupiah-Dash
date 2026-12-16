import { formatRate } from '@/lib/formatters';

interface FinanceHeaderProps {
  liveRate: number;
  diffFromBase: number;
  pctFromBase: number;
  fullDate: string;
  era: string;
  isSurging: boolean;
}

export function FinanceHeader({
  liveRate,
  diffFromBase,
  pctFromBase,
  fullDate,
  era,
  isSurging,
}: FinanceHeaderProps) {
  const sign = diffFromBase >= 0 ? '+' : '';
  const arrow = diffFromBase >= 0 ? '↑' : '↓';
  const isPositive = diffFromBase < 0;

  return (
    <div id="finance-header">
      <div className="fh-sub-top">1 US Dollar equals</div>
      <div className={`fh-rate ${isSurging ? 'surge-text' : ''}`}>
        {formatRate(liveRate, 2)} Indonesian Rupiah
      </div>
      <div
        className={`fh-change ${isPositive ? 'positive' : ''} ${
          isSurging ? 'surge-badge' : ''
        }`.trim()}
      >
        {sign}
        {formatRate(diffFromBase, 2)} ({sign}
        {pctFromBase.toFixed(2)}%) {arrow} vs 1997
      </div>
      <div className="fh-meta">
        {fullDate} · {era} · Rupiah tracker
      </div>
    </div>
  );
}
