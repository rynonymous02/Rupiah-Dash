'use client';

import { useEffect, useRef } from 'react';
import { STEPS_PER_YEAR } from '@/data/historicalRates';
import { drawHistoricalCurve } from '@/engine/historicalCurveRenderer';

interface YearGraphCardProps {
  year: number;
  score: number;
  isSurging: boolean;
}

export function YearGraphCard({ year, score, isSurging }: YearGraphCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawHistoricalCurve(ctx, rect.width, rect.height, score / STEPS_PER_YEAR, isSurging);
  }, [score, isSurging]);

  return (
    <div id="year-graph-card">
      <div className="yg-header">
        <span>Grafik Tahun</span>
        <span className="yg-current-badge">{year}</span>
      </div>
      <canvas ref={canvasRef} id="yearGraphCanvas" />
      <div className="yg-footer">
        <span>1997</span>
        <span>2008</span>
        <span>2020</span>
        <span>2026</span>
      </div>
    </div>
  );
}
