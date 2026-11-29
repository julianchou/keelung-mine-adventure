export interface NpcVoiceProfile {
  gender: 'female' | 'male';
  pitch: number; // 0.6 - 1.4
  rate: number;  // 0.8 - 1.25
}

export const NPC_VOICE_PROFILES: Record<string, NpcVoiceProfile> = {
  npc_hq_curator: { gender: 'male', pitch: 0.94, rate: 1.02 },
  npc_zhongzheng_volunteer: { gender: 'female', pitch: 1.15, rate: 1.06 },
  npc_badouzi_auntie: { gender: 'female', pitch: 1.02, rate: 1.05 },
  npc_zhongshan_retiree: { gender: 'male', pitch: 0.85, rate: 0.96 },
  npc_daganlin_elder: { gender: 'male', pitch: 0.82, rate: 0.92 },
  npc_anle_hiker: { gender: 'male', pitch: 1.02, rate: 1.08 },
  npc_dawulun_shop: { gender: 'female', pitch: 0.98, rate: 1.0 },
  npc_renai_guide: { gender: 'female', pitch: 1.14, rate: 1.05 },
  npc_shiqiuling_grandpa: { gender: 'male', pitch: 0.80, rate: 0.92 },
  npc_sankeng_noodle: { gender: 'male', pitch: 0.90, rate: 1.04 },
  npc_xinyi_scholar: { gender: 'male', pitch: 0.95, rate: 0.98 },
  npc_yuemei_keeper: { gender: 'male', pitch: 0.84, rate: 0.90 },
  npc_shenao_store: { gender: 'male', pitch: 0.86, rate: 0.95 },
  npc_nuannuan_tea: { gender: 'female', pitch: 0.92, rate: 0.90 },
  npc_dongshi_guide: { gender: 'male', pitch: 1.04, rate: 1.05 },
  npc_qidu_station: { gender: 'male', pitch: 0.85, rate: 0.96 },
  npc_maling_miner: { gender: 'male', pitch: 0.80, rate: 0.93 },
  npc_yourui_ranger: { gender: 'male', pitch: 0.98, rate: 1.04 },
};

class NpcVoiceEngine {
  private voiceEnabled = true;
  private isSpeaking = false;
  private listeners = new Set<() => void>();

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public getState() {
    return {
      voiceEnabled: this.voiceEnabled,
      isSpeaking: this.isSpeaking,
    };
  }

  public setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
    this.notify();
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking = false;
    this.notify();
  }

  private pickTaiwanVoice(gender: 'female' | 'male'): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    // Prioritize zh-TW voices (e.g., Microsoft HsiaoChen / YunJhe / Yating / Hanhan / Google 國語)
    const twVoices = voices.filter(
      (v) => v.lang.toLowerCase().includes('zh-tw') || v.lang.toLowerCase().includes('zh_tw')
    );
    const zhVoices =
      twVoices.length > 0
        ? twVoices
        : voices.filter((v) => v.lang.toLowerCase().startsWith('zh'));

    if (zhVoices.length === 0) return null;

    if (gender === 'male') {
      const maleMatch = zhVoices.find((v) =>
        /yunjhe|yun|zhiwei|danny|male|男/i.test(v.name)
      );
      if (maleMatch) return maleMatch;
    } else {
      const femaleMatch = zhVoices.find((v) =>
        /hsiaochen|hsiaoyu|yating|hanhan|xiaoxiao|female|女|google/i.test(v.name)
      );
      if (femaleMatch) return femaleMatch;
    }

    return zhVoices[0];
  }

  public speak(npcId: string, rawText: string, masterSoundEnabled: boolean) {
    this.stop();
    if (!this.voiceEnabled || !masterSoundEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    // Clean decorative symbols so speech sounds completely natural
    const text = rawText.replace(/[【】「」『』]/g, '');
    const profile = NPC_VOICE_PROFILES[npcId] || { gender: 'female', pitch: 1.0, rate: 1.0 };

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.pitch = profile.pitch;
    utter.rate = profile.rate;
    utter.volume = 0.95;

    const voice = this.pickTaiwanVoice(profile.gender);
    if (voice) {
      utter.voice = voice;
    }

    utter.onstart = () => {
      this.isSpeaking = true;
      this.notify();
    };
    utter.onend = () => {
      this.isSpeaking = false;
      this.notify();
    };
    utter.onerror = () => {
      this.isSpeaking = false;
      this.notify();
    };

    try {
      window.speechSynthesis.speak(utter);
    } catch {
      this.isSpeaking = false;
      this.notify();
    }
  }
}

export const npcVoice = new NpcVoiceEngine();
