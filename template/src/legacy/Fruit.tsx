import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import data from '../../fruit_data.json';
import {FONT, SERIF, fontCss} from './theme';
import {BgBack, BgFront, Grain, PaperDefs, Person, Leaf, P, Pose, Who as PWho} from './paper';

const FPS = 30;
const LEAD = 0.1; // âm thanh bắt đầu sau đầu cảnh 0.1s
const SHIFT = 0.1; // WordBoundary đo trước âm thanh thực ~0.1s
const WT = LEAD + SHIFT; // thời điểm từ trong cảnh = ev.s + WT
const GAP = 0.5; // nghỉ giữa lượt thoại
const HOLD = 1.5; // giữ hình sau từ vựng
const INTRO = 4.0;
const OUTRO = 3.5;

/** Người nói: lấy theo thứ tự xuất hiện trong fruit_data.json (người 1 đứng trái, người 2 đứng phải).
 *  fruit_data.json có thể có "cast": {"Tên": "teacher|boy|girl|man|grandma|girl2|boy2|girl3"} để chọn nhân vật. */
type Who = string;
const SPK: string[] = []; (data.lines as {who: string}[]).forEach((l) => { if (!SPK.includes(l.who)) SPK.push(l.who); });
const PALETTE = [{bubble: '#E8506A', hi: '#FF8FA3', dark: '#B8324B'}, {bubble: '#2F80D0', hi: '#5CC8FF', dark: '#1E5C9E'}, {bubble: '#3D9A5B', hi: '#8EE0A8', dark: '#2A6E40'}, {bubble: '#D98A12', hi: '#FFD27A', dark: '#9A6008'}];
const COL = new Proxy({} as Record<string, {bubble: string; hi: string; dark: string}>, {get: (_, k: string) => PALETTE[Math.max(0, SPK.indexOf(k)) % PALETTE.length]});
const HOME = new Proxy({} as Record<string, number>, {get: (_, k: string) => (SPK.indexOf(k) === 1 ? 1590 : 330)});
const DEFAULT_CAST: PWho[] = ['girl', 'boy', 'teacher', 'man'];
const CAST = new Proxy({} as Record<string, PWho>, {get: (_, k: string) => ((data as any).cast?.[k] as PWho) || DEFAULT_CAST[Math.max(0, SPK.indexOf(k)) % 4]});
/** Chữ mở đầu/kết: ghi trong fruit_data.json -> "meta": {label,title,sub,endTitle,endSub,vocabTitle}. Tiêu đề dài >30 ký tự thì giảm fontSize ở IntroSeg/EndSeg. */
const META = {label: 'ENGLISH CONVERSATION', title: 'Title here', sub: '', endTitle: 'Thank you!', endSub: '', vocabTitle: 'Vocabulary', ...((data as any).meta || {})};
const OTHER = (w: string) => SPK.find((x) => x !== w) ?? w;
const LEFT = (w: string) => SPK.indexOf(w) !== 1;

/* ============ Gradient dùng chung cho trái cây ============ */
const FruitDefs: React.FC = () => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="fMango" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD54A" /><stop offset="0.55" stopColor="#F7A32B" /><stop offset="1" stopColor="#E8573D" /></linearGradient>
      <radialGradient id="fStraw" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FF7A7A" /><stop offset="1" stopColor="#D7263D" /></radialGradient>
      <linearGradient id="fBanana" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE76E" /><stop offset="1" stopColor="#F0BE26" /></linearGradient>
      <radialGradient id="fApple" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FF7062" /><stop offset="1" stopColor="#C81D2B" /></radialGradient>
      <radialGradient id="fOrange" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFC85E" /><stop offset="1" stopColor="#EF8321" /></radialGradient>
      <radialGradient id="fGrape" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#B27AD9" /><stop offset="1" stopColor="#6B2E8F" /></radialGradient>
      <linearGradient id="fMelon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF8593" /><stop offset="1" stopColor="#EE3249" /></linearGradient>
    </defs>
  </svg>
);

