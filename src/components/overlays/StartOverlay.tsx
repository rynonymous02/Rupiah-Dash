import { CustomAudioRow } from '@/components/overlays/CustomAudioRow';
import type { BestRecord } from '@/types/game';

interface StartOverlayProps {
  bestRecord: BestRecord;
  onStart: () => void;
  onRequestLoadMp3: () => void;
}

export function StartOverlay({
  bestRecord,
  onStart,
  onRequestLoadMp3,
}: StartOverlayProps) {
  return (
    <div className="overlay">
      <div className="modal-card">
        <div className="modal-badge">● LIVE USD/IDR TRACKER</div>
        <h1 className="modal-title">Rupiah Tracker: 1997–2026</h1>
        <p className="modal-desc">
          Terbang melintasi sejarah kurs Rupiah terhadap Dolar AS dari tahun{' '}
          <strong>1997</strong> hingga <strong>2026+</strong>. Hindari candlestick
          pasar dan bertahan saat volatilitas meningkat!
        </p>

        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-label">Skor Tertinggi</div>
            <div className="stat-value">
              {bestRecord.bestScore.toLocaleString('en-US')}
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Tahun Tertinggi</div>
            <div className="stat-value red">{bestRecord.bestYear}</div>
          </div>
        </div>

        <button type="button" className="btn-primary" onClick={onStart}>
          Klik / Spasi untuk Mulai
        </button>

        <div className="hint-text">
          <strong>PC:</strong> Klik Kiri / Spasi (Lompat) · Klik Kanan / Shift (Dash) ·{' '}
          <strong>Mobile:</strong> Tap Kanan (Lompat) · Tap Kiri (Dash)
        </div>

        <CustomAudioRow onRequestLoadMp3={onRequestLoadMp3} />
      </div>
    </div>
  );
}
