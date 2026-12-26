let audioCtx: AudioContext | null = null;

export function triggerKeyFeedback(haptics: boolean, sound: boolean, kind: 'tap' | 'eq' | 'clear' = 'tap') {
  if (haptics && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(kind === 'eq' ? 18 : kind === 'clear' ? 14 : 8);
    } catch {
      // Ignore vibration errors on unsupported devices
    }
  }
  if (sound && typeof window !== 'undefined') {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = kind === 'eq' ? 760 : kind === 'clear' ? 420 : 580;
      gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.045);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch {
      // Ignore audio errors
    }
  }
}
