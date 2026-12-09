import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { AudioVisualizer } from './AudioVisualizer';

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
        activeOpacity={0.93}
        onPress={() => setIsFullPlayerVisible(true)}
      >
        <LinearGradient
          colors={isDark ? ['#0F172A', '#132A2E'] : ['#FFFFFF', '#F0FDF4']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.card,
            { borderColor: isDark ? '#0D9488' : '#A7F3D0' },
          ]}
        >
          <View style={[styles.progressBg, isDark && { backgroundColor: '#1E293B' }]}>
            <LinearGradient
              colors={['#10B981', '#06B6D4', '#FBBF24']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${pct}%` }]}
            />
          </View>

          <View style={[styles.row, isRTL && styles.rtlRow]}>
            <LinearGradient colors={palette.goldGradient} style={styles.badge}>
              <Text style={styles.badgeText}>{currentLesson.partLabel}</Text>
            </LinearGradient>

            <View style={[styles.info, isRTL && { alignItems: 'flex-end' }]}>
              <Text style={[styles.title, isDark && styles.textLight]} numberOfLines={1}>
                {title}
              </Text>
              <View style={[styles.timeRow, isRTL && styles.rtlRow]}>
                <AudioVisualizer isPlaying={isPlaying} height={13} barWidth={2.5} gap={2} />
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
              style={[styles.nextBtn, { backgroundColor: isDark ? '#1E293B' : '#E0F2FE' }]}
              hitSlop={6}
              onPress={(e) => {
                e.stopPropagation();
                playNextLesson();
              }}
            >
              <Ionicons name="play-skip-forward" size={17} color={isDark ? '#38BDF8' : '#0284C7'} />
            </TouchableOpacity>
          </View>
        </LinearGradient>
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
    borderRadius: 18,
    borderWidth: 1.3,
    overflow: 'hidden',
    elevation: 7,
    shadowColor: '#059669',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  progressBg: { height: 3.5, backgroundColor: '#E2E8F0', width: '100%' },
  progressFill: { height: '100%' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 9,
    gap: 10,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  badge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  badgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  info: { flex: 1, minWidth: 0 },
  title: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  textLight: { color: '#F8FAFC' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 3 },
  time: { fontSize: 11, fontWeight: '700', color: '#64748B' },
  timeDark: { color: '#94A3B8' },
  ctrlBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  nextBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
