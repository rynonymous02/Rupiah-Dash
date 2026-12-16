import { MYINSTANTS_SOURCE_PAGE } from '@/lib/soundEngine';

interface CustomAudioRowProps {
  onRequestLoadMp3: () => void;
  customAudioName?: string | null;
  showStatus?: boolean;
}

export function CustomAudioRow({
  onRequestLoadMp3,
  customAudioName,
  showStatus = false,
}: CustomAudioRowProps) {
  return (
    <div className="audio-custom-row">
      <button
        type="button"
        className="btn-mini"
        onClick={(e) => {
          e.stopPropagation();
          onRequestLoadMp3();
        }}
      >
        🎵 Muat MP3 Custom
      </button>
      <a
        className="btn-mini"
        href={MYINSTANTS_SOURCE_PAGE}
        target="_blank"
        rel="noopener noreferrer"
      >
        🔗 Sumber MyInstants
      </a>
      {showStatus && customAudioName && (
        <span className="mp3-status-label">✓ Audio aktif: {customAudioName}</span>
      )}
    </div>
  );
}
