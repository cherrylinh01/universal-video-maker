import React from 'react';
import {icons} from 'lucide-react';
/** Icon vector chuẩn (lucide). name = PascalCase: 'Rocket', 'Check', 'BarChart3', 'MousePointer2'. Không dùng emoji. */
export const Icon: React.FC<{name: string; size?: number; color?: string; stroke?: number; style?: React.CSSProperties}> = ({name, size = 64, color = 'currentColor', stroke = 2, style}) => {
  const C = (icons as any)[name] || (icons as any).Circle;
  return <C size={size} color={color} strokeWidth={stroke} style={style} />;
};