/* ============ Trái cây giấy cắt (tâm ở 0,0, bán kính ~120) ============ */
const petal = 'M0 0 C-22 -10 -20 -40 0 -60 C20 -40 22 -10 0 0Z';
const Mango: React.FC = () => (
  <g filter="url(#ps)">
    <path d="M-10 -120 C70 -125 120 -40 105 40 C90 115 10 130 -50 110 C-110 90 -120 10 -90 -50 C-70 -95 -45 -118 -10 -120Z" fill="url(#fMango)" />
    <ellipse cx={-48} cy={-45} rx={16} ry={34} fill="#fff" opacity={0.35} transform="rotate(25 -48 -45)" />
    <path d="M-12 -118 C-10 -135 -4 -145 6 -150" stroke="#7A4B22" strokeWidth={10} strokeLinecap="round" fill="none" />
    <g transform="translate(8 -122) rotate(55) scale(0.75)"><path d="M0 0 C-50 -30 -45 -100 0 -135 C45 -100 50 -30 0 0Z" fill="#3E9E5C" /><path d="M0 -6 V-115" stroke="#ffffff66" strokeWidth={4} /></g>
  </g>
);
const SEEDS: [number, number][] = [[-50, -40], [0, -48], [50, -40], [-70, 0], [-25, -8], [25, -8], [70, 0], [-48, 38], [0, 28], [48, 38], [-22, 74], [22, 74], [0, 100]];
const Strawberry: React.FC = () => (
  <g filter="url(#ps)">
    <path d="M0 125 C-70 85 -105 25 -95 -35 C-88 -88 -40 -105 0 -88 C40 -105 88 -88 95 -35 C105 25 70 85 0 125Z" fill="url(#fStraw)" />
    {SEEDS.map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={6} ry={10} fill="#FBE28A" transform={`rotate(${x * 0.4} ${x} ${y})`} />)}
    <g transform="translate(0 -88)">
      {[-75, -38, 0, 38, 75].map((r, i) => <path key={i} d={petal} fill={i % 2 ? '#3E9E5C' : '#4DB36A'} transform={`rotate(${r}) scale(1.1)`} />)}
      <path d="M0 -4 C2 -22 6 -34 14 -42" stroke="#2E7A47" strokeWidth={9} strokeLinecap="round" fill="none" />
    </g>
  </g>
);
const BananaOne: React.FC<{c?: string; l?: string}> = ({c = 'url(#fBanana)', l = '#FFF3A0'}) => (
  <g>
    <path d="M-115 -70 C-70 40 50 55 115 -60 C128 -62 134 -48 128 -38 C70 100 -90 105 -135 -45 C-136 -60 -126 -74 -115 -70Z" fill={c} />
    <path d="M-100 -38 C-50 50 50 55 105 -35" stroke={l} strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.65} />
    <path d="M-124 -42 C-70 78 60 82 118 -22" stroke="#D8A81A" strokeWidth={5} fill="none" opacity={0.6} />
    <circle cx={-126} cy={-62} r={9} fill="#6B4423" /><circle cx={128} cy={-52} r={9} fill="#6B4423" />
  </g>
);
const Banana: React.FC = () => (
  <g filter="url(#ps)">
    <g transform="translate(14 -34) rotate(14) scale(0.95)"><BananaOne c="#EAB62A" l="#F7D55B" /></g>
    <g transform="translate(-6 22)"><BananaOne /></g>
  </g>
);
const Apple: React.FC = () => (
  <g filter="url(#ps)">
    <path d="M0 -80 C40 -105 100 -80 100 -10 C100 60 55 110 0 100 C-55 110 -100 60 -100 -10 C-100 -80 -40 -105 0 -80Z" fill="url(#fApple)" />
    <ellipse cx={-52} cy={-30} rx={13} ry={30} fill="#fff" opacity={0.35} transform="rotate(18 -52 -30)" />
    <path d="M0 -78 C2 -100 8 -112 16 -122" stroke="#6B4423" strokeWidth={10} strokeLinecap="round" fill="none" />
    <g transform="translate(14 -108) rotate(60) scale(0.6)"><path d="M0 0 C-50 -30 -45 -100 0 -135 C45 -100 50 -30 0 0Z" fill="#4DB36A" /><path d="M0 -6 V-115" stroke="#ffffff66" strokeWidth={4} /></g>
  </g>
);
const DIMPLES: [number, number][] = [[-50, -50], [10, -70], [60, -35], [-70, 10], [-15, -15], [40, 15], [75, 40], [-45, 55], [10, 62], [-5, 95], [45, 75], [-80, 50], [-25, 88], [70, -5]];
const Orange: React.FC = () => (
  <g filter="url(#ps)">
    <circle r={105} fill="url(#fOrange)" />
    {DIMPLES.map(([x, y], i) => <circle key={i} cx={x * 0.9} cy={y * 0.9 - 4} r={3.2} fill="#C86414" opacity={0.5} />)}
    <ellipse cx={-48} cy={-48} rx={16} ry={28} fill="#fff" opacity={0.3} transform="rotate(40 -48 -48)" />
    <circle cx={0} cy={-104} r={9} fill="#4B7A2E" />
    <g transform="translate(6 -102) rotate(50) scale(0.6)"><path d="M0 0 C-50 -30 -45 -100 0 -135 C45 -100 50 -30 0 0Z" fill="#4DB36A" /></g>
  </g>
);
const GRAPES: [number, number, number][] = [[-90, -70, 0], [-30, -70, 1], [30, -70, 2], [90, -70, 0], [-60, -18, 2], [0, -18, 0], [60, -18, 1], [-30, 34, 1], [30, 34, 2], [0, 86, 0]];
const Grapes: React.FC = () => (
  <g filter="url(#ps)">
    <path d="M0 -75 C0 -110 4 -128 14 -140" stroke="#6B4423" strokeWidth={11} strokeLinecap="round" fill="none" />
    {GRAPES.map(([x, y, k], i) => <g key={i}><circle cx={x} cy={y} r={36} fill={['url(#fGrape)', '#7E3FA6', '#6B2E8F'][k]} /><circle cx={x - 12} cy={y - 12} r={8} fill="#fff" opacity={0.4} /></g>)}
    <g transform="translate(14 -126) rotate(55) scale(0.75)"><path d="M0 0 C-50 -30 -45 -100 0 -135 C45 -100 50 -30 0 0Z" fill="#4DB36A" /><path d="M0 -6 V-115" stroke="#ffffff66" strokeWidth={4} /></g>
  </g>
);
const Watermelon: React.FC = () => (
  <g filter="url(#ps)" transform="translate(0 -40)">
    <path d="M-135 -30 A135 135 0 0 0 135 -30Z" fill="#2E8B4E" />
    <path d="M-135 -30 A135 135 0 0 0 135 -30Z" fill="none" stroke="#3FA862" strokeWidth={10} strokeDasharray="38 26" transform="scale(0.96) translate(0 -2)" opacity={0.8} />
    <path d="M-117 -30 A117 117 0 0 0 117 -30Z" fill="#F6F0D0" />
    <path d="M-104 -30 A104 104 0 0 0 104 -30Z" fill="url(#fMelon)" />
    {[[-60, 20], [-18, 8], [24, 22], [64, 8], [-38, 58], [8, 62], [46, 52]].map(([x, y], i) => <path key={i} d="M0 -9 C7 -3 7 6 0 12 C-7 6 -7 -3 0 -9Z" fill="#2A1D17" transform={`translate(${x} ${y}) rotate(${(i * 37) % 50 - 25})`} />)}
  </g>
);
const Basket: React.FC = () => (
  <g>
    <g transform="translate(0 -30) rotate(-16) scale(0.5)"><Banana /></g>
    <g transform="translate(-72 -42) scale(0.55)"><Apple /></g>
    <g transform="translate(14 -62) scale(0.52)"><Orange /></g>
    <g transform="translate(86 -42) scale(0.46)"><Grapes /></g>
    <g filter="url(#ps)">
      <path d="M-140 0 L140 0 L115 112 Q0 132 -115 112Z" fill="#C28A4A" />
      {[22, 48, 74, 100].map((y, i) => <path key={i} d={`M${-136 + i * 5} ${y} Q0 ${y + 16} ${136 - i * 5} ${y}`} stroke="#8F5E2B" strokeWidth={5} fill="none" opacity={0.7} />)}
      {Array.from({length: 11}).map((_, i) => <path key={i} d={`M${-120 + i * 24} 6 L${-110 + i * 22} 112`} stroke="#E0AE70" strokeWidth={4} opacity={0.5} />)}
      <rect x={-152} y={-10} width={304} height={26} rx={13} fill="#A8703E" />
    </g>
    <path d="M-128 -4 C-128 -150 128 -150 128 -4" stroke="#A8703E" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0} />
  </g>
);
export type FruitKind = 'mango' | 'strawberry' | 'banana' | 'apple' | 'orange' | 'grape' | 'watermelon' | 'basket';
const FRUITS: Record<FruitKind, React.FC> = {mango: Mango, strawberry: Strawberry, banana: Banana, apple: Apple, orange: Orange, grape: Grapes, watermelon: Watermelon, basket: Basket};

