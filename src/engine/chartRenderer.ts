import { formatRate, rateToY, yToRate } from '@/lib/formatters';
import type { GameEngineState, ViewportMetrics } from '@/types/game';

const TV_TEXT = '#131722';
const TV_MUTED = '#787b86';
const TV_GRID = '#f0f3fa';
const TV_GREEN = '#089981';
const TV_RED = '#f23645';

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

    ctx.strokeStyle = TV_GRID;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(chartW, Math.round(y) + 0.5);
    ctx.stroke();

    ctx.fillStyle = TV_MUTED;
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
    ctx.strokeStyle = m.isNewYear ? 'rgba(19, 23, 34, 0.16)' : TV_GRID;
    ctx.lineWidth = 1;
    if (m.isNewYear) ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(Math.round(m.x) + 0.5, 0);
    ctx.lineTo(Math.round(m.x) + 0.5, chartH);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    if (m.isNewYear) {
      ctx.fillStyle = TV_TEXT;
      ctx.font = '700 11.5px Inter, sans-serif';
    } else {
      ctx.fillStyle = TV_MUTED;
      ctx.font = '500 10.5px Inter, sans-serif';
    }
    ctx.fillText(m.label, m.x, chartH + 10);
  }
}

function drawTradingViewLevels(
  ctx: CanvasRenderingContext2D,
  state: GameEngineState,
  chartW: number,
  chartH: number,
): void {
  const { displayCenterRate, displaySpanRate } = state;

  // Subtle Fibonacci / Resistance reference lines on the right half
  const fibLevels = [
    { ratio: 0.32, label: '1,382', color: '#ff9800' },
    { ratio: 0.22, label: '1,618', color: '#4caf50' },
  ];

  const startX = Math.max(state.player.x + 40, chartW * 0.45);
  const endX = chartW - 8;

    if (endX > startX + 40) {
      ctx.save();
      ctx.font = '600 10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';

      for (const fib of fibLevels) {
        const y = Math.round(chartH * fib.ratio) + 0.5;
        const levelRate = yToRate(
          y,
          chartH,
          displayCenterRate,
          displaySpanRate,
        );
        ctx.strokeStyle = fib.color;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
        ctx.stroke();

        ctx.globalAlpha = 0.75;
        ctx.fillStyle = fib.color;
        ctx.fillText(`${fib.label} (${formatRate(Math.max(0, levelRate), 0)})`, endX, y - 3);
      }
      ctx.restore();
    }
  }

  function drawPlayerCandlestickTrail(
    ctx: CanvasRenderingContext2D,
    state: GameEngineState,
    chartH: number,
  ): void {
    const { trail } = state.player;
    if (trail.length < 2) return;

    const getTrailY = (rate: number) =>
      rateToY(rate, chartH, state.displayCenterRate, state.displaySpanRate);

    // Subtle dashed trendline connecting start of visible trail to player
    const firstPt = trail[0];
    const firstY = getTrailY(firstPt.rate);
    ctx.save();
    ctx.strokeStyle = 'rgba(19, 23, 34, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
      ctx.moveTo(firstPt.x, firstY);
      ctx.lineTo(state.player.x, state.player.y);
      ctx.stroke();
      ctx.restore();

      // Render mini TradingView candlesticks along the player's price path
      const step = 3;
      const candleW = 4.5;
      for (let i = step; i < trail.length; i += step) {
        const prev = trail[i - step];
        const curr = trail[i];
        const yOpen = getTrailY(prev.rate);
        const yClose = getTrailY(curr.rate);
        const isBullish = yClose <= yOpen; // Higher on screen = higher USD/IDR

        const top = Math.min(yOpen, yClose);
        const bodyH = Math.max(2.5, Math.abs(yClose - yOpen));
        const wickPad = 4 + ((i * 7) % 5);
        const cx = curr.x;

        // Wick
        ctx.strokeStyle = TV_TEXT;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, top - wickPad);
        ctx.lineTo(cx, top + bodyH + wickPad);
        ctx.stroke();

        // Body
        ctx.fillStyle = isBullish ? TV_GREEN : TV_RED;
        ctx.fillRect(cx - candleW / 2, top, candleW, bodyH);
        ctx.strokeStyle = TV_TEXT;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(cx - candleW / 2, top, candleW, bodyH);
      }
    }

    function drawCandlesticks(
      ctx: CanvasRenderingContext2D,
      state: GameEngineState,
      chartH: number,
    ): void {
      const wickLen = 22;

      for (const c of state.candles) {
        const topH = Math.max(0, c.gapY - c.gapH / 2);
        const botY = c.gapY + c.gapH / 2;
        const botH = Math.max(0, chartH - botY);

        const fillCol = c.isGreen ? TV_GREEN : TV_RED;
        const bodyW = Math.max(18, c.w * 0.56);
        const bodyX = c.x + (c.w - bodyW) / 2;
        const centerX = c.x + c.w / 2;

        // Subtle purple resistance/support zone band on major/volatile candles
        if (c.moving) {
          ctx.save();
          ctx.fillStyle = 'rgba(156, 39, 176, 0.08)';
          ctx.strokeStyle = 'rgba(156, 39, 176, 0.35)';
          ctx.lineWidth = 1;
          ctx.fillRect(c.x - 10, c.gapY - 12, c.w + 20, 24);
          ctx.strokeRect(c.x - 10, c.gapY - 12, c.w + 20, 24);
          ctx.restore();
        }

        // Top TradingView Candlestick
        if (topH > 0) {
          const bodyBottom = Math.max(0, topH - wickLen);
          // Long crisp center wick
          ctx.strokeStyle = TV_TEXT;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(centerX, 0);
          ctx.lineTo(centerX, topH);
          ctx.stroke();

          // Sleek candlestick body with dark TradingView outline
          if (bodyBottom > 0) {
            ctx.fillStyle = fillCol;
            ctx.fillRect(bodyX, -1, bodyW, bodyBottom + 1);
            ctx.strokeStyle = TV_TEXT;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bodyX, -1, bodyW, bodyBottom + 1);
          }

          // Tip cap so collision boundary remains visually clear
          ctx.fillStyle = fillCol;
          ctx.fillRect(c.x + c.w * 0.34, topH - 4, c.w * 0.32, 4);
        }

        // Bottom TradingView Candlestick
        if (botH > 0) {
          const bodyTop = Math.min(chartH, botY + wickLen);
          const bodyHeight = Math.max(0, chartH - bodyTop);

          // Long crisp center wick
          ctx.strokeStyle = TV_TEXT;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(centerX, botY);
          ctx.lineTo(centerX, chartH);
          ctx.stroke();

          // Sleek candlestick body with dark TradingView outline
          if (bodyHeight > 0) {
            ctx.fillStyle = fillCol;
            ctx.fillRect(bodyX, bodyTop, bodyW, bodyHeight + 1);
            ctx.strokeStyle = TV_TEXT;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bodyX, bodyTop, bodyW, bodyHeight + 1);
          }

          // Tip cap so collision boundary remains visually clear
          ctx.fillStyle = fillCol;
          ctx.fillRect(c.x + c.w * 0.34, botY, c.w * 0.32, 4);
        }
      }
    }

    function drawLivePriceLineAndTag(
      ctx: CanvasRenderingContext2D,
      state: GameEngineState,
      chartW: number,
      chartH: number,
      rightAxisWidth: number,
    ): void {
      const y = Math.max(10, Math.min(chartH - 10, state.player.y));
      const liveRate = Math.max(
        1000,
        yToRate(state.player.y, chartH, state.displayCenterRate, state.displaySpanRate),
      );
      const tagColor = state.dashTimer > 0 ? '#1a73e8' : state.player.vy < 0 ? TV_GREEN : TV_RED;

      // Horizontal dotted price line
      ctx.save();
      ctx.strokeStyle = tagColor;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(chartW, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.restore();

      // Solid TradingView price pill on the right Y-axis
      const pillW = Math.max(50, rightAxisWidth - 4);
      const pillH = 20;
      const pillX = chartW + 2;
      const pillY = y - pillH / 2;

      ctx.fillStyle = tagColor;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 3);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10.5px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatRate(liveRate, 0), pillX + pillW / 2, y + 0.5);
    }

    function drawPlayerAndEffects(
      ctx: CanvasRenderingContext2D,
      state: GameEngineState,
    ): void {
      for (const rp of state.ripples) {
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242, 54, 69, ${Math.max(0, rp.alpha)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      for (const p of state.surgeParticles) {
        ctx.fillStyle = `rgba(242, 54, 69, ${Math.max(0, p.alpha)})`;
        ctx.font = `800 ${Math.round(p.size)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('↑', p.x, p.y);
      }

      const { player, pulsePhase, surgeActiveTimer, dashTimer } = state;
      const isDashing = dashTimer > 0;

      if (isDashing) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const offsetY = (i - 1.5) * 6;
          const len = 26 + (i % 2) * 14;
          ctx.beginPath();
          ctx.moveTo(player.x - player.r - 4, player.y + offsetY);
          ctx.lineTo(player.x - player.r - 4 - len, player.y + offsetY);
          ctx.strokeStyle = 'rgba(26, 115, 232, 0.6)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.restore();
      }

      const accentColor = isDashing ? '#1a73e8' : player.vy < 0 ? TV_GREEN : TV_RED;
      const haloR =
        player.r +
      (isDashing ? 11 : 6) +
        Math.sin(pulsePhase) * (surgeActiveTimer > 0 ? 5 : 2);

      ctx.beginPath();
      ctx.arc(player.x, player.y, haloR, 0, Math.PI * 2);
      ctx.fillStyle = isDashing
    ?'rgba(26, 115, 232, 0.28)'
    : player.vy < 0
        ? 'rgba(8, 153, 129, 0.22)'
        : 'rgba(242, 54, 69, 0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r - 0.5, 0, Math.PI * 2);
      ctx.fillStyle = accentColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r - 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = TV_TEXT;
      ctx.lineWidth = 1.2;
      ctx.stroke();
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
      radGrad.addColorStop(0, 'rgba(242, 54, 69, 0)');
      radGrad.addColorStop(1, `rgba(242, 54, 69, ${vignetteAlpha.toFixed(3)})`);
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
      drawTradingViewLevels(ctx, state, chartW, chartH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, chartW, chartH);
      ctx.clip();

      drawPlayerCandlestickTrail(ctx, state, chartH);
      drawCandlesticks(ctx, state, chartH);
      drawPlayerAndEffects(ctx, state);

      ctx.restore();

      // Live TradingView horizontal dotted line + right Y-axis price pill
      drawLivePriceLineAndTag(ctx, state, chartW, chartH, rightAxisWidth);

      // Clean axis borders (right & bottom)
      ctx.strokeStyle = '#e0e3eb';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(chartH) + 0.5);
      ctx.lineTo(chartW, Math.round(chartH) + 0.5);
      ctx.moveTo(Math.round(chartW) + 0.5, 0);
      ctx.lineTo(Math.round(chartW) + 0.5, chartH);
      ctx.stroke();

      drawVignette(ctx, width, height, state.vignetteAlpha);

      ctx.restore();
    }
