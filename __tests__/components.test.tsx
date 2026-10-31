import { fireEvent, render, renderHook, screen } from '@testing-library/react-native';

import { HandDrawnCheckbox } from '@/core/components/HandDrawnCheckbox';
import { isStickerKey, STICKER_KEYS } from '@/core/stickers';
import { EmptyState } from '@/features/today/components/EmptyState';
import { useDayCelebration } from '@/features/today/useDayCelebration';

describe('HandDrawnCheckbox', () => {
  it('ekran okuyucuya durumu söyler ve dokununca tetikler', async () => {
    const onPress = jest.fn();
    await render(
      <HandDrawnCheckbox
        status="pending"
        onPress={onPress}
        accessibilityLabel="Fizik ödevi, bekliyor"
      />,
    );

    const box = screen.getByRole('checkbox', { name: 'Fizik ödevi, bekliyor' });
    expect(box).not.toBeChecked();
    await fireEvent.press(box);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('tik atıldıktan sonra işaretli görünür', async () => {
    const { rerender } = await render(
      <HandDrawnCheckbox
        status="pending"
        onPress={jest.fn()}
        accessibilityLabel="Kitap, bekliyor"
      />,
    );
    await rerender(
      <HandDrawnCheckbox status="done" onPress={jest.fn()} accessibilityLabel="Kitap, yapıldı" />,
    );

    expect(screen.getByRole('checkbox', { name: 'Kitap, yapıldı' })).toBeChecked();
  });

  it('dokunma işleyicisi yoksa (geçmiş gün) devre dışıdır', async () => {
    await render(<HandDrawnCheckbox status="missed" accessibilityLabel="Spor, kaçırıldı" />);
    expect(screen.getByRole('checkbox', { name: 'Spor, kaçırıldı' })).toBeDisabled();
  });
});

describe('boş liste', () => {
  it('kedi çizimiyle birlikte mesajı gösterir', async () => {
    await render(<EmptyState message="Bugün liste bomboş, keyfine bak" />);
    expect(screen.getByText('Bugün liste bomboş, keyfine bak')).toBeOnTheScreen();
  });
});

describe('gün tamamlama kutlaması', () => {
  type Props = { day: string; allDone: boolean };
  const setup = async (initial: Props) =>
    await renderHook(({ day, allDone }: Props) => useDayCelebration(day, allDone), {
      initialProps: initial,
    });

  it('son görev tamamlandığı anda bir kez patlar', async () => {
    const hook = await setup({ day: '2026-10-31', allDone: false });
    expect(hook.result.current).toBe(0);
    await hook.rerender({ day: '2026-10-31', allDone: true });
    expect(hook.result.current).toBe(1);
    await hook.rerender({ day: '2026-10-31', allDone: true });
    expect(hook.result.current).toBe(1);
  });

  it('açılışta zaten bitmişse ya da başka günden geçilince patlamaz', async () => {
    const hook = await setup({ day: '2026-10-31', allDone: true });
    expect(hook.result.current).toBe(0);
    await hook.rerender({ day: '2026-11-01', allDone: false });
    await hook.rerender({ day: '2026-10-31', allDone: true });
    expect(hook.result.current).toBe(0);
  });
});

describe('stickerlar', () => {
  it('8 uygulamaya özel çizim tanımlı', async () => {
    expect(STICKER_KEYS).toHaveLength(8);
    expect(isStickerKey('cat')).toBe(true);
    expect(isStickerKey('mickey')).toBe(false);
    expect(isStickerKey(null)).toBe(false);
  });
});