const Spark: React.FC<{x: number; y: number; s?: number; ph?: number; c?: string}> = ({x, y, s = 1, ph = 0, c = '#FFE27A'}) => {
  const f = useCurrentFrame(); const k = 0.75 + 0.25 * Math.sin(f / 6 + ph);
  return <path d="M0 -30 Q4 -4 30 0 Q4 4 0 30 Q-4 4 -30 0 Q-4 -4 0 -30Z" fill={c} transform={`translate(${x} ${y}) scale(${s * k}) rotate(${Math.sin(f / 15 + ph) * 12})`} filter="url(#ps-s)" />;
};
const Heart: React.FC<{x: number; y: number; s?: number; ph?: number}> = ({x, y, s = 1, ph = 0}) => {
  const f = useCurrentFrame(); const k = 1 + 0.08 * Math.sin(f / 5 + ph);
  return <path d="M0 22 C-40 -6 -34 -36 -14 -36 C-4 -36 0 -28 0 -24 C0 -28 4 -36 14 -36 C34 -36 40 -6 0 22Z" fill="#F0506E" transform={`translate(${x} ${y - Math.abs(Math.sin(f / 18 + ph)) * 10}) scale(${s * k})`} filter="url(#ps-s)" />;
};
const Bolt: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame(); const k = 1 + 0.07 * Math.sin(f / 4);
  return <path d="M12 -70 L-34 8 L-2 8 L-16 70 L38 -12 L6 -12Z" fill="#FFC21A" stroke="#F08A00" strokeWidth={5} strokeLinejoin="round" transform={`translate(${x} ${y}) scale(${s * k})`} filter="url(#ps-s)" />;
};

