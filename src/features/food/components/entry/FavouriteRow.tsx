import { useEffect, useState } from 'react';

import { DiaryRow } from '@/features/food/components/DiaryRow';

type Props = {
  name: string;
  kcal: number;
  /**
   * Favourites have no photos; the page passes `null` when the recents beneath them do, so
   * both lists reserve the slot and the kcal column is one vertical page-wide, else `'none'`.
   */
  thumb: 'none' | null;
  onPress: () => void;
  onRemove: () => void;
  busy?: boolean;
  disabled?: boolean;
};

/**
 * A saved meal as the one `DiaryRow`. Tap logs it again. A long press arms it; a second
 * tap while armed removes it (ConfirmButton's two-tap rule), and it disarms on its own.
 */
export function FavouriteRow({ name, kcal, thumb, onPress, onRemove, busy, disabled }: Props) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <DiaryRow
      title={name}
      caption={armed ? 'tap again to remove it from favourites' : undefined}
      kcal={kcal}
      thumb={thumb}
      armed={armed}
      busy={busy}
      disabled={disabled}
      accessibilityLabel={armed ? `tap again to remove ${name}` : `log ${name} again`}
      accessibilityHint="long press to remove"
      onPress={() => {
        if (armed) {
          setArmed(false);
          onRemove();
        } else onPress();
      }}
      onLongPress={() => setArmed(true)}
    />
  );
}
