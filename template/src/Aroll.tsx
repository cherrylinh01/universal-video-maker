import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {Aspect, Word} from './core/types';
import {dims, safeFor} from './core/layout';
import {Subtitle} from './core/Subtitle';
import {SafeGuides} from './core/SafeGuides';
import {fontCss} from './core/fonts';

/** PRESET aroll-broll — dựng từ video quay sẵn.
 * aroll.json (do scripts/transcribe.py tạo, scripts/broll_plan.py điền cues):
 * {video, durationSec, fps, aspect, words:[{w,s,e}], cues:[{start,end,file,type:'video'|'image',kw}],
 *  style?:{focusX?:0-1 (căn cắt khi đổi 16:9->9:16), subYFrac?:0-1, hi?:'#hex', hiWords?:[], debugSafe?:bool, zoomIn?:bool, aspect?:'16:9'|'9:16'} } */
export type Cue = {start: number; end: number; file: string; type?: 'video' | 'image'; kw?: string};
export type ArollData = {video: string; durationSec: number; fps: number; aspect: Aspect; words: Word[]; cues: Cue[]; style?: {focusX?: number; subYFrac?: number; hi?: string; hiWords?: string[]; debugSafe?: boolean; zoomIn?: boolean; aspect?: Aspect}};
const FONT = "'Be Vietnam Pro', sans-serif";

const BRoll: React.FC<{c: Cue; w: number; h: number}> = ({c, w, h}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const n = Math.round((c.end - c.start) * fps);
  const o = interpolate(f, [0, 6, n - 6, n], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const z = 1 + 0.06 * (f / n); const st: React.CSSProperties = {width: w, height: h, objectFit: 'cover', transform: `scale(${z})`};
  return <AbsoluteFill style={{opacity: o, background: '#000'}}>{c.type === 'image' ? <Img src={staticFile(c.file)} style={st} /> : <OffthreadVideo src={staticFile(c.file)} muted style={st} />}</AbsoluteFill>;
};

export const Aroll: React.FC<ArollData> = (d) => {
  const {fps} = useVideoConfig(); const frame = useCurrentFrame(); const t = frame / fps;
  const aspect = d.style?.aspect || d.aspect; const {w, h} = dims(aspect); const safe = {...safeFor(aspect)};
  if (d.style?.subYFrac) safe.subY = h * d.style.subYFrac;
  const fx = d.style?.focusX ?? 0.5;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss()}</style>
      <OffthreadVideo src={staticFile(d.video)} style={{width: w, height: h, objectFit: 'cover', objectPosition: `${fx * 100}% 50%`}} />
      {d.cues.map((c, i) => <Sequence key={i} from={Math.round(c.start * fps)} durationInFrames={Math.round((c.end - c.start) * fps)}><BRoll c={c} w={w} h={h} /></Sequence>)}
      <Subtitle words={d.words} t={t} w={w} safe={safe} font={FONT} hi={d.style?.hi || '#FACC15'} hiWords={d.style?.hiWords ?? d.cues.map((c) => c.kw || '').filter(Boolean)} />
      {d.style?.debugSafe && <SafeGuides w={w} h={h} safe={safe} />}
    </AbsoluteFill>
  );
};
