import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PresetProps, Scene} from '../core/types';
import {contentBottom} from '../core/layout';
import {Cam, Focus} from '../core/Cam';
import {MONO} from '../core/fonts';
import {clamp, ease, easeOut} from '../core/helpers';

/** PRESET code-terminal — hướng dẫn kỹ thuật/lập trình/AI: cửa sổ code/terminal, hiệu ứng gõ chữ, highlight + zoom vùng thao tác.
 * visual.kind:
 *  'terminal' {title?, lines:[{type:'cmd'|'out', text, color?}], highlight?:{lines:[n…]}(1-based), highlightAt?:giây}
 *  'code'     {file:'app.py', lang:'js|ts|py|bash|json', code:'nhiều dòng \n', highlight?:{lines:[…]}, highlightAt?}
 * Gõ: toàn bộ ký tự được gõ đều trong khoảng [lead+0.3, lead+0.8×lời đọc]; dòng 'out' hiện tức thì sau lệnh trước nó.
 * Khi highlight bật: dải sáng + camera zoom vào các dòng đó (box giữ nguyên toàn bộ bề rộng chữ). */
const BG = '#0D1117', BAR = '#161B22', FG = '#E6EDF3', GREEN = '#3FB950', BLUE = '#79C0FF', PURP = '#D2A8FF', ORG = '#FFA657', CMT = '#8B949E', STR = '#A5D6FF', YEL = '#E3B341';
const KW: Record<string, string> = {js: 'const let var function return if else for while import from export default async await new class try catch', ts: 'const let var function return if else for while import from export default async await new class interface type try catch',
  py: 'def return if elif else for while import from as class with try except lambda True False None in not and or print', bash: 'if then fi for do done echo cd export sudo git npm npx pip python node', json: ''};

