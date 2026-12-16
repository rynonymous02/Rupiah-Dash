import {
  HISTORICAL_YEARS,
  STEPS_PER_YEAR,
  getInterpolatedRate,
  getStepDateInfo,
  getYearData,
} from '@/data/historicalRates';
import { lerp, rateToY, yToRate } from '@/lib/formatters';
import type {
  GameEngineState,
  HudSnapshot,
  TrailCandle,
  ViewportMetrics,
} from '@/types/game';

const TRAIL_CANDLE_STEP_PX = 18;

export interface EngineCallbacks {
  onScore: () => void;
  onNewYear: () => void;
  onSurge: () => void;
  onGameOver: (finalScore: number, finalYear: number) => void;
}

export function getCurrentSpeed(score: number, isDashing = false): number {
  const yrFloat = score / STEPS_PER_YEAR;
  const baseSpeed = Math.min(285, 152 + yrFloat * 3.8);
  return isDashing ? baseSpeed * 2.8 : baseSpeed;
}

export function createInitialEngineState(metrics: ViewportMetrics): GameEngineState {
  const { width, height, rightAxisWidth, bottomAxisHeight } = metrics;
  const chartH = Math.max(200, height - bottomAxisHeight);
  const playerX = Math.max(76, Math.min(220, (width - rightAxisWidth) * 0.25));
  const playerY = chartH * 0.5;

  const initialRate = HISTORICAL_YEARS[0].rate;
  const initialLookahead = getInterpolatedRate(2.5);
  const initialSpan = Math.max(
    520,
    Math.abs(initialLookahead - initialRate) * 2.4,
  );
  const trail = [];
  for (let x = 0; x <= playerX; x += 12) {
    trail.push({ x, y: playerY, rate: initialRate });
  }

  const trailCandles: TrailCandle[] = [];
  let seedRate = initialRate;
  for (let x = TRAIL_CANDLE_STEP_PX; x <= playerX - TRAIL_CANDLE_STEP_PX; x += TRAIL_CANDLE_STEP_PX) {
    const nextRate = seedRate + (Math.random() - 0.48) * 32;
    trailCandles.push({
      x,
      openRate: seedRate,
      closeRate: nextRate,
      highRate: Math.max(seedRate, nextRate),
      lowRate: Math.min(seedRate, nextRate),
      wickUpPx: 5 + Math.random() * 10,
      wickDownPx: 5 + Math.random() * 10,
    });
    seedRate = nextRate;
  }

  return {
    gameState: 'START',
    score: 0,
    currentYearIdx: 0,
    peakRate: initialRate,
    alertMessage: '',
    alertTimer: 0,
    pulsePhase: 0,
    surgeActiveTimer: 0,
    shakeIntensity: 0,
    vignetteAlpha: 0,
    ripples: [],
    surgeParticles: [],
    displayCenterRate: initialRate,
    displaySpanRate: initialSpan,
    player: {
      x: playerX,
      y: playerY,
      r: 8,
      vy: -175,
      gravity: 1020,
      jumpForce: -365,
      trail,
    },
    trailCandles,
    trailAccumDx: 0,
    trailOpenRate: seedRate,
    trailHighRate: seedRate,
    trailLowRate: seedRate,
    candles: [],
    yearMarkers: [
      {
        x: playerX,
        label: '1997',
        major: true,
        isNewYear: true,
      },
    ],
    spawnTimer: 0.85,
    candlesSpawnedCount: 0,
    dashTimer: 0,
    dashCooldown: 0,
  };
}

export function triggerSurgeEffects(
  state: GameEngineState,
  metrics: ViewportMetrics,
  alertMsg: string,
  callbacks: EngineCallbacks,
): void {
  const { width, height, rightAxisWidth, bottomAxisHeight } = metrics;
  const chartH = height - bottomAxisHeight;

  state.surgeActiveTimer = 3.2;
  state.shakeIntensity = 7;
  state.vignetteAlpha = 0.42;
  callbacks.onSurge();

  if (alertMsg) {
    state.alertMessage = alertMsg;
    state.alertTimer = 3.0;
  }

  state.ripples.push({
    x: state.player.x,
    y: state.player.y,
    r: state.player.r + 4,
    alpha: 0.85,
    speed: 180,
  });
  state.ripples.push({
    x: state.player.x,
    y: state.player.y,
    r: state.player.r + 12,
    alpha: 0.55,
    speed: 240,
  });

  for (let i = 0; i < 14; i++) {
    state.surgeParticles.push({
      x: Math.random() * (width - rightAxisWidth),
      y: chartH * (0.35 + Math.random() * 0.6),
      vy: -(75 + Math.random() * 110),
      alpha: 0.9,
      size: 14 + Math.random() * 10,
    });
  }
}

