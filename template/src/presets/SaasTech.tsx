import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PresetProps, Scene} from '../core/types';
import {Icon} from '../core/Icon';
import {contentBottom} from '../core/layout';
import {clamp, ease, easeOut, revealTimes} from '../core/helpers';
import {Cam, Focus} from '../core/Cam';

/** PRESET saas-tech — công nghệ/infographic hiện đại: nền tối gradient, thẻ kính, chuyển động UI mượt, zoom camera, SFX whoosh/pop/click.
 * visual.kind:
 *  'hero'     {title, sub?, badge?, icon?}
 *  'features' {title?, cards:[{icon,title,text,key?}], focus?:{card:i}}    -> thẻ pop lần lượt, camera zoom vào thẻ focus
 *  'stat'     {label, value:number, prefix?, suffix?, bars?:[number], sub?} -> số đếm lên + biểu đồ cột
 *  'ui'       {title?, rows:[{icon,text}], button:str, cursor?:{at}}        -> cửa sổ app, con trỏ di chuyển tới nút, click, zoom
 * camera chung: visual.camera = {from:{x,y,z}, to:{x,y,z}} (x,y 0-1 tâm; z=1 là không zoom) */
const FONT = "'Be Vietnam Pro', sans-serif";
const BG = 'radial-gradient(1200px 800px at 20% 10%, #1E2A5A 0%, #0B1020 55%, #070A14 100%)';
const CY = '#22D3EE', VI = '#A78BFA', TXT = '#F8FAFC', MUT = '#94A3B8';

const Glass: React.FC<{style?: React.CSSProperties; children?: any}> = ({style, children}) => (
  <div style={{background: 'linear-gradient(180deg, rgba(255,255,255,.10), rgba(255,255,255,.04))', border: '1.5px solid rgba(255,255,255,.18)', borderRadius: 28, boxShadow: '0 20px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.15)', backdropFilter: 'blur(8px)', ...style}}>{children}</div>
);

