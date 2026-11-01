import { FlexWidget, TextWidget } from 'react-native-android-widget';

import { colors } from '@/core/theme/colors';
import { tr } from '@/i18n/tr';
import type { WidgetModel } from './domain/widgetModel';

export const TODAY_WIDGET_NAME = 'TodayWidget';
/** Widget'a gömülen el yazısı fontu (app.json → react-native-android-widget fonts). */
const HAND_FONT = 'Caveat_700Bold';

/**
 * Ana ekrandaki post-it: bugünün ilk 5 görevi. Widget'ın tamamı uygulamayı açar.
 * Widget bileşenleri RN değil, Android RemoteViews'a çevrilen özel primitiflerdir.
 */
export function TodayWidget({ model }: { model: WidgetModel | null }) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        backgroundColor: colors.postIt.yellow,
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingVertical: 12,
      }}
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TextWidget
          text={tr.today.title}
          style={{ fontSize: 28, fontFamily: HAND_FONT, color: colors.ink }}
        />
        {model && model.total > 0 && (
          <TextWidget
            text={`${model.done}/${model.total}`}
            style={{ fontSize: 15, fontWeight: '800', color: colors.inkSoft }}
          />
        )}
      </FlexWidget>

      {model === null ? (
        <TextWidget
          text={tr.widget.openOnce}
          style={{ fontSize: 15, color: colors.inkSoft, marginTop: 8 }}
        />
      ) : model.total === 0 ? (
        <TextWidget
          text={tr.today.empty}
          style={{ fontSize: 22, fontFamily: HAND_FONT, color: colors.ink, marginTop: 8 }}
        />
      ) : (
        <FlexWidget style={{ width: 'match_parent', flexDirection: 'column', marginTop: 4 }}>
          {model.items.map((item, i) => (
            <FlexWidget
              key={i}
              style={{
                width: 'match_parent',
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 3,
              }}
            >
              <TextWidget
                text={item.done ? '✓' : '○'}
                style={{
                  fontSize: 16,
                  fontWeight: '800',
                  color: item.done ? colors.done : colors.ink,
                  marginRight: 8,
                }}
              />
              <FlexWidget style={{ flex: 1 }}>
                <TextWidget
                  text={item.title}
                  maxLines={1}
                  truncate="END"
                  style={{
                    fontSize: 20,
                    fontFamily: HAND_FONT,
                    color: item.done ? colors.inkSoft : colors.ink,
                  }}
                />
              </FlexWidget>
              {item.time && (
                <TextWidget
                  text={item.time}
                  style={{ fontSize: 13, fontWeight: '800', color: colors.inkSoft, marginLeft: 6 }}
                />
              )}
            </FlexWidget>
          ))}
          {model.more > 0 && (
            <TextWidget
              text={tr.widget.more(model.more)}
              style={{ fontSize: 13, fontWeight: '700', color: colors.inkSoft, marginTop: 2 }}
            />
          )}
        </FlexWidget>
      )}
    </FlexWidget>
  );
}
