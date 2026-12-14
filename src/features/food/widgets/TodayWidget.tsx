import { Circle, HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  renderingMode,
  resizable,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { DEFAULT_WIDGET_INKS } from './inks';
import type { TodayWidgetProps } from './types';

/**
 * "today": the small home screen widget. Today's plant when something is written, a dot
 * when nothing is yet, with the weekday and date under it.
 */
function TodayWidget(props: TodayWidgetProps, env: WidgetEnvironment) {
  'widget';
  const c = env.colorScheme === 'dark' ? props.dark : props.light;
  return (
    <VStack
      spacing={4}
      modifiers={[
        containerBackground(c.paper, 'widget'),
        widgetURL('lifegarden://food/days'),
        frame({ maxWidth: 10000, maxHeight: 10000 }),
      ]}
    >
      <Spacer />
      {props.plant ? (
        <Image
          uiImage={props.plant}
          modifiers={[
            resizable(),
            renderingMode('template'),
            aspectRatio({ contentMode: 'fit' }),
            foregroundStyle(c.ink),
            frame({ width: 72, height: 72 }),
          ]}
        />
      ) : (
        <Circle modifiers={[foregroundStyle(c.faint), frame({ width: 8, height: 8 })]} />
      )}
      <Spacer />
      <HStack>
        <Text modifiers={[font({ design: 'monospaced', size: 11 }), foregroundStyle(c.ink)]}>
          {props.weekday}
        </Text>
        <Spacer />
        <Text modifiers={[font({ design: 'monospaced', size: 11 }), foregroundStyle(c.faint)]}>
          {props.date}
        </Text>
      </HStack>
    </VStack>
  );
}

export default createWidget<TodayWidgetProps>('TodayWidget', TodayWidget, {
  weekday: '',
  date: '',
  plant: '',
  ...DEFAULT_WIDGET_INKS,
});