/* ============ Dữ liệu cảnh ============ */
type Variant = 'duo' | 'solo' | 'fruit';
type Bg = 'class' | 'shelf' | 'plain';
type Tag = {text: string; w: number; side: 'L' | 'R'};
type FS = {w: number; v: Variant; fruit: FruitKind; bg: Bg; pose?: Pose; tags?: Tag[]; fx?: 'bolt' | 'hearts' | 'sparks'; word?: string};

/** Cảnh của mỗi lượt thoại: lấy từ line.shots trong fruit_data.json; nếu không có thì tự cắt ~2s/cảnh, đổi bố cục, dùng line.fruit (mặc định 'basket').
 *  Shot: {w: chỉ số từ bắt đầu cảnh, v: 'solo'|'duo'|'fruit', fruit, bg: 'class'|'shelf'|'plain', pose?, tags?: [{text,w,side:'L'|'R'}], fx?: 'sparks'|'hearts'|'bolt', word?: chữ trên bảng} */
const VARS: Variant[] = ['solo', 'duo', 'fruit']; const BGS: Bg[] = ['class', 'plain', 'shelf'];
const shotsFor = (line: Line & {shots?: FS[]; fruit?: FruitKind}, i: number): FS[] => {
  if (line.shots && line.shots.length) return line.shots.map((s, k) => ({...s, w: k === 0 ? 0 : Math.min(s.w, line.ev.length - 1)}));
  const out: FS[] = []; let last = -9;
  line.ev.forEach(([, a], w) => { if (out.length === 0 || (a - last >= 2.0 && line.tdur - a >= 1.2)) { out.push({w: out.length === 0 ? 0 : w, v: VARS[(i + out.length) % 3], bg: BGS[(i + out.length) % 3], fruit: line.fruit || 'basket', fx: out.length % 2 ? 'sparks' : undefined}); last = a; } });
  return out;
};

type Line = {who: Who; en: string; vi: string; tdur: number; ev: [string, number, number][]};
const lines = data.lines as unknown as Line[];
const vocab = data.vocab as unknown as (Line & {key: string})[];

type Seg = {kind: 'intro' | 'line' | 'vocab' | 'end'; t0: number; dur: number; i: number};
const segs: Seg[] = [];
let T = 0;
segs.push({kind: 'intro', t0: T, dur: INTRO, i: 0}); T += INTRO;
lines.forEach((l, i) => { const d = LEAD + l.tdur + GAP; segs.push({kind: 'line', t0: T, dur: d, i}); T += d; });
vocab.forEach((l, i) => { const d = LEAD + l.tdur + HOLD; segs.push({kind: 'vocab', t0: T, dur: d, i}); T += d; });
segs.push({kind: 'end', t0: T, dur: OUTRO, i: 0}); T += OUTRO;
export const FRUIT_FRAMES = Math.round(T * FPS);
export const FRUIT_SCENES = lines.reduce((a, l, i) => a + shotsFor(l, i).length, 0) + vocab.length + 2;

