import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { COURSE, KITAB_PAGES, LESSONS } from '../data/courseConfig';
import { TRANSLATIONS } from '../data/translations';
import { DEFAULT_APP_STATE, loadPersistedState, savePersistedState } from '../utils/storage';
import { getFontMultiplier } from '../utils/responsive';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [hydrated, setHydrated] = useState(false);
  const [language, setLanguageState] = useState(DEFAULT_APP_STATE.language);
  const [theme, setThemeState] = useState(DEFAULT_APP_STATE.theme);
  const [fontSizeMode, setFontSizeModeState] = useState(DEFAULT_APP_STATE.fontSizeMode);
  const [activeTab, setActiveTabState] = useState('lessons');
  const [kitabVisited, setKitabVisited] = useState(false);
  const [playbackPositions, setPlaybackPositions] = useState({});
  const [completedIds, setCompletedIds] = useState(() => new Set());
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [lastPdfPage, setLastPdfPageState] = useState(1);
  const [pdfReadingMode, setPdfReadingModeState] = useState('paper');
  const [totalListenedSec, setTotalListenedSec] = useState(0);
  const [lastPlayedLessonId, setLastPlayedLessonId] = useState(null);
  const [hasSeenSplash, setHasSeenSplash] = useState(true);

  const stateRef = useRef(DEFAULT_APP_STATE);

  useEffect(() => {
    let mounted = true;
    loadPersistedState().then((saved) => {
      if (!mounted) return;
      stateRef.current = saved;
      setLanguageState(saved.language || 'am');
      setThemeState(saved.theme || 'light');
      setFontSizeModeState(saved.fontSizeMode || 'normal');
      setPlaybackPositions(saved.playbackPositions || {});
      setCompletedIds(new Set(saved.completedIds || []));
      setFavoriteIds(new Set(saved.favoriteIds || []));
      setLastPdfPageState(saved.lastPdfPage || 1);
      setPdfReadingModeState(saved.pdfReadingMode || 'paper');
      setTotalListenedSec(saved.totalListenedSec || 0);
      setLastPlayedLessonId(saved.lastPlayedLessonId || null);
      setHasSeenSplash(Boolean(saved.hasSeenSplash));
      setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((patch) => {
    const next = { ...stateRef.current, ...patch };
    stateRef.current = next;
    savePersistedState(next);
  }, []);

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    persist({ language: lang });
  }, [persist]);

  const setTheme = useCallback((nextTheme) => {
    setThemeState(nextTheme);
    persist({ theme: nextTheme });
  }, [persist]);

  const setFontSizeMode = useCallback((mode) => {
    setFontSizeModeState(mode);
    persist({ fontSizeMode: mode });
  }, [persist]);

  const setActiveTab = useCallback((tab) => {
    setActiveTabState(tab);
    if (tab === 'kitab') {
      setKitabVisited(true);
    }
  }, []);

  const savePlaybackPosition = useCallback((lessonId, sec) => {
    setPlaybackPositions((prev) => {
      const next = { ...prev, [lessonId]: sec };
      persist({ playbackPositions: next, lastPlayedLessonId: lessonId });
      return next;
    });
    setLastPlayedLessonId(lessonId);
  }, [persist]);

  const markLessonComplete = useCallback((lessonId) => {
    setCompletedIds((prev) => {
      if (prev.has(lessonId)) return prev;
      const next = new Set(prev);
      next.add(lessonId);
      persist({ completedIds: Array.from(next) });
      return next;
    });
  }, [persist]);

  const toggleLessonComplete = useCallback((lessonId) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) next.delete(lessonId);
      else next.add(lessonId);
      persist({ completedIds: Array.from(next) });
      return next;
    });
  }, [persist]);

  const toggleFavorite = useCallback((lessonId) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) next.delete(lessonId);
      else next.add(lessonId);
      persist({ favoriteIds: Array.from(next) });
      return next;
    });
  }, [persist]);

  const addListeningSeconds = useCallback((delta) => {
    setTotalListenedSec((prev) => {
      const next = prev + delta;
      if (next % 15 === 0) {
        persist({ totalListenedSec: next });
      } else {
        stateRef.current = { ...stateRef.current, totalListenedSec: next };
      }
      return next;
    });
  }, [persist]);

  const setLastPdfPage = useCallback((pageNum) => {
    setLastPdfPageState(pageNum);
    persist({ lastPdfPage: pageNum });
  }, [persist]);

  const setPdfReadingMode = useCallback((mode) => {
    setPdfReadingModeState(mode);
    persist({ pdfReadingMode: mode });
  }, [persist]);

  const markSplashSeen = useCallback(() => {
    setHasSeenSplash(true);
    persist({ hasSeenSplash: true });
  }, [persist]);

  const openSplashAgain = useCallback(() => {
    setHasSeenSplash(false);
  }, []);

  const resetProgress = useCallback(() => {
    setPlaybackPositions({});
    setCompletedIds(new Set());
    setFavoriteIds(new Set());
    setLastPdfPageState(1);
    setTotalListenedSec(0);
    setLastPlayedLessonId(null);
    persist({
      playbackPositions: {},
      completedIds: [],
      favoriteIds: [],
      lastPdfPage: 1,
      totalListenedSec: 0,
      lastPlayedLessonId: null,
    });
  }, [persist]);

  const t = useMemo(() => TRANSLATIONS[language] || TRANSLATIONS.am, [language]);
  const isRTL = language === 'ar';
  const fontScale = useMemo(() => getFontMultiplier(fontSizeMode), [fontSizeMode]);

  const value = {
    hydrated,
    course: COURSE,
    lessons: LESSONS,
    kitabPages: KITAB_PAGES,
    palette: COURSE.palette,
    language,
    setLanguage,
    isRTL,
    t,
    theme,
    setTheme,
    fontSizeMode,
    setFontSizeMode,
    fontScale,
    activeTab,
    setActiveTab,
    kitabVisited,
    playbackPositions,
    savePlaybackPosition,
    completedIds,
    markLessonComplete,
    toggleLessonComplete,
    favoriteIds,
    toggleFavorite,
    lastPdfPage,
    setLastPdfPage,
    pdfReadingMode,
    setPdfReadingMode,
    totalListenedSec,
    addListeningSeconds,
    lastPlayedLessonId,
    hasSeenSplash,
    markSplashSeen,
    openSplashAgain,
    resetProgress,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => useContext(AppContext);
