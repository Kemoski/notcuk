import { useEffect, useMemo, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, shadows } from '@/core/theme/colors';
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
            <Text style={styles.weekday}>{weekday}</Text>
            <Text style={styles.dayNumber}>{dayOfMonth}</Text>
            <View style={[styles.todayDot, item !== today && styles.hidden]} />
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  past: { opacity: 0.5 },
  selected: {
    backgroundColor: colors.postIt.yellow,
    borderColor: 'transparent',
    boxShadow: shadows.card,
    transform: [{ rotate: '-4deg' }, { translateY: -2 }],
  },
  weekday: {
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    color: colors.inkSoft,
    textTransform: 'uppercase',
  },
  dayNumber: { fontSize: 20, fontFamily: fonts.bodyHeavy, color: colors.ink },
  todayDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.ink },
  hidden: { opacity: 0 },
});
