import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timing from '../../examples/tutorial-vi/scenes_timing.json';
import words from '../../examples/tutorial-vi/words.json';
import {C, FONT, SERIF, fontCss} from './theme';
import {BgBack, BgFront, Grain, Leaf, PaperDefs, Person, Plant, Sun, P} from './paper';
import {SHOTS, OVERLAYS, Shot, Title, ChipItem} from './tutorialShots';

const FPS = 30;
const WORD_SHIFT = 0.12; // WordBoundary đo trước ~0.12s so với âm thanh thực

const useSpring = (atSec: number, damping = 15) => {
  const f = useCurrentFrame();
  return spring({frame: f - Math.round(atSec * FPS), fps: FPS, config: {damping, stiffness: 120}});
};

/* ---------- Tiêu đề serif, hiện từng chữ ---------- */
const Typewriter: React.FC<{text: string; start: number; cps?: number}> = ({text, start, cps = 26}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor(((f / FPS) - start) * cps));
  return <>{text.slice(0, n)}<span style={{opacity: 0}}>{text.slice(n)}</span></>;
};
const TitleCard: React.FC<{t: Title; big?: boolean}> = ({t}) => {
  const p = useSpring(0.2);
  const longest = Math.max(t.l1.length, t.l2.length);
  const fs = longest > 20 ? 58 : 70;
  return (
    <>
      <div style={{position: 'absolute', top: 0, right: 0, width: 1500, height: 1080, background: 'linear-gradient(270deg, rgba(15,23,42,0.68) 0%, rgba(15,23,42,0.55) 35%, rgba(15,23,42,0.22) 70%, rgba(15,23,42,0) 100%)'}} />
      <div style={{position: 'absolute', right: 90, top: 270, width: 940, textAlign: 'right', opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * 40}px)`}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: '#FBBF24', marginBottom: 22, textShadow: '0 2px 8px rgba(0,0,0,0.5)'}}><Typewriter text={t.label} start={0.3} /></div>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontVariantNumeric: 'lining-nums', fontSize: fs, lineHeight: 1.18, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.55)'}}>
          <div><Typewriter text={t.l1} start={0.6} /></div>
          <div><Typewriter text={t.l2} start={0.6 + t.l1.length / 26} /></div>
        </div>
        <div style={{width: 160, height: 6, background: C.gold, borderRadius: 3, margin: '26px 0 22px auto'}} />
        <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 30, color: '#E2E8F0', lineHeight: 1.4, textShadow: '0 2px 8px rgba(0,0,0,0.5)', opacity: interpolate(useCurrentFrame(), [40, 60], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{t.desc}</div>
      </div>
    </>
  );
};

/* ---------- Khung ảnh chụp màn hình ---------- */
const ShotFrame: React.FC<{src: string; w: number; h: number}> = ({src, w, h}) => {
  const p = useSpring(0.1, 18);
  return (
    <div style={{position: 'absolute', left: 960 - w / 2, top: 450 - h / 2, width: w, height: h, borderRadius: 30, overflow: 'hidden', border: `7px solid ${C.gold}`, background: '#fff', boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(59,36,16,0.35), 0 6px 14px rgba(59,36,16,0.3)', transform: `scale(${0.92 + 0.08 * p})`, opacity: Math.min(1, p * 2)}}>
      <Img src={staticFile(`images/${src}`)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
    </div>
  );
};

/* ---------- Giấy ghi chú trên bảng lie ---------- */
const NOTE_POS = [650, 1030, 1410];
const NOTE_BG = ['#3B82C4', '#F6D84A', '#4DB36A'];
const NoteSheets: React.FC<{items: {text: string; at: number; color: string; num?: string; sub?: string}[]; t0: number}> = ({items, t0}) => (
  <>
    {items.map((it, i) => {
      const p = useSpring(it.at - t0);
      const dark = i !== 1;
      return (
        <div key={i} style={{position: 'absolute', left: NOTE_POS[i], top: 160, width: 350, height: 560, background: NOTE_BG[i], filter: 'drop-shadow(0 12px 12px rgba(59,36,16,0.35)) drop-shadow(0 2px 2px rgba(59,36,16,0.4))', transform: `translateY(${(1 - p) * -60}px) rotate(${(1 - p) * -4}deg)`, opacity: Math.min(1, p * 2.5), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, padding: 26, boxSizing: 'border-box', fontFamily: FONT, textAlign: 'center'}}>
          <div style={{position: 'absolute', top: -14, width: 90, height: 34, background: '#F4D9A0', borderRadius: 4, opacity: 0.95}} />
          <div style={{width: 96, height: 96, borderRadius: 48, background: '#fff', color: it.color, fontSize: 56, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 8px rgba(0,0,0,0.2)'}}>{it.num}</div>
          <div style={{fontSize: 44, fontWeight: 800, color: dark ? '#fff' : C.ink, lineHeight: 1.22, textShadow: dark ? '0 2px 4px rgba(0,0,0,0.3)' : 'none'}}>{it.text}</div>
          {it.sub && <div style={{fontSize: 26, fontWeight: 500, color: dark ? '#EAF4FF' : '#3A3A2A', lineHeight: 1.35}}>{it.sub}</div>}
        </div>
      );
    })}
  </>
);
const Sheets: React.FC = () => (
  <g>{[0, 1, 2].map((i) => <rect key={i} x={NOTE_POS[i]} y={160} width={350} height={560} fill={NOTE_BG[i]} filter="url(#ps-s)" />)}
    {[0, 1, 2].map((i) => <rect key={'t' + i} x={NOTE_POS[i] + 130} y={146} width={90} height={32} rx={4} fill="#F4D9A0" />)}</g>
);

/* ---------- Thẻ từ khóa (chip) ---------- */
const Chip: React.FC<{it: ChipItem; t0: number; y: number; big?: boolean}> = ({it, t0, y, big}) => {
  const p = useSpring(it.at - t0);
  return (
    <div style={{position: 'absolute', right: 80, top: y, width: big ? 860 : 780, background: '#fff', borderRadius: 24, border: `5px solid ${C.gold}`, boxShadow: '0 14px 30px rgba(15,23,42,0.28)', padding: big ? '30px 34px' : '16px 28px', display: 'flex', alignItems: 'center', gap: 20, fontFamily: FONT, fontWeight: 800, fontSize: big ? 46 : 40, color: C.ink, lineHeight: 1.25, transform: `translateX(${(1 - p) * 120}px)`, opacity: Math.min(1, p * 2), boxSizing: 'border-box', borderLeft: `18px solid ${it.color}`}}>
      {big && <svg width="70" height="70" viewBox="0 0 90 90" style={{flex: 'none'}}><circle cx="45" cy="45" r="42" fill="#16A34A" /><path d="M25 46 L40 61 L66 30" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      <div>{it.text}</div>
    </div>
  );
};
const Quote: React.FC = () => {
  const p = useSpring(0.2, 18);
  return (
    <div style={{position: 'absolute', left: 880, top: 230, width: 960, height: 440, borderRadius: 36, overflow: 'hidden', display: 'flex', background: 'linear-gradient(135deg, rgba(224,242,254,0.96), rgba(255,255,255,0.96))', border: `5px solid ${C.gold}`, boxShadow: '0 30px 70px rgba(15,23,42,0.35)', transform: `translateY(${(1 - p) * 50}px)`, opacity: Math.min(1, p * 2), fontFamily: SERIF}}>
      <div style={{width: 26, background: C.gold}} />
      <div style={{flex: 1, padding: '34px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 120, lineHeight: 0.7, color: C.sky, height: 70, fontWeight: 700}}>“</div>
        <div style={{fontSize: 60, fontWeight: 700, color: C.ink, lineHeight: 1.25}}>Công cụ là trợ lý —</div>
        <div style={{fontSize: 60, fontWeight: 700, color: C.blue, lineHeight: 1.25}}>Tâm huyết đến từ Người Thầy</div>
      </div>
    </div>
  );
};

/* ---------- Phụ đề karaoke ---------- */
type W = {w: string; s: number; e: number};
const chunkWords = (ws: W[]) => {
  const out: W[][] = []; let cur: W[] = [];
  ws.forEach((w, i) => {
    cur.push(w);
    const len = cur.map((x) => x.w).join(' ').length;
    const brk = /[,.:!?]$/.test(w.w);
    if ((brk && cur.length >= 3) || len > 56 || i === ws.length - 1) { out.push(cur); cur = []; }
  });
  return out;
};
const Karaoke: React.FC<{sc: number; dur: number}> = ({sc, dur}) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const ws = (words as Record<string, W[]>)[String(sc)].map((w) => ({...w, s: w.s + WORD_SHIFT, e: w.e + WORD_SHIFT}));
  const chunks = chunkWords(ws);
  let idx = -1;
  chunks.forEach((c, i) => { if (t >= c[0].s - 0.1) idx = i; });
  const chunk = idx >= 0 ? chunks[idx] : null;
  const endT = chunk ? chunk[chunk.length - 1].e + 0.5 : 0;
  const show = chunk && t < endT + 0.4;
  let curIdx = -1; if (chunk) chunk.forEach((w, i) => { if (t >= w.s) curIdx = i; });
  return (
    <>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: 1920, height: 300, background: 'linear-gradient(0deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.55) 55%, rgba(15,23,42,0) 100%)'}} />
      {show && (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 62, display: 'flex', justifyContent: 'center'}}>
          <div style={{maxWidth: 1560, padding: '14px 36px', borderRadius: 22, background: 'rgba(15,23,42,0.62)', fontFamily: FONT, fontWeight: 500, fontSize: 42, lineHeight: 1.45, textAlign: 'center', textShadow: '0 2px 6px rgba(0,0,0,0.7)'}}>
            {chunk!.map((w, i) => {
              const cur = i === curIdx;
              const past = t >= w.s;
              return <span key={i} style={{color: past ? '#fff' : 'rgba(255,255,255,0.58)', fontWeight: cur ? 700 : 500, textDecoration: cur ? 'underline' : 'none', textDecorationColor: '#38BDF8', textDecorationThickness: 5, textUnderlineOffset: 9}}>{w.w}{' '}</span>;
            })}
          </div>
        </div>
      )}
    </>
  );
};

/* ---------- Một cú máy ---------- */
const CAMS = {
  inL: {s: [1.04, 1.15], x: [20, -40], y: [0, -10]},
  inR: {s: [1.04, 1.15], x: [-20, 40], y: [0, -10]},
  inU: {s: [1.04, 1.14], x: [0, 0], y: [20, -30]},
  out: {s: [1.15, 1.04], x: [30, -10], y: [-10, 0]},
};
const ShotView: React.FC<{shot: Shot; frames: number; notes?: any}> = ({shot, frames, notes}) => {
  const f = useCurrentFrame();
  const cam = CAMS[shot.cam || 'inL'];
  const k = f / Math.max(1, frames);
  const sc = interpolate(k, [0, 1], cam.s); const tx = interpolate(k, [0, 1], cam.x); const ty = interpolate(k, [0, 1], cam.y);
  const bob = Math.sin(f / 22) * 0.8;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#EBD3A4'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: '50% 45%'}}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <BgBack kind={shot.bg} />
          {shot.bg === 'plain' && <g><Sun x={190} y={230} s={1.3} /><Leaf x={140} y={900} r={-20} s={1.6} /><Leaf x={230} y={920} r={25} s={1.2} c="#3E9E5C" /><Plant x={1780} y={860} s={1.5} /><Leaf x={1700} y={160} r={160} s={0.9} /></g>}
          {shot.sheets && <Sheets />}
          {(shot.people || []).map((p, i) => <Person key={i} {...p} sway={bob * (i % 2 ? -1 : 1)} look={shot.bg === 'cork' ? 8 : 0} />)}
          <BgFront kind={shot.bg} />
        </svg>
        {notes}
        {shot.img && <ShotFrame src={shot.img.src} w={shot.img.w} h={shot.img.h} />}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Dựng toàn bộ ---------- */
const SceneV2: React.FC<{idx: number; frames: number}> = ({idx, frames}) => {
  const sc = timing.scenes[idx]; const id = sc.id;
  const shots = SHOTS.filter((s) => s.sc === id);
  const ovs = OVERLAYS.filter((o) => o.sc === id);
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [frames - 8, frames], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#EBD3A4'}}>
      <Audio src={staticFile(`audio/scene_${id}.mp3`)} />
      <div style={{position: 'absolute', inset: 0, opacity: id === 8 ? fadeOut : 1}}>
        {shots.map((shot, i) => {
          const a = Math.round(shot.t0 * FPS); const b = shot.t1 >= 99 ? frames : Math.round(shot.t1 * FPS);
          const notesOv = ovs.find((o) => o.kind === 'notes' && o.t0 <= shot.t0 + 0.01 && o.t1 >= shot.t1 - 0.01 && shot.t1 < 99) as any;
          const notes = notesOv ? <NoteSheets items={notesOv.items} t0={shot.t0} /> : null;
          return (
            <Sequence key={i} from={a} durationInFrames={b - a}>
              <ShotView shot={shot} frames={b - a} notes={notes} />
              {shot.title && <TitleCard t={shot.title} />}
            </Sequence>
          );
        })}
        {ovs.map((o, i) => {
          if (o.kind === 'chips') {
            const a = Math.round(o.t0 * FPS);
            const n = o.items.length;
            return (
              <Sequence key={i} from={a} durationInFrames={frames - a}>
                {o.items.map((it, j) => <Chip key={j} it={it} t0={o.t0} big={o.big} y={o.big ? 190 + j * 250 : 190 + j * 150} />)}
              </Sequence>
            );
          }
          if (o.kind === 'quote') {
            const a = Math.round(o.t0 * FPS); const b = Math.round(o.t1 * FPS);
            return <Sequence key={i} from={a} durationInFrames={b - a}><Quote /></Sequence>;
          }
          return null;
        })}
        <Karaoke sc={id} dur={sc.audio} />
      </div>
    </AbsoluteFill>
  );
};

export const TUTORIAL_FRAMES = timing.scenes.reduce((a, s) => a + s.frames, 0);
export const V2: React.FC = () => {
  let start = 0;
  return (
    <AbsoluteFill style={{background: '#EBD3A4'}}>
      <style>{fontCss()}</style>
      <PaperDefs />
      {timing.scenes.map((sc, i) => {
        const from = start; start += sc.frames;
        return <Sequence key={sc.id} from={from} durationInFrames={sc.frames}><SceneV2 idx={i} frames={sc.frames} /></Sequence>;
      })}
      <Grain />
    </AbsoluteFill>
  );
};
