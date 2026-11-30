import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PresetProps, Scene} from '../core/types';
import {contentBottom} from '../core/layout';
import {clamp, ease, easeOut, revealTimes} from '../core/helpers';

/** PRESET vox-explainer — phân tích tin tức/địa lý/lịch sử: collage ảnh, highlight bản đồ, mũi tên chỉ dẫn, số liệu nổi bật.
 * visual.kind:
 *  'collage' {title?, photos:[{src,x,y,w,rot?,caption?,key?}]}     x,y = tâm (% khung), w = % bề rộng khung
 *  'map'     {title?, image, imageRatio?, highlights:[{shape:'circle'|'rect',x,y,w,h,label?,key?}], arrows:[{from:[x,y],to:[x,y],label?,key?}]}  (toạ độ 0–1 trên ảnh)
 *  'stat'    {image?, value:'3,2 triệu', label, sub?}                -> số liệu khổng lồ gạch nền vàng */
const PAPER = '#F3EDE0', INK = '#161616', RED = '#E5322D', YEL = '#FFD23F', MUT = '#5A5448';
const HEAD = "'Playfair Display', 'Be Vietnam Pro', serif", BODY = "'Be Vietnam Pro', sans-serif";

const Title: React.FC<{v: any; t: number; x: number; y: number; wd: number; port: boolean}> = ({v, t, x, y, wd, port}) => v.title ? (
  <div style={{position: 'absolute', left: x, top: y, width: wd, fontFamily: HEAD, fontWeight: 700, fontSize: port ? 70 : 76, color: INK, lineHeight: 1.1, opacity: easeOut(t / 0.4), transform: `translateY(${(1 - easeOut(t / 0.4)) * 20}px)`}}>
    <span style={{background: `linear-gradient(transparent 62%, ${YEL} 62%)`, padding: '0 6px'}}>{v.title}</span>
  </div>) : null;

