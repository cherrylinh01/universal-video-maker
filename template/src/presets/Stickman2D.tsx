import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PresetProps, Scene} from '../core/types';
import {Icon} from '../core/Icon';
import {contentBottom} from '../core/layout';
import {clamp, ease, easeOut, isSpeaking, revealTimes} from '../core/helpers';

/** PRESET stickman-2d — người que SVG, bộ tư thế dùng lại nhiều lần.
 * visual: {bg:'plain'|'grid'|'board', title?, boardLines?:[str],
 *   actors:[{who, x(% ngang), pose:'stand'|{at:s,pose}[], color?, accessory?:'none'|'cap'|'glasses'|'hair'|'tie', flip?, scale?, bubble?}],
 *   items:[{icon:'Lightbulb', x(%), y(%), size?, label?, at?(giây)|key?(từ khoá)}] }
 * Người đang nói = scene.speaker (khớp actor.who) -> nhép miệng theo mốc từ. */
const FONT = "'Be Vietnam Pro', sans-serif";
type Pose = {lS: number; lE: number; rS: number; rE: number; lH: number; lK: number; rH: number; rK: number; lean: number; tilt: number; mood: number};
const base: Pose = {lS: -12, lE: 6, rS: 12, rE: -6, lH: -5, lK: 0, rH: 5, rK: 0, lean: 0, tilt: 0, mood: 1};
/** Góc (độ) đo từ hướng thẳng xuống, dương = quay sang phải màn hình. E = góc gập khuỷu/gối tương đối. mood: 1 cười, 0 thường, -1 buồn. */
export const POSES: Record<string, Pose> = {
  stand: base,
  wave: {...base, rS: 150, rE: 0, mood: 1},
  point: {...base, rS: 98, rE: 0},
  pointup: {...base, rS: 165, rE: 0},
  think: {...base, rS: 35, rE: 140, tilt: 6, mood: 0},
  shrug: {...base, lS: -50, lE: -70, rS: 50, rE: 70, mood: 0},
  happy: {...base, lS: -150, lE: 0, rS: 150, rE: 0, mood: 1},
  sad: {...base, lS: -6, rS: 6, lean: 4, tilt: 14, mood: -1},
  explain: {...base, lS: -70, lE: -40, rS: 70, rE: 40, mood: 1},
  walk: {...base},
  sit: {...base, lH: -80, lK: 85, rH: 80, rK: -85, mood: 1},
};
const mix = (a: Pose, b: Pose, k: number): Pose => Object.fromEntries(Object.keys(a).map((n) => [n, (a as any)[n] + ((b as any)[n] - (a as any)[n]) * k])) as any;
function poseAt(spec: any, t: number): Pose {
  const keys: {at: number; pose: string}[] = typeof spec === 'string' || !spec ? [{at: 0, pose: spec || 'stand'}] : spec;
  let i = 0; keys.forEach((k, j) => { if (t >= k.at) i = j; });
  const cur = POSES[keys[i].pose] || base, prev = i > 0 ? POSES[keys[i - 1].pose] || base : base;
  return i === 0 && keys[0].at === 0 ? cur : mix(prev, cur, ease((t - keys[i].at) / 0.35));
}
const pt = (x: number, y: number, len: number, deg: number) => [x + len * Math.sin((deg * Math.PI) / 180), y + len * Math.cos((deg * Math.PI) / 180)];

