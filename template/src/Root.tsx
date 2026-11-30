import React from 'react';
import {Composition} from 'remotion';
import {Universal} from './core/Universal';
import {dims} from './core/layout';
import {Data} from './core/types';
import {Aroll, ArollData} from './Aroll';
import data from '../data.json';
import aroll from '../aroll.json';
// Preset kiểu cũ (giữ để tương thích): giấy cắt hội thoại, bảng nhân vật, overlay cho video 3D AI
import {FruitVideo, FRUIT_FRAMES} from './legacy/Fruit';
import {CastSheet} from './legacy/Cast';
import {OverlayVideo, OverlayData} from './legacy/Overlay';
import {V2 as TutorialV2, TUTORIAL_FRAMES} from './legacy/TutorialV2';
import overlay from '../overlay.json';

export const Root: React.FC = () => {
  const d = data as unknown as Data; const a = aroll as unknown as ArollData;
  return (
    <>
      {/* educational-clean | stickman-2d | saas-tech: meta.preset trong data.json quyết định giao diện, meta.aspect quyết định 16:9/9:16 */}
      <Composition id="Universal" component={Universal as any} defaultProps={d as any} width={1920} height={1080} fps={30} durationInFrames={30}
        calculateMetadata={({props}: any) => { const {w, h} = dims(props.meta.aspect); return {durationInFrames: Math.max(1, Math.ceil(props.totalSec * props.meta.fps)), fps: props.meta.fps, width: w, height: h}; }} />
      {/* aroll-broll */}
      <Composition id="Aroll" component={Aroll as any} defaultProps={a as any} width={1920} height={1080} fps={30} durationInFrames={30}
        calculateMetadata={({props}: any) => { const {w, h} = dims(props.style?.aspect || props.aspect); return {durationInFrames: Math.max(1, Math.ceil(props.durationSec * props.fps)), fps: props.fps, width: w, height: h}; }} />
      {/* legacy */}
      <Composition id="Overlay" component={OverlayVideo} defaultProps={{data: overlay as OverlayData}} durationInFrames={Math.round(overlay.durationSec * 30)} fps={30} width={1920} height={1080} />
      <Composition id="Cast" component={CastSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
      {/* educational-classic: video hướng dẫn giấy cắt + ảnh chụp màn hình (giữ nguyên 100% giao diện skill cũ) */}
      <Composition id="TutorialV2" component={TutorialV2} durationInFrames={TUTORIAL_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Fruit" component={FruitVideo} durationInFrames={FRUIT_FRAMES} fps={30} width={1920} height={1080} />
    </>
  );
};
