import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/core/theme/colors';
import { makeStyles, useTheme } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';

interface TodayHeaderProps {
  title: string;
  subtitle: string;
  /** Başka bir gün seçiliyse "Bugüne dön" düğmesi gösterilir. */
  onBackToToday?: () => void;
}

export function TodayHeader({ title, subtitle, onBackToToday }: TodayHeaderProps) {
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {onBackToToday && (
          <Pressable onPress={onBackToToday} style={styles.todayButton} accessibilityRole="button">
            <Text style={styles.todayButtonText}>← {tr.today.backToToday}</Text>
          </Pressable>
        )}
      </View>
      <IconButton href="/history" label={tr.history.open}>
        <CalendarIcon />
      </IconButton>
      <IconButton href="/routines" label={tr.routines.open}>
        <RepeatIcon />
      </IconButton>
      <IconButton href="/settings" label={tr.today.openSettings}>
        <SlidersIcon />
      </IconButton>
    </View>
  );
}

function IconButton({ href, label, children }: { href: Href; label: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={() => router.push(href)}
      style={styles.iconButton}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {children}
    </Pressable>
  );
}

function CalendarIcon() {
  const { text } = useTheme();
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Rect x={3.5} y={5} width={17} height={15} rx={3} fill="none" stroke={text} strokeWidth={2} />
      <Path d="M3.5 10h17M8 3v4M16 3v4" stroke={text} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={15.5} cy={15} r={2.2} fill={colors.done} />
    </Svg>
  );
}

function RepeatIcon() {
  const { text } = useTheme();
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path
        d="M5 11V9.5A3.5 3.5 0 0 1 8.5 6H18M15 3l3 3-3 3M19 13v1.5a3.5 3.5 0 0 1-3.5 3.5H6M9 21l-3-3 3-3"
        fill="none"
        stroke={text}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SlidersIcon() {
  const { text } = useTheme();
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path d="M4 7h16M4 17h16" stroke={text} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Circle
        cx={9}
        cy={7}
        r={2.8}
        fill={colors.postIt.yellow}
        stroke={colors.ink}
        strokeWidth={2}
      />
      <Circle
        cx={15}
        cy={17}
        r={2.8}
        fill={colors.postIt.pink}
        stroke={colors.ink}
        strokeWidth={2}
      />
    </Svg>
  );
}

const useStyles = makeStyles((t) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  headerText: { flex: 1 },
  title: { fontSize: 46, lineHeight: 52, fontFamily: fonts.hand, color: t.text },
  subtitle: { fontSize: 14, fontFamily: fonts.bodyBold, color: t.textSoft },
  todayButton: {
    alignSelf: 'flex-start',
    minHeight: 36,
    justifyContent: 'center',
    marginTop: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: t.surface,
    boxShadow: t.shadows.soft,
  },
  todayButtonText: { fontSize: 13, fontFamily: fonts.bodyHeavy, color: t.text },
  iconButton: {
    width: 44,
    height: 44,
    marginTop: 6,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.surface,
    boxShadow: t.shadows.soft,
  },
}));
