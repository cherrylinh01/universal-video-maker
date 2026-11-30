import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {fontCss, FONT, SERIF} from './theme';

/** Lớp phủ cho video 3D/AI có sẵn (Gemini/Veo, Flow...): đặt video vào public/, ghi overlay.json, render ra 1920x1080 30fps.
 *  - Phụ đề tự viết lại (đúng tên người nói, có dòng tiếng Việt), từ đọc dần theo thời gian chia đều trong [start,end]
 *  - Thẻ tiêu đề mở đầu (title) và thẻ kết (endTitle) tuỳ chọn
 *  overlay.json: {"video":"clip.mp4","durationSec":20,"fps":30,"title":{"label":"","text":"","sub":"","until":2.5},"endCard":{"text":"","sub":"","from":17.5},
 *                 "speakers":{"Leo":"#5CC8FF","Bookmark":"#FFB75C"},"lines":[{"who":"Leo","en":"...","vi":"...","start":9.5,"end":12.8}]} */
export type OverlayData = {
  video: string; durationSec: number; fps?: number; cover?: boolean;
  title?: {label?: string; text: string; sub?: string; until: number};
  endCard?: {text: string; sub?: string; from: number};
  speakers?: Record<string, string>;
  lines: {who: string; en: string; vi?: string; start: number; end: number}[];
};
const FALLBACK = ['#FF8FA3', '#5CC8FF', '#8EE0A8', '#FFD27A'];

export const OverlayVideo: React.FC<{data: OverlayData}> = ({data}) => {
  const f = useCurrentFrame(); const fps = data.fps ?? 30; const t = f / fps;
  const names = Array.from(new Set(data.lines.map((l) => l.who)));
  const color = (w: string) => data.speakers?.[w] ?? FALLBACK[names.indexOf(w) % FALLBACK.length];
  const line = data.lines.find((l) => t >= l.start - 0.05 && t <= l.end + 0.25);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss()}</style>
      <OffthreadVideo src={staticFile(data.video)} style={{width: 1920, height: 1080, objectFit: data.cover ? 'cover' : 'contain'}} />
      {data.title && t < data.title.until && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: interpolate(t, [0, 0.4, data.title.until - 0.4, data.title.until], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          <div style={{background: 'rgba(30,18,8,0.55)', padding: '36px 70px', borderRadius: 28, textAlign: 'center'}}>
            {data.title.label && <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: 10, color: '#FBBF24', marginBottom: 14}}>{data.title.label}</div>}
            <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 92, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.5)'}}>{data.title.text}</div>
            {data.title.sub && <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 36, color: '#F1E7D6', marginTop: 12}}>{data.title.sub}</div>}
          </div>
        </AbsoluteFill>
      )}
      {line && (() => {
        const words = line.en.split(' '); const p = (t - line.start) / Math.max(0.1, line.end - line.start - 0.3);
        const cur = Math.min(words.length - 1, Math.floor(Math.max(0, p) * words.length)); const c = color(line.who);
        return (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 48, display: 'flex', justifyContent: 'center', opacity: interpolate(t, [line.start - 0.05, line.start + 0.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
            <div style={{maxWidth: 1600, padding: '16px 44px 18px', borderRadius: 28, background: 'rgba(25,14,6,0.7)', borderLeft: `12px solid ${c}`, textAlign: 'center'}}>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 24, letterSpacing: 4, color: c, marginBottom: 4}}>{line.who.toUpperCase()}</div>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.2, color: '#fff', textShadow: '0 3px 8px rgba(0,0,0,0.6)'}}>
                {words.map((w, i) => <React.Fragment key={i}><span style={{color: i <= cur && p >= 0 ? c : '#fff', textDecoration: i === cur ? 'underline' : 'none', textDecorationThickness: 6, textUnderlineOffset: 10, marginRight: '0.12em'}}>{w}</span>{' '}</React.Fragment>)}
              </div>
              {line.vi && <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 36, color: '#FDEBD0', marginTop: 6}}>{line.vi}</div>}
            </div>
          </div>
        );
      })()}
      {data.endCard && t >= data.endCard.from && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: interpolate(t, [data.endCard.from, data.endCard.from + 0.4], [0, 1], {extrapolateRight: 'clamp'})}}>
          <div style={{background: 'rgba(30,18,8,0.6)', padding: '36px 70px', borderRadius: 28, textAlign: 'center'}}>
            <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 88, color: '#fff'}}>{data.endCard.text}</div>
            {data.endCard.sub && <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 36, color: '#F1E7D6', marginTop: 12}}>{data.endCard.sub}</div>}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
