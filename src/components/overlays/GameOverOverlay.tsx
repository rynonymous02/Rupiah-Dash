'use client';

import { useEffect, useRef } from 'react';
import { CustomAudioRow } from '@/components/overlays/CustomAudioRow';
import { STEPS_PER_YEAR } from '@/data/historicalRates';
import { drawHistoricalCurve } from '@/engine/historicalCurveRenderer';
import { formatRate } from '@/lib/formatters';
import type { BestRecord } from '@/types/game';

interface GameOverOverlayProps {
  score: number;
  year: number;
  era: string;
  peakRate: number;
  bestRecord: BestRecord;
  customAudioName: string | null;
  onRestart: () => void;
  onRequestLoadMp3: () => void;
}

export function GameOverOverlay({
  score,
  year,
  era,
  peakRate,
  bestRecord,
  customAudioName,
  onRestart,
  onRequestLoadMp3,
}: GameOverOverlayProps) {
  const summaryCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = summaryCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawHistoricalCurve(ctx, rect.width, rect.height, score / STEPS_PER_YEAR, false);
  }, [score]);

  return (
    <div className="overlay">
      <div className="modal-card">
        <div className="modal-badge">MARKET CRASH</div>
        <h2 className="modal-title">Margin Call!</h2>
        <p className="modal-desc">
          Perjalanan kurs berakhir di tengah volatilitas pasar.
        </p>

        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-label">Skor Akhir</div>
            <div className="stat-value">{score.toLocaleString('en-US')}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Tahun Tercapai</div>
            <div className="stat-value red">
              {year} ({era})
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Kurs Tertinggi</div>
            <div className="stat-value">Rp {formatRate(peakRate, 0)}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Best Score / Tahun</div>
            <div className="stat-value">
              {bestRecord.bestScore} · {bestRecord.bestYear}
            </div>
          </div>
        </div>

        <div className="summary-graph-wrap">
          <div className="summary-graph-title">
            <span>Grafik Perjalanan Tahun (1997–2026)</span>
            <span className="summary-range-label">1997 → {year}</span>
          </div>
          <canvas ref={summaryCanvasRef} id="summaryCanvas" />
        </div>

        <button type="button" className="btn-primary" onClick={onRestart}>
          Main Lagi (Spasi / R)
        </button>

        <CustomAudioRow
          onRequestLoadMp3={onRequestLoadMp3}
          customAudioName={customAudioName}
          showStatus
        />
      </div>
    </div>
  );
}
