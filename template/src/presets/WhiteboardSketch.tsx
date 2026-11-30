import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PresetProps, Scene} from '../core/types';
import {contentBottom} from '../core/layout';
import {Icon} from '../core/Icon';
import {HAND} from '../core/fonts';
import {ease, easeOut, revealTimes} from '../core/helpers';

/** PRESET whiteboard-sketch — tóm tắt sách/đào tạo nội bộ: nền bảng trắng, nét bút lông vẽ dần theo mạch thoại.
 * visual.kind:
 *  'title'   {title, sub?}
 *  'mindmap' {center:{text,icon?}, nodes:[{text,icon?,color?,key?}]}      -> nút xếp quanh tâm, đường nối vẽ dần rồi chữ hiện
 *  'flow'    {title?, steps:[{text,icon?,color?,key?}]}                    -> chuỗi bước nối bằng mũi tên (ngang 16:9, dọc 9:16)
 * Mỗi nét "vẽ" bằng stroke-dashoffset (pathLength=1); nét hơi rung nhẹ để giống tay vẽ. */
const BOARD = '#FDFDFB', INK = '#1F2937', COLS = ['#2563EB', '#DC2626', '#16A34A', '#D97706', '#7C3AED', '#0891B2'];
const rnd = (n: number) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
const wob = (seed: number, a = 4) => (rnd(seed) - 0.5) * a;
const Stroke: React.FC<{d: string; p: number; c: string; sw?: number}> = ({d, p, c, sw = 6}) => <path d={d} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(p)} />;
const blob = (cx: number, cy: number, rx: number, ry: number, seed: number) => { const n = 24; const pts = Array.from({length: n + 3}, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3; return [cx + Math.cos(a) * (rx + wob(seed + i, 8)), cy + Math.sin(a) * (ry + wob(seed + i * 3, 8))]; });
  return 'M' + pts.map((p) => p.map((x) => x.toFixed(1)).join(' ')).join(' L'); };

