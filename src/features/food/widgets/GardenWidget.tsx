import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  padding,
  renderingMode,
  resizable,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { DEFAULT_WIDGET_INKS } from './inks';
import type { GardenWidgetProps } from './types';

/**
 * "the year": the whole year garden on the home screen, medium or large. The picture is
 * drawn by the app and tinted here with the journal's ink. Everything the function uses
 * comes in through props: a widget cannot see imports' values or module constants.
 */
function GardenWidget(props: GardenWidgetProps, env: WidgetEnvironment) {
  'widget';
  const c = env.colorScheme === 'dark' ? props.dark : props.light;
  const picture = env.widgetFamily === 'systemLarge' ? props.tall : props.wide;
  return (
    <VStack
      spacing={6}
      modifiers={[
        containerBackground(c.paper, 'widget'),
        widgetURL('lifegarden://food/days'),
        frame({ maxWidth: 10000, maxHeight: 10000 }),
      ]}
    >
      {picture ? (
        <Image
          uiImage={picture}
          modifiers={[
            resizable(),
            renderingMode('template'),
            aspectRatio({ contentMode: 'fit' }),
            foregroundStyle(c.ink),
          ]}
        />
      ) : (
        <Text modifiers={[font({ design: 'monospaced', size: 12 }), foregroundStyle(c.faint)]}>
          open the journal and the garden grows here
        </Text>
      )}
      <HStack modifiers={[padding({ horizontal: 2 })]}>
        <Text modifiers={[font({ design: 'monospaced', size: 11 }), foregroundStyle(c.ink)]}>
          {props.year}
        </Text>
        <Spacer />
        <Text modifiers={[font({ design: 'monospaced', size: 11 }), foregroundStyle(c.faint)]}>
          {props.written}
        </Text>
      </HStack>
    </VStack>
  );
}

export default createWidget<GardenWidgetProps>('GardenWidget', GardenWidget, {
  year: '',
  written: '',
  wide: '',
  tall: '',
  ...DEFAULT_WIDGET_INKS,
});
