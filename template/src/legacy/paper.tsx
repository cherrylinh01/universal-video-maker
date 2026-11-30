import React from 'react';

/* ============ Bảng màu giấy cắt ============ */
export const P = {
  wall: '#F4E6C6', wall2: '#EBD6AA', wood: '#C98F55', woodD: '#A8703E', woodL: '#E2B07A', frame: '#9A5B33',
  blue: '#3B82C4', blueL: '#5BA0DC', yellow: '#F6D84A', green: '#4DB36A', greenD: '#2E5E4E', cream: '#FBF3DD',
  skin: '#F7C9A0', skin2: '#F2B98F', skin3: '#D9A073', ink: '#1B1B1F', paper: '#FFFEF8',
};

/* ============ Định nghĩa filter dùng chung (bóng nhiều lớp + hạt giấy) ============ */
export const PaperDefs: React.FC = () => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <defs>
      <filter id="ps" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#3b2410" floodOpacity="0.22" />
        <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#3b2410" floodOpacity="0.28" />
        <feDropShadow dx="0" dy="1" stdDeviation="0.8" floodColor="#3b2410" floodOpacity="0.35" />
      </filter>
      <filter id="ps-s" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#3b2410" floodOpacity="0.25" />
        <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodColor="#3b2410" floodOpacity="0.35" />
      </filter>
      <filter id="cork" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.26  0 0 0 0 0.1  0 0 0 1.5 -0.45" />
      </filter>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 0.9 -0.28" />
      </filter>
      <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F8EBCB" /><stop offset="1" stopColor="#EBD3A4" /></linearGradient>
      <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D79E62" /><stop offset="1" stopColor="#A96F3D" /></linearGradient>
      <linearGradient id="gDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8B97F" /><stop offset="1" stopColor="#CF9658" /></linearGradient>
      <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9ED2F2" /><stop offset="1" stopColor="#DDF1FB" /></linearGradient>
      <linearGradient id="gRay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF9DD" stopOpacity="0.55" /><stop offset="1" stopColor="#FFF9DD" stopOpacity="0" /></linearGradient>
    </defs>
  </svg>
);

/** Lớp hạt giấy phủ toàn khung */
export const Grain: React.FC = () => (
  <svg width="1920" height="1080" style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.5, pointerEvents: 'none'}}>
    <rect width="1920" height="1080" filter="url(#grain)" />
  </svg>
);

