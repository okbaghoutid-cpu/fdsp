/* النطق: محرك تحويل النص إلى كلام المدمج في المتصفح — مع تحميل الأصوات وإعدادات الصوت */

const SPEED_RATES = { slow: 0.8, normal: 1, fast: 1.2 };

let prefs = { sound: true, volume: 1, speed: "normal" };
let cachedVoice = null;
let voicesLoaded = false;
let inited = false;
let primed = false;

function synth() {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  return window.speechSynthesis;
}

function refreshVoices() {
  const s = synth();
  if (!s) return [];
  const voices = s.getVoices() || [];
  if (voices.length) {
    voicesLoaded = true;
    const arabic =
      voices.find((v) => (v.lang || "").toLowerCase().startsWith("ar")) ||
      voices.find((v) => /arab/i.test(v.name || "")) ||
      null;
    if (arabic) cachedVoice = arabic;
  }
  return voices;
}

function ensureInit() {
  const s = synth();
  if (!s || inited) return;
  inited = true;
  refreshVoices();
  if (s.addEventListener) s.addEventListener("voiceschanged", refreshVoices);
  else s.onvoiceschanged = refreshVoices;
}

export function setSpeechPrefs(patch) {
  prefs = { ...prefs, ...patch };
}

export function getSpeechPrefs() {
  return { ...prefs };
}

export function speechSupported() {
  return Boolean(synth());
}

export function hasArabicVoice() {
  return Boolean(cachedVoice || refreshVoices().some((v) => (v.lang || "").toLowerCase().startsWith("ar")));
}

export function voiceStatus() {
  const s = synth();
  if (!s) return { supported: false, voices: 0, arabic: false };
  const voices = refreshVoices();
  return { supported: true, voices: voices.length, arabic: hasArabicVoice() };
}

/* يُستدعى مرة واحدة عند أول لمسة: يفتح الصوت في المتصفح ويحمّل قائمة الأصوات */
export function primeSpeech() {
  const s = synth();
  if (!s) return;
  ensureInit();
  refreshVoices();
  try {
    s.resume();
    if (!primed) {
      primed = true;
      const unlock = new SpeechSynthesisUtterance(" ");
      unlock.volume = 0;
      unlock.lang = "ar-SA";
      s.speak(unlock);
    }
  } catch {
    /* تجاهل */
  }
}

export function speak(text, { rate = 0.82, pitch = 1.05, onEnd, force = false } = {}) {
  const s = synth();
  if (!s || !text) return false;
  if (!force && (!prefs.sound || prefs.volume <= 0)) return false;

  ensureInit();
  refreshVoices();

  const speed = SPEED_RATES[prefs.speed] || 1;
  const wasSpeaking = Boolean(s.speaking || s.pending);
  try {
    s.cancel();
  } catch {
    /* تجاهل */
  }

  try {
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = "ar-SA";
    utter.rate = Math.max(0.5, Math.min(1.6, rate * speed));
    utter.pitch = pitch;
    utter.volume = Math.max(0, Math.min(1, prefs.volume));

    if (onEnd) {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        onEnd();
      };
      utter.onend = finish;
      utter.onerror = finish;
    }

    let tries = 0;
    const run = () => {
      const voices = refreshVoices();
      if (cachedVoice) utter.voice = cachedVoice;
      // بعض المتصفحات تعيد قائمة أصوات فارغة في البداية: ننتظر قليلا قبل النطق
      if (!voices.length && !voicesLoaded && tries < 5) {
        tries += 1;
        setTimeout(run, 140);
        return;
      }
      try {
        s.resume();
      } catch {
        /* تجاهل */
      }
      s.speak(utter);
    };

    // في كروم، الإلغاء ثم النطق مباشرة قد يبتلع الكلام
    if (wasSpeaking) setTimeout(run, 90);
    else run();
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  const s = synth();
  if (!s) return;
  try {
    s.cancel();
  } catch {
    /* تجاهل */
  }
}