/* ============ Phần dùng chung ============ */
const useSp = (atSec: number, damping = 13) => {
  const f = useCurrentFrame();
  return spring({frame: f - Math.round(atSec * FPS), fps: FPS, config: {damping, stiffness: 130}});
};
const Table: React.FC = () => (
  <g>
    <g filter="url(#ps)"><rect x={-150} y={860} width={2220} height={500} fill="url(#gDesk)" /></g>
    <rect x={-150} y={860} width={2220} height={16} fill={P.woodL} />
    {Array.from({length: 4}).map((_, i) => <path key={i} d={`M-150 ${930 + i * 55} Q 600 ${915 + i * 55} 1200 ${938 + i * 55} T 2070 ${926 + i * 55}`} stroke="#00000010" strokeWidth={4} fill="none" />)}
  </g>
);
const Bunting: React.FC = () => (
  <g>
    <path d="M-20 40 Q 960 130 1940 40" stroke="#8A5530" strokeWidth={5} fill="none" />
    {Array.from({length: 17}).map((_, i) => {
      const x = 40 + i * 112; const y = 40 + 90 * Math.sin((x / 1920) * Math.PI) * 0.95 + 6;
      return <path key={i} d={`M${x - 34} ${y} L${x + 34} ${y} L${x} ${y + 70}Z`} fill={['#F0506E', '#F6D84A', '#4DB36A', '#3B82C4', '#F59E0B'][i % 5]} filter="url(#ps-s)" />;
    })}
  </g>
);
const Backdrop: React.FC<{bg: Bg; word?: string}> = ({bg, word}) => {
  const kind = bg === 'plain' ? 'plain' : bg;
  return (
    <g>
      <BgBack kind={kind} />
      {bg === 'plain' && <Bunting />}
      {bg === 'class' && word && <text x={1020} y={310} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={word.length > 8 ? 100 : 130} fill="#F4F1E4" opacity={0.92}>{word}</text>}
      {bg === 'plain' ? <Table /> : <BgFront kind={kind} />}
    </g>
  );
};
const CAMS = [{s: [1.03, 1.12], x: [14, -30], y: [0, -12]}, {s: [1.12, 1.03], x: [-20, 10], y: [-10, 0]}, {s: [1.03, 1.1], x: [-14, 30], y: [4, -16]}];

/* ============ Một nhân vật đang nói ============ */
const Bubble: React.FC<{who: Who; x: number; y: number; s?: number}> = ({who, x, y, s = 1}) => {
  const f = useCurrentFrame(); const c = COL[who];
  const p = spring({frame: f, fps: FPS, config: {damping: 11, stiffness: 160}});
  return (
    <g transform={`translate(${x} ${y}) scale(${p * s})`} filter="url(#ps)">
      <path d="M-28 36 L0 78 L28 36Z" fill={c.bubble} />
      <rect x={-135} y={-46} width={270} height={92} rx={46} fill={c.bubble} />
      <rect x={-125} y={-38} width={250} height={76} rx={38} fill="none" stroke="#ffffff55" strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} fill="#fff">{who}</text>
    </g>
  );
};

type PS = {who: Who; x: number; y: number; s: number; speaking: boolean; pose?: Pose; tl: number; ev: [string, number, number][]; withBubble?: boolean};
const Actor: React.FC<PS> = ({who, x, y, s, speaking, pose = 'idle', tl, ev, withBubble}) => {
  const f = useCurrentFrame();
  const open = speaking && ev.some(([, a, b]) => tl >= a + WT - 0.04 && tl <= b + WT + 0.06) && Math.floor(f / 4) % 2 === 0;
  const flip = !LEFT(who);
  const sway = speaking ? Math.sin(f / 9) * 1.6 : Math.sin(f / 30) * 0.6;
  const bob = speaking ? Math.abs(Math.sin(f / 7)) * -6 : 0;
  return (
    <>
      <g transform={`translate(0 ${bob})`}><Person who={CAST[who]} pose={speaking ? pose : 'idle'} x={x} y={y} s={s} flip={flip} mood={open ? 'happy' : 'smile'} look={speaking ? 0 : (flip ? -5 : 5)} sway={sway} /></g>
      {withBubble && <Bubble who={who} x={x} y={y - 470 * s - 100 + bob} s={Math.min(1, 0.8 + s * 0.2)} />}
    </>
  );
};