/* ============ Đạo cụ giấy cắt (KHÔNG có chữ, chỉ vạch kẻ) ============ */
export const PaperCard: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; lines?: number}> = ({x, y, w = 150, h = 190, rot = 0, lines = 4}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#ps-s)">
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill={P.paper} />
    {Array.from({length: lines}).map((_, i) => <rect key={i} x={-w / 2 + 18} y={-h / 2 + 28 + i * 26} width={i === lines - 1 ? w * 0.4 : w - 36} height={5} rx={2.5} fill="#C9CED6" />)}
  </g>
);
export const PencilCup: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#ps-s)">
    {[[-22, '#E5484D', -8], [-2, '#F6D84A', 2], [18, '#3B82C4', 10]].map(([dx, c, r], i) => (
      <g key={i} transform={`rotate(${r} ${dx} 0)`}><rect x={(dx as number) - 7} y={-96 - i * 10} width={14} height={90} fill={c as string} /><path d={`M${(dx as number) - 7} ${-96 - i * 10} L${dx} ${-116 - i * 10} L${(dx as number) + 7} ${-96 - i * 10}Z`} fill="#F2D3A5" /></g>
    ))}
    <path d="M-42 -20 H42 L36 60 H-36 Z" fill="#C8553D" /><rect x={-42} y={-24} width={84} height={10} rx={4} fill="#DE6A50" />
  </g>
);
export const Leaf: React.FC<{x: number; y: number; r?: number; s?: number; c?: string}> = ({x, y, r = 0, s = 1, c = P.green}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} filter="url(#ps-s)">
    <path d="M0 0 C-60 -40 -50 -120 0 -160 C50 -120 60 -40 0 0Z" fill={c} /><path d="M0 -4 V-140" stroke="#ffffff55" strokeWidth={4} fill="none" />
  </g>
);
export const Sun: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#ps-s)">
    {Array.from({length: 12}).map((_, i) => <path key={i} d="M-9 -58 L0 -92 L9 -58Z" fill="#F6B73C" transform={`rotate(${i * 30})`} />)}
    <circle r={50} fill="#F6D84A" />
  </g>
);
export const Plant: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Leaf x={0} y={0} r={-35} s={0.9} /><Leaf x={0} y={0} r={0} s={1.15} c="#3E9E5C" /><Leaf x={0} y={0} r={35} s={0.9} c="#63C47F" />
    <g filter="url(#ps-s)"><path d="M-50 0 H50 L40 70 H-40Z" fill="#D9764F" /><rect x={-54} y={-8} width={108} height={14} rx={5} fill="#E88A62" /></g>
  </g>
);
export const Book: React.FC<{x: number; y: number; w?: number; c?: string; open?: boolean}> = ({x, y, w = 200, c = P.blue, open}) => open ? (
  <g transform={`translate(${x} ${y})`} filter="url(#ps-s)">
    <path d={`M${-w / 2} 0 L0 -30 L${w / 2} 0 L${w / 2} 22 L0 -6 L${-w / 2} 22Z`} fill={P.paper} />
    <path d={`M${-w / 2 + 16} -4 L-8 -26 M${-w / 2 + 28} 6 L-8 -14 M8 -26 L${w / 2 - 16} -4 M8 -14 L${w / 2 - 28} 6`} stroke="#C9CED6" strokeWidth={5} />
    <Leaf x={w * 0.22} y={-6} r={25} s={0.3} />
  </g>
) : (
  <g transform={`translate(${x} ${y})`} filter="url(#ps-s)"><rect x={-w / 2} y={-34} width={w} height={34} rx={4} fill={c} /><rect x={-w / 2 + 8} y={-34} width={w - 16} height={8} fill="#ffffff55" /></g>
);