const Scn: React.FC<PresetProps> = ({scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const port = aspect === '9:16'; const kind = v.kind || 'collage';
  const cb = contentBottom(aspect, h, true), x0 = safe.left, cw = w - safe.left - safe.right, y0 = safe.top, ch = cb - y0;
  const titleH = v.title ? (port ? 120 : 110) : 0; let body: React.ReactNode = null;

  if (kind === 'collage') {
    const ph = v.photos || []; const rt = revealTimes(sc, ph.length, ph.map((p: any) => p.key));
    body = ph.map((p: any, i: number) => {
      const k = easeOut((t - rt[i]) / 0.5); const wd = (p.w / 100) * w; const rot = (p.rot ?? (i % 2 ? 3 : -3)) + (1 - k) * (i % 2 ? 12 : -12);
      const kb = 1 + 0.06 * clamp((t - rt[i]) / sc.dur);
      return (
        <div key={i} style={{position: 'absolute', left: (p.x / 100) * w - wd / 2, top: (p.y / 100) * h - wd * 0.375, width: wd, background: '#fff', padding: '14px 14px 18px', boxShadow: '0 14px 34px rgba(0,0,0,.28)', transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * k})`, opacity: k}}>
          <div style={{width: '100%', height: wd * 0.65, overflow: 'hidden'}}><Img src={staticFile(p.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`}} /></div>
          {p.caption && <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 28, color: INK, marginTop: 10, textAlign: 'center'}}>{p.caption}</div>}
        </div>);
    });
  } else if (kind === 'map') {
    const ratio = v.imageRatio || 1.6; const aw = Math.min(cw, (ch - titleH) * ratio), ah = aw / ratio; const ax = x0 + (cw - aw) / 2, ay = y0 + titleH + (ch - titleH - ah) / 2;
    const hl = v.highlights || [], ar = v.arrows || []; const hrt = revealTimes(sc, hl.length + ar.length, [...hl, ...ar].map((q: any) => q.key));
    const kk = 1 + 0.04 * (t / sc.dur);
    body = (
      <div style={{position: 'absolute', left: ax, top: ay, width: aw, height: ah, overflow: 'hidden', border: `6px solid ${INK}`, boxShadow: '0 14px 34px rgba(0,0,0,.25)', background: '#fff'}}>
        <Img src={staticFile(v.image)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kk})`}} />
        <svg width={aw} height={ah} viewBox={`0 0 ${aw} ${ah}`} style={{position: 'absolute', inset: 0}}>
          <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={RED} /></marker></defs>
          {hl.map((q: any, i: number) => { const k = ease((t - hrt[i]) / 0.5); const pulse = 1 + 0.05 * Math.sin(t * 4); const cx = q.x * aw, cy = q.y * ah;
            const sh = q.shape === 'rect' ? <rect x={cx - (q.w * aw) / 2} y={cy - (q.h * ah) / 2} width={q.w * aw} height={q.h * ah} rx={14} /> : <ellipse cx={cx} cy={cy} rx={(q.w * aw) / 2 * pulse} ry={(q.h * ah) / 2 * pulse} />;
            return <g key={i} opacity={k}><g fill={YEL} fillOpacity={0.45} stroke={RED} strokeWidth={6}>{sh}</g>
              {q.label && <g transform={`translate(${cx} ${cy - (q.h * ah) / 2 - 14})`}><rect x={-(q.label.length * 11 + 20)} y={-44} width={q.label.length * 22 + 40} height={52} rx={8} fill={INK} /><text textAnchor="middle" y={-8} fill="#fff" fontFamily={BODY} fontWeight={700} fontSize={30}>{q.label}</text></g>}</g>; })}
          {ar.map((q: any, i: number) => { const k = ease((t - hrt[hl.length + i]) / 0.7); const [a, b] = [q.from, q.to]; const mx = (a[0] + b[0]) / 2 * aw, my = ((a[1] + b[1]) / 2 - 0.08) * ah;
            return <g key={i}><path d={`M${a[0] * aw} ${a[1] * ah} Q${mx} ${my} ${b[0] * aw} ${b[1] * ah}`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" markerEnd="url(#ah)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
              {q.label && k > 0.6 && <text x={mx} y={my - 14} textAnchor="middle" fill={INK} fontFamily={BODY} fontWeight={800} fontSize={32} stroke="#fff" strokeWidth={8} paintOrder="stroke">{q.label}</text>}</g>; })}
        </svg>
      </div>);
  } else if (kind === 'stat') {
    const k = easeOut((t - 0.2) / 0.6);
    body = (<>
      {v.image && <Img src={staticFile(v.image)} style={{position: 'absolute', inset: 0, width: w, height: h, objectFit: 'cover', opacity: 0.28, transform: `scale(${1 + 0.05 * (t / sc.dur)})`}} />}
      <div style={{position: 'absolute', left: x0, width: cw, top: y0, height: ch, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 18}}>
        <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: port ? 150 : 200, lineHeight: 1.05, color: INK, transform: `scale(${0.8 + 0.2 * k})`, opacity: k}}><span style={{background: `linear-gradient(transparent 58%, ${YEL} 58%)`, padding: '0 14px'}}>{v.value}</span></div>
        <div style={{fontFamily: BODY, fontWeight: 700, fontSize: port ? 54 : 56, color: RED, opacity: k}}>{v.label}</div>
        {v.sub && <div style={{fontFamily: BODY, fontSize: 38, color: MUT, opacity: k}}>{v.sub}</div>}
      </div></>);
  }
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <svg width={w} height={h} style={{position: 'absolute', opacity: 0.35}}><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" /><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .35  0 0 0 0 .25  0 0 0 .18 0" /></filter><rect width={w} height={h} filter="url(#g)" /></svg>
      <Title v={v} t={t} x={x0} y={y0} wd={cw} port={port} />{body}
    </AbsoluteFill>);
};
const sfx = (sc: Scene) => { const v = sc.visual || {}; const o: any[] = [{t: 0.05, name: 'whoosh', vol: 0.22}];
  if (v.kind === 'stat') o.push({t: 0.2, name: 'ding', vol: 0.3});
  if (v.kind === 'map') revealTimes(sc, (v.highlights || []).length + (v.arrows || []).length).forEach((x) => o.push({t: x, name: 'pop', vol: 0.3}));
  if (v.kind === 'collage') revealTimes(sc, (v.photos || []).length).forEach((x) => o.push({t: x, name: 'pop', vol: 0.3})); return o; };
export const VoxExplainer = {Scene: Scn, font: BODY, sfx, subStyle: {color: '#fff', hi: YEL, bg: 'rgba(22,22,22,.8)'}};