/* ============ Phụ đề karaoke ============ */
const Subtitle: React.FC<{who: Who; en: string; vi: string; ev: [string, number, number][]; tl: number; big?: boolean}> = ({who, en, vi, ev, tl, big}) => {
  const toks = en.split(' ');
  const c = COL[who];
  let cur = -1; ev.forEach(([, a], i) => { if (tl >= a + WT) cur = i; });
  const fs = big ? 96 : en.length > 40 ? 56 : 64;
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 5], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: 1920, height: 330, background: 'linear-gradient(0deg, rgba(40,22,8,0.86) 0%, rgba(40,22,8,0.6) 55%, rgba(40,22,8,0) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 46, display: 'flex', justifyContent: 'center', opacity: fade}}>
        <div style={{maxWidth: 1740, padding: '16px 44px 18px', borderRadius: 28, background: 'rgba(32,18,8,0.7)', borderLeft: `12px solid ${c.bubble}`, textAlign: 'center'}}>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: fs, lineHeight: 1.22, textShadow: '0 3px 8px rgba(0,0,0,0.6)'}}>
            {toks.map((w, i) => {
              const on = i <= cur; const now = i === cur;
              return <React.Fragment key={i}><span style={{display: 'inline-block', color: on ? c.hi : '#fff', textDecoration: now ? 'underline' : 'none', textDecorationColor: c.hi, textDecorationThickness: 6, textUnderlineOffset: 10, marginRight: '0.12em'}}>{w}</span>{' '}</React.Fragment>;
            })}
          </div>
          <div style={{fontFamily: FONT, fontWeight: 500, fontSize: big ? 54 : 38, lineHeight: 1.35, color: '#FDEBD0', marginTop: 8}}>{vi}</div>
        </div>
      </div>
    </>
  );
};

/* ============ Cảnh thoại ============ */
const FruitStage: React.FC<{shot: FS; who: Who; fruitX: number; fruitY: number; fs: number; tl: number; line: Line; t0: number}> = ({shot, fruitX, fruitY, fs, tl, line, t0}) => {
  const f = useCurrentFrame();
  const pop = spring({frame: f, fps: FPS, config: {damping: 9, stiffness: 120}});
  const Fr = FRUITS[shot.fruit];
  const wob = Math.sin(f / 14) * 3;
  return (
    <g transform={`translate(${fruitX} ${fruitY + Math.sin(f / 18) * 8}) rotate(${wob}) scale(${fs * (0.55 + 0.45 * pop)})`}><Fr /></g>
  );
};

