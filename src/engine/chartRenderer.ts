import { formatRate, rateToY, yToRate } from '@/lib/formatters';
import type { GameEngineState, ViewportMetrics } from '@/types/game';

function drawGridAndYAxis(
  ctx: CanvasRenderingContext2D,
  chartW: number,
  chartH: number,
  displayCenterRate: number,
  displaySpanRate: number,
): void {
  const gridSteps = 7;
  ctx.font = '500 11px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= gridSteps; i++) {
    const y = (chartH / (gridSteps + 1)) * (i + 0.6);
    const rateVal = yToRate(y, chartH, displayCenterRate, displaySpanRate);

    ctx.strokeStyle = '#eceff1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(chartW, Math.round(y) + 0.5);
    ctx.stroke();

    ctx.fillStyle = '#70757a';
    ctx.fillText(formatRate(Math.max(0, rateVal), 0), chartW + 8, y);
  }
}

function drawYearMarkers(
  ctx: CanvasRenderingContext2D,
  state: GameEngineState,
  chartW: number,
  chartH: number,
): void {
  for (const m of state.yearMarkers) {
    if (m.x < -50 || m.x > chartW + 30) continue;

    ctx.save();
    ctx.strokeStyle = m.isNewYear ? 'rgba(217, 48, 37, 0.35)' : '#f1f3f4';
    ctx.lineWidth = m.isNewYear ? 1.5 : 1;
    if (m.isNewYear) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(Math.round(m.x) + 0.5, 0);
    ctx.lineTo(Math.round(m.x) + 0.5, chartH);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = m.isNewYear ? '#d93025' : '#9aa0a6';
    ctx.lineWidth = m.isNewYear ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(m.x) + 0.5, chartH);
    ctx.lineTo(Math.round(m.x) + 0.5, chartH + (m.isNewYear ? 7 : 5));
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    if (m.isNewYear) {
      ctx.fillStyle = '#d93025';
      ctx.font = '800 12.5px Inter, sans-serif';
    } else {
      ctx.fillStyle = '#70757a';
      ctx.font = '500 10.5px Inter, sans-serif';
    }
    ctx.fillText(m.label, m.x, chartH + 9);
  }
}

function drawPlayerTrail(
  ctx: CanvasRenderingContext2D,
  state: GameEngineState,
  chartH: number,
): void {
  const { trail } = state.player;
  if (trail.length <= 1) return;

  const getTrailY = (pt: { y: number; rate: number }) =>
    rateToY(pt.rate, chartH, state.displayCenterRate, state.displaySpanRate);

  const areaGrad = ctx.createLinearGradient(0, 0, 0, chartH);
  areaGrad.addColorStop(0, 'rgba(234, 67, 53, 0.14)');
  areaGrad.addColorStop(1, 'rgba(234, 67, 53, 0.015)');

  ctx.beginPath();
  ctx.moveTo(trail[0].x, chartH);
  for (let i = 0; i < trail.length; i++) {
    ctx.lineTo(trail[i].x, getTrailY(trail[i]));
  }
  ctx.lineTo(trail[trail.length - 1].x, chartH);
  ctx.closePath();
  ctx.fillStyle = areaGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(trail[0].x, getTrailY(trail[0]));
  for (let i = 1; i < trail.length; i++) {
    ctx.lineTo(trail[i].x, getTrailY(trail[i]));
  }
  ctx.strokeStyle = '#ea4335';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawCandlesticks(
  ctx: CanvasRenderingContext2D,
  state: GameEngineState,
  chartH: number,
): void {
  const highlightCol = 'rgba(255, 255, 255, 0.22)';
  const wickLen = 11;

  for (const c of state.candles) {
    const topH = Math.max(0, c.gapY - c.gapH / 2);
    const botY = c.gapY + c.gapH / 2;
    const botH = Math.max(0, chartH - botY);

    const fillCol = c.isGreen ? '#34a853' : '#ea4335';
    const borderCol = c.isGreen ? '#1e8e3e' : '#c5221f';

    if (topH > 0) {
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(c.x + c.w / 2, topH);
      ctx.lineTo(c.x + c.w / 2, topH + wickLen);
      ctx.stroke();

      ctx.fillStyle = fillCol;
      ctx.fillRect(c.x, -2, c.w, topH + 2);

      ctx.fillStyle = highlightCol;
      ctx.fillRect(c.x + 4, -2, 5, topH);

      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x, -2, c.w, topH + 2);
    }

    if (botH > 0) {
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(c.x + c.w / 2, botY);
      ctx.lineTo(c.x + c.w / 2, botY - wickLen);
      ctx.stroke();

      ctx.fillStyle = fillCol;
      ctx.fillRect(c.x, botY, c.w, botH + 2);

      ctx.fillStyle = highlightCol;
      ctx.fillRect(c.x + 4, botY + 2, 5, botH);

      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x, botY, c.w, botH + 2);
    }
  }
}

