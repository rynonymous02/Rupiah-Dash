interface CenterHudProps {
  score: number;
  alertMessage: string;
  showAlert: boolean;
}

export function CenterHud({ score, alertMessage, showAlert }: CenterHudProps) {
  return (
    <div id="center-hud">
      <div id="score-display">{score.toLocaleString('en-US')}</div>
      <div id="volatility-alert" className={showAlert ? 'show' : ''}>
        {alertMessage}
      </div>
    </div>
  );
}
