import { Gaegu_400Regular, Gaegu_700Bold, useFonts as useGaegu } from '@expo-google-fonts/gaegu';
import {
  IBMPlexMono_400Regular,
  IBMPlexMono_400Regular_Italic,
  IBMPlexMono_500Medium,
  useFonts as usePlexMono,
} from '@expo-google-fonts/ibm-plex-mono';

export function useAppFonts() {
  const [mono] = usePlexMono({
    IBMPlexMono_400Regular,
    IBMPlexMono_400Regular_Italic,
    IBMPlexMono_500Medium,
  });
  const [hand] = useGaegu({ Gaegu_400Regular, Gaegu_700Bold });
  return mono && hand;
}
