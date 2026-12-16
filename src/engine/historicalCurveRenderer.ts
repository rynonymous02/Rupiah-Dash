import { HISTORICAL_YEARS } from '@/data/historicalRates';

export function drawHistoricalCurve(
  targetCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progressFloat: number,
  isSurging: boolean,
): void {
  targetCtx.clearRect(0, 0, width, height);
  const padX = 6;
  const padY = 8;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const minRate = 2000;
  const maxRate = 19000;
  const count = HISTORICAL_YEARS.length;

  const getPt = (i: number) => {
    const x = padX + (i / (count - 1)) * plotW;
    const normY = (HISTORICAL_YEARS[i].rate - minRate) / (maxRate - minRate);
    const y = padY + plotH - normY * plotH;
    return { x, y };
  };

  // Full 1997-2026 reference curve (muted gray)
  targetCtx.beginPath();
  for (let i = 0; i < count; i++) {
    const p = getPt(i);
    if (i === 0) targetCtx.moveTo(p.x, p.y);
    else targetCtx.lineTo(p.x, p.y);
  }
  targetCtx.strokeStyle = '#dadce0';
  targetCtx.lineWidth = 1.5;
  targetCtx.stroke();

  // Progressed portion
  const clampedFloat = Math.min(count - 1, Math.max(0, progressFloat));
  const wholeIdx = Math.floor(clampedFloat);
  const frac = clampedFloat - wholeIdx;
  const pA = getPt(wholeIdx);
  const pB = getPt(Math.min(count - 1, wholeIdx + 1));
  const curPt = {
    x: pA.x + (pB.x - pA.x) * frac,
    y: pA.y + (pB.y - pA.y) * frac,
  };

  targetCtx.beginPath();
  const first = getPt(0);
  targetCtx.moveTo(first.x, padY + plotH);
  for (let i = 0; i <= wholeIdx; i++) {
    const p = getPt(i);
    targetCtx.lineTo(p.x, p.y);
  }
  targetCtx.lineTo(curPt.x, curPt.y);
  targetCtx.lineTo(curPt.x, padY + plotH);
  targetCtx.closePath();
  targetCtx.fillStyle = 'rgba(234, 67, 53, 0.14)';
  targetCtx.fill();

  targetCtx.beginPath();
  for (let i = 0; i <= wholeIdx; i++) {
    const p = getPt(i);
    if (i === 0) targetCtx.moveTo(p.x, p.y);
    else targetCtx.lineTo(p.x, p.y);
  }
  targetCtx.lineTo(curPt.x, curPt.y);
  targetCtx.strokeStyle = '#ea4335';
  targetCtx.lineWidth = 2;
  targetCtx.stroke();

  // Glowing red dot at current position
  const glowR = isSurging ? 7.5 : 5.5;
  targetCtx.beginPath();
  targetCtx.arc(curPt.x, curPt.y, glowR, 0, Math.PI * 2);
  targetCtx.fillStyle = isSurging
    ? 'rgba(234, 67, 53, 0.42)'
    : 'rgba(234, 67, 53, 0.28)';
  targetCtx.fill();

  targetCtx.beginPath();
  targetCtx.arc(curPt.x, curPt.y, 3, 0, Math.PI * 2);
  targetCtx.fillStyle = '#ea4335';
  targetCtx.fill();
}
