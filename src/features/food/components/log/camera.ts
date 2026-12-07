/**
 * The camera, as the log flow uses it: one shot at a time, EXIF kept for the capture time.
 */
import * as ImagePicker from 'expo-image-picker';

/** What the analyser is told when the photo is a packet's label, not a plate. */
export const LABEL_HINT = 'this is a nutrition label; read the values from it';

/** One shot from the camera; 'denied' without permission, null when the sheet was dismissed. */
export const takePhoto = async (): Promise<ImagePicker.ImagePickerAsset | 'denied' | null> => {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return 'denied';
  const res = await ImagePicker.launchCameraAsync({
    quality: 0.9,
    exif: true,
    allowsMultipleSelection: false,
  });
  return res.canceled ? null : (res.assets[0] ?? null);
};
