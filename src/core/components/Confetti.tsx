import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/core/theme/colors';

const PIECES = 36;
const DURATION_MS = 1900;
const PALETTE = [
  colors.postIt.yellow,
  colors.postIt.pink,
  colors.postIt.blue,
  colors.postIt.green,
  colors.postIt.purple,
  colors.done,
  '#FF8FAB',
];

interface Piece {
  x: number;
  drift: number;
  spin: number;
  delay: number;
  size: number;
  color: string;
}

/** Saf sözde-rastgele sayı [0, 1): aynı (patlama, kırpıntı, özellik) hep aynı sonucu verir. */
function noise(burst: number, index: number, salt: number): number {
  const s = Math.sin(burst * 127.1 + index * 311.7 + salt * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Küçük post-it kırpıntıları yukarıdan dökülür. Her yeni `burst` değeri yeni
 * bir patlama başlatır. Dokunmaları engellemez; animasyon UI thread'indedir.
 */
export function Confetti({ burst }: { burst: number }) {
  const { width, height } = useWindowDimensions();
  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: PIECES }, (_, i) => ({
        x: noise(burst, i, 1) * width,
        drift: (noise(burst, i, 2) - 0.5) * 160,
        spin: (noise(burst, i, 3) - 0.5) * 900,
        delay: noise(burst, i, 4) * 350,
        size: 7 + noise(burst, i, 5) * 7,
        color: PALETTE[i % PALETTE.length],
      })),
    [burst, width],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((piece, i) => (
        <ConfettiPiece key={`${burst}-${i}`} piece={piece} fallTo={height * 0.75} />
      ))}
    </View>
  );
}

function ConfettiPiece({ piece, fallTo }: { piece: Piece; fallTo: number }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      piece.delay,
      withTiming(1, { duration: DURATION_MS, easing: Easing.out(Easing.quad) }),
    );
  }, [piece, t]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.8 ? 1 : (1 - t.value) * 5,
    transform: [
      { translateX: piece.x + piece.drift * t.value },
      { translateY: -30 + fallTo * t.value },
      { rotate: `${piece.spin * t.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.piece,
        { width: piece.size, height: piece.size * 0.7, backgroundColor: piece.color },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', top: 0, left: 0, borderRadius: 2 },
});