const Scn: React.FC<PresetProps> = ({scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const port = aspect === '9:16'; const cb = contentBottom(aspect, h, true);
  const x0 = safe.left, cw = w - safe.left - safe.right, y0 = safe.top; const kind = v.kind || 'hero';
  let body: React.ReactNode = null; let focus: Focus | undefined;
  const fade = clamp(t / 0.25);

  if (kind === 'hero') {
    const k = easeOut(t / 0.7);
    body = (
      <div style={{position: 'absolute', left: x0, width: cw, top: y0, height: cb - y0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 28, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
        {v.badge && <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: CY, border: `2px solid ${CY}`, borderRadius: 999, padding: '8px 28px', letterSpacing: 2}}>{v.badge}</div>}
        {v.icon && <Icon name={v.icon} size={port ? 150 : 130} color={CY} stroke={1.6} />}
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: port ? 92 : 108, lineHeight: 1.08, color: TXT, backgroundImage: `linear-gradient(90deg, ${TXT}, ${CY} 60%, ${VI})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{v.title}</div>
        {v.sub && <div style={{fontFamily: FONT, fontWeight: 500, fontSize: port ? 46 : 46, color: MUT, maxWidth: cw * 0.85}}>{v.sub}</div>}
      </div>
    );
  } else if (kind === 'features') {
    const cards = v.cards || []; const rt = revealTimes(sc, cards.length, cards.map((c: any) => c.key));
    const cols = port ? 1 : Math.min(3, cards.length); const gap = 34;
    const titleH = v.title ? 140 : 0; const rows = Math.ceil(cards.length / cols);
    const cardW = (cw - gap * (cols - 1)) / cols; const cardH = Math.min(port ? 340 : 440, (cb - y0 - titleH - gap * (rows - 1)) / rows);
    const fi = v.focus?.card; 
    if (fi != null) { const col = fi % cols, row = Math.floor(fi / cols);
      focus = {x: (x0 + col * (cardW + gap) + cardW / 2) / w, y: (y0 + titleH + row * (cardH + gap) + cardH / 2) / h, z: 1.35, at: Math.max(rt[fi] + 0.5, sc.lead + sc.speech * 0.55), box: {x0: x0 + col * (cardW + gap) - 30, x1: x0 + col * (cardW + gap) + cardW + 30, y0: y0 + titleH + row * (cardH + gap) - 30, y1: y0 + titleH + row * (cardH + gap) + cardH + 30}}; }
    body = (<>
      {v.title && <div style={{position: 'absolute', left: x0, width: cw, top: y0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: port ? 72 : 76, color: TXT}}>{v.title}</div>}
      {cards.map((c: any, i: number) => { const k = easeOut((t - rt[i]) / 0.45); const col = i % cols, row = Math.floor(i / cols);
        const dim = focus && i !== fi ? 1 - 0.5 * ease((t - focus.at) / 0.8) : 1;
        return (
          <Glass key={i} style={{position: 'absolute', left: x0 + col * (cardW + gap), top: y0 + titleH + row * (cardH + gap), width: cardW, height: cardH, padding: 36, boxSizing: 'border-box', opacity: k * dim, transform: `translateY(${(1 - k) * 50}px) scale(${0.92 + 0.08 * k})`}}>
            <div style={{width: 96, height: 96, borderRadius: 24, background: `linear-gradient(135deg, ${CY}33, ${VI}33)`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 22}}><Icon name={c.icon} size={56} color={CY} /></div>
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 46, color: TXT, marginBottom: 10}}>{c.title}</div>
            <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 32, color: MUT, lineHeight: 1.35}}>{c.text}</div>
          </Glass>); })}
    </>);
  } else if (kind === 'stat') {
    const k = ease((t - sc.lead) / Math.max(1, sc.speech * 0.7)); const val = Math.round(v.value * k);
    const bars = v.bars || [30, 45, 38, 62, 80, 100]; const bw = (cw - 80) / bars.length;
    body = (
      <div style={{position: 'absolute', left: x0, width: cw, top: y0, height: cb - y0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 20}}>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 48, color: MUT, opacity: easeOut(t / 0.4)}}>{v.label}</div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: port ? 200 : 230, lineHeight: 1, color: TXT, backgroundImage: `linear-gradient(90deg, ${CY}, ${VI})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{v.prefix || ''}{val.toLocaleString('en-US')}{v.suffix || ''}</div>
        <svg width={cw - 80} height={port ? 260 : 220}>{bars.map((b: number, i: number) => { const bk = ease((t - sc.lead - i * 0.12) / 0.6); const bh = (b / 100) * (port ? 240 : 200) * bk; return <rect key={i} x={i * bw + 10} y={(port ? 250 : 210) - bh} width={bw - 20} height={bh} rx={10} fill={i === bars.length - 1 ? CY : 'rgba(255,255,255,.22)'} />; })}</svg>
        {v.sub && <div style={{fontFamily: FONT, fontSize: 38, color: MUT}}>{v.sub}</div>}
      </div>
    );
  } else if (kind === 'ui') {
    const rows = v.rows || []; const rt = revealTimes(sc, rows.length);
    const winW = port ? cw : cw * 0.78, winH = Math.min(cb - y0 - 20, port ? 900 : 720), wx = x0 + (cw - winW) / 2, wy = y0 + (cb - y0 - winH) / 2;
    const btnW = 360, btnH = 96, bx = wx + winW - btnW - 50, by = wy + winH - btnH - 50;
    const clickT = v.cursor?.at ?? sc.lead + sc.speech * 0.7;
    const kc = ease((t - (clickT - 1.1)) / 1.0); const cx = wx + winW * 0.2 + (bx + btnW * 0.6 - (wx + winW * 0.2)) * kc, cy = wy + winH * 0.55 + (by + btnH * 0.55 - (wy + winH * 0.55)) * kc;
    const press = t >= clickT && t < clickT + 0.25; const ripple = clamp((t - clickT) / 0.7);
    focus = {x: (bx + btnW / 2) / w, y: (by + btnH / 2) / h, z: 1.4, at: clickT - 1.0, box: {x0: wx - 30, x1: wx + winW + 30, y0: wy - 30, y1: wy + winH + 30}};
    body = (<>
      <Glass style={{position: 'absolute', left: wx, top: wy, width: winW, height: winH, overflow: 'hidden', borderRadius: 24, opacity: easeOut(t / 0.5), transform: `translateY(${(1 - easeOut(t / 0.5)) * 40}px)`}}>
        <div style={{height: 64, background: 'rgba(255,255,255,.08)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px'}}>{['#F87171', '#FBBF24', '#34D399'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}<div style={{marginLeft: 20, fontFamily: FONT, color: MUT, fontSize: 28}}>{v.title || 'App'}</div></div>
        <div style={{padding: '30px 40px', display: 'flex', flexDirection: 'column', gap: 20}}>
          {rows.map((r: any, i: number) => { const k = easeOut((t - rt[i]) / 0.4); return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, background: 'rgba(255,255,255,.07)', borderRadius: 18, padding: '18px 26px', opacity: k, transform: `translateX(${(1 - k) * -40}px)`}}>
              <Icon name={r.icon} size={44} color={CY} /><div style={{fontFamily: FONT, fontWeight: 600, fontSize: 38, color: TXT}}>{r.text}</div></div>); })}
        </div>
        <div style={{position: 'absolute', left: bx - wx, top: by - wy, width: btnW, height: btnH, borderRadius: 24, background: `linear-gradient(90deg, ${CY}, ${VI})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#0B1020', transform: `scale(${press ? 0.94 : 1})`}}>{v.button || 'Bắt đầu'}</div>
      </Glass>
      {t >= clickT && <div style={{position: 'absolute', left: bx + btnW * 0.6 - 80 * ripple * 2, top: by + btnH * 0.55 - 80 * ripple * 2, width: 160 * ripple * 2, height: 160 * ripple * 2, borderRadius: '50%', border: `4px solid ${CY}`, opacity: 1 - ripple}} />}
      <div style={{position: 'absolute', left: cx, top: cy, opacity: easeOut((t - 0.8) / 0.3)}}><Icon name="MousePointer2" size={64} color="#fff" stroke={2} style={{fill: '#0B1020'}} /></div>
    </>);
  }
  return (
    <AbsoluteFill style={{background: BG, opacity: fade}}>
      <svg width={w} height={h} style={{position: 'absolute', opacity: 0.08}}>{Array.from({length: Math.ceil(w / 90)}, (_, i) => <line key={i} x1={i * 90} x2={i * 90} y1={0} y2={h} stroke="#fff" />)}{Array.from({length: Math.ceil(h / 90)}, (_, i) => <line key={'h' + i} y1={i * 90} y2={i * 90} x1={0} x2={w} stroke="#fff" />)}</svg>
      <Cam v={v} t={t} dur={sc.dur} w={w} h={h} focus={focus}>{body}</Cam>
    </AbsoluteFill>
  );
};
/** SFX tự động khi meta.autoSfx=true: whoosh đầu cảnh, pop khi mỗi thẻ/dòng hiện, click khi bấm nút. */
const sfx = (sc: Scene) => {
  const v = sc.visual || {}; const out: {t: number; name: string; vol?: number}[] = [{t: 0, name: 'whoosh', vol: 0.35}];
  if (v.kind === 'features') revealTimes(sc, (v.cards || []).length, (v.cards || []).map((c: any) => c.key)).forEach((x) => out.push({t: x, name: 'pop', vol: 0.4}));
  if (v.kind === 'ui') { revealTimes(sc, (v.rows || []).length).forEach((x) => out.push({t: x, name: 'pop', vol: 0.3})); out.push({t: v.cursor?.at ?? sc.lead + sc.speech * 0.7, name: 'click', vol: 0.6}); }
  if (v.kind === 'stat') out.push({t: sc.lead, name: 'ding', vol: 0.25});
  return out;
};
export const SaasTech = {Scene: Scn, font: FONT, sfx, subStyle: {color: '#fff', hi: CY, bg: 'rgba(7,10,20,.72)'}};
