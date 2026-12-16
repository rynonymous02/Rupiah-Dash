'use client';

import { useRef } from 'react';
import { CenterHud } from '@/components/hud/CenterHud';
import { ControlButtons } from '@/components/hud/ControlButtons';
import { ControlTooltip } from '@/components/hud/ControlTooltip';
import { FinanceHeader } from '@/components/hud/FinanceHeader';
import { YearGraphCard } from '@/components/hud/YearGraphCard';
import { GameOverOverlay } from '@/components/overlays/GameOverOverlay';
import { PauseOverlay } from '@/components/overlays/PauseOverlay';
import { StartOverlay } from '@/components/overlays/StartOverlay';
import { useRupiahGame } from '@/hooks/useRupiahGame';
import { useSoundEngine } from '@/hooks/useSoundEngine';

export function GameViewport() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { soundRef, isMuted, customAudioName, toggleMute, loadCustomAudio } =
    useSoundEngine();
  const {
    canvasRef,
    gameState,
    hud,
    bestRecord,
    startGame,
    togglePause,
    flap,
    dash,
    showFirstTooltip,
  } = useRupiahGame(soundRef);

  const handleRequestLoadMp3 = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="game-container">
      <canvas
        ref={canvasRef}
        id="gameCanvas"
        onContextMenu={(e) => e.preventDefault()}
        onMouseDown={(e) => {
          if (e.button === 0) flap();
          else if (e.button === 2) dash();
        }}
        onTouchStart={(e) => {
          e.preventDefault();
          if (gameState === 'START') {
            flap();
            return;
          }
          const touch = e.touches[0];
          if (touch && touch.clientX < window.innerWidth / 2) {
            dash();
          } else {
            flap();
          }
        }}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) loadCustomAudio(file);
        }}
      />

      <FinanceHeader
        liveRate={hud.liveRate}
        diffFromBase={hud.diffFromBase}
        pctFromBase={hud.pctFromBase}
        fullDate={hud.fullDate}
        era={hud.era}
        isSurging={hud.isSurging}
      />

      <CenterHud
        score={hud.score}
        alertMessage={hud.alertMessage}
        showAlert={hud.showAlert}
      />

      <div id="top-right-area">
        <ControlButtons
          isMuted={isMuted}
          isPaused={gameState === 'PAUSED'}
          canPause={gameState === 'PLAYING' || gameState === 'PAUSED'}
          onToggleMute={toggleMute}
          onTogglePause={togglePause}
        />
        <YearGraphCard
          year={hud.year}
          score={hud.score}
          isSurging={hud.isSurging}
        />
      </div>

      <ControlTooltip visible={showFirstTooltip && gameState === 'PLAYING'} />

      {gameState === 'START' && (
        <StartOverlay
          bestRecord={bestRecord}
          onStart={startGame}
          onRequestLoadMp3={handleRequestLoadMp3}
        />
      )}

      {gameState === 'PAUSED' && (
        <PauseOverlay onResume={togglePause} onRestart={startGame} />
      )}

      {gameState === 'GAMEOVER' && (
        <GameOverOverlay
          score={hud.score}
          year={hud.year}
          era={hud.era}
          peakRate={hud.peakRate}
          bestRecord={bestRecord}
          customAudioName={customAudioName}
          onRestart={startGame}
          onRequestLoadMp3={handleRequestLoadMp3}
        />
      )}
    </div>
  );
}
