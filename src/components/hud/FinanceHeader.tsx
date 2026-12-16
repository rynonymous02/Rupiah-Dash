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
  const isPositive = diffFromBase < 0;

  return (
    <div id="finance-header">
      <div className="tv-pair-row">
        <span className="tv-pair-dot" aria-hidden="true" />
        <span className="tv-pair-title">Dollar A.S. / Rupiah · 15D · FX</span>
      </div>
      <div className={`fh-rate ${isSurging ? 'surge-text' : ''}`}>
        Rp {formatRate(liveRate, 2)}
      </div>
      <div
        className={`fh-change ${isPositive ? 'positive' : ''} ${
          isSurging ? 'surge-badge' : ''
        }`.trim()}
      >
        C {formatRate(liveRate, 1)} · {sign}
        {formatRate(diffFromBase, 1)} ({sign}
        {pctFromBase.toFixed(2)}%) vs 1997
      </div>
      <div className="fh-meta">
        {fullDate} · {era}
      </div>
    </div>
  );
}
