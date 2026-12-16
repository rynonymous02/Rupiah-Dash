interface ControlButtonsProps {
  isMuted: boolean;
  isPaused: boolean;
  canPause: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
}

export function ControlButtons({
  isMuted,
  isPaused,
  canPause,
  onToggleMute,
  onTogglePause,
}: ControlButtonsProps) {
  return (
    <div className="control-row">
      <button
        type="button"
        className="icon-btn"
        title="Suara On/Off"
        aria-label="Suara"
        onClick={(e) => {
          e.stopPropagation();
          onToggleMute();
        }}
      >
        {isMuted ? (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        ) : (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>

      <button
        type="button"
        className="icon-btn"
        title="Pause (P / Esc)"
        aria-label="Pause"
        onClick={(e) => {
          e.stopPropagation();
          if (canPause) onTogglePause();
        }}
      >
        {isPaused ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="6 4 20 12 6 20 6 4" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        )}
      </button>
    </div>
  );
}