const LineShot: React.FC<{shot: FS; line: Line; li: number; t0: number; tlBase: number; ci: number; frames: number}> = ({shot, line, li, tlBase, ci, frames}) => {
  const f = useCurrentFrame();
  const tl = tlBase + f / FPS;
  const who = line.who; const other: Who = OTHER(who); const L = LEFT(who);
  const cam = CAMS[ci % 3]; const k = f / Math.max(1, frames);
  const sc = interpolate(k, [0, 1], cam.s); const tx = interpolate(k, [0, 1], cam.x); const ty = interpolate(k, [0, 1], cam.y);
  let sx = HOME[who], ss = 0.95, sy = 975;
  let ox = HOME[other], os = 0.95;
  let fx = 960, fy = 540, fsz = 1.3;
  if (shot.v === 'solo') { sx = L ? 560 : 1360; ss = 1.22; sy = 1030; fx = L ? 1290 : 630; fy = 560; fsz = 1.55; ox = L ? 1840 : 80; os = 0.9; }
  if (shot.v === 'fruit') { sx = L ? 260 : 1660; ss = 0.72; sy = 1010; ox = L ? 1660 : 260; os = 0.72; fx = 960; fy = 500; fsz = 2.0; }
  const tagY = [400, 400];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, transformOrigin: '50% 55%', transform: `translate(${tx}px, ${ty}px) scale(${sc})`}}>
        <Backdrop bg={shot.bg} word={shot.word} />
        <FruitStage shot={shot} who={who} fruitX={fx} fruitY={fy} fs={fsz} tl={tl} line={line} t0={0} />
        {shot.fx === 'sparks' && <><Spark x={fx - 230} y={fy - 120} s={1.1} /><Spark x={fx + 240} y={fy - 60} s={0.9} ph={2} /><Spark x={fx + 150} y={fy - 230} s={0.7} ph={4} /></>}
        {shot.fx === 'hearts' && <><Heart x={fx - 220} y={fy - 150} s={1.2} /><Heart x={fx + 230} y={fy - 100} s={0.9} ph={2} /><Heart x={fx + 90} y={fy - 260} s={0.7} ph={4} /></>}
        {shot.fx === 'bolt' && <><Bolt x={fx - 330} y={fy - 20} s={1.2} /><Bolt x={fx + 330} y={fy + 20} s={1} /></>}
        <Actor who={other} x={ox} y={sy} s={os} speaking={false} tl={tl} ev={line.ev} />
        <Actor who={who} x={sx} y={sy} s={ss} speaking pose={shot.pose} tl={tl} ev={line.ev} withBubble />
        {(shot.tags || []).map((t, i) => {
          const at = line.ev[t.w][1] + WT;
          const p = spring({frame: f - Math.round((at - tlBase) * FPS), fps: FPS, config: {damping: 10, stiffness: 150}});
          const x = t.side === 'L' ? 520 : 1400;
          return (
            <g key={i} transform={`translate(${x} ${tagY[i % 2] + (t.side === 'L' ? 0 : 70)}) rotate(${t.side === 'L' ? -5 : 5}) scale(${Math.max(0, p)})`} filter="url(#ps)">
              <rect x={-150} y={-48} width={300} height={96} rx={20} fill={P.cream} />
              <circle cx={-118} cy={0} r={9} fill={P.woodD} />
              <text x={10} y={22} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={64} fill="#3B2410">{t.text}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const LineSeg: React.FC<{i: number; dur: number}> = ({i, dur}) => {
  const line = lines[i]; const shots = shotsFor(line, i);
  const f = useCurrentFrame(); const tl = f / FPS;
  const total = dur;
  const starts = shots.map((s, k) => (k === 0 ? 0 : line.ev[s.w][1] + WT - 0.05));
  return (
    <AbsoluteFill>
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile(`audio/fruit/t${i}.mp3`)} /></Sequence>
      {shots.map((s, k) => {
        const a = Math.round(starts[k] * FPS); const b = k + 1 < shots.length ? Math.round(starts[k + 1] * FPS) : Math.round(total * FPS);
        return <Sequence key={k} from={a} durationInFrames={b - a}><LineShot shot={s} line={line} li={i} t0={0} tlBase={a / FPS} ci={i + k} frames={b - a} /></Sequence>;
      })}
      <Subtitle who={line.who} en={line.en} vi={line.vi} ev={line.ev} tl={tl} />
    </AbsoluteFill>
  );
};

/* ============ Từ vựng ============ */
const VocabSeg: React.FC<{i: number; dur: number}> = ({i, dur}) => {
  const v = vocab[i]; const f = useCurrentFrame(); const tl = f / FPS;
  const pop = spring({frame: f, fps: FPS, config: {damping: 9, stiffness: 120}});
  const Fr = FRUITS[v.key as FruitKind];
  const who = v.who as Who; const other: Who = OTHER(who);
  const cam = CAMS[i % 3]; const k = f / (dur * FPS);
  const sc = interpolate(k, [0, 1], cam.s); const tx = interpolate(k, [0, 1], cam.x); const ty = interpolate(k, [0, 1], cam.y);
  const bgs: Bg[] = ['class', 'plain'];
  return (
    <AbsoluteFill>
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile(`audio/fruit/vt${i}.mp3`)} /></Sequence>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, transformOrigin: '50% 55%', transform: `translate(${tx}px, ${ty}px) scale(${sc})`}}>
        <Backdrop bg={bgs[i % 2]} />
        <Spark x={700} y={330} s={1} /><Spark x={1250} y={380} s={0.8} ph={2} /><Spark x={1180} y={250} s={0.6} ph={4} />
        <g transform={`translate(960 ${480 + Math.sin(f / 18) * 8}) rotate(${Math.sin(f / 14) * 3}) scale(${1.9 * (0.55 + 0.45 * pop)})`}><Fr /></g>
        <Actor who={other} x={HOME[other]} y={975} s={0.95} speaking={false} tl={tl} ev={v.ev} />
        <Actor who={who} x={HOME[who]} y={975} s={0.95} speaking pose="point" tl={tl} ev={v.ev} withBubble />
        <g transform="translate(960 118)" filter="url(#ps)">
          <rect x={-250} y={-44} width={500} height={88} rx={44} fill="#F59E0B" />
          <text x={0} y={20} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={54} fill="#fff">{META.vocabTitle}</text>
        </g>
      </svg>
      <Subtitle who={who} en={v.en} vi={v.vi} ev={v.ev} tl={tl} big />
    </AbsoluteFill>
  );
};

/* ============ Mở đầu và kết ============ */
const FruitRow: React.FC<{xs: number[]; y: number; s: number; kinds: FruitKind[]; t0?: number}> = ({xs, y, s, kinds, t0 = 0.3}) => {
  const f = useCurrentFrame();
  return (
    <>
      {xs.map((x, i) => {
        const p = spring({frame: f - Math.round((t0 + i * 0.12) * FPS), fps: FPS, config: {damping: 8, stiffness: 110}});
        const Fr = FRUITS[kinds[i]];
        return <g key={i} transform={`translate(${x} ${y - (1 - Math.min(p, 1)) * 400 - Math.abs(Math.sin(f / 12 + i)) * 14}) rotate(${Math.sin(f / 16 + i) * 5}) scale(${s * Math.max(0.01, p)})`}><Fr /></g>;
      })}
    </>
  );
};
const Tape: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <rect x={x - 60} y={y - 18} width={120} height={36} fill="#F6D84A" opacity={0.75} transform={`rotate(${r} ${x} ${y})`} />;

