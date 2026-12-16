interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
}

export function PauseOverlay({ onResume, onRestart }: PauseOverlayProps) {
  return (
    <div className="overlay">
      <div className="modal-card">
        <div className="modal-badge">PAUSED</div>
        <h2 className="modal-title">Pasar Dijeda</h2>
        <p className="modal-desc">
          Tekan <strong>P</strong>, <strong>Esc</strong>, atau tombol di bawah untuk
          melanjutkan.
        </p>
        <button type="button" className="btn-primary" onClick={onResume}>
          Lanjutkan
        </button>
        <button type="button" className="btn-secondary" onClick={onRestart}>
          Ulangi dari 1997 (R)
        </button>
      </div>
    </div>
  );
}
