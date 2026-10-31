import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/core/theme/colors';

const INK = colors.ink;
const FUR = '#F2B880';
const STRIPE = '#D9925A';
const LINE = {
  stroke: INK,
  strokeWidth: 2.4,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** Boş liste çizimi: minderinde kıvrılıp uyuyan kedi (uygulamaya özel). */
export function SleepingCat({ width = 200 }: { width?: number }) {
  return (
    <Svg width={width} height={(width * 110) / 160} viewBox="0 0 160 110">
      <Ellipse cx={82} cy={94} rx={68} ry={11} fill="#E9C9A7" {...LINE} />
      {/* Kuyruk: önce mürekkep kontur, üstüne kürk rengi */}
      <Path
        d="M118 86 Q146 86 141 64 Q138 54 129 58"
        fill="none"
        stroke={INK}
        strokeWidth={13}
        strokeLinecap="round"
      />
      <Path
        d="M118 86 Q146 86 141 64 Q138 54 129 58"
        fill="none"
        stroke={FUR}
        strokeWidth={8.4}
        strokeLinecap="round"
      />
      <Path
        d="M30 86 Q25 50 70 46 Q118 42 124 76 Q126 90 110 90 H40 Q30 90 30 86 Z"
        fill={FUR}
        {...LINE}
      />
      <Path
        d="M84 49 Q87 57 82 64 M99 50 Q102 58 97 65 M113 58 Q114 64 110 69"
        fill="none"
        stroke={STRIPE}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path d="M35 57 L36 40 L48 50 Z M57 49 L68 38 L70 55 Z" fill={FUR} {...LINE} />
      <Path d="M39 52 L39.6 45 L45 49.5 Z M60 49.5 L66 44 L66.8 52 Z" fill="#FFC8DD" />
      <Ellipse cx={52} cy={67} rx={23} ry={19} fill={FUR} {...LINE} />
      <Path d="M40 66 Q44 70 48 66 M56 66 Q60 70 64 66" fill="none" {...LINE} />
      <Circle cx={37} cy={73} r={3.6} fill="#FF8FAB" opacity={0.55} />
      <Circle cx={67} cy={73} r={3.6} fill="#FF8FAB" opacity={0.55} />
      <Path d="M50 72 H54 L52 74.4 Z" fill="#FF6B81" />
      <Path
        d="M52 74.4 Q50 77.5 47.5 76 M52 74.4 Q54 77.5 56.5 76"
        fill="none"
        stroke={INK}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Ellipse cx={42} cy={88} rx={9} ry={5} fill={FUR} {...LINE} />
      <Ellipse cx={61} cy={88} rx={9} ry={5} fill={FUR} {...LINE} />
    </Svg>
  );
}
