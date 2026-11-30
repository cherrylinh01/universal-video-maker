import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PresetProps, Scene} from '../core/types';
import {contentBottom} from '../core/layout';
import {Icon} from '../core/Icon';
import {clamp, ease, easeOut, revealTimes} from '../core/helpers';

/** PRESET data-storytelling — số liệu/so sánh: biểu đồ chạy động, bộ đếm tăng dần, thẻ đối đầu.
 * visual.kind:
 *  'bars'    {title, unit?, items:[{label,value,color?}], sort?:true}
 *  'line'    {title, unit?, xLabels:[…], series:[{name,color?,points:[…]}]}
 *  'counter' {title?, items:[{label,value,prefix?,suffix?,icon?,color?}]}   (1–3 số)
 *  'versus'  {title?, left:{name,icon?,color?}, right:{…}, rows:[{label,l,r,unit?,lowerBetter?}]}   -> bên thắng mỗi hàng được tô, kết bằng người chiến thắng */
const BG = '#F8FAFC', INK = '#0F172A', MUT = '#64748B', GRID = '#E2E8F0', CARD = '#FFFFFF';
const COL = ['#2563EB', '#F97316', '#0D9488', '#DB2777', '#7C3AED'];
const FONT = "'Be Vietnam Pro', sans-serif"; const NUM: React.CSSProperties = {fontVariantNumeric: 'tabular-nums'};
const fmt = (n: number) => (Math.abs(n) >= 100 ? Math.round(n).toLocaleString('en-US') : (Math.round(n * 10) / 10).toString());

