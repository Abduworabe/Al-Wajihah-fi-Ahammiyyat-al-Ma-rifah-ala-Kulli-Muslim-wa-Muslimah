import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { COURSE } from '../data/courseConfig';

const STATE_FILE_NAME = `${COURSE.id}_state_v1.json`;
const WEB_STORAGE_KEY = `${COURSE.id}_state_v1`;

export const DEFAULT_APP_STATE = {
  language: 'am',
  theme: 'light',
  fontSizeMode: 'normal',
  playbackPositions: {},
  completedIds: [],
  favoriteIds: [],
  lastPdfPage: 1,
  pdfReadingMode: 'paper',
  totalListenedSec: 0,
  lastPlayedLessonId: null,
  hasSeenSplash: false,
};

export async function loadPersistedState() {
  try {
    if (Platform.OS === 'web') {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(WEB_STORAGE_KEY) : null;
      return raw ? { ...DEFAULT_APP_STATE, ...JSON.parse(raw) } : { ...DEFAULT_APP_STATE };
    }
    const file = new File(Paths.document, STATE_FILE_NAME);
    if (!file.exists) {
      return { ...DEFAULT_APP_STATE };
    }
    const raw = await file.text();
    if (!raw) return { ...DEFAULT_APP_STATE };
    return { ...DEFAULT_APP_STATE, ...JSON.parse(raw) };
  } catch (err) {
    console.warn('Failed to load saved state:', err);
    return { ...DEFAULT_APP_STATE };
  }
}

export async function savePersistedState(state) {
  try {
    const serialized = JSON.stringify(state);
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(WEB_STORAGE_KEY, serialized);
      }
      return;
    }
    const file = new File(Paths.document, STATE_FILE_NAME);
    if (!file.exists) {
      file.create({ intermediates: true, overwrite: true });
    }
    file.write(serialized);
  } catch (err) {
    console.warn('Failed to persist state:', err);
  }
}
