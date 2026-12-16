export type GameState = 'START' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export interface YearData {
  year: number;
  rate: number;
  era: string;
  volatile: boolean;
  alert: string;
}

export interface StepDateInfo {
  yearIdx: number;
  year: number;
  era: string;
  volatile: boolean;
  alert: string;
  monthIdx: number;
  day: number;
  isNewYear: boolean;
  shortLabel: string;
  fullDate: string;
}

export interface TrailPoint {
  x: number;
  y: number;
  rate: number;
}

export interface TrailCandle {
  x: number;
  openRate: number;
  closeRate: number;
  highRate: number;
  lowRate: number;
  wickUpPx: number;
  wickDownPx: number;
}

export interface PlayerState {
  x: number;
  y: number;
  r: number;
  vy: number;
  gravity: number;
  jumpForce: number;
  trail: TrailPoint[];
}

export interface Candle {
  x: number;
  w: number;
  baseGapY: number;
  gapY: number;
  baseGapRate: number;
  gapRate: number;
  moveAmpRate: number;
  gapH: number;
  isGreen: boolean;
  moving: boolean;
  moveAmp: number;
  moveSpeed: number;
  phase: number;
  passed: boolean;
  stepIdx: number;
  yearIdx: number;
}

export interface YearMarker {
  x: number;
  label: string;
  major: boolean;
  isNewYear: boolean;
}

export interface Ripple {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
}

export interface SurgeParticle {
  x: number;
  y: number;
  vy: number;
  alpha: number;
  size: number;
}

export interface ViewportMetrics {
  width: number;
  height: number;
  rightAxisWidth: number;
  bottomAxisHeight: number;
  topSafeY: number;
}

export interface GameEngineState {
  gameState: GameState;
  score: number;
  currentYearIdx: number;
  peakRate: number;
  alertMessage: string;
  alertTimer: number;
  pulsePhase: number;
  surgeActiveTimer: number;
  shakeIntensity: number;
  vignetteAlpha: number;
  ripples: Ripple[];
  surgeParticles: SurgeParticle[];
  displayCenterRate: number;
  displaySpanRate: number;
  player: PlayerState;
  trailCandles: TrailCandle[];
  trailAccumDx: number;
  trailOpenRate: number;
  trailHighRate: number;
  trailLowRate: number;
  candles: Candle[];
  yearMarkers: YearMarker[];
  spawnTimer: number;
  candlesSpawnedCount: number;
  dashTimer: number;
  dashCooldown: number;
}

export interface HudSnapshot {
  score: number;
  liveRate: number;
  diffFromBase: number;
  pctFromBase: number;
  fullDate: string;
  era: string;
  year: number;
  peakRate: number;
  alertMessage: string;
  showAlert: boolean;
  isSurging: boolean;
}

export interface BestRecord {
  bestScore: number;
  bestYear: number;
}
