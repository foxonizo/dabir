/**
 * Synthesized completion sounds via WebAudio — zero audio assets, works
 * fully offline. Both sounds are short, soft and non-intrusive.
 */

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    ctx ??= new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Crisp, satisfying pop — a quick pitch drop with a tiny random detune. */
export function playPop(): void {
  const a = ac();
  if (!a) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = "triangle";
  const detune = 1 + (Math.random() - 0.5) * 0.08;
  osc.frequency.setValueAtTime(760 * detune, t);
  osc.frequency.exponentialRampToValueAtTime(210, t + 0.11);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + 0.18);
}

/** Gentle two-note chime for a finished focus session. */
export function playChime(): void {
  const a = ac();
  if (!a) return;
  const t = a.currentTime;
  const notes: Array<[number, number]> = [
    [659.25, 0], // E5
    [987.77, 0.09], // B5
  ];
  for (const [freq, offset] of notes) {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const t0 = t + offset;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.09, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
    osc.connect(gain).connect(a.destination);
    osc.start(t0);
    osc.stop(t0 + 1);
  }
}
