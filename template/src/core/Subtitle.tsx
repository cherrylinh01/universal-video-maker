import React from 'react';
import {Word, Safe} from './types';
/** Phụ đề karaoke theo từ: chia thành các dòng ≤ safe.subMax ký tự, hiện dòng đang nói, từ đã đọc đổi màu.
 * Đặt trong vùng an toàn (đáy = safe.subY). Có nền mờ để đọc được trên mọi hình, KHÔNG che giữa khung. */
export const Subtitle: React.FC<{words: Word[]; t: number; w: number; safe: Safe; font: string; color?: string; hi?: string; bg?: string; hiWords?: string[]}> = ({words, t, w, safe, font, color = '#fff', hi = '#FACC15', bg = 'rgba(0,0,0,.55)', hiWords = []}) => {
  if (!words.length) return null;
  const lines: Word[][] = []; let cur: Word[] = [], len = 0;
  for (const x of words) {
    if (len + x.w.length + 1 > safe.subMax && cur.length) { lines.push(cur); cur = []; len = 0; }
    cur.push(x); len += x.w.length + 1;
  }
  if (cur.length) lines.push(cur);
  let idx = lines.findIndex((l) => t <= l[l.length - 1].e + 0.15);
  if (idx < 0) idx = lines.length - 1;
  if (t < words[0].s - 0.2) return null;
  const line = lines[idx];
  if (t < line[0].s - 0.5 || t > line[line.length - 1].e + 0.6) return null;
  const isHi = (x: string) => hiWords.some((k) => x.toLowerCase().includes(k.toLowerCase()));
  return (
    <div style={{position: 'absolute', left: safe.left, width: w - safe.left - safe.right, bottom: undefined, top: safe.subY - safe.subSize * 1.5, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: bg, borderRadius: 18, padding: '10px 28px', fontFamily: font, fontSize: safe.subSize, fontWeight: 700, lineHeight: 1.25, textAlign: 'center', color, textShadow: '0 2px 6px rgba(0,0,0,.35)'}}>
        {line.map((x, i) => (
          <span key={i} style={{color: t >= x.s - 0.02 ? (isHi(x.w) ? '#34D399' : hi) : color}}>{x.w}{i < line.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
    </div>
  );
};
