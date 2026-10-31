import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import type { TaskColor } from '@/core/db/schema';
import { colors } from '@/core/theme/colors';
import { useTheme } from '@/core/theme/theme';

const FOLD = 22;

interface PostItCardProps {
  color: TaskColor;
  /** Derece cinsinden eğim (bkz. tiltFromId). */
  tilt?: number;
  /** Sürüklenirken havaya kalkmış görünüm. */
  lifted?: boolean;
  /** Üstteki bant şeridi. */
  tape?: boolean;
  /** Kaçırılan görev: kart kendi rengini bırakıp soluk kırmızıya döner. */
  missed?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Bantla yapıştırılmış, köşesi kıvrık post-it. */
export function PostItCard({
  color,
  tilt = 0,
  lifted = false,
  tape = true,
  missed = false,
  style,
  contentStyle,
  children,
}: PostItCardProps) {
  const theme = useTheme();
  const paper = missed ? colors.missedPaper : colors.postIt[color];
  const fold = missed ? colors.missedFold : colors.postItFold[color];

  return (
    <View style={[styles.wrap, { transform: [{ rotate: `${tilt}deg` }] }, style]}>
      <View
        style={[
          styles.note,
          {
            backgroundColor: paper,
            boxShadow: lifted ? theme.shadows.lifted : theme.shadows.card,
          },
          contentStyle,
        ]}
      >
        {children}
        <Svg width={FOLD} height={FOLD} style={styles.fold} pointerEvents="none">
          <Polygon points={`0,${FOLD} ${FOLD},0 ${FOLD},${FOLD}`} fill={theme.background} />
          <Polygon points={`0,${FOLD} ${FOLD},0 0,0`} fill={fold} />
        </Svg>
      </View>
      {tape && (
        <View
          pointerEvents="none"
          style={[styles.tape, { transform: [{ rotate: `${tilt > 0 ? -3 : 3}deg` }] }]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 8 },
  note: {
    minHeight: 64,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 0,
  },
  fold: { position: 'absolute', right: 0, bottom: 0 },
  tape: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 72,
    height: 20,
    borderRadius: 2,
    backgroundColor: colors.tape,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
  },
});
