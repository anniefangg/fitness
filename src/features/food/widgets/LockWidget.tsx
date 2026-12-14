import { Circle, Image, Text, ZStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  containerBackground,
  frame,
  renderingMode,
  resizable,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { LockWidgetProps } from './types';

/**
 * "garden, lock screen": three shapes of one widget. Rectangular shows the last ten weeks
 * as a small garden, circular shows today's plant (or a dot), inline says how many days
 * are written. The lock screen draws in its own single tint, so no colours are passed.
 */
function LockWidget(props: LockWidgetProps, env: WidgetEnvironment) {
  'widget';
  if (env.widgetFamily === 'accessoryInline') {
    return <Text modifiers={[widgetURL('lifegarden://food/days')]}>{props.written}</Text>;
  }
  const picture = env.widgetFamily === 'accessoryCircular' ? props.plant : props.recent;
  return (
    <ZStack
      modifiers={[
        containerBackground('clear', 'widget'),
        widgetURL('lifegarden://food/days'),
        frame({ maxWidth: 10000, maxHeight: 10000 }),
      ]}
    >
      {picture ? (
        <Image
          uiImage={picture}
          modifiers={[resizable(), renderingMode('template'), aspectRatio({ contentMode: 'fit' })]}
        />
      ) : (
        <Circle modifiers={[frame({ width: 6, height: 6 })]} />
      )}
    </ZStack>
  );
}

export default createWidget<LockWidgetProps>('LockWidget', LockWidget, {
  recent: '',
  plant: '',
  written: '',
});
