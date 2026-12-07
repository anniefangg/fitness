import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Screen, Text } from '@/components';
import { BarcodeFrame } from '@/features/food/components/entry/BarcodeFrame';
import { ProductSheet } from '@/features/food/components/entry/ProductSheet';
import { putAnalysis } from '@/features/food/components/log/analysisCache';
import { deviceTimeZone, guessMealType } from '@/features/food/domain/day';
import { newLocalId } from '@/features/food/domain/nutrition';
import type { BarcodeProduct, Macros } from '@/features/food/domain/types';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

const tick = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

type Phase =
  | { kind: 'scanning' }
  | { kind: 'looking'; code: string }
  | { kind: 'found'; product: BarcodeProduct }
  | { kind: 'missing'; code: string }
  | { kind: 'error' };

/** Point the camera at a barcode; the product comes up as a sheet. */
export default function ScanBarcode() {
  const t = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const { lookupBarcode, createDraft } = useFood();
  const [phase, setPhase] = useState<Phase>({ kind: 'scanning' });
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  // The camera reports the same code many times a second; take the first only.
  const locked = useRef(false);

  const onScanned = async ({ data }: BarcodeScanningResult) => {
    if (locked.current || !data) return;
    locked.current = true;
    tick();
    setPhase({ kind: 'looking', code: data });
    try {
      const product = await lookupBarcode(data);
      setPhase(product ? { kind: 'found', product } : { kind: 'missing', code: data });
    } catch {
      setPhase({ kind: 'error' });
    }
  };

  const scanAgain = () => {
    locked.current = false;
    setAddError(null);
    setPhase({ kind: 'scanning' });
  };

  const add = async (product: BarcodeProduct, grams: number, macros: Macros) => {
    setAdding(true);
    setAddError(null);
    try {
      const mealId = await createDraft('barcode');
      putAnalysis(mealId, {
        items: [
          {
            ...macros,
            local_id: newLocalId(),
            name: product.name,
            portion_desc: `${Math.round(grams)} g`,
            grams,
            confidence: 'high',
            item_source: 'barcode',
            barcode: product.barcode,
            ai_original: null,
            scale: 1,
          },
        ],
        meal_type_guess: guessMealType(new Date().toISOString(), deviceTimeZone()),
        clarifying_question: null,
        photo_uris: [],
        photo_paths: [],
      });
      router.replace(`/food/log/${mealId}`);
    } catch {
      setAddError('that didn’t save. nothing was added, so try once more.');
    } finally {
      setAdding(false);
    }
  };

  if (!permission) return <Screen>{null}</Screen>;

  if (!permission.granted) {
    return (
      <Screen>
        <View style={{ gap: t.space.xs }}>
          <Text variant="label" tone="soft">
            food
          </Text>
          <Text variant="display">the camera is off</Text>
        </View>
        <Text variant="body" tone="soft">
          scanning a barcode needs the camera. you can allow it, or just tell me what you ate and
          I’ll work it out from that.
        </Text>
        <View style={styles.fill} />
        <View style={{ gap: t.space.sm }}>
          {permission.canAskAgain ? (
            <Button label="allow the camera" onPress={() => requestPermission()} />
          ) : null}
          <Button
            label="describe it instead"
            kind={permission.canAskAgain ? 'quiet' : 'primary'}
            onPress={() => router.replace('/food/text')}
          />
          <Button label="cancel" kind="quiet" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  const scanning = phase.kind === 'scanning';

  return (
    <View style={[styles.fill, { backgroundColor: t.color.ink }]}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={scanning ? onScanned : undefined}
      />
      {scanning ? <BarcodeFrame /> : null}
      {phase.kind === 'looking' ? <BarcodeFrame caption="looking it up…" /> : null}

      <SafeAreaView
        style={[StyleSheet.absoluteFill, { padding: t.space.md }]}
        pointerEvents="box-none"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="close"
          hitSlop={8}
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.close,
            {
              borderRadius: t.radius.pill,
              backgroundColor: t.color.ink,
              opacity: pressed ? 0.6 : 0.7,
            },
          ]}
        >
          <Text variant="title" style={{ color: t.color.paperRaised, lineHeight: 26 }}>
            ×
          </Text>
        </Pressable>

        <View style={styles.fill} />

        {scanning || phase.kind === 'looking' ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.cancel, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Text variant="label" style={{ color: t.color.paperRaised }}>
              cancel
            </Text>
          </Pressable>
        ) : null}
      </SafeAreaView>

      {phase.kind === 'found' ? (
        <ProductSheet
          product={phase.product}
          busy={adding}
          error={addError}
          onAdd={(grams, macros) => add(phase.product, grams, macros)}
          onScanAgain={scanAgain}
        />
      ) : null}

      {phase.kind === 'missing' || phase.kind === 'error' ? (
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: t.color.paper,
              borderTopLeftRadius: t.radius.lg,
              borderTopRightRadius: t.radius.lg,
              padding: t.space.lg,
              paddingBottom: t.space.xl,
              gap: t.space.lg,
            },
          ]}
        >
          <Text variant="title">
            {phase.kind === 'missing'
              ? 'not in the database. photograph the label, or type it?'
              : 'the lookup didn’t come back. try again, or type it?'}
          </Text>
          {phase.kind === 'missing' ? (
            <Text variant="mono" tone="faint">
              {phase.code}
            </Text>
          ) : null}
          <View style={{ gap: t.space.sm }}>
            <Button
              label="photograph the label"
              onPress={() => router.replace('/food/log?mode=camera')}
            />
            <Button label="type it" kind="quiet" onPress={() => router.replace('/food/text')} />
            <Button label="scan again" kind="quiet" onPress={scanAgain} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cancel: { minHeight: 44, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
