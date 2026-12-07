import { createContext, type ReactNode, useContext } from 'react';

export type LabelCase = 'upper' | 'lower';

type VoiceValue = { labelCase: LabelCase };

const VoiceContext = createContext<VoiceValue>({ labelCase: 'upper' });

/**
 * The case a section speaks in. The garden keeps its uppercase tracked labels; the
 * food journal wraps its stack in `<Voice labelCase="lower">` and every `label`
 * Text, Button and Chip under it follows without a style override.
 */
export function Voice({ labelCase, children }: VoiceValue & { children: ReactNode }) {
  return <VoiceContext.Provider value={{ labelCase }}>{children}</VoiceContext.Provider>;
}

export const useVoice = () => useContext(VoiceContext);