const Scn: React.FC<PresetProps> = ({scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const port = aspect === '9:16'; const kind = v.kind || 'bars';
  const cb = contentBottom(aspect, h, true), x0 = safe.left, cw = w - safe.left - safe.right, y0 = safe.top;
  const titleH = v.title ? 130 : 0; const ch = cb - y0 - titleH; let body: React.ReactNode = null;
  const grow = (i: number, n: number, d = 0.9) => { const a = sc.lead + 0.2 + (i * Math.min(0.5, (sc.speech * 0.5) / Math.max(1, n))); return ease((t - a) / d); };

  if (kind === 'bars') {
    let it = [...(v.items || [])]; if (v.sort !== false) it.sort((a, b) => b.value - a.value); const max = Math.max(...it.map((x) => x.value)); const rh = Math.min(120, ch / it.length - 18); const lw = port ? 250 : 340;
    body = it.map((x, i) => { const k = grow(i, it.length); const bw = (cw - lw - 200) * (x.value / max) * k; const c = x.color || COL[i % COL.length];
      return (<div key={i} style={{position: 'absolute', left: x0, top: y0 + titleH + i * (rh + 18), width: cw, height: rh, display: 'flex', alignItems: 'center'}}>
        <div style={{width: lw, fontFamily: FONT, fontWeight: 600, fontSize: port ? 38 : 42, color: INK}}>{x.label}</div>
        <div style={{height: rh * 0.72, width: bw, background: c, borderRadius: 12}} />
        <div style={{marginLeft: 16, fontFamily: FONT, fontWeight: 800, fontSize: port ? 44 : 50, color: INK, ...NUM, opacity: clamp(k * 2)}}>{fmt(x.value * k)}{v.unit || ''}</div></div>); });
  } else if (kind === 'line') {
    const S = v.series || []; const all = S.flatMap((s: any) => s.points); const mx = Math.max(...all) * 1.1, mn = Math.min(0, ...all);
    const px = x0 + 90, pw = cw - 140, py = y0 + titleH + 20, ph = ch - 120; const n = S[0].points.length; const k = ease((t - sc.lead) / Math.max(1.5, sc.speech * 0.8));
    const X = (i: number) => px + (pw * i) / (n - 1), Y = (val: number) => py + ph - ((val - mn) / (mx - mn)) * ph;
    body = (<svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
      {[0, 0.25, 0.5, 0.75, 1].map((g) => <g key={g}><line x1={px} x2={px + pw} y1={py + ph * g} y2={py + ph * g} stroke={GRID} strokeWidth={2} /><text x={px - 14} y={py + ph * g + 10} textAnchor="end" fontFamily={FONT} fontSize={28} fill={MUT}>{fmt(mx - (mx - mn) * g)}</text></g>)}
      {(v.xLabels || []).map((l: string, i: number) => <text key={i} x={X(i)} y={py + ph + 46} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={MUT}>{l}</text>)}
      {S.map((s: any, si: number) => { const c = s.color || COL[si % COL.length]; const pos = k * (n - 1); const idx = Math.floor(pos), fr = pos - idx;
        const pts = s.points.slice(0, idx + 1).map((val: number, i: number) => [X(i), Y(val)]); if (idx < n - 1) pts.push([X(idx) + (X(idx + 1) - X(idx)) * fr, Y(s.points[idx]) + (Y(s.points[idx + 1]) - Y(s.points[idx])) * fr]);
        const last = pts[pts.length - 1]; const cur = idx < n - 1 ? s.points[idx] + (s.points[idx + 1] - s.points[idx]) * fr : s.points[n - 1];
        return <g key={si}><polyline points={pts.map((p: number[]) => p.join(',')).join(' ')} fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={last[0]} cy={last[1]} r={13} fill={c} /><text x={Math.min(last[0] + 20, w - safe.right - 120)} y={last[1] - 20} fontFamily={FONT} fontWeight={800} fontSize={38} fill={c} style={NUM}>{s.name} {fmt(cur)}{v.unit || ''}</text></g>; })}
    </svg>);
  } else if (kind === 'counter') {
    const it = v.items || []; const rt = revealTimes(sc, it.length);
    body = (<div style={{position: 'absolute', left: x0, top: y0 + titleH, width: cw, height: ch, display: 'flex', flexDirection: port ? 'column' : 'row', gap: 30, alignItems: 'stretch', justifyContent: 'center'}}>
      {it.map((x: any, i: number) => { const k = ease((t - rt[i]) / Math.max(1, sc.speech * 0.5)); const c = x.color || COL[i % COL.length];
        return (<div key={i} style={{flex: 1, background: CARD, borderRadius: 28, boxShadow: '0 12px 40px rgba(15,23,42,.10)', borderTop: `10px solid ${c}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: easeOut((t - rt[i]) / 0.4), padding: 20}}>
          {x.icon && <Icon name={x.icon} size={70} color={c} />}
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: it.length === 1 ? 220 : port ? 130 : 120, lineHeight: 1, color: INK, ...NUM}}>{x.prefix || ''}{fmt(x.value * k)}{x.suffix || ''}</div>
          <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 40, color: MUT, textAlign: 'center'}}>{x.label}</div></div>); })}</div>);
  } else if (kind === 'versus') {
    const L = v.left, R = v.right, rows = v.rows || []; const rt = revealTimes(sc, rows.length); const cardW = (cw - 40) / 2; const GAP = 46; const rowH = Math.min(110, (ch - 250 - rows.length * GAP) / rows.length);
    let lw = 0, rw = 0; const win = rows.map((r: any, i: number) => { const lb = r.lowerBetter ? r.l < r.r : r.l > r.r; if (t >= rt[i] + 0.3) { lb ? lw++ : rw++; } return lb ? 'l' : 'r'; });
    const fin = ease((t - (sc.lead + sc.speech * 0.8)) / 0.5); const champ = lw >= rw ? L : R;
    const Head = ({s, x, c}: any) => <div style={{position: 'absolute', left: x, top: y0 + titleH, width: cardW, height: 190, background: c, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 52, gap: 6}}>{s.icon && <Icon name={s.icon} size={56} color="#fff" />}{s.name}</div>;
    body = (<>
      <Head s={L} x={x0} c={L.color || COL[0]} /><Head s={R} x={x0 + cardW + 40} c={R.color || COL[1]} />
      {rows.map((r: any, i: number) => { const k = easeOut((t - rt[i]) / 0.4); const y = y0 + titleH + 215 + GAP + i * (rowH + GAP); const wl = win[i] === 'l';
        const cell = (val: number, x: number, won: boolean, c: string) => <div style={{position: 'absolute', left: x, top: y, width: cardW, height: rowH, background: won ? c + '22' : CARD, border: `3px solid ${won ? c : GRID}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: INK, ...NUM}}>{fmt(val)}{r.unit || ''}{won && <Icon name="Check" size={44} color={c} stroke={3.5} style={{marginLeft: 14}} />}</div>;
        return <div key={i} style={{opacity: k, transform: `translateY(${(1 - k) * 24}px)`}}>{cell(r.l, x0, wl, L.color || COL[0])}{cell(r.r, x0 + cardW + 40, !wl, R.color || COL[1])}
          <div style={{position: 'absolute', left: x0, width: cw, top: y - 38, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 28, color: MUT}}>{r.label}</div></div>; })}
      <div style={{position: 'absolute', left: x0, width: cw, top: y0 + titleH + 215 + GAP + rows.length * (rowH + GAP), textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 54, color: champ.color || COL[0], opacity: fin, transform: `scale(${0.8 + 0.2 * fin})`}}><Icon name="Trophy" size={54} color="#F59E0B" style={{verticalAlign: 'middle', marginRight: 14}} />{champ.name} {lw}–{rw}</div>
    </>);
  }
  return (<AbsoluteFill style={{background: BG}}>
    {v.title && <div style={{position: 'absolute', left: x0, width: cw, top: y0, fontFamily: FONT, fontWeight: 800, fontSize: port ? 60 : 64, color: INK, opacity: easeOut(t / 0.4)}}>{v.title}</div>}{body}</AbsoluteFill>);
};
const sfx = (sc: Scene) => { const k = sc.visual?.kind; const o: any[] = [{t: 0, name: 'whoosh', vol: 0.25}];
  if (k === 'versus') revealTimes(sc, (sc.visual.rows || []).length).forEach((x) => o.push({t: x + 0.3, name: 'pop', vol: 0.35}));
  if (k === 'counter' || k === 'bars') o.push({t: sc.lead + 0.2, name: 'ding', vol: 0.2}); return o; };
export const DataStorytelling = {Scene: Scn, font: FONT, sfx, subStyle: {color: '#fff', hi: '#FDE047', bg: 'rgba(15,23,42,.85)'}};