export function spawnCandleAndMarker(
  state: GameEngineState,
  metrics: ViewportMetrics,
): void {
  const { width, height, rightAxisWidth, bottomAxisHeight } = metrics;
  const chartH = height - bottomAxisHeight;

  state.candlesSpawnedCount++;
  const stepIdx = state.candlesSpawnedCount;
  const dateInfo = getStepDateInfo(stepIdx);
  const targetYearIdx = dateInfo.yearIdx;
  const yrData = getYearData(targetYearIdx);
  const prevYrData = getYearData(Math.max(0, targetYearIdx - 1));

  const gapRatio = Math.max(0.30, 0.38 - targetYearIdx * 0.002);
  const gapH = Math.max(150, chartH * gapRatio);
  const margin = Math.max(72, chartH * 0.11);
  const stepRate = getInterpolatedRate(stepIdx);
  const nextStepRate = getInterpolatedRate(stepIdx + 2.5);
  const stepSpan = Math.max(
    520,
    Math.min(8500, Math.max(stepRate * 0.085, Math.abs(nextStepRate - stepRate) * 2.4)),
  );
  const usableHalfRatio = Math.max(0.1, 0.5 - (margin + gapH / 2) / chartH);
  const maxOffsetRate = usableHalfRatio * stepSpan * 0.75;
  const baseGapRate = stepRate + (Math.random() * 2 - 1) * maxOffsetRate;
  const minCenter = margin + gapH / 2;
  const maxCenter = Math.max(minCenter, chartH - margin - gapH / 2);
  const gapY = Math.max(
    minCenter,
    Math.min(
      maxCenter,
      rateToY(baseGapRate, chartH, state.displayCenterRate, state.displaySpanRate),
    ),
  );

  const candleW = Math.max(44, Math.min(58, width * 0.05));
  const spawnX = width - rightAxisWidth + 70;

  const isStrengtheningYear = yrData.rate < prevYrData.rate;
  const isGreen = isStrengtheningYear && Math.random() < 0.65;

  const isMoving = yrData.volatile && Math.random() < 0.55;
  const moveAmp = isMoving ? Math.min(54, 24 + targetYearIdx * 0.8) : 0;
  const moveAmpRate = isMoving ? (moveAmp / chartH) * stepSpan : 0;
  const moveSpeed = isMoving ? Math.min(2.4, 1.35 + targetYearIdx * 0.03) : 0;

  state.candles.push({
    x: spawnX,
    w: candleW,
    baseGapY: gapY,
    gapY,
    baseGapRate,
    gapRate: baseGapRate,
    moveAmpRate,
    gapH,
    isGreen,
    moving: isMoving,
    moveAmp,
    moveSpeed,
    phase: Math.random() * Math.PI * 2,
    passed: false,
    stepIdx,
    yearIdx: targetYearIdx,
  });

  const isMajorYear =
    dateInfo.isNewYear &&
    (dateInfo.year === 1998 ||
      dateInfo.year === 2008 ||
      dateInfo.year === 2013 ||
      dateInfo.year === 2020 ||
      dateInfo.year === 2026 ||
      dateInfo.year % 5 === 0);

  state.yearMarkers.push({
    x: spawnX + candleW / 2,
    label: dateInfo.isNewYear ? String(dateInfo.year) : dateInfo.shortLabel,
    major: dateInfo.isNewYear || isMajorYear,
    isNewYear: dateInfo.isNewYear,
  });
}

function updateVisualEffects(state: GameEngineState, dt: number): void {
  state.pulsePhase += dt * 4.5;

  if (state.alertTimer > 0) {
    state.alertTimer = Math.max(0, state.alertTimer - dt);
  }
  if (state.surgeActiveTimer > 0) {
    state.surgeActiveTimer = Math.max(0, state.surgeActiveTimer - dt);
  }
  if (state.shakeIntensity > 0) {
    state.shakeIntensity = Math.max(0, state.shakeIntensity - dt * 14);
  }
  if (state.vignetteAlpha > 0) {
    state.vignetteAlpha = Math.max(0, state.vignetteAlpha - dt * 0.32);
  }

  for (let i = state.ripples.length - 1; i >= 0; i--) {
    const rp = state.ripples[i];
    rp.r += rp.speed * dt;
    rp.alpha -= dt * 0.95;
    if (rp.alpha <= 0) state.ripples.splice(i, 1);
  }

  for (let i = state.surgeParticles.length - 1; i >= 0; i--) {
    const p = state.surgeParticles[i];
    p.y += p.vy * dt;
    p.alpha -= dt * 0.65;
    if (p.alpha <= 0) state.surgeParticles.splice(i, 1);
  }
}

