'use client';

interface ControlTooltipProps {
  visible: boolean;
}

export function ControlTooltip({ visible }: ControlTooltipProps) {
  if (!visible) return null;

  return (
    <div className="control-tooltip-layer" aria-hidden="true">
      <div className="mobile-split-hints">
        <div className="split-hint left">
          <span className="split-badge dash">⚡ TAP KIRI · DASH LURUS</span>
        </div>
        <div className="split-hint right">
          <span className="split-badge jump">↑ TAP KANAN · LOMPAT</span>
        </div>
      </div>

      <div className="desktop-control-pill">
        <span>
          <strong>Klik Kiri / Spasi</strong> Lompat
        </span>
        <span className="pill-sep">·</span>
        <span>
          <strong>Klik Kanan / Shift</strong> Dash Lurus
        </span>
      </div>
    </div>
  );
}
