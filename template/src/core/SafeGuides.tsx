import React from 'react';
import {Safe} from './types';
/** Bật bằng meta.debugSafe=true: vẽ khung vùng an toàn + dải phụ đề để kiểm tra bằng mắt khi render still. */
export const SafeGuides: React.FC<{w: number; h: number; safe: Safe}> = ({w, h, safe}) => (
  <svg width={w} height={h} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <rect x={safe.left} y={safe.top} width={w - safe.left - safe.right} height={h - safe.top - safe.bottom} fill="none" stroke="#22C55E" strokeWidth={4} strokeDasharray="18 12" />
    <rect x={0} y={0} width={w} height={safe.top} fill="rgba(239,68,68,.18)" />
    <rect x={0} y={h - safe.bottom} width={w} height={safe.bottom} fill="rgba(239,68,68,.18)" />
    <rect x={w - safe.right} y={safe.top} width={safe.right} height={h - safe.top - safe.bottom} fill="rgba(239,68,68,.18)" />
    <line x1={safe.left} x2={w - safe.right} y1={safe.subY} y2={safe.subY} stroke="#3B82F6" strokeWidth={3} />
    <text x={safe.left + 10} y={safe.top + 40} fill="#16A34A" fontSize={32} fontFamily="monospace">SAFE ZONE (đỏ = vùng cấm)</text>
  </svg>
);
