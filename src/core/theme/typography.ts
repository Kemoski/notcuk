import { Caveat_600SemiBold, Caveat_700Bold } from '@expo-google-fonts/caveat';
import { Nunito_500Medium, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';

/** Uygulamaya gömülü fontlar (OFL); ğ ş ı İ ç ö ü kapsamı doğrulandı. */
export const fontAssets = {
  Caveat_600SemiBold,
  Caveat_700Bold,
  Nunito_500Medium,
  Nunito_700Bold,
  Nunito_800ExtraBold,
};

export const fonts = {
  /** El yazısı: başlıklar ve post-it üzerindeki görev adları. */
  hand: 'Caveat_700Bold',
  handSoft: 'Caveat_600SemiBold',
  /** Okunaklı metin: saatler, sayılar, düğmeler. */
  body: 'Nunito_500Medium',
  bodyBold: 'Nunito_700Bold',
  bodyHeavy: 'Nunito_800ExtraBold',
} as const;
