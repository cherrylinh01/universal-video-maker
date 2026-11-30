import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CAST_LIST, PaperDefs, Person, BgBack, Grain} from './paper';
/** Bảng xem trước toàn bộ nhân vật: npx remotion still src/index.ts Cast out/cast.png */
export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{background: '#EBD3A4'}}>
    <PaperDefs /><svg width={1920} height={1080}><BgBack kind="plain" />
      {CAST_LIST.map((w, i) => <Person key={w} who={w} x={130 + (i % 4) * 220 * 2 + 120 - 120 + 0} y={i < 4 ? 520 : 1000} s={0.55} mood="smile" />)}
    </svg><Grain />
  </AbsoluteFill>
);
