import { useEffect, useState } from 'react';

import { Button } from './Button';

type Props = Omit<React.ComponentProps<typeof Button>, 'onPress' | 'label'> & {
  label: string;
  confirmLabel?: string;
  onConfirm: () => void;
};

/** Two taps: the first asks "Sure?", the second acts. Resets after a few seconds. */
export function ConfirmButton({
  label,
  confirmLabel = 'Tap again to confirm',
  onConfirm,
  ...rest
}: Props) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);
  return (
    <Button
      {...rest}
      label={armed ? confirmLabel : label}
      onPress={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    />
  );
}
