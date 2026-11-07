import { Pressable, ScrollView, Text } from 'react-native';

import { StickerIcon } from '@/core/components/StickerIcon';
import { STICKER_KEYS, type StickerKey } from '@/core/stickers';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';

interface StickerPickerProps {
  value: StickerKey | null;
  onChange: (sticker: StickerKey | null) => void;
}

const OPTIONS: (StickerKey | null)[] = [null, ...STICKER_KEYS];

export function StickerPicker({ value, onChange }: StickerPickerProps) {
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="radiogroup"
    >
      {OPTIONS.map((sticker) => {
        const selected = value === sticker;
        return (
          <Pressable
            key={sticker ?? 'none'}
            onPress={() => onChange(sticker)}
            style={[styles.option, selected && styles.selected]}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={sticker ? tr.stickers[sticker] : tr.editor.noSticker}
          >
            {sticker ? (
              <StickerIcon name={sticker} size={34} />
            ) : (
              <Text style={styles.none}>—</Text>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  // Seçili kutu büyüyüp eğilir; kesilmemesi için dikey pay.
  row: { gap: 8, paddingVertical: 10, paddingHorizontal: 4 },
  option: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.surfaceBorder,
  },
  selected: {
    backgroundColor: colors.postIt.yellow,
    borderColor: 'transparent',
    boxShadow: t.shadows.soft,
    transform: [{ rotate: '-6deg' }, { scale: 1.06 }],
  },
  none: { fontSize: 20, fontFamily: fonts.bodyHeavy, color: t.textSoft },
}));
