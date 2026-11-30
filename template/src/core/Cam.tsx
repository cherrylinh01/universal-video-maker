import React from 'react';
import {ease} from './helpers';

export type Focus = {x: number; y: number; z: number; at: number; box?: {x0: number; x1: number; y0: number; y1: number}};
/** Camera: zoom/pan. focus.box = vùng PHẢI còn nằm trọn trong khung khi zoom (z tự giảm nếu cần) -> không cắt mất chữ/icon quan trọng. */
export const Cam: React.FC<{v: any; t: number; dur: number; w: number; h: number; children: any; focus?: Focus}> = ({v, t, dur, w, h, children, focus}) => {
  let cx = w / 2, cy = h / 2, z = 1;
  const c = v.camera;
  if (c) { const k = ease(t / dur); cx = (c.from.x + (c.to.x - c.from.x) * k) * w; cy = (c.from.y + (c.to.y - c.from.y) * k) * h; z = c.from.z + (c.to.z - c.from.z) * k; }
  else { z = 1 + 0.04 * (t / dur); }
  if (focus) {
    let fz = focus.z, fx = focus.x * w, fy = focus.y * h;
    if (focus.box) {
      const b = focus.box; fz = Math.max(1, Math.min(fz, w / (b.x1 - b.x0), h / (b.y1 - b.y0)));
      fx = Math.min(Math.max(fx, b.x1 - w / (2 * fz)), b.x0 + w / (2 * fz)); fy = Math.min(Math.max(fy, b.y1 - h / (2 * fz)), b.y0 + h / (2 * fz));
      if (b.x1 - b.x0 > w / fz) fx = (b.x0 + b.x1) / 2; if (b.y1 - b.y0 > h / fz) fy = (b.y0 + b.y1) / 2;
    }
    const k = ease((t - focus.at) / 0.8); cx += (fx - cx) * k; cy += (fy - cy) * k; z += (fz - z) * k;
  }
  // gốc biến đổi sao cho vùng nhìn thấy có tâm (cx,cy) và không lộ ra ngoài canvas
  const axis = (cc: number, W: number) => { if (z <= 1.0001) return W / 2; const left = Math.min(Math.max(cc - W / (2 * z), 0), W - W / z); return (left * z) / (z - 1); };
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${axis(cx, w)}px ${axis(cy, h)}px`, transform: `scale(${z})`}}>{children}</div>;
};
