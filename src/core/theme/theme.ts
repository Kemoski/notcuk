import { createContext, useContext } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

import type { Theme as ThemeMode } from '@/core/db/schema';
import { colors } from './colors';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Zemine bağlı renkler. Post-it'ler iki temada da aynı pastel tonlardadır ve
 * üzerlerindeki yazı her zaman `colors.ink`'tir; değişen yalnızca masa/pano.
 */
export interface Theme {
  mode: ThemeMode;
  /** Açıkta krem kâğıt, koyuda mantar pano kahvesi. */
  background: string;
  /** Kâğıt noktaları / mantar benekleri. */
  backgroundDots: readonly string[];
  /** Zemin üzerindeki yazı (başlıklar, etiketler). */
  text: string;
  textSoft: string;
  /** Çipler, yuvarlak düğmeler. */
  surface: string;
  surfaceBorder: string;
  /** Ana düğme (Kaydet, İzin ver) ve üzerindeki yazı. */
  primary: string;
  onPrimary: string;
  statusBar: 'dark' | 'light';
  shadows: { card: string; lifted: string; soft: string };
}

export const lightTheme: Theme = {
  mode: 'light',
  background: colors.paper,
  backgroundDots: [colors.paperDot],
  text: colors.ink,
  textSoft: colors.inkSoft,
  surface: colors.card,
  surfaceBorder: colors.hairline,
  primary: colors.ink,
  onPrimary: colors.postIt.yellow,
  statusBar: 'dark',
  shadows: {
    card: '0px 6px 14px rgba(59, 58, 54, 0.14)',
    lifted: '0px 14px 24px rgba(59, 58, 54, 0.22)',
    soft: '0px 3px 8px rgba(59, 58, 54, 0.10)',
  },
};

export const darkTheme: Theme = {
  mode: 'dark',
  background: '#5A4433',
  backgroundDots: ['rgba(28, 18, 10, 0.38)', 'rgba(255, 226, 190, 0.10)'],
  text: '#F7ECDD',
  textSoft: 'rgba(247, 236, 221, 0.72)',
  surface: '#6D5442',
  surfaceBorder: 'rgba(255, 255, 255, 0.10)',
  primary: colors.postIt.yellow,
  onPrimary: colors.ink,
  statusBar: 'light',
  shadows: {
    card: '0px 6px 14px rgba(0, 0, 0, 0.35)',
    lifted: '0px 14px 26px rgba(0, 0, 0, 0.45)',
    soft: '0px 3px 8px rgba(0, 0, 0, 0.25)',
  },
};

export const themes: Record<ThemeMode, Theme> = { light: lightTheme, dark: darkTheme };

export const ThemeContext = createContext<Theme>(lightTheme);

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

/**
 * Temaya bağlı StyleSheet: modül düzeyinde tanımlanır, bileşende hook olarak
 * çağrılır. Her tema için bir kez oluşturulup önbelleğe alınır.
 */
export function makeStyles<T extends NamedStyles<T>>(factory: (theme: Theme) => T) {
  const cache = new Map<ThemeMode, T>();
  return function useStyles(): T {
    const theme = useTheme();
    let styles = cache.get(theme.mode);
    if (!styles) {
      styles = StyleSheet.create(factory(theme));
      cache.set(theme.mode, styles);
    }
    return styles;
  };
}