/* ============ Hộp sách procedural ============ */
const BOOK_COLORS = ['#C8553D', '#3B82C4', '#F6D84A', '#4DB36A', '#E9A23B', '#7B6BC4', '#E57F6A', '#2E8B8B'];
const Books: React.FC<{x: number; y: number; w: number; h: number; seed?: number}> = ({x, y, w, h, seed = 0}) => {
  const out: React.ReactNode[] = []; let cx = x; let i = seed;
  while (cx < x + w - 30) {
    const bw = 30 + ((i * 17) % 26), bh = h * (0.68 + ((i * 29) % 30) / 100); const col = BOOK_COLORS[(i * 5 + seed) % BOOK_COLORS.length];
    out.push(<g key={cx}><rect x={cx} y={y + h - bh} width={bw} height={bh} rx={3} fill={col} filter="url(#ps-s)" /><rect x={cx + 5} y={y + h - bh + 14} width={bw - 10} height={6} fill="#ffffff66" /></g>);
    cx += bw + 3; i++;
  }
  return <>{out}</>;
};
const Shelf: React.FC<{x: number; y: number; w: number; rows: number; rh?: number; seed?: number}> = ({x, y, w, rows, rh = 170, seed = 0}) => (
  <g>
    <rect x={x - 22} y={y - 22} width={w + 44} height={rows * rh + 44} rx={10} fill={P.woodD} filter="url(#ps)" />
    <rect x={x} y={y} width={w} height={rows * rh} fill="#8A5530" />
    {Array.from({length: rows}).map((_, r) => (
      <g key={r}><Books x={x + 8} y={y + r * rh + 10} w={w - 16} h={rh - 28} seed={seed + r * 3} /><rect x={x - 8} y={y + (r + 1) * rh - 20} width={w + 16} height={20} rx={4} fill={P.woodL} filter="url(#ps-s)" /></g>
    ))}
  </g>
);
const Window: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g filter="url(#ps)">
    <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} rx={8} fill={P.woodL} />
    <rect x={x} y={y} width={w} height={h} fill="url(#gSky)" />
    <ellipse cx={x + w * 0.3} cy={y + h * 0.82} rx={w * 0.34} ry={h * 0.2} fill="#79C281" /><ellipse cx={x + w * 0.78} cy={y + h * 0.86} rx={w * 0.4} ry={h * 0.2} fill="#5DAF6C" />
    <ellipse cx={x + w * 0.62} cy={y + h * 0.26} rx={w * 0.2} ry={h * 0.08} fill="#fff" opacity={0.9} />
    <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill={P.woodL} /><rect x={x} y={y + h / 2 - 6} width={w} height={12} fill={P.woodL} />
  </g>
);
const Light: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <polygon points={`${x},${y} ${x + w},${y} ${x + w + 520},1080 ${x + 140},1080`} fill="url(#gRay)" style={{mixBlendMode: 'screen'}} opacity={0.8} />
);
const Wall: React.FC = () => <rect x={-150} y={-100} width={2220} height={1300} fill="url(#gWall)" />;
const Floor: React.FC<{y?: number}> = ({y = 760}) => <g><rect x={-150} y={y} width={2220} height={500} fill="url(#gFloor)" />{Array.from({length: 9}).map((_, i) => <rect key={i} x={-150} y={y + 20 + i * 52} width={2220} height={3} fill="#00000014" />)}</g>;
const Blackboard: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g filter="url(#ps)"><rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={8} fill={P.woodD} /><rect x={x} y={y} width={w} height={h} rx={4} fill={P.greenD} />
    <rect x={x + 40} y={y + 50} width={w * 0.5} height={6} rx={3} fill="#ffffff33" /><rect x={x + 40} y={y + 90} width={w * 0.35} height={6} rx={3} fill="#ffffff22" />
    <rect x={x} y={y + h + 18} width={w} height={14} fill={P.woodL} /></g>
);
export const Board: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#ps)">
    <rect x={-190} y={-130} width={380} height={260} rx={8} fill={P.wood} /><rect x={-170} y={-110} width={340} height={220} rx={4} fill={P.paper} />
    {[['#E5484D', -130], ['#4DB36A', -50], ['#7B6BC4', 30], ['#3B82C4', 100]].map(([c, dx], i) => <rect key={i} x={(dx as number) - 5} y={20} width={64} height={64} rx={4} fill={c as string} />)}
    <rect x={-140} y={-80} width={220} height={8} rx={4} fill="#C9CED6" /><rect x={-140} y={-50} width={160} height={8} rx={4} fill="#C9CED6" />
  </g>
);

/* ============ Các bối cảnh: lớp 'back' nằm sau nhân vật, 'front' nằm trước ============ */
export type BgKind = 'class' | 'shelf' | 'cork' | 'desk' | 'plain';

export const BgBack: React.FC<{kind: BgKind}> = ({kind}) => {
  if (kind === 'class') return (
    <g><Wall /><Floor /><Window x={90} y={150} w={380} h={420} /><Light x={90} y={160} w={380} />
      <Blackboard x={640} y={170} w={760} h={330} />
      <rect x={1560} y={120} width={150} height={150} rx={75} fill={P.paper} filter="url(#ps-s)" /><path d="M1635 195 V150 M1635 195 L1670 205" stroke={P.ink} strokeWidth={7} strokeLinecap="round" />
      <Plant x={1600} y={760} s={1.2} />
      <Board x={1180} y={640} s={0.0} /></g>
  );
  if (kind === 'shelf') return (
    <g><Wall /><Floor y={800} /><Window x={80} y={140} w={320} h={380} /><Light x={80} y={150} w={320} />
      <Shelf x={780} y={90} w={1040} rows={4} rh={165} seed={2} /><Plant x={560} y={800} s={1.4} /></g>
  );
  if (kind === 'cork') return (
    <g><Wall /><Floor y={880} />
      <g filter="url(#ps)"><rect x={90} y={60} width={1740} height={780} rx={14} fill={P.frame} /></g>
      <rect x={120} y={90} width={1680} height={720} rx={6} fill="#C99A62" /><rect x={120} y={90} width={1680} height={720} rx={6} filter="url(#cork)" opacity={0.95} />
      <rect x={90} y={820} width={1740} height={30} rx={8} fill={P.frame} filter="url(#ps-s)" />
      <rect x={170} y={800} width={110} height={30} rx={5} fill="#BFE3EE" filter="url(#ps-s)" /><rect x={1560} y={802} width={140} height={26} rx={5} fill="#F2E7B5" filter="url(#ps-s)" />
      <Leaf x={1750} y={120} r={150} s={0.5} /></g>
  );
  if (kind === 'desk') return (
    <g><Wall /><Window x={1180} y={90} w={420} h={360} /><Light x={1180} y={100} w={420} />
      <Shelf x={120} y={80} w={560} rows={2} rh={170} seed={5} /><Plant x={1000} y={700} s={1.1} /></g>
  );
  return <g><Wall /><Floor y={880} /></g>;
};

