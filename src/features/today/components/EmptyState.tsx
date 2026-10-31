import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { SleepingCat } from '@/core/components/SleepingCat';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';

/** Boş liste: uyuyan kedi, yükselen "z"ler ve el yazısıyla bir not. */
export function EmptyState({ message }: { message: string }) {
  const styles = useStyles();
  const float = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
      -1,
      false,
    );
  }, [float]);

  const zStyle = useAnimatedStyle(() => ({
    opacity: float.value < 0.85 ? 0.25 + float.value : (1 - float.value) * 7,
    transform: [{ translateY: -18 * float.value }, { rotate: '-12deg' }],
  }));

  return (
    <View style={styles.wrap} accessible accessibilityLabel={message}>
      <View>
        <SleepingCat width={210} />
        <Animated.Text style={[styles.zzz, zStyle]}>z z</Animated.Text>
      </View>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { alignItems: 'center', marginTop: 36, paddingHorizontal: 32, gap: 8 },
  zzz: {
    position: 'absolute',
    left: 18,
    top: 4,
    fontSize: 28,
    fontFamily: fonts.hand,
    color: t.textSoft,
  },
  text: {
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 32,
    fontFamily: fonts.hand,
    color: t.text,
  },
}));
