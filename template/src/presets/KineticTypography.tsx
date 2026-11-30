import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {PresetProps, Scene} from '../core/types';
import {easeOut} from '../core/helpers';

/** PRESET kinetic-typography — trích dẫn/trailer/recap: chữ động theo từng từ, nhấp nháy theo nhịp (meta.bpm), tương phản cao, cắt nhanh.
 * visual: {emphasis?:['từ khoá'], accent?:'#hex', pair?:0-3 (cặp màu nền/chữ bắt đầu), layout?:'stack'|'center', maxWords?:3}
 * Phụ đề mặc định tắt (chữ chính là hình). meta.bpm (mặc định 120) điều khiển nhịp; meta.music = file nhạc trong public/. */
const FONT = "'Be Vietnam Pro', sans-serif";
const PAIRS: [string, string][] = [['#0A0A0A', '#FFFFFF'], ['#FACC15', '#0A0A0A'], ['#FFFFFF', '#0A0A0A'], ['#E11D48', '#FFFFFF']];
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

const Scn: React.FC<PresetProps> = ({meta, scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const {fps} = useVideoConfig(); const port = aspect === '9:16';
  const bpm = v.bpm || meta?.bpm || 120; const beat = 60 / bpm; const maxW = v.maxWords ?? 3;
  const emph = (v.emphasis || []).map(norm);
  const words = sc.words; let cur = -1; words.forEach((x, i) => { if (t >= x.s - 0.02) cur = i; });
  const isEm = (i: number) => words[i] && emph.includes(norm(words[i].w));
  // cặp màu đổi tại mỗi từ nhấn và mỗi 4 nhịp
  let pair = v.pair ?? 0; words.forEach((_, i) => { if (i <= cur && isEm(i)) pair++; }); pair += Math.floor(Math.max(0, t - sc.lead) / (beat * 4));
  const [bg, fg] = PAIRS[((pair % 4) + 4) % 4]; const accent = v.accent || (bg === '#FACC15' ? '#E11D48' : '#FACC15');
  const ph = (t % beat) / beat; const pulse = 1 + 0.035 * Math.pow(1 - ph, 3); // nhịp: phình nhẹ rồi co
  const flash = ph < 0.08 ? 0.12 * (1 - ph / 0.08) : 0;
  const shown = cur < 0 ? [] : words.slice(Math.max(0, cur - maxW + 1), cur + 1).map((x, j, a) => ({x, i: Math.max(0, cur - maxW + 1) + j, last: j === a.length - 1}));
  const cw = w - safe.left - safe.right; const baseSize = port ? 150 : 190;
  return (
    <AbsoluteFill style={{background: bg}}>
      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />
      <div style={{position: 'absolute', left: safe.left, width: cw, top: safe.top, bottom: safe.bottom, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, transform: `scale(${pulse})`}}>
        {shown.map(({x, i, last}) => {
          const k = easeOut((t - x.s) / 0.14); const em = isEm(i); const size = Math.min(baseSize * (em ? 1.18 : 1), (cw / Math.max(3, x.w.length)) * 1.55);
          return <div key={i} style={{fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', letterSpacing: -2, color: em ? accent : fg, opacity: last ? 1 : 0.28, transform: last ? `scale(${1.55 - 0.55 * k}) rotate(${(1 - k) * (i % 2 ? 4 : -4)}deg)` : 'none', textAlign: 'center'}}>{x.w.replace(/[.,;:!?]+$/, '')}</div>;
        })}
      </div>
      <div style={{position: 'absolute', left: safe.left, right: safe.right, bottom: safe.bottom - 20, height: 8, background: fg, opacity: 0.18}}><div style={{width: `${100 * Math.min(1, t / sc.dur)}%`, height: '100%', background: accent}} /></div>
    </AbsoluteFill>);
};
const sfx = (sc: Scene) => { const emph = (sc.visual?.emphasis || []).map(norm); const o: any[] = [{t: 0, name: 'whoosh', vol: 0.3}];
  sc.words.forEach((x) => { if (emph.includes(norm(x.w))) o.push({t: x.s, name: 'pop', vol: 0.5}); }); return o; };
export const KineticTypography = {Scene: Scn, font: FONT, sfx, ownSubtitles: true};
