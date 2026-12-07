import * as Linking from 'expo-linking';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Screen, Text, TextField } from '@/components';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/theme';

export default function SignIn() {
  const t = useTheme();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: Linking.createURL('/') },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  };

  const verify = async () => {
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: 'email',
    });
    setBusy(false);
    if (error) setError(error.message);
  };

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', gap: t.space.lg }}>
        <Text variant="label" tone="soft">
          life garden
        </Text>
        <Text variant="display">{sent ? 'Check your email' : 'Plant something.'}</Text>
        <Text variant="note" tone="soft">
          {sent
            ? 'Tap the link on this phone, or type the 6-digit code.'
            : 'We’ll send a sign-in link and code. No password.'}
        </Text>

        {sent ? (
          <>
            <TextField
              value={code}
              onChangeText={setCode}
              placeholder="123456"
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              autoCorrect={false}
              maxLength={6}
              accessibilityLabel="Sign-in code"
            />
            <Button label="Sign in" onPress={verify} busy={busy} disabled={code.length < 6} />
            <Button label="Use a different email" kind="quiet" onPress={() => setSent(false)} />
          </>
        ) : (
          <>
            <TextField
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              autoComplete="email"
              textContentType="emailAddress"
              accessibilityLabel="Email"
            />
            <Button label="Send link" onPress={send} busy={busy} disabled={!email.includes('@')} />
          </>
        )}

        {error ? (
          <Text variant="mono" tone="danger">
            {error}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
