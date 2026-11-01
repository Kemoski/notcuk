import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import { ScreenHeader } from '@/core/components/ScreenHeader';
import { StickerIcon } from '@/core/components/StickerIcon';
import { isStickerKey } from '@/core/stickers';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { tiltFromId } from '@/core/theme/tilt';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';
import { templateRepository } from './data/repository';
import { ruleLabel } from './ruleLabel';

export function RoutinesScreen() {
  const styles = useStyles();
  const { data: routines } = useLiveQuery(templateRepository.listQuery());

  const open = (id: string) => router.push({ pathname: '/routine/[id]', params: { id } });

  return (
    <View style={styles.screen}>
      <PaperBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title={tr.routines.title} />

        <FlatList
          data={routines}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>{tr.routines.empty}</Text>}
          renderItem={({ item }) => {
            const sticker = isStickerKey(item.sticker) ? item.sticker : null;
            return (
              <Pressable
                onPress={() => open(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`${item.title}, ${ruleLabel(item.rule, item.weekdays)}`}
              >
                <PostItCard color={item.color} tilt={tiltFromId(item.id)}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.meta}>
                    ↻ {ruleLabel(item.rule, item.weekdays)}
                    {item.time ? ` · ${item.time}` : ''}
                  </Text>
                  {sticker && (
                    <View style={styles.sticker} pointerEvents="none">
                      <StickerIcon name={sticker} size={40} />
                    </View>
                  )}
                </PostItCard>
              </Pressable>
            );
          }}
        />

        <Pressable
          onPress={() => open('new')}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          accessibilityRole="button"
          accessibilityLabel={tr.routines.add}
        >
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.background },
  safe: { flex: 1 },
  list: { padding: 20, paddingBottom: 140, gap: 18 },
  empty: {
    marginTop: 40,
    textAlign: 'center',
    fontSize: 26,
    lineHeight: 30,
    fontFamily: fonts.hand,
    color: t.text,
  },
  title: { fontSize: 26, lineHeight: 30, fontFamily: fonts.hand, color: colors.ink },
  meta: { marginTop: 4, fontSize: 14, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  sticker: { position: 'absolute', top: -14, right: -10, transform: [{ rotate: '12deg' }] },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    width: 66,
    height: 66,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.postIt.blue,
    boxShadow: t.shadows.lifted,
    transform: [{ rotate: '-6deg' }],
  },
  fabPressed: { transform: [{ rotate: '0deg' }, { scale: 0.94 }] },
  fabText: { fontSize: 36, lineHeight: 40, fontFamily: fonts.bodyHeavy, color: colors.ink },
}));
