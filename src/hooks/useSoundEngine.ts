'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundEngine } from '@/lib/soundEngine';

export function useSoundEngine() {
  const engineRef = useRef<SoundEngine | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);

  useEffect(() => {
    const engine = new SoundEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const toggleMute = useCallback(() => {
    if (!engineRef.current) return;
    const muted = engineRef.current.toggleMute();
    setIsMuted(muted);
  }, []);

  const loadCustomAudio = useCallback((file: File) => {
    if (!engineRef.current) return;
    engineRef.current.setCustomAudioFile(file);
    setCustomAudioName(file.name);
  }, []);

  return {
    soundRef: engineRef,
    isMuted,
    customAudioName,
    toggleMute,
    loadCustomAudio,
  };
}
