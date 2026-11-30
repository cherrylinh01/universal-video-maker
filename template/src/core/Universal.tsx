import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Data, PresetProps, Scene} from './types';
import {dims, safeFor} from './layout';
import {Subtitle} from './Subtitle';
import {SafeGuides} from './SafeGuides';
import {fontCss} from './fonts';
import {EducationalClean} from '../presets/EducationalClean';
import {Stickman2D} from '../presets/Stickman2D';
import {SaasTech} from '../presets/SaasTech';
import {VoxExplainer} from '../presets/VoxExplainer';
import {KineticTypography} from '../presets/KineticTypography';
import {ShortFormHook} from '../presets/ShortFormHook';
import {DataStorytelling} from '../presets/DataStorytelling';
import {CodeTerminal} from '../presets/CodeTerminal';
import {WhiteboardSketch} from '../presets/WhiteboardSketch';

type Preset = {ownSubtitles?: boolean; Scene: React.FC<PresetProps>; font: string; sfx?: (s: Scene) => {t: number; name: string; vol?: number}[]; subStyle?: {color?: string; hi?: string; bg?: string}};
export const PRESETS: Record<string, Preset> = {
  'educational-clean': EducationalClean, 'stickman-2d': Stickman2D, 'saas-tech': SaasTech,
  'vox-explainer': VoxExplainer, 'kinetic-typography': KineticTypography, 'short-form-hook': ShortFormHook,
  'data-storytelling': DataStorytelling, 'code-terminal': CodeTerminal, 'whiteboard-sketch': WhiteboardSketch,
};

const SceneView: React.FC<{sc: Scene; data: Data}> = ({sc, data}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const {w, h} = dims(data.meta.aspect);
  const safe = safeFor(data.meta.aspect);
  const P = PRESETS[sc.preset || data.meta.preset]; // cảnh có thể ghi đè preset -> kết hợp 2 preset trong 1 video
  const sfx = [...(data.meta.autoSfx && P.sfx ? P.sfx(sc) : []), ...(sc.sfx || [])];
  return (
    <AbsoluteFill>
      <P.Scene meta={data.meta} scene={sc} t={t} w={w} h={h} aspect={data.meta.aspect} safe={safe} />
      {data.meta.subtitles !== false && !P.ownSubtitles && sc.visual?.subtitles !== false && <Subtitle words={sc.words} t={t} w={w} safe={safe} font={P.font} {...(P.subStyle || {})} />}
      {sc.audio && <Audio src={staticFile(sc.audio)} />}
      {sfx.map((c, i) => <Sequence key={i} from={Math.round(c.t * fps)}><Audio src={staticFile(`sfx/${c.name}.mp3`)} volume={c.vol ?? 0.5} /></Sequence>)}
    </AbsoluteFill>
  );
};

export const Universal: React.FC<Data> = (data) => {
  const {fps} = useVideoConfig();
  const {w, h} = dims(data.meta.aspect);
  return (
    <AbsoluteFill>
      <style>{fontCss()}</style>
      {data.meta.music && <Audio src={staticFile(data.meta.music)} volume={data.meta.musicVol ?? 0.15} loop />}
      {data.scenes.map((sc) => (
        <Sequence key={sc.id} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps)}>
          <SceneView sc={sc} data={data} />
        </Sequence>
      ))}
      {data.meta.debugSafe && <SafeGuides w={w} h={h} safe={safeFor(data.meta.aspect)} />}
    </AbsoluteFill>
  );
};