const IntroSeg: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const p = useSp(0.15, 14);
  const k = f / (dur * FPS);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, transformOrigin: '50% 55%', transform: `scale(${interpolate(k, [0, 1], [1.02, 1.1])})`}}>
        <Backdrop bg="plain" />
        <Sun2 />
        <FruitRow xs={[640, 800, 960, 1120, 1280]} y={650} s={0.72} kinds={['mango', 'strawberry', 'banana', 'apple', 'orange']} />
        <Actor who={SPK[0]} x={250} y={1030} s={1.05} speaking pose="wave" tl={0} ev={[]} />
        <Actor who={SPK[1] ?? SPK[0]} x={1670} y={1030} s={1.05} speaking pose="wave" tl={0} ev={[]} />
        <g transform={`translate(960 ${300 - (1 - p) * 70}) rotate(-0.8) scale(${0.9 + 0.1 * p})`} opacity={Math.min(1, p * 1.5)}>
          <g filter="url(#ps)"><rect x={-840} y={-150} width={1680} height={300} rx={14} fill={P.cream} /></g>
          <Tape x={-800} y={-150} r={-30} /><Tape x={800} y={-150} r={30} />
          <text x={0} y={-82} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={10} fill={P.blue}>{META.label}</text>
          <text x={0} y={36} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={104} fill="#3B2410">{META.title}</text>
          <rect x={-90} y={64} width={180} height={7} rx={3.5} fill="#F59E0B" />
          <text x={0} y={118} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={36} fill="#5B4636">{META.sub}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
const Sun2: React.FC = () => <g opacity={0.0} />;

const EndSeg: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const p = useSp(0.15, 14);
  const k = f / (dur * FPS);
  const fade = interpolate(f, [dur * FPS - 10, dur * FPS], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, transformOrigin: '50% 55%', transform: `scale(${interpolate(k, [0, 1], [1.1, 1.02])})`}}>
        <Backdrop bg="plain" />
        <FruitRow xs={[570, 700, 830, 960, 1090, 1220, 1350]} y={700} s={0.42} kinds={['mango', 'strawberry', 'banana', 'apple', 'orange', 'grape', 'watermelon']} t0={0.2} />
        <Actor who={SPK[0]} x={250} y={1030} s={1.0} speaking pose="wave" tl={0} ev={[]} />
        <Actor who={SPK[1] ?? SPK[0]} x={1670} y={1030} s={1.0} speaking pose="wave" tl={0} ev={[]} />
        <Heart x={760} y={560} s={0.9} /><Heart x={1160} y={560} s={0.9} ph={2} />
        <g transform={`translate(960 ${330 - (1 - p) * 60}) rotate(0.8) scale(${0.9 + 0.1 * p})`} opacity={Math.min(1, p * 1.5)}>
          <g filter="url(#ps)"><rect x={-850} y={-150} width={1700} height={300} rx={14} fill={P.cream} /></g>
          <Tape x={-810} y={-150} r={-30} /><Tape x={810} y={-150} r={30} />
          <text x={0} y={22} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={100} fill="#3B2410">{META.endTitle}</text>
          <rect x={-90} y={50} width={180} height={7} rx={3.5} fill="#F59E0B" />
          <text x={0} y={108} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={38} fill="#5B4636">{META.endSub}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const FruitVideo: React.FC = () => (
  <AbsoluteFill style={{background: '#EBD3A4'}}>
    <style>{fontCss()}</style>
    <PaperDefs />
    <FruitDefs />
    {segs.map((s, n) => {
      const a = Math.round(s.t0 * FPS); const b = n + 1 < segs.length ? Math.round(segs[n + 1].t0 * FPS) : FRUIT_FRAMES;
      return (
        <Sequence key={n} from={a} durationInFrames={b - a}>
          {s.kind === 'intro' && <IntroSeg dur={s.dur} />}
          {s.kind === 'line' && <LineSeg i={s.i} dur={s.dur} />}
          {s.kind === 'vocab' && <VocabSeg i={s.i} dur={s.dur} />}
          {s.kind === 'end' && <EndSeg dur={s.dur} />}
        </Sequence>
      );
    })}
    <Grain />
  </AbsoluteFill>
);
export const FRUIT_SEGS = segs;
