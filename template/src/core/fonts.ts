import {staticFile} from 'remotion';
export const C = {ink:'#0F172A', sky:'#0284C7', blue:'#2563EB', gold:'#F59E0B', paper:'#FFFFFF', ice:'#F0F9FF', mute:'#475569'};
export const SERIF = "'Playfair Display', 'Be Vietnam Pro', serif";
export const FONT = "'Be Vietnam Pro', sans-serif";
export const fontCss = () => {
  const faces: string[] = [];
  const sets: [string,string][] = [
    ['vietnamese','U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'],
    ['latin-ext','U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'],
    ['latin','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
  ];
  for (const w of [500,700,800]) for (const [s,r] of sets)
    faces.push(`@font-face{font-family:'Be Vietnam Pro';font-weight:${w};src:url(${staticFile(`fonts/be-vietnam-pro-${s}-${w}-normal.woff2`)}) format('woff2');unicode-range:${r};}`);
  for (const [s,r] of sets)
    faces.push(`@font-face{font-family:'Playfair Display';font-weight:700;src:url(${staticFile(`fonts/playfair-display-${s}-700-normal.woff2`)}) format('woff2');unicode-range:${r};}`);
  for (const [s2,r] of sets)
    faces.push(`@font-face{font-family:'Patrick Hand';font-weight:400;src:url(${staticFile(`fonts/patrick-hand-${s2}-400-normal.woff2`)}) format('woff2');unicode-range:${r};}`);
  return faces.join('\n');
};

export const HAND = "'Patrick Hand', 'Be Vietnam Pro', cursive";
export const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