export const BgFront: React.FC<{kind: BgKind}> = ({kind}) => {
  const Desk: React.FC<{y: number}> = ({y}) => (
    <g><g filter="url(#ps)"><rect x={-150} y={y} width={2220} height={1080 - y + 150} fill="url(#gDesk)" /></g>
      <rect x={-150} y={y} width={2220} height={16} fill={P.woodL} />
      {Array.from({length: 5}).map((_, i) => <path key={i} d={`M-150 ${y + 70 + i * 60} Q 600 ${y + 55 + i * 60} 1200 ${y + 78 + i * 60} T 2070 ${y + 66 + i * 60}`} stroke="#00000010" strokeWidth={4} fill="none" />)}</g>
  );
  if (kind === 'class') return <g><Desk y={850} /><Book x={1150} y={850} c={P.blue} /><Book x={1150} y={816} c="#C8553D" w={180} /><PencilCup x={1500} y={862} s={0.9} /><Book x={760} y={880} open w={260} /></g>;
  if (kind === 'shelf') return <g><Desk y={860} /><Book x={1450} y={862} open w={300} /><PencilCup x={1200} y={872} s={0.9} /></g>;
  if (kind === 'desk') return (
    <g><Desk y={600} />
      <PaperCard x={820} y={780} rot={-12} /><PaperCard x={1030} y={820} rot={8} /><PaperCard x={1240} y={780} rot={-5} w={160} /><Book x={1500} y={760} open w={330} />
      <Sun x={760} y={700} s={0.8} /><Plant x={1700} y={700} s={1.1} /><PencilCup x={1010} y={640} s={1} /></g>
  );
  return null;
};

/* ============ Nhân vật giấy cắt ============ */
export type Pose = 'idle' | 'wave' | 'chin' | 'point' | 'paste' | 'hold' | 'write';
export type Who = 'teacher' | 'boy' | 'girl' | 'man' | 'grandma' | 'girl2' | 'boy2' | 'girl3';
/** Danh sách nhân vật có sẵn (đa dạng giới, tuổi, màu da, kiểu tóc, kính, khăn trùm đầu) */
export const CAST_LIST: Who[] = ['teacher', 'boy', 'girl', 'man', 'grandma', 'girl2', 'boy2', 'girl3'];
const SPEC = {
  teacher: {skin: P.skin, shirt: P.blue, collar: '#7DB9EA', hair: '#1B1B1F', glasses: true},
  boy: {skin: P.skin2, shirt: '#7BC47F', collar: '#A6DDA9', hair: '#2A1D17', glasses: false},
  girl: {skin: P.skin3, shirt: '#E57F6A', collar: '#F2A998', hair: '#7B4B2A', glasses: false},
  man: {skin: '#E8B48A', shirt: '#E8EDF3', collar: '#B8C4D4', hair: '#23201E', glasses: false},
  grandma: {skin: '#F3CDA8', shirt: '#9B7BC4', collar: '#C4AEE3', hair: '#D2D2DA', glasses: true},
  girl2: {skin: '#E3AD7C', shirt: '#4FB3A9', collar: '#8FD6CE', hair: '#2A1D17', glasses: false},
  boy2: {skin: '#B97D4F', shirt: '#F6B93B', collar: '#FAD27A', hair: '#1E1612', glasses: true},
  girl3: {skin: '#F1C29A', shirt: '#7B6BC4', collar: '#A79BE0', hair: '#6D5BB8', glasses: false},
};
const ARMS: Record<Pose, {L: number[]; R: number[]}> = {
  idle: {L: [-115, -150, -175, -60, -95, 5], R: [115, -150, 175, -60, 95, 5]},
  wave: {L: [-115, -150, -175, -60, -95, 5], R: [115, -150, 205, -250, 190, -430]},
  chin: {L: [-115, -150, -175, -60, -95, 5], R: [115, -150, 190, -50, 55, -215]},
  point: {L: [-115, -150, -175, -60, -95, 5], R: [115, -150, 260, -230, 430, -300]},
  paste: {L: [-115, -150, -175, -60, -95, 5], R: [115, -150, 215, -215, 270, -340]},
  hold: {L: [-115, -150, -215, -90, -205, -110], R: [115, -150, 215, -90, 205, -110]},
  write: {L: [-115, -150, -150, -40, -60, -10], R: [115, -150, 190, -50, 90, -20]},
};