function drawPlayerAndEffects(
  ctx: CanvasRenderingContext2D,
  state: GameEngineState,
): void {
  for (const rp of state.ripples) {
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(234, 67, 53, ${Math.max(0, rp.alpha)})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  for (const p of state.surgeParticles) {
    ctx.fillStyle = `rgba(217, 48, 37, ${Math.max(0, p.alpha)})`;
    ctx.font = `800 ${Math.round(p.size)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('↑', p.x, p.y);
  }

  const { player, pulsePhase, surgeActiveTimer, dashTimer } = state;
  const isDashing = dashTimer > 0;

  if (isDashing) {
    // Sleek horizontal speed lines behind player during straight dash
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const offsetY = (i - 1.5) * 6;
      const len = 26 + (i % 2) * 14;
      ctx.beginPath();
      ctx.moveTo(player.x - player.r - 4, player.y + offsetY);
      ctx.lineTo(player.x - player.r - 4 - len, player.y + offsetY);
      ctx.strokeStyle = 'rgba(26, 115, 232, 0.55)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  const haloR =
    player.r +
    (isDashing ? 11 : 7) +
    Math.sin(pulsePhase) * (surgeActiveTimer > 0 ? 5 : 2.5);

  ctx.beginPath();
  ctx.arc(player.x, player.y, haloR, 0, Math.PI * 2);
  ctx.fillStyle = isDashing
    ? 'rgba(26, 115, 232, 0.32)'
    : surgeActiveTimer > 0
      ? 'rgba(234, 67, 53, 0.36)'
      : 'rgba(234, 67, 53, 0.22)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r + 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r - 0.5, 0, Math.PI * 2);
  ctx.fillStyle = isDashing ? '#1a73e8' : '#ea4335';
  ctx.fill();
}

function drawVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  vignetteAlpha: number,
): void {
  if (vignetteAlpha <= 0.01) return;

  const radGrad = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.32,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.72,
  );
  radGrad.addColorStop(0, 'rgba(234, 67, 53, 0)');
  radGrad.addColorStop(1, `rgba(234, 67, 53, ${vignetteAlpha.toFixed(3)})`);
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, width, height);
}

export function renderMainChart(
  ctx: CanvasRenderingContext2D,
  state: GameEngineState,
  metrics: ViewportMetrics,
): void {
  const { width, height, rightAxisWidth, bottomAxisHeight } = metrics;
  const chartW = width - rightAxisWidth;
  const chartH = height - bottomAxisHeight;

  ctx.save();
  if (state.shakeIntensity > 0.1) {
    const dx = (Math.random() - 0.5) * state.shakeIntensity * 2;
    const dy = (Math.random() - 0.5) * state.shakeIntensity * 2;
    ctx.translate(dx, dy);
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-16, -16, width + 32, height + 32);

  drawGridAndYAxis(
    ctx,
    chartW,
    chartH,
    state.displayCenterRate,
    state.displaySpanRate,
  );
  drawYearMarkers(ctx, state, chartW, chartH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, chartW, chartH);
  ctx.clip();

  drawPlayerTrail(ctx, state, chartH);
  drawCandlesticks(ctx, state, chartH);
  drawPlayerAndEffects(ctx, state);

  ctx.restore();

  // Clean Bottom X-Axis Baseline
  ctx.strokeStyle = '#9aa0a6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, Math.round(chartH) + 0.5);
  ctx.lineTo(chartW, Math.round(chartH) + 0.5);
  ctx.stroke();

  drawVignette(ctx, width, height, state.vignetteAlpha);

  ctx.restore();
}
