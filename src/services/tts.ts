class TtsService {
  private isSpeaking = false;

  speak(text: string, enabled: boolean = true) {
    if (!enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel(); // cancel previous

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.95; // Clear natural pacing
      utterance.pitch = 1.0;

      // Try finding Arabic voice
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find(v => v.lang.startsWith('ar') || v.lang.includes('Arabic'));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      utterance.onstart = () => {
        this.isSpeaking = true;
      };

      utterance.onend = () => {
        this.isSpeaking = false;
      };

      utterance.onerror = () => {
        this.isSpeaking = false;
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors
    }
  }

  speakLowStock(productName: string, enabled: boolean = true) {
    this.speak(`تنبيه، مخزون المنتج ${productName} منخفض`, enabled);
  }

  speakExpiringSoon(productName: string, days: number, enabled: boolean = true) {
    this.speak(`تنبيه، المنتج ${productName} سينتهي خلال ${days} يوم`, enabled);
  }

  speakExpired(productName: string, enabled: boolean = true) {
    this.speak(`تحذير، المنتج ${productName} منتهي الصلاحية`, enabled);
  }

  stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
    }
  }
}

export const ttsService = new TtsService();