type Tok = {t: string; c: string};
export function tokenize(line: string, lang: string): Tok[] {
  const kws = new Set((KW[lang] || '').split(' ')); const out: Tok[] = []; const re = /(\s+|#.*$|\/\/.*$|"[^"]*"|'[^']*'|`[^`]*`|\b\d+(\.\d+)?\b|[A-Za-z_][\w-]*|.)/g; let m;
  while ((m = re.exec(line))) { const s = m[0]; let c = FG;
    if (/^(#|\/\/)/.test(s) && lang !== 'json') c = CMT; else if (/^["'`]/.test(s)) c = STR; else if (/^\d/.test(s)) c = ORG; else if (kws.has(s)) c = PURP; else if (/^-{1,2}[A-Za-z]/.test(s)) c = BLUE;
    out.push({t: s, c}); }
  return out;
}
const Line: React.FC<{toks: Tok[]; n: number}> = ({toks, n}) => { let left = n; return <>{toks.map((k, i) => { if (left <= 0) return null; const s = k.t.slice(0, left); left -= k.t.length; return <span key={i} style={{color: k.c}}>{s}</span>; })}</>; };

const Scn: React.FC<PresetProps> = ({scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const port = aspect === '9:16'; const term = (v.kind || 'terminal') === 'terminal';
  const lines: {text: string; type: string; color?: string}[] = term ? (v.lines || []) : String(v.code || '').replace(/\n$/, '').split('\n').map((x) => ({text: x, type: 'code'}));
  const lang = v.lang || 'bash'; const fs = port ? 36 : 40, lh = fs * 1.55;
  const cb = contentBottom(aspect, h, true), x0 = safe.left, cw = w - safe.left - safe.right, y0 = safe.top;
  const winW = cw, winH = Math.min(cb - y0 - 10, 90 + lines.length * lh + 50); const wy = y0 + (cb - y0 - winH) / 2;
  // gõ chữ: tổng ký tự của các dòng gõ (cmd/code) chạy đều; 'out' hiện sau khi dòng trước gõ xong
  const t0 = sc.lead + 0.3, t1 = Math.max(t0 + 0.8, sc.lead + sc.speech * 0.8); const typed = lines.map((l) => (l.type === 'out' ? 0 : l.text.length)); const tot = typed.reduce((a, b) => a + b, 0) || 1;
  let acc = 0; const prog = lines.map((l, i) => { if (l.type === 'out') return {n: 0, vis: acc >= 0 && t >= t0 + (t1 - t0) * (acc / tot) + 0.15, at: 0}; const a = t0 + (t1 - t0) * (acc / tot), b = t0 + (t1 - t0) * ((acc + typed[i]) / tot); acc += typed[i];
    return {n: Math.floor(clamp((t - a) / Math.max(0.05, b - a)) * l.text.length), vis: t >= a, at: a}; });
  const hl: number[] = v.highlight?.lines || []; const hlAt = v.highlightAt ?? sc.lead + sc.speech * 0.6; const hk = ease((t - hlAt) / 0.4);
  let focus: Focus | undefined;
  if (hl.length) { const a = Math.min(...hl) - 1, b = Math.max(...hl); const yA = wy + 64 + 24 + a * lh, yB = wy + 64 + 24 + b * lh;
    focus = {x: 0.5, y: (yA + yB) / 2 / h, z: port ? 1.35 : 1.5, at: hlAt, box: {x0: x0, x1: x0 + Math.min(winW, 120 + Math.max(...hl.map((n) => (lines[n - 1]?.text.length || 0))) * fs * 0.62 + 60), y0: yA - 30, y1: yB + 30}}; }
  const lastShown = prog.reduce((p, q, i) => (q.vis ? i : p), -1); const blink = Math.floor(t * 2) % 2 === 0;
  return (
    <AbsoluteFill style={{background: '#010409'}}>
      <Cam v={{}} t={t} dur={sc.dur} w={w} h={h} focus={focus}>
        <div style={{position: 'absolute', left: x0, top: wy, width: winW, height: winH, background: BG, borderRadius: 22, border: '1.5px solid #30363D', boxShadow: '0 30px 80px rgba(0,0,0,.6)', overflow: 'hidden'}}>
          <div style={{height: 64, background: BAR, display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderBottom: '1px solid #30363D'}}>{['#FF5F56', '#FFBD2E', '#27C93F'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}<div style={{flex: 1, textAlign: 'center', fontFamily: MONO, fontSize: 26, color: CMT}}>{v.file || v.title || (term ? 'Terminal — zsh' : 'code')}</div></div>
          <div style={{padding: '24px 34px', position: 'relative'}}>
            {hl.length > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 24 + (Math.min(...hl) - 1) * lh - 4, height: (Math.max(...hl) - Math.min(...hl) + 1) * lh + 8, background: 'rgba(255,214,10,.14)', borderLeft: `6px solid ${YEL}`, opacity: hk}} />}
            {lines.map((l, i) => { const p = prog[i]; if (!p.vis) return <div key={i} style={{height: lh}} />;
              const toks = l.type === 'out' ? [{t: l.text, c: l.color || CMT}] : tokenize(l.text, term ? 'bash' : lang); const dim = hl.length && !hl.includes(i + 1) ? 1 - 0.55 * hk : 1;
              return <div key={i} style={{height: lh, fontFamily: MONO, fontSize: fs, color: FG, whiteSpace: 'pre', opacity: dim, display: 'flex'}}>
                {!term && <span style={{width: 70, color: '#484F58', textAlign: 'right', paddingRight: 24, flex: '0 0 auto'}}>{i + 1}</span>}
                {term && l.type === 'cmd' && <span style={{color: GREEN, marginRight: 14}}>$</span>}
                <span><Line toks={toks} n={l.type === 'out' ? 999 : p.n} />{i === lastShown && blink && l.type !== 'out' && <span style={{background: FG, color: BG}}>{' '}</span>}</span></div>; })}
          </div>
        </div>
      </Cam>
    </AbsoluteFill>);
};
const sfx = (sc: Scene) => { const o: any[] = []; const v = sc.visual || {}; if (v.highlight) o.push({t: v.highlightAt ?? sc.lead + sc.speech * 0.6, name: 'pop', vol: 0.4}); o.push({t: sc.lead + 0.3, name: 'click', vol: 0.3}); return o; };
export const CodeTerminal = {Scene: Scn, font: "'Be Vietnam Pro', sans-serif", sfx, subStyle: {color: '#fff', hi: '#79C0FF', bg: 'rgba(1,4,9,.85)'}};
