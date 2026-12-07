import {
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
  useFonts as usePlexMono,
} from '@expo-google-fonts/ibm-plex-mono';
import {
  Newsreader_400Regular,
  Newsreader_400Regular_Italic,
  Newsreader_500Medium,
  useFonts as useNewsreader,
} from '@expo-google-fonts/newsreader';

export function useAppFonts() {
  const [mono] = usePlexMono({ IBMPlexMono_400Regular, IBMPlexMono_500Medium });
  const [serif] = useNewsreader({
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
  });
  return mono && serif;
}
