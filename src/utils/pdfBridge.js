import { Alert, Platform } from 'react-native';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Sharing from 'expo-sharing';
import { COURSE } from '../data/courseConfig';

let cachedPdfUri = null;

export async function ensureLocalPdfUri() {
  if (cachedPdfUri) return cachedPdfUri;
  const asset = Asset.fromModule(COURSE.pdfAsset);
  await asset.downloadAsync();
  const uri = asset.localUri || asset.uri;
  if (!uri) {
    throw new Error('Could not unpack bundled Kitab PDF.');
  }
  cachedPdfUri = uri;
  return uri;
}

export async function openPdfExternally(title) {
  try {
    const localUri = await ensureLocalPdfUri();
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.open(localUri, '_blank', 'noopener,noreferrer');
      }
      return true;
    }
    if (Platform.OS === 'android') {
      const pdfFile = new File(localUri);
      try {
        await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
          data: pdfFile.contentUri,
          type: 'application/pdf',
          flags: 1,
        });
        return true;
      } catch {
        // Fallback to system share sheet
      }
    }
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(localUri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle: title || COURSE.shortTitle_en,
      });
      return true;
    }
    Alert.alert('PDF Ready', 'No external PDF viewer was found on this device.');
    return false;
  } catch (err) {
    Alert.alert('PDF Error', err?.message || 'Unable to open PDF externally.');
    return false;
  }
}

export async function sharePdfFile(title) {
  try {
    const localUri = await ensureLocalPdfUri();
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Sharing Unavailable', 'File sharing is not supported on this platform.');
      return false;
    }
    await Sharing.shareAsync(localUri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: title || COURSE.shortTitle_en,
    });
    return true;
  } catch (err) {
    Alert.alert('Share Error', err?.message || 'Could not share Kitab PDF.');
    return false;
  }
}

export async function shareLessonAudio(lesson, label) {
  try {
    if (Platform.OS === 'web') {
      Alert.alert('Mobile Only', 'Audio file sharing is available on Android and iOS devices.');
      return false;
    }
    const asset = Asset.fromModule(lesson.audioAsset);
    await asset.downloadAsync();
    const localUri = asset.localUri || asset.uri;
    if (!localUri) throw new Error('Audio file unavailable');
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Sharing Unavailable', 'Sharing is not supported on this device.');
      return false;
    }
    await Sharing.shareAsync(localUri, {
      mimeType: 'audio/mpeg',
      dialogTitle: label || lesson.title_am,
    });
    return true;
  } catch (err) {
    Alert.alert('Share Error', err?.message || 'Could not share lesson audio.');
    return false;
  }
}
