import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { shareLessonAudio } from '../utils/pdfBridge';
import { useResponsive } from '../utils/responsive';
import { AudioVisualizer } from './AudioVisualizer';

const formatTime = (secs) => {
  const s = Math.max(0, Math.floor(secs || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
};

export const FullPlayerModal = () => {
  const {
    course,
    lessons,
    palette,
    language,
    theme,
    t,
    isRTL,
    completedIds,
    toggleLessonComplete,
    favoriteIds,
    toggleFavorite,
    setActiveTab,
  } = useApp();

  const {
    currentLesson,
    isPlaying,
    isLoading,
    positionSec,
    durationSec,
    speed,
    changeSpeed,
    autoPlayNext,
    setAutoPlayNext,
    sleepTimerMode,
    setSleepTimerMode,
    isFullPlayerVisible,
    setIsFullPlayerVisible,
    audioError,
    playLesson,
    playNextLesson,
    playPreviousLesson,
    togglePlayPause,
    seekTo,
    skipBy,
  } = useAudioPlayer();

  const { width, height, isSmallPhone, horizontalPadding } = useResponsive(620);
  const trackAreaRef = useRef(null);
  const trackMetricsRef = useRef({ pageX: 24, width: Math.max(220, width - 48) });
  const dragSecRef = useRef(null);
  const [dragSec, setDragSec] = useState(null);
  const [showSpeedPicker, setShowSpeedPicker] = useState(false);
  const [showSleepPicker, setShowSleepPicker] = useState(false);

  const measureTrackBounds = useCallback(() => {
    if (trackAreaRef.current && typeof trackAreaRef.current.measureInWindow === 'function') {
      trackAreaRef.current.measureInWindow((x, _y, w) => {
        if (w > 0) {
          trackMetricsRef.current = { pageX: x, width: w };
        }
      });
    }
  }, []);

  useEffect(() => {
    if (!isFullPlayerVisible) return;
    const timer = setTimeout(() => {
      measureTrackBounds();
    }, 120);
    return () => clearTimeout(timer);
  }, [isFullPlayerVisible, width, height, measureTrackBounds]);

  const computeSeekFromPageX = useCallback((pageX) => {
    const { pageX: left, width: trackW } = trackMetricsRef.current;
    const ratio = Math.max(0, Math.min(1, (pageX - left) / Math.max(1, trackW)));
    return Math.round(ratio * Math.max(0, durationSec || 0));
  }, [durationSec]);

  const handleScrubGrant = (evt) => {
    measureTrackBounds();
    const target = computeSeekFromPageX(evt.nativeEvent.pageX);
    dragSecRef.current = target;
    setDragSec(target);
  };

  const handleScrubMove = (evt) => {
    const target = computeSeekFromPageX(evt.nativeEvent.pageX);
    dragSecRef.current = target;
    setDragSec(target);
  };

  const handleScrubRelease = (evt) => {
    const finalSec =
      evt?.nativeEvent?.pageX !== undefined
        ? computeSeekFromPageX(evt.nativeEvent.pageX)
        : dragSecRef.current;
    dragSecRef.current = null;
    setDragSec(null);
    if (finalSec !== null && finalSec !== undefined) {
      seekTo(finalSec, true);
    }
  };

  const handleScrubTerminate = () => {
    const finalSec = dragSecRef.current;
    dragSecRef.current = null;
    setDragSec(null);
    if (finalSec !== null && finalSec !== undefined) {
      seekTo(finalSec, true);
    }
  };

  const nextLesson = useMemo(() => {
    if (!currentLesson) return null;
    const idx = lessons.findIndex((l) => l.id === currentLesson.id);
    return idx !== -1 && idx < lessons.length - 1 ? lessons[idx + 1] : null;
  }, [currentLesson, lessons]);

  if (!currentLesson) return null;

  const isDark = theme === 'dark';
  const title =
    language === 'ar' ? currentLesson.title_ar : language === 'en' ? currentLesson.title_en : currentLesson.title_am;
  const ustaz = language === 'ar' ? course.ustaz_ar : language === 'en' ? course.ustaz_en : course.ustaz_am;
  const isDone = completedIds.has(currentLesson.id);
  const isFav = favoriteIds.has(currentLesson.id);
  const displaySec = dragSec !== null ? dragSec : positionSec;
  const progressPct = durationSec > 0 ? Math.min(100, (displaySec / durationSec) * 100) : 0;
  const artworkSize = Math.min(224, Math.max(136, Math.min(width - 96, Math.round(height * 0.25))));

  const speeds = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
  const sleepOptions = [
    { key: null, label: t.off },
    { key: 10, label: `10 ${t.minutes}` },
    { key: 15, label: `15 ${t.minutes}` },
    { key: 30, label: `30 ${t.minutes}` },
    { key: 45, label: `45 ${t.minutes}` },
    { key: 60, label: `60 ${t.minutes}` },
    { key: 'end', label: t.endOfLesson },
  ];

  const openKitabWhileListening = () => {
    setIsFullPlayerVisible(false);
    setActiveTab('kitab');
  };

  return (
    <Modal
      visible={isFullPlayerVisible}
      animationType="slide"
      onRequestClose={() => setIsFullPlayerVisible(false)}
    >
      <SafeAreaView
        style={[styles.root, { backgroundColor: isDark ? palette.surfaceDark : palette.surfaceLight }]}
        edges={['top', 'bottom', 'left', 'right']}
      >
        <LinearGradient
          colors={
            isDark
              ? [palette.primaryDark, palette.surfaceDark]
              : [palette.primarySoft, palette.surfaceLight]
          }
          style={styles.topGradientBg}
        />

        <View style={[styles.header, isRTL && styles.rtlRow]}>
          <TouchableOpacity
            style={[styles.headerBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#FFFFFF' }]}
            onPress={() => setIsFullPlayerVisible(false)}
            hitSlop={8}
          >
            <Ionicons name="chevron-down" size={23} color={isDark ? '#F8FAFC' : '#0F172A'} />
          </TouchableOpacity>
          <View style={[styles.headerPill, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#FFFFFF' }]}>
            <Ionicons name="musical-notes" size={13} color={isDark ? palette.accentBright : palette.primary} />
            <Text style={[styles.headerTitle, isDark && styles.textLight]}>
              {t.playing} ({currentLesson.partNumber}/{lessons.length})
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.headerBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#FFFFFF' }]}
            onPress={() => shareLessonAudio(currentLesson, title)}
            hitSlop={8}
          >
            <Ionicons name="share-social-outline" size={20} color={isDark ? '#F8FAFC' : '#0F172A'} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingHorizontal: horizontalPadding + 4 }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={dragSec === null}
        >
          <View style={styles.innerWrap}>
            <LinearGradient
              colors={palette.goldGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 27, padding: 3, elevation: 10, shadowColor: '#F59E0B', shadowOpacity: 0.35, shadowRadius: 14 }}
            >
              <Image
                source={course.coverImage}
                style={{ width: artworkSize, height: artworkSize, borderRadius: 24 }}
                resizeMode="cover"
              />
            </LinearGradient>

            <View style={{ marginTop: 14, alignItems: 'center' }}>
              <AudioVisualizer isPlaying={isPlaying} height={24} barWidth={4} gap={4} />
            </View>

            <View style={styles.infoBlock}>
              <Text style={[styles.lessonTitle, isSmallPhone && { fontSize: 16.5 }, isDark && styles.textLight]}>
                {title}
              </Text>
              <Text style={[styles.ustazText, { color: isDark ? palette.accentBright : palette.primary }]}>{ustaz}</Text>
              <View style={styles.metaBadge}>
                <Ionicons name="shield-checkmark" size={13} color={palette.emerald} />
                <Text style={[styles.metaSub, isDark && styles.textMutedDark]}>
                  {currentLesson.sizeMB} MB • {t.offlineReady}
                </Text>
              </View>

              {audioError && (
                <TouchableOpacity
                  style={styles.errorBox}
                  onPress={() => playLesson(currentLesson, positionSec)}
                >
                  <Text style={styles.errorText}>{audioError}</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={[styles.quickRow, isRTL && styles.rtlRow]}>
              <TouchableOpacity
                style={styles.kitabBtnWrap}
                activeOpacity={0.86}
                onPress={openKitabWhileListening}
              >
                <LinearGradient
                  colors={palette.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.kitabBtn}
                >
                  <Ionicons name="book" size={16} color="#FFFFFF" />
                  <Text style={styles.kitabBtnText} numberOfLines={1}>{t.readKitabWhileListening}</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.completeBtn,
                  isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
                  isDone && { backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#DCFCE7', borderColor: '#10B981' },
                ]}
                onPress={() => toggleLessonComplete(currentLesson.id)}
              >
                <Ionicons
                  name={isDone ? 'checkmark-circle' : 'checkmark-circle-outline'}
                  size={18}
                  color={isDone ? '#10B981' : '#64748B'}
                />
                <Text
                  style={[styles.completeText, isDark && !isDone && styles.textLight, isDone && { color: '#10B981' }]}
                  numberOfLines={1}
                >
                  {isDone ? t.completedBadge : t.markComplete}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Interactive Tap + Drag Scrubber */}
            <View style={styles.scrubberWrap}>
              {dragSec !== null && (
                <View style={[styles.scrubTooltip, { backgroundColor: palette.primary }]}>
                  <Text style={styles.scrubTooltipText}>{formatTime(dragSec)}</Text>
                </View>
              )}
              <View
                ref={trackAreaRef}
                collapsable={false}
                style={styles.trackTouchArea}
                onLayout={measureTrackBounds}
                onStartShouldSetResponder={() => true}
                onStartShouldSetResponderCapture={() => true}
                onMoveShouldSetResponder={() => true}
                onMoveShouldSetResponderCapture={() => true}
                onResponderTerminationRequest={() => false}
                onResponderGrant={handleScrubGrant}
                onResponderMove={handleScrubMove}
                onResponderRelease={handleScrubRelease}
                onResponderTerminate={handleScrubTerminate}
              >
                <View pointerEvents="none" style={[styles.track, isDark && styles.trackDark]}>
                  <LinearGradient
                    colors={palette.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.trackFill, { width: `${progressPct}%` }]}
                  />
                  <View
                    pointerEvents="none"
                    style={[
                      styles.thumb,
                      dragSec !== null && styles.thumbActive,
                      { left: `${Math.max(0, Math.min(94, progressPct))}%`, backgroundColor: palette.accentBright },
                    ]}
                  />
                </View>
              </View>
              <View style={styles.timeRow}>
                <Text
                  style={[
                    styles.timeText,
                    isDark && styles.textMutedDark,
                    dragSec !== null && { color: palette.primary, fontWeight: '900' },
                  ]}
                >
                  {formatTime(displaySec)}
                </Text>
                <Text style={[styles.timeText, isDark && styles.textMutedDark]}>{formatTime(durationSec)}</Text>
              </View>
            </View>

            {/* Main Transport Controls */}
            <View style={[styles.controlsRow, isRTL && styles.rtlRow]}>
              <TouchableOpacity style={styles.sideBtn} onPress={() => toggleFavorite(currentLesson.id)} hitSlop={6}>
                <Ionicons
                  name={isFav ? 'heart' : 'heart-outline'}
                  size={24}
                  color={isFav ? palette.rose : isDark ? '#94A3B8' : '#64748B'}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.sideBtn} onPress={playPreviousLesson} hitSlop={6}>
                <Ionicons name="play-skip-back" size={24} color={isDark ? '#F8FAFC' : '#0F172A'} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.skipBtn, isDark && { backgroundColor: palette.cardDark }]}
                onPress={() => skipBy(-15)}
                hitSlop={8}
              >
                <Ionicons name="play-back" size={18} color={isDark ? '#F8FAFC' : '#0F172A'} />
                <Text style={[styles.skipLabel, isDark && styles.textMutedDark]}>-15s</Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.86} onPress={togglePlayPause}>
                <LinearGradient colors={palette.buttonGradient} style={styles.playBtn}>
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons name={isPlaying ? 'pause' : 'play'} size={32} color="#FFFFFF" />
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.skipBtn, isDark && { backgroundColor: palette.cardDark }]}
                onPress={() => skipBy(15)}
                hitSlop={8}
              >
                <Ionicons name="play-forward" size={18} color={isDark ? '#F8FAFC' : '#0F172A'} />
                <Text style={[styles.skipLabel, isDark && styles.textMutedDark]}>+15s</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.sideBtn} onPress={playNextLesson} hitSlop={6}>
                <Ionicons name="play-skip-forward" size={24} color={isDark ? '#F8FAFC' : '#0F172A'} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.sideBtn} onPress={() => shareLessonAudio(currentLesson, title)} hitSlop={6}>
                <Ionicons name="share-outline" size={22} color={isDark ? '#94A3B8' : '#64748B'} />
              </TouchableOpacity>
            </View>

            <View style={[styles.utilityRow, isRTL && styles.rtlRow]}>
              <TouchableOpacity
                style={[
                  styles.utilityCard,
                  isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
                  showSpeedPicker && { borderColor: palette.primary },
                ]}
                onPress={() => {
                  setShowSpeedPicker((v) => !v);
                  setShowSleepPicker(false);
                }}
              >
                <Ionicons name="speedometer-outline" size={18} color={palette.primaryBright} />
                <Text style={[styles.utilityLabel, isDark && styles.textLight]}>
                  {t.speed}: {speed}x
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.utilityCard,
                  isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
                  showSleepPicker && { borderColor: palette.secondary },
                ]}
                onPress={() => {
                  setShowSleepPicker((v) => !v);
                  setShowSpeedPicker(false);
                }}
              >
                <Ionicons name="moon-outline" size={18} color={palette.secondary} />
                <Text style={[styles.utilityLabel, isDark && styles.textLight]}>
                  {t.sleepTimer}:{' '}
                  {sleepTimerMode === 'end'
                    ? t.endOfLesson
                    : sleepTimerMode
                      ? `${sleepTimerMode}m`
                      : t.off}
                </Text>
              </TouchableOpacity>
            </View>

            {showSpeedPicker && (
              <View style={[styles.pickerWrap, isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' }]}>
                {speeds.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.chip,
                      isDark && { backgroundColor: palette.surfaceDark },
                      speed === s && { backgroundColor: palette.primary },
                    ]}
                    onPress={() => {
                      changeSpeed(s);
                      setShowSpeedPicker(false);
                    }}
                  >
                    <Text style={[styles.chipText, isDark && styles.textLight, speed === s && { color: '#FFFFFF' }]}>
                      {s}x
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {showSleepPicker && (
              <View style={[styles.pickerWrap, isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' }]}>
                {sleepOptions.map((opt) => {
                  const active = sleepTimerMode === opt.key;
                  return (
                    <TouchableOpacity
                      key={String(opt.key)}
                      style={[
                        styles.chip,
                        isDark && { backgroundColor: palette.surfaceDark },
                        active && { backgroundColor: palette.secondary },
                      ]}
                      onPress={() => {
                        setSleepTimerMode(opt.key);
                        setShowSleepPicker(false);
                      }}
                    >
                      <Text style={[styles.chipText, isDark && styles.textLight, active && { color: '#FFFFFF' }]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <View
              style={[
                styles.autoPlayRow,
                isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
                isRTL && styles.rtlRow,
              ]}
            >
              <Text style={[styles.autoPlayText, isDark && styles.textLight]}>{t.autoPlayNext}</Text>
              <Switch
                value={autoPlayNext}
                onValueChange={setAutoPlayNext}
                trackColor={{ false: '#CBD5E1', true: palette.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            {nextLesson && (
              <TouchableOpacity
                style={[
                  styles.upNextCard,
                  isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
                  isRTL && styles.rtlRow,
                ]}
                onPress={() => playLesson(nextLesson, 0)}
                activeOpacity={0.82}
              >
                <LinearGradient colors={palette.buttonGradient} style={styles.upNextBadge}>
                  <Text style={styles.upNextBadgeText}>{nextLesson.partLabel}</Text>
                </LinearGradient>
                <View style={[styles.upNextBody, isRTL && { alignItems: 'flex-end' }]}>
                  <Text style={[styles.upNextLabel, isDark && styles.textMutedDark]}>{t.upNext}</Text>
                  <Text style={[styles.upNextTitle, isDark && styles.textLight]} numberOfLines={1}>
                    {language === 'ar' ? nextLesson.title_ar : language === 'en' ? nextLesson.title_en : nextLesson.title_am}
                  </Text>
                </View>
                <Ionicons name="play-circle" size={26} color={palette.primaryBright} />
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  topGradientBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 310,
  },
  header: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  headerTitle: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  textLight: { color: '#F8FAFC' },
  textMutedDark: { color: '#94A3B8' },
  scroll: { paddingBottom: 32 },
  innerWrap: { width: '100%', maxWidth: 580, alignSelf: 'center', alignItems: 'center' },
  coverFrame: {
    marginTop: 6,
    marginBottom: 14,
    borderRadius: 28,
    borderWidth: 2.5,
    padding: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  infoBlock: { width: '100%', alignItems: 'center', gap: 5 },
  lessonTitle: { fontSize: 18.5, fontWeight: '900', color: '#0F172A', textAlign: 'center' },
  ustazText: { fontSize: 13.5, fontWeight: '800', textAlign: 'center' },
  metaBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  metaSub: { fontSize: 12, color: '#64748B', fontWeight: '700' },
  errorBox: { marginTop: 8, padding: 10, borderRadius: 10, backgroundColor: '#FEE2E2' },
  errorText: { color: '#B91C1C', fontSize: 12, fontWeight: '700' },
  quickRow: { width: '100%', flexDirection: 'row', gap: 10, marginTop: 14 },
  kitabBtnWrap: { flex: 1.2, borderRadius: 13, overflow: 'hidden', elevation: 3 },
  kitabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  kitabBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  completeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  completeText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  scrubberWrap: { width: '100%', marginTop: 16, alignItems: 'center' },
  scrubTooltip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 2,
  },
  scrubTooltipText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '900' },
  trackTouchArea: { width: '100%', height: 44, justifyContent: 'center' },
  track: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CBD5E1',
    justifyContent: 'center',
  },
  trackDark: { backgroundColor: '#334155' },
  trackFill: { height: '100%', borderRadius: 4 },
  thumb: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    top: -7,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 4,
  },
  thumbActive: {
    width: 26,
    height: 26,
    borderRadius: 13,
    top: -9,
  },
  timeRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  timeText: { fontSize: 12.5, fontWeight: '700', color: '#64748B' },
  controlsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  sideBtn: { padding: 8 },
  skipBtn: {
    minWidth: 50,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  skipLabel: { fontSize: 10.5, fontWeight: '800', color: '#475569' },
  playBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  utilityRow: { width: '100%', flexDirection: 'row', gap: 10, marginTop: 18 },
  utilityCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  utilityLabel: { fontSize: 12.5, fontWeight: '700', color: '#0F172A' },
  pickerWrap: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F1F5F9' },
  chipText: { fontSize: 12.5, fontWeight: '700', color: '#334155' },
  autoPlayRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  autoPlayText: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  upNextCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    padding: 12,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  upNextBadge: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  upNextBadgeText: { fontSize: 12.5, fontWeight: '900', color: '#FFFFFF' },
  upNextBody: { flex: 1 },
  upNextLabel: { fontSize: 11, fontWeight: '700', color: '#64748B' },
  upNextTitle: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
});
