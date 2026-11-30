import {Scene} from './types';
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
/** Thời điểm (giây trong cảnh) mỗi mục xuất hiện. keys[i] = từ khoá trong lời đọc -> mục hiện đúng lúc nói từ đó;
 * không có keys thì chia đều trong khoảng đang nói. */
export function revealTimes(sc: Scene, n: number, keys?: (string | undefined)[]): number[] {
  const t0 = sc.lead + 0.15, t1 = Math.max(t0 + 0.5, sc.lead + sc.speech - 0.6);
  return Array.from({length: n}, (_, i) => {
    const k = keys?.[i];
    if (k) { const w = sc.words.find((x) => x.w.toLowerCase().includes(k.toLowerCase())); if (w) return Math.max(0.1, w.s - 0.1); }
    return n === 1 ? t0 : t0 + ((t1 - t0) * i) / n;
  });
}
export const isSpeaking = (sc: Scene, t: number) => sc.words.some((w) => t >= w.s - 0.03 && t <= w.e + 0.06);
