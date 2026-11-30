import React from 'react';
import {AbsoluteFill, Img, staticFile, interpolate} from 'remotion';
import {PresetProps, Scene} from '../core/types';
import {contentBottom} from '../core/layout';
import {Icon} from '../core/Icon';
import {easeOut, ease, revealTimes} from '../core/helpers';

/** PRESET #1 educational-clean — nền trắng sáng, chữ Times New Roman, bố cục hướng dẫn từng bước.
 * visual: {kind:'title'|'steps'|'summary', step?, stepLabel?, title, sub?, bullets:[str|{text,key}],
 *          image?:'images/a.png', imageRatio?:1.6, highlight?:{x,y,w,h}(0-1 trên ảnh)} */
const SERIF = "'Times New Roman', Times, Tinos, 'Liberation Serif', serif";
const INK = '#111827', MUTE = '#4B5563', ACC = '#1D4ED8', LINE = '#E5E7EB';

const Bullets: React.FC<{sc: Scene; t: number; size: number; items: any[]; check?: boolean}> = ({sc, t, size, items, check}) => {
  const rt = revealTimes(sc, items.length, items.map((b) => (typeof b === 'string' ? undefined : b.key)));
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: size * 0.55}}>
      {items.map((b, i) => {
        const txt = typeof b === 'string' ? b : b.text; const k = easeOut((t - rt[i]) / 0.4);
        const cur = t >= rt[i] && (i === items.length - 1 || t < rt[i + 1]);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'flex-start', gap: 22, opacity: k, transform: `translateY(${(1 - k) * 22}px)`, fontFamily: SERIF, fontSize: size, lineHeight: 1.25, color: INK, fontWeight: cur ? 700 : 400}}>
            <div style={{flex: '0 0 auto', width: size * 1.05, height: size * 1.05, borderRadius: '50%', background: check ? '#16A34A' : ACC, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 700, marginTop: 2}}>
              {check ? <Icon name="Check" size={size * 0.62} color="#fff" stroke={3.5} /> : i + 1}
            </div>
            <div>{txt}</div>
          </div>
        );
      })}
    </div>
  );
};

const Shot: React.FC<{v: any; t: number; sc: Scene; width: number}> = ({v, t, sc, width}) => {
  const ratio = v.imageRatio || 1.6; const height = width / ratio; const k = easeOut((t - 0.15) / 0.5);
  const hl = v.highlight; const hk = ease((t - (sc.lead + 0.6)) / 0.5);
  return (
    <div style={{position: 'relative', width, height, borderRadius: 14, overflow: 'hidden', boxShadow: '0 10px 40px rgba(17,24,39,.18)', border: `2px solid ${LINE}`, opacity: k, transform: `scale(${0.96 + 0.04 * k})`, background: '#fff'}}>
      <Img src={staticFile(v.image)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      {hl && <div style={{position: 'absolute', left: `${hl.x * 100}%`, top: `${hl.y * 100}%`, width: `${hl.w * 100}%`, height: `${hl.h * 100}%`, border: '5px solid #EF4444', borderRadius: 10, boxShadow: '0 0 0 9999px rgba(255,255,255,.55)', opacity: hk}} />}
    </div>
  );
};

const Scn: React.FC<PresetProps> = ({scene: sc, t, w, h, aspect, safe}) => {
  const v = sc.visual || {}; const port = aspect === '9:16';
  const cb = contentBottom(aspect, h, true);
  const x0 = safe.left, cw = w - safe.left - safe.right, y0 = safe.top;
  const fade = interpolate(t, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'});
  const titleSize = port ? 76 : 84, bulletSize = port ? 46 : 46;
  const kind = v.kind || 'steps';

  if (kind === 'title') {
    const k = easeOut(t / 0.6);
    return (
      <AbsoluteFill style={{background: '#fff', opacity: fade}}>
        <div style={{position: 'absolute', left: x0, width: cw, top: y0, height: cb - y0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 28, transform: `translateY(${(1 - k) * 30}px)`, opacity: k}}>
          <div style={{width: 120, height: 6, background: ACC, borderRadius: 3}} />
          <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: port ? 96 : 118, color: INK, lineHeight: 1.1}}>{v.title}</div>
          {v.sub && <div style={{fontFamily: SERIF, fontSize: port ? 48 : 52, color: MUTE, fontStyle: 'italic'}}>{v.sub}</div>}
        </div>
      </AbsoluteFill>
    );
  }

  const stepChip = v.step != null && (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18}}>
      <div style={{width: 76, height: 76, borderRadius: '50%', background: ACC, color: '#fff', fontFamily: SERIF, fontWeight: 700, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{v.step}</div>
      <div style={{fontFamily: SERIF, fontSize: 36, letterSpacing: 3, textTransform: 'uppercase', color: ACC, fontWeight: 700}}>{v.stepLabel || 'Bước'} {v.step}</div>
    </div>
  );
  const title = <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: titleSize, color: INK, lineHeight: 1.12, marginBottom: 30, opacity: easeOut(t / 0.4)}}>{v.title}</div>;
  const items = v.bullets || [];

  if (port) {
    const imgW = cw; const imgH = v.image ? imgW / (v.imageRatio || 1.6) : 0;
    return (
      <AbsoluteFill style={{background: '#fff', opacity: fade}}>
        <div style={{position: 'absolute', left: x0, width: cw, top: y0, bottom: h - cb}}>
          {stepChip}{title}
          {v.image && <div style={{marginBottom: 30}}><Shot v={v} t={t} sc={sc} width={imgW} /></div>}
          <Bullets sc={sc} t={t} size={bulletSize - (v.image ? 4 : 0)} items={items} check={kind === 'summary'} />
        </div>
      </AbsoluteFill>
    );
  }
  const hasImg = !!v.image; const colL = hasImg ? cw * 0.44 : cw * 0.8;
  return (
    <AbsoluteFill style={{background: '#fff', opacity: fade}}>
      <div style={{position: 'absolute', left: x0, width: colL, top: y0, height: cb - y0, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {stepChip}{title}
        <Bullets sc={sc} t={t} size={bulletSize} items={items} check={kind === 'summary'} />
      </div>
      {hasImg && <div style={{position: 'absolute', left: x0 + colL + 60, top: y0, width: cw - colL - 60, height: cb - y0, display: 'flex', alignItems: 'center'}}><Shot v={v} t={t} sc={sc} width={cw - colL - 60} /></div>}
      <div style={{position: 'absolute', left: x0, top: y0 - 30, width: cw, height: 2, background: LINE}} />
    </AbsoluteFill>
  );
};
export const EducationalClean = {Scene: Scn, font: SERIF, subStyle: {color: '#fff', hi: '#FDE047', bg: 'rgba(17,24,39,.82)'}};
