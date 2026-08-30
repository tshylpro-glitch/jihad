import { AlertLevel } from '../types';

class SoundService {
  private audioCtx: AudioContext | null = null;

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  // Quick success scan chime
  playScanSuccess(vibrationEnabled: boolean = true) {
    try {
      if (vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(60);
      }
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(1800, now + 0.08);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // Audio context might be restricted before user gesture
    }
  }

  // Low stock warning tone
  playLowStockAlert(alertLevel: AlertLevel = 'NORMAL', vibrationEnabled: boolean = true) {
    try {
      if (vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      const gainMultiplier = alertLevel === 'STRONG' ? 0.4 : alertLevel === 'MEDIUM' ? 0.25 : 0.15;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(440, now);
      osc1.frequency.setValueAtTime(370, now + 0.15);

      osc2.frequency.setValueAtTime(554, now);
      osc2.frequency.setValueAtTime(440, now + 0.15);

      gain.gain.setValueAtTime(gainMultiplier, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.35);
      osc2.stop(now + 0.35);
    } catch {
      // Ignore
    }
  }

  // Expiring soon alert tone
  playExpiringAlert(alertLevel: AlertLevel = 'NORMAL', vibrationEnabled: boolean = true) {
    try {
      if (vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([150, 80, 150]);
      }
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;
      const gainMultiplier = alertLevel === 'STRONG' ? 0.4 : alertLevel === 'MEDIUM' ? 0.25 : 0.15;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(659, now);
      osc.frequency.setValueAtTime(587, now + 0.12);
      osc.frequency.setValueAtTime(523, now + 0.24);

      gain.gain.setValueAtTime(gainMultiplier, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // Ignore
    }
  }

  // Expired critical siren/alarm
  playExpiredCriticalAlarm(alertLevel: AlertLevel = 'STRONG', vibrationEnabled: boolean = true) {
    try {
      if (vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 300]);
      }
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;
      const gainMultiplier = alertLevel === 'STRONG' ? 0.5 : 0.3;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(440, now + 0.15);
      osc.frequency.setValueAtTime(880, now + 0.3);
      osc.frequency.setValueAtTime(440, now + 0.45);

      gain.gain.setValueAtTime(gainMultiplier, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.65);
    } catch {
      // Ignore
    }
  }
}

export const soundService = new SoundService();
