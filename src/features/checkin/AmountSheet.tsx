import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';

import { Button, Text, TextField } from '@/components';
import type { GoalRow } from '@/lib/db';
import { useTheme } from '@/theme';

type Props = {
  goal: GoalRow | null;
  onClose: () => void;
  /** Called with the sheet's own goal id, so callers never read a nullable goal. */
  onSubmit: (goalId: string, value: number) => Promise<void>;
};

/** Ask how much to log on a target, e.g. "£100 saved". */
export function AmountSheet({ goal, onClose, onSubmit }: Props) {
  const t = useTheme();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const value = Number(text.replace(/[^0-9.-]/g, ''));
  const valid = text.trim() !== '' && Number.isFinite(value) && value !== 0;

  const submit = async () => {
    if (!goal) return;
    setBusy(true);
    try {
      await onSubmit(goal.id, value);
      setText('');
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={goal !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View
          style={{
            backgroundColor: t.color.paperRaised,
            borderTopLeftRadius: t.radius.lg,
            borderTopRightRadius: t.radius.lg,
            borderColor: t.color.line,
            borderWidth: 1,
            padding: t.space.lg,
            paddingBottom: t.space.xxl,
            gap: t.space.md,
          }}
        >
          <Text variant="label" tone="soft">
            log progress
          </Text>
          <Text variant="title">{goal?.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.sm }}>
            <TextField
              value={text}
              onChangeText={setText}
              keyboardType="numbers-and-punctuation"
              autoFocus
              placeholder="100"
              style={{ flex: 1 }}
              accessibilityLabel="Amount"
              onSubmitEditing={valid ? submit : undefined}
            />
            {goal?.unit ? (
              <Text variant="mono" tone="soft">
                {goal.unit}
              </Text>
            ) : null}
          </View>
          <Text variant="note" tone="faint">
            Use a minus sign for a withdrawal. Plants never shrink.
          </Text>
          <Button label="Add" onPress={submit} busy={busy} disabled={!valid} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