const Stick: React.FC<{p: Pose; color: string; acc: string; talking: boolean; t: number; flip?: boolean; walking?: boolean}> = ({p, color, acc, talking, t, flip, walking}) => {
  const sw = walking ? Math.sin(t * 9) * 28 : 0, bob = walking ? Math.abs(Math.sin(t * 9)) * -5 : 0;
  const sx = 100, sy = 130, hx = 100, hy = 235;
  const lA = pt(sx, sy, 62, p.lS), lB = pt(lA[0], lA[1], 56, p.lS + p.lE);
  const rA = pt(sx, sy, 62, p.rS), rB = pt(rA[0], rA[1], 56, p.rS + p.rE);
  const lK = pt(hx, hy, 72, p.lH - sw), lF = pt(lK[0], lK[1], 72, p.lH - sw + p.lK);
  const rK = pt(hx, hy, 72, p.rH + sw), rF = pt(rK[0], rK[1], 72, p.rH + sw + p.rK);
  const blink = (t % 3.4) < 0.12; const mo = talking ? 3 + Math.abs(Math.sin(t * 15)) * 9 : 0;
  const mouth = talking ? <ellipse cx={100} cy={88} rx={9} ry={mo / 2 + 1.5} fill="#7F1D1D" stroke="none" />
    : <path d={p.mood > 0.3 ? 'M88 82 Q100 96 112 82' : p.mood < -0.3 ? 'M89 90 Q100 80 111 90' : 'M90 86 L110 86'} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />;
  return (
    <g transform={`translate(0 ${bob}) rotate(${p.lean} 100 235) ${flip ? 'translate(200 0) scale(-1 1)' : ''}`} stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${sx} ${sy} L${hx} ${hy}`} />
      <path d={`M${sx} ${sy} L${lA[0]} ${lA[1]} L${lB[0]} ${lB[1]}`} /><path d={`M${sx} ${sy} L${rA[0]} ${rA[1]} L${rB[0]} ${rB[1]}`} />
      <path d={`M${hx} ${hy} L${lK[0]} ${lK[1]} L${lF[0]} ${lF[1]}`} /><path d={`M${hx} ${hy} L${rK[0]} ${rK[1]} L${rF[0]} ${rF[1]}`} />
      <g transform={`rotate(${p.tilt} 100 118)`}>
        <circle cx={100} cy={78} r={40} fill="#fff" />
        {blink ? <><path d="M80 68 h12 M108 68 h12" strokeWidth={5} /></> : <><circle cx={86} cy={68} r={4.5} fill={color} stroke="none" /><circle cx={114} cy={68} r={4.5} fill={color} stroke="none" /></>}
        {mouth}
        {acc === 'cap' && <path d="M62 62 Q100 24 138 62 Z M132 60 L160 66" fill={color} strokeWidth={6} />}
        {acc === 'hair' && <path d="M62 66 Q64 30 100 32 Q138 30 138 66 Q120 48 100 50 Q82 48 62 66" fill={color} strokeWidth={5} />}
        {acc === 'glasses' && <><circle cx={86} cy={68} r={13} strokeWidth={4} /><circle cx={114} cy={68} r={13} strokeWidth={4} /><path d="M99 68 h2" strokeWidth={4} /></>}
      </g>
      {acc === 'tie' && <path d="M100 124 L92 150 L100 190 L108 150 Z" fill="#DC2626" stroke="#DC2626" strokeWidth={3} />}
    </g>
  );
};

const Scn: React.FC<PresetProps> = ({scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const port = aspect === '9:16'; const cb = contentBottom(aspect, h, true);
  const bg = v.bg || 'plain', bg0 = bg;
  const actors = v.actors || [{who: sc.speaker || 'A', x: 50, pose: 'stand'}];
  const speaking = isSpeaking(sc, t); const items = v.items || [];
  const irt = revealTimes(sc, items.length, items.map((i: any) => i.key));
  const groundY = cb - 30;
  /* chiều cao người que = 385 đơn vị SVG (đầu→bàn chân). Co theo khoảng trống giữa tiêu đề/bong bóng và mặt đất để không đè tiêu đề/phụ đề. */
  const hasBubble = actors.some((a: any) => a.bubble);
  const topLimit = safe.top + (v.title ? 120 : 0) + (hasBubble ? 230 : 0) + (bg0 === 'board' ? (port ? 560 : 360) : 0);
  const sBase = Math.min(port ? 2.2 : 2.3, (groundY - topLimit) / 385) * (actors.length > 2 ? 0.85 : 1);
  return (
    <AbsoluteFill style={{background: '#FAFAF7'}}>
      {bg === 'grid' && <svg width={w} height={h} style={{position: 'absolute'}}>{Array.from({length: Math.ceil(w / 80)}, (_, i) => <line key={'a' + i} x1={i * 80} x2={i * 80} y1={0} y2={h} stroke="#E7E5E4" strokeWidth={2} />)}{Array.from({length: Math.ceil(h / 80)}, (_, i) => <line key={'b' + i} y1={i * 80} y2={i * 80} x1={0} x2={w} stroke="#E7E5E4" strokeWidth={2} />)}</svg>}
      <div style={{position: 'absolute', left: safe.left, width: w - safe.left - safe.right, top: groundY, height: 4, background: '#1C1917', borderRadius: 2, opacity: 0.85}} />
      {v.title && <div style={{position: 'absolute', left: safe.left, width: w - safe.left - safe.right, top: safe.top, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: port ? 68 : 72, color: '#1C1917', opacity: easeOut(t / 0.4)}}>{v.title}</div>}
      {bg === 'board' && (
        <div style={{position: 'absolute', left: safe.left + 40, top: safe.top + 110, width: w - safe.left - safe.right - 80, height: port ? 520 : 330, background: '#fff', border: '8px solid #1C1917', borderRadius: 16, padding: 36, fontFamily: FONT, fontSize: port ? 44 : 46, color: '#1C1917', fontWeight: 500, lineHeight: 1.45}}>
          {(v.boardLines || []).map((l: string, i: number) => { const k = easeOut((t - revealTimes(sc, (v.boardLines || []).length)[i]) / 0.4); return <div key={i} style={{opacity: k}}>{l}</div>; })}
        </div>
      )}
      {items.map((it: any, i: number) => { const k = easeOut((t - (it.at ?? irt[i])) / 0.4); const sz = it.size || 130;
        return (
          <div key={i} style={{position: 'absolute', left: `${it.x}%`, top: `${it.y}%`, transform: `translate(-50%,-50%) scale(${0.4 + 0.6 * k})`, opacity: k, textAlign: 'center', fontFamily: FONT, color: '#1C1917'}}>
            <Icon name={it.icon} size={sz} color={it.color || '#1D4ED8'} stroke={2} />
            {it.label && <div style={{fontSize: 40, fontWeight: 700, marginTop: 8}}>{it.label}</div>}
          </div>
        ); })}
      {actors.map((a: any, i: number) => {
        const sc2 = (a.scale || 1) * sBase; const wpx = 200 * sc2, hpx = 385 * sc2;
        const cx = (a.x / 100) * w; const walking = a.pose === 'walk';
        const talking = speaking && sc.speaker === a.who;
        const enter = easeOut(clamp(t / 0.5)); const px = walking ? cx + Math.sin(t * 0.8) * 30 : cx;
        return (
          <div key={i}>
            <svg width={wpx} height={hpx} viewBox="0 0 200 385" style={{position: 'absolute', left: px - wpx / 2, top: groundY - hpx + 4 + (1 - enter) * 40, opacity: enter, overflow: 'visible'}}>
              <Stick p={poseAt(a.pose, t)} color={a.color || '#1C1917'} acc={a.accessory || 'none'} talking={talking} t={t} flip={a.flip} walking={walking} />
            </svg>
            {a.name && <div style={{position: 'absolute', left: px - 150, width: 300, top: groundY + 14, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: a.color || '#1C1917'}}>{a.name}</div>}
            {a.bubble && (() => { const bk = easeOut((t - (a.bubbleAt ?? 0.4)) / 0.3); const bw = Math.min(560, w - safe.left - safe.right - 40);
              /* bong bóng neo đáy cao hơn đỉnh đầu 70px (tay giơ cao không chạm bong bóng) nên không bao giờ che mặt */
              const bottom = h - (groundY - hpx + 0.1 * hpx - 70); // đỉnh đầu ≈ 38/385 chiều cao
              const left = Math.min(Math.max(px - bw / 2, safe.left), w - safe.right - bw);
              return <div style={{position: 'absolute', left, bottom, width: bw, background: '#fff', border: '5px solid #1C1917', borderRadius: 28, padding: '16px 24px', fontFamily: FONT, fontSize: 40, fontWeight: 600, textAlign: 'center', color: '#1C1917', opacity: bk, transform: `scale(${0.8 + 0.2 * bk})`}}>{a.bubble}</div>; })()}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
export const Stickman2D = {Scene: Scn, font: FONT, subStyle: {color: '#fff', hi: '#FDE047', bg: 'rgba(28,25,23,.8)'}};
