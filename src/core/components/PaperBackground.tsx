import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';

import { colors } from '@/core/theme/colors';

const GRID = 22;

/** Ajanda kâğıdı gibi noktalı krem arka plan. */
export function PaperBackground() {
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern id="dots" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
          <Circle cx={GRID / 2} cy={GRID / 2} r={1.3} fill={colors.paperDot} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={colors.paper} />
      <Rect width="100%" height="100%" fill="url(#dots)" />
    </Svg>
  );
}
