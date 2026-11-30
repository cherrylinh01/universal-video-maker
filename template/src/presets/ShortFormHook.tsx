import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
import {PresetProps, Scene, Word} from '../core/types';
import {clamp, easeOut} from '../core/helpers';

/** PRESET short-form-hook — dọc 9:16 cho TikTok/Reels/Shorts.
 * - Phụ đề từng CỤM 2–4 từ, đặt ở giữa vùng an toàn (≈ 45% chiều cao; né 230px trên / 420px dưới / 150px phải).
 * - Cắt khung/zoom mỗi `cutEvery` giây (mặc định 2,5): luân phiên punch-in 1,14 ↔ 1,0 và đổi điểm tựa.
 * - Hook: dòng chữ ngắn ở đầu (3 giây đầu của cảnh), nên chứa lợi ích/câu hỏi.
 * visual: {bg?:'images/a.jpg' | 'video:broll/a.mp4' | 'grad:0'(0–3), hook?:'…', chunk?:3 (2–4), cutEvery?:2.5, tone?:'#FFE600'} */
const FONT = "'Be Vietnam Pro', sans-serif";
const GRADS = ['linear-gradient(160deg,#7C3AED,#EC4899 60%,#F59E0B)', 'linear-gradient(160deg,#0EA5E9,#6366F1 60%,#111827)', 'linear-gradient(160deg,#10B981,#0EA5E9)', 'linear-gradient(160deg,#F97316,#E11D48 70%,#4C1D95)'];
const ORIG = ['50% 40%', '30% 55%', '70% 45%', '50% 60%'];

export function chunkWords(words: Word[], n: number): Word[][] {
  const out: Word[][] = []; let cur: Word[] = [];
  words.forEach((x) => { cur.push(x); if (cur.length >= n || /[.!?,;:]$/.test(x.w)) { out.push(cur); cur = []; } });
  if (cur.length) { if (out.length && cur.length === 1 && out[out.length - 1].length < 4 && !/[.!?]$/.test(out[out.length - 1].slice(-1)[0].w)) out[out.length - 1].push(cur[0]); else out.push(cur); }
  return out;
}

const Scn: React.FC<PresetProps> = ({scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const cut = v.cutEvery ?? 2.5; const seg = Math.floor(t / cut); const lt = (t % cut) / cut;
  const scale = (seg % 2 === 0 ? 1.0 : 1.14) + 0.05 * lt; const origin = ORIG[seg % ORIG.length];
  const bg: string = v.bg || `grad:${seg % 4}`; const tone = v.tone || '#FFE600';
  const chunks = chunkWords(sc.words, Math.min(4, Math.max(2, v.chunk ?? 3)));
  let ci = chunks.findIndex((c) => t <= c[c.length - 1].e + 0.12); if (ci < 0) ci = chunks.length - 1;
  const chunk = chunks[ci]; const show = chunk && t >= chunk[0].s - 0.15 && t <= chunk[chunk.length - 1].e + 0.35;
  const k = chunk ? easeOut((t - chunk[0].s) / 0.12) : 1; const midY = (safe.top + (h - safe.bottom)) / 2;
  const bgNode = bg.startsWith('video:') ? <OffthreadVideo src={staticFile(bg.slice(6))} muted style={{width: w, height: h, objectFit: 'cover'}} />
    : bg.startsWith('grad:') ? <div style={{width: w, height: h, background: GRADS[Number(bg.slice(5)) % 4]}} /> : <Img src={staticFile(bg)} style={{width: w, height: h, objectFit: 'cover'}} />;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: origin}}>{bgNode}</div>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 65%,rgba(0,0,0,.35))'}} />
      {v.hook && t < 3 && <div style={{position: 'absolute', left: safe.left, right: safe.right, top: safe.top + 10, display: 'flex', justifyContent: 'center', opacity: easeOut(t / 0.25) * (t > 2.7 ? clamp((3 - t) / 0.3) : 1)}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 58, color: '#111', background: tone, borderRadius: 20, padding: '14px 30px', textAlign: 'center', transform: `rotate(-2deg) scale(${0.9 + 0.1 * easeOut(t / 0.25)})`}}>{v.hook}</div></div>}
      {show && <div style={{position: 'absolute', left: safe.left, width: w - safe.left - safe.right, top: midY - 160, height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.82 + 0.18 * k})`}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 112, lineHeight: 1.1, textAlign: 'center', textTransform: 'uppercase', color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,.55)', letterSpacing: -1}}>
          {chunk.map((x, i) => <span key={i} style={{color: t >= x.s - 0.02 && t <= x.e + 0.05 ? tone : '#fff'}}>{x.w.replace(/[.,;:]+$/, '')}{i < chunk.length - 1 ? ' ' : ''}</span>)}</div></div>}
    </AbsoluteFill>);
};
const sfx = (sc: Scene) => [{t: 0, name: 'whoosh', vol: 0.3}, ...(sc.visual?.hook ? [{t: 0.05, name: 'pop', vol: 0.4}] : [])];
export const ShortFormHook = {Scene: Scn, font: FONT, sfx, ownSubtitles: true};
