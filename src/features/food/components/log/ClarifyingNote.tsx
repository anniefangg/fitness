import { useState } from 'react';
import { View } from 'react-native';

import { Button, Text, TextField } from '@/components';
import { useTheme } from '@/theme';

type Props = {
  question: string | null;
  busy?: boolean;
  onAnswer: (answer: string) => void;
};

/** The AI's one question, in a serif aside, with the answer field right under it. */
export function ClarifyingNote({ question, busy, onAnswer }: Props) {
  const t = useTheme();
  const [answer, setAnswer] = useState('');
  if (!question) return null;
  const send = () => {
    const a = answer.trim();
    if (a) onAnswer(a);
  };
  return (
    <View style={{ gap: t.space.sm }}>
      <Text variant="note" tone="soft">
        {question}
      </Text>
      <View style={{ flexDirection: 'row', gap: t.space.sm, alignItems: 'center' }}>
        <TextField
          value={answer}
          onChangeText={setAnswer}
          placeholder="a few words is plenty"
          returnKeyType="send"
          onSubmitEditing={send}
          editable={!busy}
          style={{ flex: 1 }}
        />
        <Button label="answer" kind="quiet" busy={busy} disabled={!answer.trim()} onPress={send} />
      </View>
    </View>
  );
}
