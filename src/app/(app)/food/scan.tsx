import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Breathing, Button, EntryBar, LinkLabel, Text } from '@/components';
import { BarcodeFrame, OVERLAY } from '@/features/food/components/entry/BarcodeFrame';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { ProductSheet } from '@/features/food/components/entry/ProductSheet';
import { goToday } from '@/features/food/components/nav';
import { useUndoLog } from '@/features/food/components/entry/UndoLine';
import { putAnalysis } from '@/features/food/components/log/analysisCache';
import { deviceTimeZone, guessMealType } from '@/features/food/domain/day';
import { lowerFirst, newLocalId } from '@/features/food/domain/nutrition';
import type { BarcodeProduct, DraftItem, Macros } from '@/features/food/domain/types';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();

const tick = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
const done = () =>
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

type Phase =
  | { kind: 'scanning' }
  | { kind: 'looking'; code: string }
  | { kind: 'found'; product: BarcodeProduct }
  | { kind: 'missing'; code: string }
  | { kind: 'error' };

/** The product as a draft item, its name in the journal's case (a brand keeps its capitals). */
const barcodeItem = (product: BarcodeProduct, grams: number, macros: Macros): DraftItem => ({
  ...macros,
  local_id: newLocalId(),
  name: lowerFirst(product.name),
  portion_desc: `${Math.round(grams)} g`,
  grams,
  confidence: 'high',
  item_source: 'barcode',
  barcode: product.barcode,
  ai_original: null,
  scale: 1,
});

