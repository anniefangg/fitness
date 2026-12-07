import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Screen, Text, TextField } from '@/components';
import { confirmedItems } from '@/features/dump/confirm';
import { type Decision, ProposalCard } from '@/features/dump/ProposalCard';
import type { Proposal } from '@/lib/db';
import { useGarden } from '@/stores/garden';
import { useTheme } from '@/theme';

export default function BrainDump() {
  const t = useTheme();
  const propose = useGarden((s) => s.propose);
  const saveDump = useGarden((s) => s.saveDump);

  const [text, setText] = useState('');
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [goalDecisions, setGoalDecisions] = useState<Decision[]>([]);
  const [seedDecisions, setSeedDecisions] = useState<Decision[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sort = async () => {
    setBusy(true);
    setError(null);
    try {
      const p = await propose(text);
      setProposal(p);
      setGoalDecisions(p.goals.map(() => 'pending'));
      setSeedDecisions(p.seeds.map(() => 'pending'));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const items = proposal
    ? confirmedItems(proposal.goals, goalDecisions, proposal.seeds, seedDecisions)
    : [];
  const undecided = [...goalDecisions, ...seedDecisions].filter((d) => d === 'pending').length;

  const plant = async () => {
    if (!proposal) return;
    setBusy(true);
    setError(null);
    try {
      await saveDump(text, proposal.summary, items);
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const setAt = <T,>(list: T[], i: number, value: T) => list.map((x, j) => (j === i ? value : x));

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="label" tone="soft">
          brain dump
        </Text>
        <Button label="Close" kind="quiet" onPress={() => router.back()} />
      </View>

      {!proposal ? (
        <>
          <Text variant="display">What’s on your mind?</Text>
          <TextField
            value={text}
            onChangeText={setText}
            multiline
            autoFocus
            placeholder="I want to spin 3 times a week and save £500 for Lisbon…"
            style={{ minHeight: 180, textAlignVertical: 'top' }}
            accessibilityLabel="Brain dump"
          />
          <Text variant="note" tone="faint">
            Nothing is saved until you keep it.
          </Text>
          <Button label="Sort it" onPress={sort} busy={busy} disabled={!text.trim()} />
        </>
      ) : (
        <>
          <Text variant="note" tone="soft">
            {proposal.summary || 'Here’s what I heard.'}
          </Text>
          {proposal.mode === 'simple' ? (
            <Text variant="label" tone="faint">
              simple mode · no AI key, so plain phrasing works best
            </Text>
          ) : null}

          {proposal.goals.length === 0 && proposal.seeds.length === 0 ? (
            <Card>
              <Text variant="note" tone="soft">
                I couldn’t find a goal in that. Try saying what you want to do, and how often or how
                much.
              </Text>
            </Card>
          ) : null}

          {proposal.goals.map((g, i) => (
            <ProposalCard
              key={i}
              goal={g}
              decision={goalDecisions[i]}
              onChange={(next) =>
                setProposal({ ...proposal, goals: setAt(proposal.goals, i, next) })
              }
              onDecide={(d) => setGoalDecisions(setAt(goalDecisions, i, d))}
            />
          ))}

          {proposal.seeds.length ? (
            <View style={{ gap: t.space.sm }}>
              <Text variant="label" tone="soft">
                seeds · ideas for later
              </Text>
              {proposal.seeds.map((s, i) => (
                <Card
                  key={i}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.sm }}
                >
                  <Text
                    variant="note"
                    tone={seedDecisions[i] === 'discarded' ? 'faint' : 'ink'}
                    style={{ flex: 1 }}
                  >
                    {s.title}
                  </Text>
                  <Button
                    label={seedDecisions[i] === 'kept' ? 'Kept ✓' : 'Keep'}
                    kind={seedDecisions[i] === 'kept' ? 'quiet' : 'primary'}
                    onPress={() =>
                      setSeedDecisions(
                        setAt(seedDecisions, i, seedDecisions[i] === 'kept' ? 'pending' : 'kept'),
                      )
                    }
                  />
                  <Button
                    label={seedDecisions[i] === 'discarded' ? 'Undo' : 'Discard'}
                    kind="quiet"
                    onPress={() =>
                      setSeedDecisions(
                        setAt(
                          seedDecisions,
                          i,
                          seedDecisions[i] === 'discarded' ? 'pending' : 'discarded',
                        ),
                      )
                    }
                  />
                </Card>
              ))}
            </View>
          ) : null}

          <Button
            label={items.length ? `Plant ${items.length}` : 'Keep something to plant it'}
            onPress={plant}
            busy={busy}
            disabled={items.length === 0}
          />
          {undecided && items.length ? (
            <Text variant="note" tone="faint">
              {undecided} not kept yet. Those won’t be saved.
            </Text>
          ) : null}
          <Button label="Start over" kind="quiet" onPress={() => setProposal(null)} />
        </>
      )}

      {error ? (
        <Text variant="mono" tone="danger">
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}
