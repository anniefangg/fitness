import { type ComponentRef, type RefObject, useCallback, useEffect, useRef } from 'react';
import {
  Dimensions,
  Keyboard,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
  type View,
} from 'react-native';

/** The host nodes behind a `View` and a `ScrollView`. */
export type ViewNode = ComponentRef<typeof View>;
export type ScrollNode = ComponentRef<typeof ScrollView>;

/** Air between the focused field and the top of the keyboard. */
const MARGIN = 24;
/** Long enough for the keyboard (and the avoiding view's padding) to settle. */
const SETTLE_MS = 300;

/**
 * Keeps the focused field above the keyboard. The editor's ScrollView reports its
 * offset through `onScroll`; a field reports focus through `onFocus` with the view
 * around it. When the keyboard is up, the view is measured in the window and the
 * list scrolls just far enough for it to clear the keyboard.
 */
export function useScrollIntoView(scrollRef: RefObject<ScrollNode | null>) {
  const offset = useRef(0);
  const keyboard = useRef(0);
  const focused = useRef<ViewNode | null>(null);

  const bring = useCallback(() => {
    const node = focused.current;
    const scroll = scrollRef.current;
    if (!node || !scroll || keyboard.current === 0) return;
    node.measureInWindow((_x: number, y: number, _w: number, h: number) => {
      const limit = Dimensions.get('window').height - keyboard.current - MARGIN;
      const over = y + h - limit;
      if (over > 0) scroll.scrollTo({ y: offset.current + over, animated: true });
    });
  }, [scrollRef]);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      keyboard.current = e.endCoordinates.height;
      setTimeout(bring, SETTLE_MS / 3);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      keyboard.current = 0;
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [bring]);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = e.nativeEvent.contentOffset.y;
  }, []);

  /** Call with the view around the field that just took focus. */
  const onFocus = useCallback(
    (node: ViewNode | null) => {
      focused.current = node;
      // The keyboard may already be up (focus moved between fields): check after it settles.
      setTimeout(bring, SETTLE_MS);
    },
    [bring],
  );

  return { onScroll, onFocus };
}