/** Point the camera at a barcode; the product comes up as a sheet. */
export default function ScanBarcode() {
  const t = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const { lookupBarcode, createDraft, relog } = useFood();
  const undoLog = useUndoLog();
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
    undoLog.dismiss();
    setPhase({ kind: 'scanning' });
  };

  /** "add to today": logs it at once, relog-style, with an undo line in the bar. */
  const add = async (product: BarcodeProduct, grams: number, macros: Macros) => {
    setAdding(true);
    setAddError(null);
    try {
      const mealId = await relog(
        [barcodeItem(product, grams, macros)],
        guessMealType(new Date().toISOString(), TZ),
      );
      done();
      undoLog.show({ mealId, name: product.name });
    } catch {
      setAddError('that didn’t save. nothing was added, so try once more.');
    } finally {
      setAdding(false);
    }
  };

  /** "edit first": the draft and editor path, as before. */
  const editFirst = async (product: BarcodeProduct, grams: number, macros: Macros) => {
    setAdding(true);
    setAddError(null);
    try {
      const mealId = await createDraft('barcode');
      putAnalysis(mealId, {
        items: [barcodeItem(product, grams, macros)],
        meal_type_guess: guessMealType(new Date().toISOString(), TZ),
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

  const leave = () => {
    if (router.canGoBack()) router.back();
    else goToday();
  };

  if (!permission) {
    return (
      <EntryPage
        title="scan a barcode"
        bar={<EntryBar links={<LinkLabel label="cancel" onPress={leave} />} />}
      >
        {null}
      </EntryPage>
    );
  }

  if (!permission.granted) {
    // Once the system won't ask again, "allow the camera" opens the app's settings.
    const allow = () =>
      permission.canAskAgain ? void requestPermission() : void Linking.openSettings();
    return (
      <EntryPage
        title="the camera is off"
        bar={
          <EntryBar
            links={<LinkLabel label="cancel" onPress={leave} />}
            primary={<Button size="pill" label="allow the camera" onPress={allow} />}
          />
        }
      >
        {/* The second path lives in the sentence, so the bar is "cancel" + "allow the camera". */}
        <Text variant="body" tone="soft">
          scanning a barcode needs the camera. you can allow it, or just{' '}
          <Text
            accessibilityRole="link"
            accessibilityLabel="describe it"
            onPress={() => router.replace('/food/text')}
          >
            describe it
          </Text>{' '}
          and it’ll be worked out from that.
        </Text>
      </EntryPage>
    );
  }

  const scanning = phase.kind === 'scanning';
  const looking = phase.kind === 'looking';

  return (
    <View style={[styles.fill, { backgroundColor: OVERLAY.scrim }]}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={scanning ? onScanned : undefined}
      />
      {scanning ? <BarcodeFrame /> : null}
      {looking ? (
        <Breathing active>
          <BarcodeFrame caption="looking it up…" />
        </Breathing>
      ) : null}

      <SafeAreaView
        style={[StyleSheet.absoluteFill, { padding: t.space.md }]}
        pointerEvents="box-none"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="close"
          hitSlop={t.space.sm}
          onPress={leave}
          style={({ pressed }) => [
            styles.close,
            {
              width: t.size.row,
              height: t.size.row,
              borderRadius: t.radius.pill,
              backgroundColor: OVERLAY.scrim,
              opacity: pressed ? 0.6 : 0.7,
            },
          ]}
        >
          <Text
            variant="title"
            // The glyph sits high in its line box; a tighter line height centres it in the disc.
            style={{ color: OVERLAY.ink, lineHeight: t.type.title.fontSize + t.space.xs }}
          >
            ×
          </Text>
        </Pressable>

        <View style={styles.fill} />

        {scanning || looking ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="cancel"
            onPress={leave}
            style={({ pressed }) => [
              styles.cancel,
              { minHeight: t.size.row, paddingHorizontal: t.space.lg, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Text variant="label" style={{ color: OVERLAY.ink }}>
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
          logged={undoLog.logged}
          undoing={undoLog.undoing}
          onAdd={(grams, macros) => add(phase.product, grams, macros)}
          onEditFirst={(grams, macros) => editFirst(phase.product, grams, macros)}
          onUndo={undoLog.undo}
          onDone={() => goToday()}
          onScanAgain={scanAgain}
        />
      ) : null}

      {phase.kind === 'missing' || phase.kind === 'error' ? (
        <MissSheet
          code={phase.kind === 'missing' ? phase.code : null}
          onPhotographLabel={(code) =>
            router.replace(`/food/log?mode=camera&hint=label&barcode=${encodeURIComponent(code)}`)
          }
          onTypeIt={() => router.replace('/food/text')}
          onScanAgain={scanAgain}
        />
      ) : null}
    </View>
  );
}

type MissProps = {
  /** The code that wasn't found, or null when the lookup itself failed. */
  code: string | null;
  /** Photograph the label; the code rides along so the item keeps its barcode. */
  onPhotographLabel: (code: string) => void;
  onTypeIt: () => void;
  onScanAgain: () => void;
};

/**
 * The sheet for a product that isn't known, or a lookup that didn't come back. The
 * third path ("type it") lives in the title sentence, so the bar is one link and one pill.
 */
function MissSheet({ code, onPhotographLabel, onTypeIt, onScanAgain }: MissProps) {
  const t = useTheme();
  const typeIt = (
    <Text accessibilityRole="link" accessibilityLabel="type it" onPress={onTypeIt}>
      type it
    </Text>
  );
  return (
    <View
      style={[
        styles.sheet,
        {
          backgroundColor: t.color.paper,
          borderTopLeftRadius: t.radius.lg,
          borderTopRightRadius: t.radius.lg,
        },
      ]}
    >
      <View style={{ padding: t.space.lg, paddingBottom: 0, gap: t.space.sm }}>
        <Text variant="title" tone="soft">
          {code !== null ? (
            <>not in the database. photograph the label, or {typeIt}?</>
          ) : (
            <>the lookup didn’t come back. try again, or {typeIt}?</>
          )}
        </Text>
        {code !== null ? (
          <Text variant="mono" tone="soft">
            {code}
          </Text>
        ) : null}
      </View>
      {code !== null ? (
        <EntryBar
          edge={false}
          links={<LinkLabel label="scan again" onPress={onScanAgain} />}
          primary={
            <Button
              size="pill"
              label="photograph the label"
              onPress={() => onPhotographLabel(code)}
            />
          }
        />
      ) : (
        <EntryBar
          edge={false}
          links={<LinkLabel label="type it" onPress={onTypeIt} />}
          primary={<Button size="pill" label="try again" onPress={onScanAgain} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  close: { alignItems: 'center', justifyContent: 'center' },
  cancel: { alignSelf: 'center', justifyContent: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
