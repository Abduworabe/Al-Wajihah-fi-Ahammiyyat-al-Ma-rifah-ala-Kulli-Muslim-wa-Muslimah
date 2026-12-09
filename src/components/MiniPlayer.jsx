import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';

const formatTime = (secs) => {
  const s = Math.max(0, Math.floor(secs || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
};

export const MiniPlayer = () => {
  const { language, theme, palette, isRTL } = useApp();
  const {
    currentLesson,
    isPlaying,
    isLoading,
    positionSec,
    durationSec,
    togglePlayPause,
    playNextLesson,
    setIsFullPlayerVisible,
  } = useAudioPlayer();

  if (!currentLesson) return null;

  const isDark = theme === 'dark';
  const title =
    language === 'ar' ? currentLesson.title_ar : language === 'en' ? currentLesson.title_en : currentLesson.title_am;
  const pct = durationSec > 0 ? Math.min(100, (positionSec / durationSec) * 100) : 0;

  return (
    <View style={[styles.outerWrap, { backgroundColor: isDark ? palette.surfaceDark : palette.surfaceLight }]}>
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: isDark ? palette.cardDark : '#FFFFFF',
            borderColor: isDark ? '#334155' : '#CBD5E1',
          },
        ]}
        activeOpacity={0.92}
        onPress={() => setIsFullPlayerVisible(true)}
      >
        <View style={[styles.progressBg, isDark && { backgroundColor: '#334155' }]}>
          <LinearGradient
            colors={palette.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressFill, { width: `${pct}%` }]}
          />
        </View>

        <View style={[styles.row, isRTL && styles.rtlRow]}>
          <LinearGradient colors={palette.buttonGradient} style={styles.badge}>
            <Text style={styles.badgeText}>{currentLesson.partLabel}</Text>
          </LinearGradient>

          <View style={[styles.info, isRTL && { alignItems: 'flex-end' }]}>
            <Text style={[styles.title, isDark && styles.textLight]} numberOfLines={1}>
              {title}
            </Text>
            <View style={[styles.timeRow, isRTL && styles.rtlRow]}>
              <Ionicons name="radio" size={12} color={isPlaying ? palette.emerald : '#94A3B8'} />
              <Text style={[styles.time, isDark && styles.timeDark]}>
                {formatTime(positionSec)} / {formatTime(durationSec)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            hitSlop={6}
            onPress={(e) => {
              e.stopPropagation();
              togglePlayPause();
            }}
          >
            <LinearGradient colors={palette.buttonGradient} style={styles.ctrlBtn}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name={isPlaying ? 'pause' : 'play'} size={18} color="#FFFFFF" />
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: isDark ? '#0F172A' : '#F1F5F9' }]}
            hitSlop={6}
            onPress={(e) => {
              e.stopPropagation();
              playNextLesson();
            }}
          >
            <Ionicons name="play-skip-forward" size={17} color={isDark ? '#E2E8F0' : '#334155'} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrap: {
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 6,
  },
  card: {
    width: '100%',
    maxWidth: 740,
    alignSelf: 'center',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
  },
  progressBg: { height: 3.5, backgroundColor: '#E2E8F0', width: '100%' },
  progressFill: { height: '100%' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 10,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 12.5, fontWeight: '900', color: '#FFFFFF' },
  info: { flex: 1 },
  title: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  textLight: { color: '#F8FAFC' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  time: { fontSize: 11.5, fontWeight: '700', color: '#64748B' },
  timeDark: { color: '#94A3B8' },
  ctrlBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
