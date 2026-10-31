import type { ReactElement } from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import type { StickerKey } from '@/core/stickers';
import { colors } from '@/core/theme/colors';

const INK = colors.ink;
const LINE = {
  stroke: INK,
  strokeWidth: 2.2,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;
const THIN = { ...LINE, strokeWidth: 1.6 } as const;

/** Uygulamaya özel, elle çizilmiş görünümlü stickerlar (48×48). */
const DRAWINGS: Record<StickerKey, () => ReactElement> = {
  book: () => (
    <>
      <Path d="M36 10 L39 11.5 V41.5 L36 40 Z" fill="#FFFFFF" {...LINE} />
      <Rect x={10} y={8} width={26} height={32} rx={3} fill="#8EC5FF" {...LINE} />
      <Path d="M15.5 8 V40" {...LINE} />
      <Rect x={19} y={15} width={12} height={6} rx={1.5} fill="#FFFFFF" {...THIN} />
      <Path d="M27 40 V45.5 L29.5 43.5 L32 45.5 V40" fill="#FF6B81" {...THIN} />
    </>
  ),
  bag: () => (
    <>
      <Path d="M18 12 Q18 5.5 24 5.5 Q30 5.5 30 12" fill="none" {...LINE} />
      <Rect x={10.5} y={11} width={27} height={31} rx={8} fill="#F4A261" {...LINE} />
      <Rect x={16} y={26} width={16} height={12} rx={4} fill="#F8C79E" {...LINE} />
      <Path d="M16 30.5 H32" {...THIN} />
      <Circle cx={24} cy={19} r={1.6} fill={INK} />
    </>
  ),
  coffee: () => (
    <>
      <Path
        d="M18 13 Q15.5 10 18 7 M24.5 13 Q22 10 24.5 7"
        fill="none"
        {...THIN}
        stroke="#B9A89A"
      />
      <Path d="M33 21 Q40.5 21 40.5 27.5 Q40.5 34 32.5 33" fill="none" {...LINE} />
      <Path d="M11 18 H33 V34 Q33 41 26 41 H18 Q11 41 11 34 Z" fill="#FFFFFF" {...LINE} />
      <Ellipse cx={22} cy={18} rx={11} ry={2.8} fill="#8B5E3C" {...THIN} />
      <Path
        d="M22 34.5 Q18.5 31.5 19.6 29.4 Q21 27.6 22 29.6 Q23 27.6 24.4 29.4 Q25.5 31.5 22 34.5 Z"
        fill="#FF6B81"
      />
    </>
  ),
  sneaker: () => (
    <>
      <Path
        d="M6.5 30 Q6.5 22.5 12 21.5 L19.5 20.5 Q23.5 12.5 30 16.5 L34 22 Q42 24 42 30 Z"
        fill="#FF8FAB"
        {...LINE}
      />
      <Path d="M5 30 H43 Q43 36 38 36 H9.5 Q5 36 5 30 Z" fill="#FFFFFF" {...LINE} />
      <Path d="M21 21.5 L25.5 19 M23 25 L27.5 22.5" {...THIN} />
      <Path d="M33 30 V36 M27 30 V36" {...THIN} stroke="#D9D2C7" />
    </>
  ),
  basket: () => (
    <>
      <Path d="M14 20 Q24 5 34 20" fill="none" {...LINE} />
      <Path d="M8 20 H40 L36 40 Q35.5 42 33.5 42 H14.5 Q12.5 42 12 40 Z" fill="#F6C453" {...LINE} />
      <Path
        d="M10.3 26 H37.7 M11.5 32.5 H36.5 M18 20 L19.5 42 M24 20 V42 M30 20 L28.5 42"
        {...THIN}
      />
      <Circle cx={30} cy={13} r={4} fill="#7BD389" {...THIN} />
    </>
  ),
  cat: () => (
    <>
      <Path d="M11.5 21 L12.5 7.5 L22 15 Z M36.5 21 L35.5 7.5 L26 15 Z" fill="#F2B880" {...LINE} />
      <Path d="M14 16 L14.6 11 L18.5 14 Z M34 16 L33.4 11 L29.5 14 Z" fill="#FFC8DD" />
      <Ellipse cx={24} cy={27} rx={15} ry={13} fill="#F2B880" {...LINE} />
      <Circle cx={18} cy={25.5} r={1.9} fill={INK} />
      <Circle cx={30} cy={25.5} r={1.9} fill={INK} />
      <Circle cx={14.5} cy={30} r={2.4} fill="#FF8FAB" opacity={0.6} />
      <Circle cx={33.5} cy={30} r={2.4} fill="#FF8FAB" opacity={0.6} />
      <Path d="M22.5 29.6 H25.5 L24 31.4 Z" fill="#FF6B81" />
      <Path d="M24 31.4 Q22.3 34.4 20.3 32.6 M24 31.4 Q25.7 34.4 27.7 32.6" fill="none" {...THIN} />
      <Path d="M7 26 L13 27.5 M7 31 L13 30 M41 26 L35 27.5 M41 31 L35 30" {...THIN} />
    </>
  ),
  star: () => (
    <>
      <Path
        d="M24 6.5 L28.7 18.5 L41.1 19.4 L31.6 27.5 L34.6 39.6 L24 33 L13.4 39.6 L16.4 27.5 L6.9 19.4 L19.3 18.5 Z"
        fill="#FFD43B"
        {...LINE}
      />
      <Circle cx={21} cy={24} r={1.3} fill={INK} />
      <Circle cx={27} cy={24} r={1.3} fill={INK} />
      <Path d="M21.5 27.8 Q24 30.3 26.5 27.8" fill="none" {...THIN} />
    </>
  ),
  heart: () => (
    <>
      <Path
        d="M24 40.5 C10 31.5 6 22.5 11 15 C15 9.8 21 10.8 24 16 C27 10.8 33 9.8 37 15 C42 22.5 38 31.5 24 40.5 Z"
        fill="#FF6B81"
        {...LINE}
      />
      <Path
        d="M14.5 19 Q15.3 15.6 18.6 14.6"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </>
  ),
};

interface StickerIconProps {
  name: StickerKey;
  size?: number;
}

export function StickerIcon({ name, size = 40 }: StickerIconProps) {
  const Drawing = DRAWINGS[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Drawing />
    </Svg>
  );
}
