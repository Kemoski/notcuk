import { useEffect, useMemo, useRef } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import {
  addDays,
  dayDiff,
  formatDayChip,
  formatDayTitle,
  isPastDay,
  type DayKey,
} from '@/core/time/day';
import { tr } from '@/i18n/tr';

const DAYS_BEFORE = 14;
const DAYS_AFTER = 60;
const CHIP_WIDTH = 50;
const CHIP_GAP = 10;
const ITEM_SIZE = CHIP_WIDTH + CHIP_GAP;

interface DateStripProps {
  today: DayKey;
  selected: DayKey;
  onSelect: (day: DayKey) => void;
}

export function DateStrip({ today, selected, onSelect }: DateStripProps) {
  const styles = useStyles();
  const listRef = useRef<FlatList<DayKey>>(null);
  const days = useMemo(
    () =>
      Array.from({ length: DAYS_BEFORE + DAYS_AFTER + 1 }, (_, i) =>
        addDays(today, i - DAYS_BEFORE),
      ),
    [today],
  );
  const selectedIndex = Math.min(
    Math.max(dayDiff(selected, today) + DAYS_BEFORE, 0),
    days.length - 1,
  );

  useEffect(() => {
    listRef.current?.scrollToIndex({ index: selectedIndex, viewPosition: 0.5, animated: true });
  }, [selectedIndex]);

  return (
    <FlatList
      ref={listRef}
      horizontal
      data={days}
      keyExtractor={(day) => day}
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.content}
      getItemLayout={(_, index) => ({ length: ITEM_SIZE, offset: ITEM_SIZE * index, index })}
      initialScrollIndex={Math.max(selectedIndex - 2, 0)}
      accessibilityLabel={tr.today.dateStrip}
      renderItem={({ item }) => {
        const isSelected = item === selected;
        const { weekday, dayOfMonth } = formatDayChip(item);
        return (
          <Pressable
            onPress={() => onSelect(item)}
            style={[
              styles.chip,
              isPastDay(item, today) && !isSelected && styles.past,
              isSelected && styles.selected,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={formatDayTitle(item, today)}
          >
            <Text style={[styles.weekday, isSelected && styles.onPostIt]}>{weekday}</Text>
            <Text style={[styles.dayNumber, isSelected && styles.onPostIt]}>{dayOfMonth}</Text>
            <View
              style={[
                styles.todayDot,
                isSelected && styles.onPostItDot,
                item !== today && styles.hidden,
              ]}
            />
          </Pressable>
        );
      }}
    />
  );
}

const useStyles = makeStyles((t) => ({
  // Yatay liste varsayılan olarak boş dikey alanı kaplar; görev listesini aşağı itmesin.
  strip: { flexGrow: 0, flexShrink: 0 },
  content: { paddingHorizontal: 20, paddingVertical: 10, gap: CHIP_GAP },
  chip: {
    width: CHIP_WIDTH,
    height: 70,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.surfaceBorder,
  },
  past: { opacity: 0.5 },
  selected: {
    backgroundColor: colors.postIt.yellow,
    borderColor: 'transparent',
    boxShadow: t.shadows.card,
    transform: [{ rotate: '-4deg' }, { translateY: -2 }],
  },
  weekday: {
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    color: t.textSoft,
    textTransform: 'uppercase',
  },
  dayNumber: { fontSize: 20, fontFamily: fonts.bodyHeavy, color: t.text },
  todayDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: t.text },
  // Seçili gün sarı post-it: üzerindeki yazı her temada mürekkep rengi.
  onPostIt: { color: colors.ink },
  onPostItDot: { backgroundColor: colors.ink },
  hidden: { opacity: 0 },
}));
