import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';

import { useTheme } from '@/core/theme/theme';

const GRID = 22;
const CORK = 34;

/** Açık temada noktalı krem ajanda kâğıdı, koyu temada benekli mantar pano. */
export function PaperBackground() {
  const theme = useTheme();
  const [dark, light] = theme.backgroundDots;

  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        {theme.mode === 'light' ? (
          <Pattern id="texture" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
            <Circle cx={GRID / 2} cy={GRID / 2} r={1.3} fill={dark} />
          </Pattern>
        ) : (
          <Pattern id="texture" width={CORK} height={CORK} patternUnits="userSpaceOnUse">
            <Circle cx={4} cy={6} r={1.6} fill={dark} />
            <Circle cx={19} cy={3} r={1} fill={light} />
            <Circle cx={27} cy={14} r={2.1} fill={dark} />
            <Circle cx={11} cy={18} r={1.2} fill={light} />
            <Circle cx={6} cy={28} r={2.4} fill={dark} />
            <Circle cx={22} cy={26} r={1.4} fill={dark} />
            <Circle cx={31} cy={31} r={0.9} fill={light} />
            <Circle cx={15} cy={10} r={0.8} fill={dark} />
          </Pattern>
        )}
      </Defs>
      <Rect width="100%" height="100%" fill={theme.background} />
      <Rect width="100%" height="100%" fill="url(#texture)" />
    </Svg>
  );
}