export function updateEngine(
  state: GameEngineState,
  metrics: ViewportMetrics,
  dt: number,
  callbacks: EngineCallbacks,
): void {
  updateVisualEffects(state, dt);

  if (state.gameState !== 'PLAYING') return;

  const { width, height, bottomAxisHeight, topSafeY } = metrics;
  const chartH = height - bottomAxisHeight;
  if (state.dashTimer > 0) {
    state.dashTimer = Math.max(0, state.dashTimer - dt);
  }
  if (state.dashCooldown > 0) {
    state.dashCooldown = Math.max(0, state.dashCooldown - dt);
  }

  const isDashing = state.dashTimer > 0;
  const speed = getCurrentSpeed(state.score, isDashing);
  const spacingPx = Math.max(330, Math.min(410, width * 0.35));

  // Continuous step progress so camera & obstacles climb smoothly with the rate
  let progressFloat = state.score;
  const nextCandle = state.candles.find((c) => !c.passed);
  if (nextCandle) {
    const dist = nextCandle.x + nextCandle.w - state.player.x;
    const frac = Math.max(0, Math.min(1, 1 - dist / spacingPx));
    progressFloat = state.score + frac;
  }

  // Smoothly interpolate Y-axis camera center & span (anticipating upcoming climb)
  const targetRate = getInterpolatedRate(progressFloat + 0.8);
  const lookaheadRate = getInterpolatedRate(progressFloat + 3.0);
  const slopeDelta = Math.abs(lookaheadRate - targetRate);
  const targetSpan = Math.max(
    520,
    Math.min(8500, Math.max(targetRate * 0.085, slopeDelta * 2.4)),
  );
  const rateLerpSpeed = isDashing ? 8.5 : state.surgeActiveTimer > 0 ? 6.5 : 4.5;
  state.displayCenterRate = lerp(
    state.displayCenterRate,
    targetRate,
    Math.min(1, dt * rateLerpSpeed),
  );
  state.displaySpanRate = lerp(
    state.displaySpanRate,
    targetSpan,
    Math.min(1, dt * 3.5),
  );

  // Player physics (straight horizontal flight during dash)
  if (isDashing) {
    state.player.vy = 0;
  } else {
    state.player.vy += state.player.gravity * dt;
    state.player.y += state.player.vy * dt;
  }

  const liveRate = Math.max(
    1000,
    yToRate(state.player.y, chartH, state.displayCenterRate, state.displaySpanRate),
  );
  if (liveRate > state.peakRate) {
    state.peakRate = liveRate;
  }

  // Ceiling & Floor bounds
  if (state.player.y - state.player.r <= topSafeY) {
    state.player.y = topSafeY + state.player.r;
    state.player.vy = 0;
  }
  if (state.player.y + state.player.r >= chartH) {
    state.player.y = chartH - state.player.r;
    state.gameState = 'GAMEOVER';
    callbacks.onGameOver(state.score, getYearData(state.currentYearIdx).year);
    return;
  }

  // Update player area-chart trail
  const dx = speed * dt;
  for (let i = 0; i < state.player.trail.length; i++) {
    state.player.trail[i].x -= dx;
  }
  state.player.trail.push({ x: state.player.x, y: state.player.y, rate: liveRate });
  while (state.player.trail.length > 2 && state.player.trail[1].x < -20) {
    state.player.trail.shift();
  }

  // Scroll & freeze immutable TradingView trail candlesticks
  for (let i = state.trailCandles.length - 1; i >= 0; i--) {
    state.trailCandles[i].x -= dx;
    if (state.trailCandles[i].x < -30) {
      state.trailCandles.splice(i, 1);
    }
  }
  state.trailHighRate = Math.max(state.trailHighRate, liveRate);
  state.trailLowRate = Math.min(state.trailLowRate, liveRate);
  state.trailAccumDx += dx;
  if (state.trailAccumDx >= TRAIL_CANDLE_STEP_PX) {
    state.trailCandles.push({
      x: state.player.x - (state.trailAccumDx - TRAIL_CANDLE_STEP_PX),
      openRate: state.trailOpenRate,
      closeRate: liveRate,
      highRate: state.trailHighRate,
      lowRate: state.trailLowRate,
      wickUpPx: 5 + Math.random() * 11,
      wickDownPx: 5 + Math.random() * 11,
    });
    state.trailAccumDx -= TRAIL_CANDLE_STEP_PX;
    state.trailOpenRate = liveRate;
    state.trailHighRate = liveRate;
    state.trailLowRate = liveRate;
  }

  // Spawn candlesticks
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnCandleAndMarker(state, metrics);
    state.spawnTimer = spacingPx / speed;
  }

  // Update X-axis markers
  for (let i = state.yearMarkers.length - 1; i >= 0; i--) {
    state.yearMarkers[i].x -= speed * dt;
    if (state.yearMarkers[i].x < -80) state.yearMarkers.splice(i, 1);
  }

  // Update candlesticks & collisions
  for (let i = state.candles.length - 1; i >= 0; i--) {
    const c = state.candles[i];
    c.x -= speed * dt;

    if (c.moving) {
      c.phase += c.moveSpeed * dt;
      c.gapRate = c.baseGapRate + Math.sin(c.phase) * c.moveAmpRate;
    }
    const margin = Math.max(72, chartH * 0.11);
    const minCenter = margin + c.gapH / 2;
    const maxCenter = Math.max(minCenter, chartH - margin - c.gapH / 2);
    const rawGapY = rateToY(
      c.gapRate,
      chartH,
      state.displayCenterRate,
      state.displaySpanRate,
    );
    c.gapY = Math.max(minCenter, Math.min(maxCenter, rawGapY));

    if (!c.passed && c.x + c.w < state.player.x) {
      c.passed = true;
      state.score++;
      const dateInfo = getStepDateInfo(state.score);
      const newYearIdx = dateInfo.yearIdx;

      if (newYearIdx > state.currentYearIdx) {
        const prevYr = getYearData(state.currentYearIdx);
        state.currentYearIdx = newYearIdx;
        const nextYr = getYearData(state.currentYearIdx);
        const rateJumpPct = ((nextYr.rate - prevYr.rate) / prevYr.rate) * 100;

        if (rateJumpPct >= 8 || nextYr.volatile) {
          const msg = nextYr.alert || `RUPIAH ANJLOK! Kurs ${nextYr.year} melonjak tajam!`;
          triggerSurgeEffects(state, metrics, msg, callbacks);
        } else {
          callbacks.onNewYear();
        }
      } else {
        const curYr = getYearData(state.currentYearIdx);
        if (curYr.volatile && state.score % 8 === 0) {
          triggerSurgeEffects(
            state,
            metrics,
            'RUPIAH ANJLOK! Kurs melonjak tajam!',
            callbacks,
          );
        } else {
          callbacks.onScore();
        }
      }
    }

    // Forgiving collision on candlestick body
    const hitR = state.player.r * 0.85;
    const topBottomY = c.gapY - c.gapH / 2;
    const botTopY = c.gapY + c.gapH / 2;

    if (state.player.x + hitR > c.x && state.player.x - hitR < c.x + c.w) {
      if (state.player.y - hitR < topBottomY || state.player.y + hitR > botTopY) {
        state.gameState = 'GAMEOVER';
        callbacks.onGameOver(state.score, getYearData(state.currentYearIdx).year);
        return;
      }
    }

    if (c.x + c.w < -100) {
      state.candles.splice(i, 1);
    }
  }
}

export function buildHudSnapshot(
  state: GameEngineState,
  metrics: ViewportMetrics,
): HudSnapshot {
  const chartH = Math.max(1, metrics.height - metrics.bottomAxisHeight);
  const liveRate = Math.max(
    1000,
    yToRate(state.player.y, chartH, state.displayCenterRate, state.displaySpanRate),
  );
  const dateInfo = getStepDateInfo(state.score);
  const base1997 = HISTORICAL_YEARS[0].rate;
  const diffFromBase = liveRate - base1997;
  const pctFromBase = (diffFromBase / base1997) * 100;

  return {
    score: state.score,
    liveRate,
    diffFromBase,
    pctFromBase,
    fullDate: dateInfo.fullDate,
    era: dateInfo.era,
    year: dateInfo.year,
    peakRate: state.peakRate,
    alertMessage: state.alertMessage,
    showAlert: state.alertTimer > 0 && state.alertMessage.length > 0,
    isSurging: state.surgeActiveTimer > 0,
  };
}