export const Person: React.FC<{who: Who; pose?: Pose; x: number; y: number; s?: number; flip?: boolean; mood?: 'smile' | 'happy' | 'think'; look?: number; sway?: number}> = ({who, pose = 'idle', x, y, s = 1, flip, mood = 'smile', look = 0, sway = 0}) => {
  const sp = SPEC[who]; const a = ARMS[pose];
  const arm = (pts: number[]) => <g key={pts.join()}><path d={`M${pts[0]} ${pts[1]} L${pts[2]} ${pts[3]} L${pts[4]} ${pts[5]}`} stroke={sp.shirt} strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={pts[4]} cy={pts[5]} r={31} fill={sp.skin} /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s}) rotate(${sway})`}>
      <g filter="url(#ps)">
        {/* tóc sau */}
        {who === 'teacher' && <path d="M-118 -300 C-122 -430 122 -430 118 -300 L120 -190 C60 -170 -60 -170 -120 -190Z" fill={sp.hair} />}
        {who === 'girl' && <path d="M-120 -300 C-124 -430 124 -430 120 -300 L128 -170 C60 -150 -60 -150 -128 -170Z" fill={sp.hair} />}
        {who === 'grandma' && <><circle cx={0} cy={-432} r={54} fill={sp.hair} /><path d="M-112 -300 C-118 -420 118 -420 112 -300Z" fill={sp.hair} /></>}
        {who === 'girl2' && <><circle cx={-92} cy={-412} r={46} fill={sp.hair} /><circle cx={92} cy={-412} r={46} fill={sp.hair} /></>}
        {who === 'girl3' && <path d="M-150 -300 C-156 -470 156 -470 150 -300 L172 -160 C80 -130 -80 -130 -172 -160Z" fill={sp.hair} />}
        {/* thân */}
        <path d="M-180 10 C-180 -110 -130 -190 0 -190 C130 -190 180 -110 180 10Z" fill={sp.shirt} />
        <rect x={-34} y={-235} width={68} height={60} rx={24} fill={sp.skin} />
        <path d="M-60 -195 L0 -140 L60 -195 L40 -205 L0 -170 L-40 -205Z" fill={sp.collar} />
        {/* đầu */}
        <ellipse cx={-98} cy={-300} rx={20} ry={28} fill={sp.skin} /><ellipse cx={98} cy={-300} rx={20} ry={28} fill={sp.skin} />
        <ellipse cx={0} cy={-305} rx={104} ry={110} fill={sp.skin} />
      </g>
      {/* tóc trước */}
      {who === 'teacher' && <path d="M-110 -312 C-118 -470 118 -470 110 -312 C82 -372 30 -370 -8 -342 C-40 -370 -85 -366 -110 -312Z" fill={sp.hair} />}
      {who === 'girl' && <path d="M-112 -312 C-120 -470 120 -470 112 -312 C72 -378 -10 -385 -50 -350 C-70 -338 -95 -332 -112 -312Z" fill={sp.hair} />}
      {who === 'man' && <g fill={sp.hair}><path d="M-108 -318 C-112 -438 112 -438 108 -318 C82 -376 20 -386 -22 -364 C-60 -388 -95 -362 -108 -318Z" /><path d="M-36 -258 Q-18 -274 0 -264 Q18 -274 36 -258 Q18 -250 0 -255 Q-18 -250 -36 -258Z" /></g>}
      {who === 'grandma' && <path d="M-110 -312 C-118 -450 118 -450 110 -312 C80 -368 20 -380 -10 -352 C-40 -376 -85 -366 -110 -312Z" fill={sp.hair} />}
      {who === 'girl2' && <path d="M-108 -312 C-114 -440 114 -440 108 -312 C72 -372 -72 -372 -108 -312Z" fill={sp.hair} />}
      {who === 'boy2' && <g fill={sp.hair}>{[-84, -56, -28, 0, 28, 56, 84].map((cx, i) => <circle key={i} cx={cx} cy={-392 - (i === 0 || i === 6 ? -16 : i % 2 ? 6 : 14)} r={32} />)}<path d="M-104 -318 C-108 -400 108 -400 104 -318 C70 -366 -70 -366 -104 -318Z" /></g>}
      {who === 'girl3' && <path fillRule="evenodd" d="M-146 -305 a146 160 0 1 0 292 0 a146 160 0 1 0 -292 0Z M-96 -298 a96 102 0 1 0 192 0 a96 102 0 1 0 -192 0Z" fill={sp.hair} />}
      {who === 'boy' && <g fill={sp.hair}><path d="M-106 -312 C-112 -440 112 -440 106 -312 C70 -372 -70 -372 -106 -312Z" /><path d="M-100 -390 L-90 -450 L-55 -415 L-35 -470 L-5 -420 L25 -472 L48 -418 L85 -455 L98 -385Z" /></g>}
      {/* mắt */}
      {[-42, 42].map((ex) => <g key={ex}><circle cx={ex} cy={-300} r={19} fill="#fff" /><circle cx={ex + look} cy={-298} r={9} fill={P.ink} /></g>)}
      {sp.glasses && <g fill="none" stroke={P.ink} strokeWidth={7}><circle cx={-42} cy={-300} r={31} /><circle cx={42} cy={-300} r={31} /><path d="M-11 -302 H11" /><path d="M-73 -304 L-100 -310 M73 -304 L100 -310" /></g>}
      <circle cx={-66} cy={-255} r={13} fill="#F29A8A" opacity={0.55} /><circle cx={66} cy={-255} r={13} fill="#F29A8A" opacity={0.55} />
      {mood === 'happy' ? <path d="M-30 -250 Q0 -205 30 -250Z" fill="#8B2E2E" /> : mood === 'think' ? <circle cx={0} cy={-246} r={9} fill="#8B2E2E" /> : <path d="M-28 -252 Q0 -226 28 -252" stroke="#8B2E2E" strokeWidth={7} strokeLinecap="round" fill="none" />}
      {/* tay */}
      <g filter="url(#ps-s)">
        {pose === 'paste' && <g transform={`translate(${a.R[4]} ${a.R[5]}) rotate(-12)`}><rect x={-60} y={-95} width={120} height={150} rx={4} fill={P.paper} />{[0, 1, 2].map((i) => <rect key={i} x={-38} y={-65 + i * 24} width={76} height={5} rx={2} fill="#C9CED6" />)}</g>}
        {pose === 'hold' && <g><rect x={-230} y={-230} width={460} height={230} rx={8} fill={P.wood} /><rect x={-210} y={-210} width={420} height={190} rx={4} fill={P.paper} />{['#E5484D', '#4DB36A', '#7B6BC4', '#3B82C4'].map((c, i) => <rect key={i} x={-176 + i * 90} y={-120} width={66} height={66} rx={4} fill={c} />)}</g>}
        {arm(a.L)}{arm(a.R)}
      </g>
    </g>
  );
};