const Scn: React.FC<PresetProps> = ({scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const port = aspect === '9:16'; const kind = v.kind || 'mindmap';
  const cb = contentBottom(aspect, h, true), x0 = safe.left, cw = w - safe.left - safe.right, y0 = safe.top, ch = cb - y0; const fs = port ? 54 : 56;
  let body: React.ReactNode = null;
  const label = (x: number, y: number, text: string, c: string, a: number, icon?: string, wd = 420) => (
    <div style={{position: 'absolute', left: x - wd / 2, top: y - 60, width: wd, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: HAND, fontSize: fs, color: c, textAlign: 'center', lineHeight: 1.05, opacity: ease(a)}}>{icon && <Icon name={icon} size={fs} color={c} stroke={2.2} />}<span>{text}</span></div>);

  if (kind === 'title') {
    const k = ease((t - 0.1) / 0.8);
    body = (<div style={{position: 'absolute', left: x0, width: cw, top: y0, height: ch, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
      <div style={{fontFamily: HAND, fontSize: port ? 120 : 140, color: INK, lineHeight: 1.05, opacity: k}}>{v.title}</div>
      <svg width={cw * 0.6} height={40}><Stroke d={`M0 20 Q${cw * 0.15} ${5 + wob(3, 10)} ${cw * 0.3} 20 T${cw * 0.6} 20`} p={(t - 0.8) / 0.7} c={COLS[1]} sw={8} /></svg>
      {v.sub && <div style={{fontFamily: HAND, fontSize: 60, color: '#4B5563', opacity: ease((t - 1.3) / 0.5)}}>{v.sub}</div>}</div>);
  } else if (kind === 'mindmap') {
    const nodes = v.nodes || []; const n = nodes.length; const rt = revealTimes(sc, n, nodes.map((q: any) => q.key)); const cx = x0 + cw / 2, cy = y0 + ch / 2;
    const rx = port ? cw * 0.32 : cw * 0.36, ry = ch * (port ? 0.36 : 0.36); const kc = ease((t - 0.1) / 0.6);
    body = (<>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
        <Stroke d={blob(cx, cy, 190, 80, 1)} p={(t - 0.1) / 0.7} c={INK} sw={7} />
        {nodes.map((q: any, i: number) => { const a = (-90 + (i * 360) / n) * (Math.PI / 180); const nx = cx + Math.cos(a) * rx, ny = cy + Math.sin(a) * ry; const sx = cx + Math.cos(a) * 190, sy = cy + Math.sin(a) * 82; const ex = cx + Math.cos(a) * (rx - 130), ey = cy + Math.sin(a) * (ry - 52); const c = q.color || COLS[i % COLS.length];
          const p = (t - rt[i]) / 0.6; const mx = (sx + ex) / 2 + wob(i + 5, 40), my = (sy + ey) / 2 + wob(i + 9, 40); const ang = Math.atan2(ey - my, ex - mx);
          return <g key={i}><Stroke d={`M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`} p={p} c={c} /><Stroke d={`M${ex - Math.cos(ang - 0.5) * 30} ${ey - Math.sin(ang - 0.5) * 30} L${ex} ${ey} L${ex - Math.cos(ang + 0.5) * 30} ${ey - Math.sin(ang + 0.5) * 30}`} p={(p - 0.7) / 0.3} c={c} />
            <Stroke d={blob(nx, ny, port ? 215 : 205, 62, i * 17)} p={(t - rt[i] - 0.4) / 0.6} c={c} sw={5} /></g>; })}
      </svg>
      {label(cx, cy, v.center.text, INK, kc, v.center.icon, 340)}
      {nodes.map((q: any, i: number) => { const a = (-90 + (i * 360) / n) * (Math.PI / 180); return <React.Fragment key={i}>{label(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, q.text, q.color || COLS[i % COLS.length], (t - rt[i] - 0.5) / 0.4, q.icon, port ? 400 : 390)}</React.Fragment>; })}</>);
  } else if (kind === 'flow') {
    const st = v.steps || []; const n = st.length; const rt = revealTimes(sc, n, st.map((q: any) => q.key)); const th = v.title ? 120 : 0;
    const pos = st.map((_: any, i: number) => port ? [x0 + cw / 2, y0 + th + (ch - th) * ((i + 0.5) / n)] : [x0 + cw * ((i + 0.5) / n), y0 + th + (ch - th) / 2 + (i % 2 ? 90 : -60)]);
    body = (<>
      {v.title && <div style={{position: 'absolute', left: x0, width: cw, top: y0, textAlign: 'center', fontFamily: HAND, fontSize: 84, color: INK, opacity: ease(t / 0.5)}}>{v.title}</div>}
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>{st.map((q: any, i: number) => { const c = q.color || COLS[i % COLS.length]; const [px, py] = pos[i];
        const arrow = i < n - 1 ? (() => { const [qx, qy] = pos[i + 1]; const ang = Math.atan2(qy - py, qx - px); const sx = px + Math.cos(ang) * (port ? 95 : 190), sy = py + Math.sin(ang) * (port ? 95 : 90), ex = qx - Math.cos(ang) * (port ? 95 : 190), ey = qy - Math.sin(ang) * (port ? 95 : 90);
          return <><Stroke d={`M${sx} ${sy} Q${(sx + ex) / 2 + wob(i, 20)} ${(sy + ey) / 2 + wob(i + 4, 20)} ${ex} ${ey}`} p={(t - rt[i + 1] + 0.5) / 0.5} c={INK} /><Stroke d={`M${ex - Math.cos(ang - 0.5) * 28} ${ey - Math.sin(ang - 0.5) * 28} L${ex} ${ey} L${ex - Math.cos(ang + 0.5) * 28} ${ey - Math.sin(ang + 0.5) * 28}`} p={(t - rt[i + 1] + 0.1) / 0.25} c={INK} /></>; })() : null;
        return <g key={i}><Stroke d={blob(px, py, port ? 220 : 180, 70, i * 11)} p={(t - rt[i]) / 0.5} c={c} sw={6} />{arrow}</g>; })}</svg>
      {st.map((q: any, i: number) => <React.Fragment key={i}>{label(pos[i][0], pos[i][1], q.text, q.color || COLS[i % COLS.length], (t - rt[i] - 0.25) / 0.4, q.icon, port ? 420 : 340)}</React.Fragment>)}</>);
  }
  return (<AbsoluteFill style={{background: BOARD}}>
    <div style={{position: 'absolute', inset: 22, border: '10px solid #CBD5E1', borderRadius: 18, background: 'linear-gradient(135deg, rgba(255,255,255,.9), rgba(241,245,249,.6))'}} />
    {body}</AbsoluteFill>);
};
const sfx = (sc: Scene) => { const v = sc.visual || {}; const n = (v.nodes || v.steps || []).length; return revealTimes(sc, n).map((x) => ({t: x, name: 'scribble', vol: 0.3})); };
export const WhiteboardSketch = {Scene: Scn, font: HAND, sfx, subStyle: {color: '#fff', hi: '#FDE047', bg: 'rgba(31,41,55,.85)'}};
