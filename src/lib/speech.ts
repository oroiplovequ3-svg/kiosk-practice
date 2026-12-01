export const SOUND_KEY = "kiosk-practice:sound";

export function readSoundPref(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const saved = window.localStorage.getItem(SOUND_KEY);
    return saved === null ? true : saved === "on";
  } catch {
    return true;
  }
}

export function writeSoundPref(on: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    /* 저장이 막힌 브라우저에서는 이번 방문에만 적용한다 */
  }
}

function koreanVoice(): SpeechSynthesisVoice | null {
  const synth = window.speechSynthesis;
  const voices = synth.getVoices?.() ?? [];
  return (
    voices.find((v) => v.lang?.replace("_", "-").toLowerCase() === "ko-kr") ??
    voices.find((v) => v.lang?.toLowerCase().startsWith("ko")) ??
    null
  );
}

/** 화면 안내 문장을 한국어로 읽어 준다. 음성이 꺼져 있으면 아무 것도 하지 않는다. */
export function speak(text: string, enabled: boolean): void {
  if (!enabled) return;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ko-KR";
    utter.rate = 0.92;
    utter.pitch = 1;
    const voice = koreanVoice();
    if (voice) utter.voice = voice;
    synth.speak(utter);
  } catch {
    /* 음성 합성을 지원하지 않는 브라우저에서는 화면 글씨로만 안내한다 */
  }
}

export function stopSpeaking(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* 무시 */
  }
}
