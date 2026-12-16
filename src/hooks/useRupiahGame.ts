'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { renderMainChart } from '@/engine/chartRenderer';
import {
  buildHudSnapshot,
  createInitialEngineState,
  updateEngine,
  type EngineCallbacks,
} from '@/engine/gamePhysics';
import { loadBestRecord, saveBestRecord } from '@/lib/storage';
import type { SoundEngine } from '@/lib/soundEngine';
import type {
  BestRecord,
  GameEngineState,
  GameState,
  HudSnapshot,
  ViewportMetrics,
} from '@/types/game';

const INITIAL_METRICS: ViewportMetrics = {
  width: 1024,
  height: 768,
  rightAxisWidth: 68,
  bottomAxisHeight: 38,
  topSafeY: 0,
};

export function useRupiahGame(soundRef: React.RefObject<SoundEngine | null>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const metricsRef = useRef<ViewportMetrics>(INITIAL_METRICS);
  const engineRef = useRef<GameEngineState>(
    createInitialEngineState(INITIAL_METRICS),
  );
  const lastTimeRef = useRef<number>(0);

  const [gameState, setGameState] = useState<GameState>('START');
  const [bestRecord, setBestRecord] = useState<BestRecord>({
    bestScore: 0,
    bestYear: 1997,
  });
  const [hud, setHud] = useState<HudSnapshot>(() =>
    buildHudSnapshot(engineRef.current, INITIAL_METRICS),
  );
  const hasShownFirstTooltipRef = useRef(false);
  const [showFirstTooltip, setShowFirstTooltip] = useState(false);

  // Load persisted best record on mount
  useEffect(() => {
    setBestRecord(loadBestRecord());
  }, []);

  // Auto-hide first-open control tooltip after 4s
  useEffect(() => {
    if (!showFirstTooltip) return;
    const timer = window.setTimeout(() => setShowFirstTooltip(false), 4000);
    return () => window.clearTimeout(timer);
  }, [showFirstTooltip]);

  const syncHud = useCallback(() => {
    setHud(buildHudSnapshot(engineRef.current, metricsRef.current));
  }, []);

  const resetAndStart = useCallback(() => {
    soundRef.current?.init();
    const fresh = createInitialEngineState(metricsRef.current);
    fresh.gameState = 'PLAYING';
    engineRef.current = fresh;
    lastTimeRef.current = performance.now();
    setGameState('PLAYING');
    setHud(buildHudSnapshot(fresh, metricsRef.current));

    if (!hasShownFirstTooltipRef.current) {
      hasShownFirstTooltipRef.current = true;
      setShowFirstTooltip(true);
    }
  }, [soundRef]);

  const togglePause = useCallback(() => {
    const state = engineRef.current;
    if (state.gameState === 'PLAYING') {
      state.gameState = 'PAUSED';
      setGameState('PAUSED');
    } else if (state.gameState === 'PAUSED') {
      state.gameState = 'PLAYING';
      lastTimeRef.current = performance.now();
      setGameState('PLAYING');
    }
  }, []);

  const flap = useCallback(() => {
    const state = engineRef.current;
    if (state.gameState === 'START') {
      resetAndStart();
      return;
    }
    if (state.gameState !== 'PLAYING') return;
    state.dashTimer = 0;
    state.player.vy = state.player.jumpForce;
    soundRef.current?.playFlap();
  }, [resetAndStart, soundRef]);

  const dash = useCallback(() => {
    const state = engineRef.current;
    if (state.gameState !== 'PLAYING') return;
    if (state.dashTimer > 0 || state.dashCooldown > 0) return;
    state.dashTimer = 0.48;
    state.dashCooldown = 0.85;
    state.player.vy = 0;
    soundRef.current?.playDash();
  }, [soundRef]);

  // Resize & DPR setup
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      const metrics: ViewportMetrics = {
        width,
        height,
        rightAxisWidth: width < 640 ? 52 : 68,
        bottomAxisHeight: 38,
        topSafeY: 0,
      };
      metricsRef.current = metrics;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      if (engineRef.current.gameState === 'START') {
        engineRef.current = createInitialEngineState(metrics);
        syncHud();
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [syncHud]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const current = engineRef.current.gameState;
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (current === 'GAMEOVER') {
          resetAndStart();
        } else {
          flap();
        }
      } else if (
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight' ||
        e.code === 'ArrowRight'
      ) {
        if (current === 'PLAYING') {
          e.preventDefault();
          dash();
        }
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (current === 'PLAYING' || current === 'PAUSED') {
          togglePause();
        }
      } else if (e.code === 'KeyR') {
        if (current === 'PLAYING' || current === 'PAUSED' || current === 'GAMEOVER') {
          resetAndStart();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dash, flap, resetAndStart, togglePause]);

  // Main animation loop
  useEffect(() => {
    let rafId = 0;

    const callbacks: EngineCallbacks = {
      onScore: () => soundRef.current?.playScore(),
      onNewYear: () => soundRef.current?.playNewYear(),
      onSurge: () => soundRef.current?.playSurgeAlarm(),
      onGameOver: (finalScore, finalYear) => {
        soundRef.current?.playCrash();
        setGameState('GAMEOVER');
        setShowFirstTooltip(false);
        setBestRecord((prev) => {
          const next: BestRecord = {
            bestScore: Math.max(prev.bestScore, finalScore),
            bestYear: Math.max(prev.bestYear, finalYear),
          };
          saveBestRecord(next);
          return next;
        });
        syncHud();
      },
    };

    const loop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const dt = Math.min(0.05, (timestamp - lastTimeRef.current) / 1000);
      lastTimeRef.current = timestamp;

      const state = engineRef.current;
      const metrics = metricsRef.current;

      updateEngine(state, metrics, dt, callbacks);

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        renderMainChart(ctx, state, metrics);
      }

      if (state.gameState === 'PLAYING') {
        syncHud();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [soundRef, syncHud]);

  return {
    canvasRef,
    gameState,
    hud,
    bestRecord,
    startGame: resetAndStart,
    togglePause,
    flap,
    dash,
    showFirstTooltip,
  };
}
