/**
 * Coach voice: try ElevenLabs via local /api/tts, fall back to Web Speech.
 */

let currentAudio: HTMLAudioElement | null = null;
let objectUrl: string | null = null;

function cancelWebSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function cancelAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = '';
    currentAudio = null;
  }
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
}

export function cancelCoachVoice() {
  cancelWebSpeech();
  cancelAudio();
}

function speakWebSpeech(text: string) {
  if (!('speechSynthesis' in window)) return;
  cancelWebSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find((v) => v.lang.includes('es-AR')) ||
    voices.find((v) => v.lang.includes('es-MX')) ||
    voices.find((v) => v.lang.includes('es-US')) ||
    voices.find((v) => v.lang.startsWith('es'));
  if (preferredVoice) utterance.voice = preferredVoice;
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}

async function speakElevenLabs(text: string): Promise<boolean> {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) return false;

  const contentType = res.headers.get('Content-Type') || '';
  if (!contentType.includes('audio')) return false;

  const blob = await res.blob();
  cancelAudio();
  objectUrl = URL.createObjectURL(blob);
  const audio = new Audio(objectUrl);
  currentAudio = audio;
  await audio.play();
  return true;
}

/** Speak coach text: ElevenLabs if proxy available, else system Web Speech. */
export async function speakCoachText(text: string): Promise<'elevenlabs' | 'webspeech' | 'none'> {
  const trimmed = text.trim();
  if (!trimmed) return 'none';

  cancelCoachVoice();

  try {
    const ok = await speakElevenLabs(trimmed);
    if (ok) return 'elevenlabs';
  } catch {
    // fall through
  }

  try {
    speakWebSpeech(trimmed);
    return 'webspeech';
  } catch {
    return 'none';
  }
}
