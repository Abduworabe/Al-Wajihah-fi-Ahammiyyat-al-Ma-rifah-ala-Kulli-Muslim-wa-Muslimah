import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { shareLessonAudio } from '../utils/pdfBridge';
import { useResponsive } from '../utils/responsive';
import { AudioVisualizer } from '../components/AudioVisualizer';

const DAILY_QUOTES = [
  {
    ar: '«فَاعْلَمْ أَنَّهُ لَا إِلَٰهَ إِلَّا اللَّهُ» — محمد: ١٩',
    am: '«ከአላህ በቀር ሌላ አምላክ እንደሌለ ዕወቅ» — ሱረቱ ሙሐመድ 19',
    en: '"So know that there is no deity worthy of worship except Allah." — Quran 47:19',
  },
  {
    ar: '«مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ» — متفق عليه',
    am: '«አላህ መልካም የሻለትን ሰው የዲን ዕውቀት ይሰጠዋል።» — ቡኻሪና ሙስሊም',
    en: '"Whomever Allah intends goodness for, He grants them understanding of the religion." — Bukhari & Muslim',
  },
  {
    ar: '«طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ»',
    am: '«ዕውቀትን መፈለግ በእያንዳንዱ ሙስሊም ላይ ግዴታ ነው።»',
    en: '"Seeking knowledge is an obligation upon every Muslim."',
  },
  {
    ar: '«سَلُوا اللَّهَ عِلْمًا نَافِعًا»',
    am: '«አላህን ጠቃሚ ዕውቀትን ለምኑት።»',
    en: '"Ask Allah for beneficial knowledge."',
  },
];

const fmtMmSs = (secs) => {
  const s = Math.max(0, Math.floor(secs || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
};

export const LessonsScreen = () => {
  const {
    course,
    lessons,
    palette,
    language,
    isRTL,
    theme,
    t,
    fontScale,
    playbackPositions,
    completedIds,
    toggleLessonComplete,
    favoriteIds,
    toggleFavorite,
    lastPlayedLessonId,
    setActiveTab,
  } = useApp();

  const { currentLesson, isPlaying, playLesson, togglePlayPause } = useAudioPlayer();
  const { isSmallPhone, isTablet, horizontalPadding } = useResponsive(760);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [quoteIdx, setQuoteIdx] = useState(0);
  const isDark = theme === 'dark';
  const activeQuote = DAILY_QUOTES[quoteIdx % DAILY_QUOTES.length];

  const completedCount = completedIds.size;
  const totalCount = lessons.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const resumeLesson = useMemo(() => {
    if (currentLesson) return currentLesson;
    if (lastPlayedLessonId) {
      const found = lessons.find((l) => l.id === lastPlayedLessonId);
      if (found) return found;
    }
    return lessons[0];
  }, [currentLesson, lastPlayedLessonId, lessons]);

  const savedResumeSec = resumeLesson ? playbackPositions[resumeLesson.id] || 0 : 0;

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lessons.filter((l) => {
      if (filter === 'completed' && !completedIds.has(l.id)) return false;
      if (filter === 'remaining' && completedIds.has(l.id)) return false;
      if (filter === 'favorites' && !favoriteIds.has(l.id)) return false;
      if (!q) return true;
      return (
        l.title_am.toLowerCase().includes(q) ||
        l.title_ar.toLowerCase().includes(q) ||
        l.title_en.toLowerCase().includes(q) ||
        l.partLabel.toLowerCase().includes(q) ||
        String(l.partNumber) === q
      );
    });
  }, [lessons, filter, search, completedIds, favoriteIds]);

  const title = language === 'ar' ? course.title_ar : language === 'en' ? course.title_en : course.title_am;
  const subtitle =
    language === 'ar' ? course.subtitle_ar : language === 'en' ? course.subtitle_en : course.subtitle_am;
  const ustaz = language === 'ar' ? course.ustaz_ar : language === 'en' ? course.ustaz_en : course.ustaz_am;

  const renderHero = () => (
    <View style={styles.headerSection}>
      <LinearGradient
        colors={palette.heroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroCard, { padding: isSmallPhone ? 14 : 18 }]}
      >
        <View pointerEvents="none" style={styles.decorCircleLarge} />
        <View pointerEvents="none" style={styles.decorCircleSmall} />

        <View style={[styles.heroTop, isRTL && styles.rtlRow]}>
          <View style={[styles.heroCoverWrap, { borderColor: palette.accentBright }]}>
            <Image
              source={course.coverImage}
              style={{
                width: isSmallPhone ? 76 : isTablet ? 106 : 90,
                height: isSmallPhone ? 76 : isTablet ? 106 : 90,
                borderRadius: 15,
              }}
            />
          </View>
          <View style={[styles.heroInfo, isRTL && { alignItems: 'flex-end' }]}>
            <Text
              style={[
                styles.heroTitle,
                { fontSize: Math.round((isSmallPhone ? 16 : 18) * fontScale) },
                isRTL && { textAlign: 'right' },
              ]}
              numberOfLines={2}
            >
              {title}
            </Text>
            <Text style={[styles.heroSub, isRTL && { textAlign: 'right' }]} numberOfLines={2}>
              {subtitle}
            </Text>
            <View style={[styles.ustazRow, isRTL && styles.rtlRow]}>
              <Ionicons name="mic" size={13} color={palette.accentBright} />
              <Text style={[styles.heroUstaz, { color: palette.accentBright }]} numberOfLines={1}>
                {ustaz}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.pillStatsRow, isRTL && styles.rtlRow]}>
          <View style={styles.statPill}>
            <Ionicons name="headset" size={12} color="#FEF08A" />
            <Text style={styles.statPillText}>{totalCount} {t.lessonsCountLabel}</Text>
          </View>
          <View style={styles.statPill}>
            <Ionicons name="time" size={12} color="#67E8F9" />
            <Text style={styles.statPillText}>{course.totalDurationLabel}</Text>
          </View>
          <View style={styles.statPill}>
            <Ionicons name="document-text" size={12} color="#A7F3D0" />
            <Text style={styles.statPillText}>{course.pdfPages} {t.pagesLabel} PDF</Text>
          </View>
        </View>

        <View style={styles.progressBlock}>
          <View style={[styles.progressLabelRow, isRTL && styles.rtlRow]}>
            <Text style={styles.progressLabel}>
              {completedCount} / {totalCount} {t.completed}
            </Text>
            <View style={styles.pctBadge}>
              <Text style={[styles.progressPct, { color: palette.accentBright }]}>{progressPct}%</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={[palette.accentBright, palette.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${progressPct}%` }]}
            />
          </View>
        </View>

        <View style={[styles.heroBtns, isRTL && styles.rtlRow]}>
          <TouchableOpacity
            style={styles.primaryBtnWrap}
            onPress={() => playLesson(resumeLesson)}
            activeOpacity={0.86}
          >
            <LinearGradient
              colors={palette.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryBtn}
            >
              <Ionicons name="play-circle" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText} numberOfLines={1}>
                {lastPlayedLessonId ? t.continueListening : t.startLearning}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => setActiveTab('kitab')}
            activeOpacity={0.86}
          >
            <LinearGradient
              colors={palette.goldGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.secondaryBtnGrad}
            >
              <Ionicons name="book" size={16} color="#FFFFFF" />
              <Text style={styles.secondaryBtnText} numberOfLines={1}>{t.openKitab}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Interactive Daily Knowledge Card */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => setQuoteIdx((prev) => (prev + 1) % DAILY_QUOTES.length)}
      >
        <LinearGradient
          colors={isDark ? ['#1E1B4B', '#0F172A'] : ['#EEF2FF', '#ECFEFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.quoteBanner,
            { borderColor: isDark ? '#4338CA' : '#A5B4FC' },
          ]}
        >
          <View style={[styles.quoteTopRow, isRTL && styles.rtlRow]}>
            <View style={styles.quoteBadge}>
              <Ionicons name="sparkles" size={12} color="#FFFFFF" />
              <Text style={styles.quoteBadgeText}>
                {language === 'ar' ? 'فائدة' : language === 'en' ? 'Tap for Reminder' : 'ዕለታዊ ማስታወሻ'}
              </Text>
            </View>
            <Ionicons name="refresh-circle" size={20} color={isDark ? '#A5B4FC' : '#4F46E5'} />
          </View>
          <Text style={[styles.quoteArText, isDark && { color: '#FDE68A' }]}>{activeQuote.ar}</Text>
          {language !== 'ar' && (
            <Text style={[styles.quoteTransText, isDark && { color: '#CBD5E1' }, isRTL && { textAlign: 'right' }]}>
              {language === 'en' ? activeQuote.en : activeQuote.am}
            </Text>
          )}
        </LinearGradient>
      </TouchableOpacity>

      {!currentLesson && lastPlayedLessonId && savedResumeSec > 5 && resumeLesson && (
        <TouchableOpacity
          style={[
            styles.resumeBanner,
            isDark && { backgroundColor: palette.cardDark },
            { borderColor: palette.primaryBright },
            isRTL && styles.rtlRow,
          ]}
          onPress={() => playLesson(resumeLesson)}
          activeOpacity={0.86}
        >
          <LinearGradient colors={palette.buttonGradient} style={styles.resumeIcon}>
            <Ionicons name="play" size={18} color="#FFFFFF" />
          </LinearGradient>
          <View style={[{ flex: 1 }, isRTL && { alignItems: 'flex-end' }]}>
            <Text style={[styles.resumeLabel, { color: palette.primaryBright }]}>{t.resumeWhereLeft}</Text>
            <Text style={[styles.resumeTitle, isDark && styles.textLight]} numberOfLines={1}>
              {language === 'ar' ? resumeLesson.title_ar : language === 'en' ? resumeLesson.title_en : resumeLesson.title_am}
            </Text>
          </View>
          <View style={[styles.resumeTimePill, { backgroundColor: isDark ? palette.primarySoftDark : palette.primarySoft }]}>
            <Text style={[styles.resumeTime, { color: isDark ? '#E0E7FF' : palette.primary }]}>
              {fmtMmSs(savedResumeSec)} / {resumeLesson.durationFormatted}
            </Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Search Bar */}
      <View
        style={[
          styles.searchBox,
          isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
          isRTL && styles.rtlRow,
        ]}
      >
        <Ionicons name="search" size={18} color={palette.primaryBright} />
        <TextInput
          style={[styles.searchInput, isDark && styles.textLight, isRTL && { textAlign: 'right' }]}
          value={search}
          onChangeText={setSearch}
          placeholder={t.searchPlaceholder}
          placeholderTextColor="#94A3B8"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={6}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Colorful Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.filterRow, isRTL && styles.rtlRow]}
      >
        {[
          { key: 'all', label: `${t.all} (${totalCount})`, icon: 'apps-outline', color: palette.primary },
          { key: 'remaining', label: t.remaining, icon: 'hourglass-outline', color: palette.secondary },
          { key: 'completed', label: `${t.completed} (${completedCount})`, icon: 'checkmark-circle-outline', color: palette.emerald },
          { key: 'favorites', label: `${t.favorites} (${favoriteIds.size})`, icon: 'heart-outline', color: palette.rose },
        ].map((chip) => {
          const active = filter === chip.key;
          return (
            <TouchableOpacity
              key={chip.key}
              style={[
                styles.filterChip,
                isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
                active && { backgroundColor: chip.color, borderColor: chip.color },
              ]}
              onPress={() => setFilter(chip.key)}
              activeOpacity={0.8}
            >
              <Ionicons name={chip.icon} size={14} color={active ? '#FFFFFF' : chip.color} />
              <Text style={[styles.filterText, isDark && styles.textMutedDark, active && { color: '#FFFFFF' }]}>
                {chip.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderLesson = ({ item }) => {
    const isActive = currentLesson?.id === item.id;
    const isDone = completedIds.has(item.id);
    const isFav = favoriteIds.has(item.id);
    const savedSec = playbackPositions[item.id] || 0;
    const itemPct = item.durationSec > 0 ? Math.min(100, Math.round((savedSec / item.durationSec) * 100)) : 0;
    const itemTitle = language === 'ar' ? item.title_ar : language === 'en' ? item.title_en : item.title_am;

    return (
      <TouchableOpacity
        style={[
          styles.lessonCard,
          isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
          isActive && {
            backgroundColor: isDark ? palette.primarySoftDark : palette.primarySoft,
            borderColor: palette.primaryBright,
            borderWidth: 1.6,
          },
        ]}
        activeOpacity={0.86}
        onPress={() => {
          if (isActive) togglePlayPause();
          else playLesson(item);
        }}
      >
        <View style={[styles.lessonRow, isRTL && styles.rtlRow]}>
          {isActive ? (
            <LinearGradient colors={palette.goldGradient} style={styles.partBadge}>
              <AudioVisualizer
                isPlaying={isPlaying}
                height={18}
                barWidth={3}
                gap={2}
                colors={['#FFFFFF', '#FEF08A', '#FFFFFF', '#ECFDF5']}
              />
            </LinearGradient>
          ) : (
            <LinearGradient
              colors={
                isDone
                  ? ['#10B981', '#059669']
                  : isDark
                    ? ['#1E293B', '#312E81']
                    : ['#E0F2FE', '#D1FAE5']
              }
              style={styles.partBadge}
            >
              <Text
                style={[
                  styles.partText,
                  { color: isDone ? '#FFFFFF' : isDark ? '#E0E7FF' : palette.primaryDark },
                ]}
              >
                {item.partLabel}
              </Text>
            </LinearGradient>
          )}

          <View style={[styles.lessonBody, isRTL && { alignItems: 'flex-end' }]}>
            <Text
              style={[
                styles.lessonTitle,
                { fontSize: Math.round((isSmallPhone ? 13.5 : 14.5) * fontScale) },
                isDark && styles.textLight,
                isRTL && { textAlign: 'right' },
              ]}
              numberOfLines={2}
            >
              {itemTitle}
            </Text>
            <View style={[styles.lessonMetaRow, isRTL && styles.rtlRow]}>
              <View style={[styles.metaChip, isDark && { backgroundColor: palette.surfaceDark }]}>
                <Ionicons name="time-outline" size={11} color={palette.primaryBright} />
                <Text style={[styles.lessonMeta, isDark && styles.textMutedDark]}>{item.durationFormatted}</Text>
              </View>
              <View style={[styles.metaChip, isDark && { backgroundColor: palette.surfaceDark }]}>
                <Ionicons name="disc-outline" size={11} color={palette.secondary} />
                <Text style={[styles.lessonMeta, isDark && styles.textMutedDark]}>{item.sizeMB} MB</Text>
              </View>
              {isDone && (
                <View style={[styles.metaChip, { backgroundColor: 'rgba(16,185,129,0.14)' }]}>
                  <Text style={[styles.lessonMeta, { color: '#059669', fontWeight: '800' }]}>
                    {t.completedBadge}
                  </Text>
                </View>
              )}
            </View>
            {savedSec > 0 && !isDone && (
              <View style={[styles.itemProgressBg, isDark && { backgroundColor: '#334155' }]}>
                <LinearGradient
                  colors={palette.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.itemProgressFill, { width: `${itemPct}%` }]}
                />
              </View>
            )}
          </View>

          <View style={[styles.lessonActions, isRTL && styles.rtlRow]}>
            <TouchableOpacity style={styles.actionIcon} onPress={() => toggleFavorite(item.id)} hitSlop={6}>
              <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={18} color={isFav ? palette.rose : '#94A3B8'} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionIcon} onPress={() => toggleLessonComplete(item.id)} hitSlop={6}>
              <Ionicons
                name={isDone ? 'checkmark-circle' : 'checkmark-circle-outline'}
                size={19}
                color={isDone ? palette.emerald : '#94A3B8'}
              />
            </TouchableOpacity>
            {!isSmallPhone && (
              <TouchableOpacity style={styles.actionIcon} onPress={() => shareLessonAudio(item, itemTitle)} hitSlop={6}>
                <Ionicons name="share-outline" size={17} color="#94A3B8" />
              </TouchableOpacity>
            )}
            {isActive ? (
              <LinearGradient colors={palette.buttonGradient} style={styles.playCircle}>
                <Ionicons name={isPlaying ? 'pause' : 'play'} size={15} color="#FFFFFF" />
              </LinearGradient>
            ) : (
              <View
                style={[
                  styles.playCircle,
                  { backgroundColor: isDark ? palette.surfaceDark : palette.primarySoft },
                ]}
              >
                <Ionicons name="play" size={15} color={isDark ? palette.accentBright : palette.primary} />
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      style={[styles.list, { backgroundColor: isDark ? palette.surfaceDark : palette.surfaceLight }]}
      contentContainerStyle={[
        styles.listContent,
        { paddingHorizontal: horizontalPadding },
      ]}
      data={filteredLessons}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHero}
      renderItem={renderLesson}
      ListEmptyComponent={
        <View style={styles.emptyWrap}>
          <Ionicons name="musical-notes-outline" size={42} color="#94A3B8" />
          <Text style={[styles.emptyText, isDark && styles.textMutedDark]}>{t.noLessonsMatch}</Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  list: { flex: 1 },
  listContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingTop: 14,
    paddingBottom: 34,
    gap: 10,
  },
  headerSection: { gap: 11, marginBottom: 2 },
  heroCard: {
    borderRadius: 22,
    gap: 13,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -65,
    right: -45,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -40,
    left: -30,
  },
  heroTop: { flexDirection: 'row', gap: 13, alignItems: 'center' },
  rtlRow: { flexDirection: 'row-reverse' },
  heroCoverWrap: {
    borderRadius: 17,
    borderWidth: 2,
    padding: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  heroInfo: { flex: 1, gap: 4 },
  heroTitle: { fontWeight: '900', color: '#FFFFFF' },
  heroSub: { fontSize: 12, color: '#E2E8F0', lineHeight: 16.5 },
  ustazRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  heroUstaz: { fontSize: 12.5, fontWeight: '800', flex: 1 },
  pillStatsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.13)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  statPillText: { fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' },
  progressBlock: { gap: 6 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: 12, color: '#E2E8F0', fontWeight: '700' },
  pctBadge: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  progressPct: { fontSize: 12, fontWeight: '900' },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  heroBtns: { flexDirection: 'row', gap: 10 },
  primaryBtnWrap: { flex: 1.25, borderRadius: 13, overflow: 'hidden', elevation: 3 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11.5,
    paddingHorizontal: 10,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '900' },
  secondaryBtn: {
    flex: 1,
    borderRadius: 13,
    overflow: 'hidden',
    elevation: 4,
  },
  secondaryBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11.5,
    paddingHorizontal: 8,
  },
  quoteBanner: {
    borderRadius: 18,
    borderWidth: 1.2,
    padding: 13,
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  quoteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  quoteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  quoteBadgeText: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '800' },
  quoteArText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#1E1B4B',
    textAlign: 'center',
    lineHeight: 22,
  },
  quoteTransText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
    textAlign: 'center',
    marginTop: 4,
  },
  secondaryBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  resumeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 11,
    borderWidth: 1.4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },
  resumeIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeLabel: { fontSize: 11, fontWeight: '800' },
  resumeTitle: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  resumeTimePill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  resumeTime: { fontSize: 11.5, fontWeight: '800' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 13,
    paddingVertical: 9,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: '#0F172A', paddingVertical: 2 },
  filterRow: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterText: { fontSize: 12, fontWeight: '800', color: '#475569' },
  lessonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  partBadge: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  partText: { fontSize: 13, fontWeight: '900' },
  lessonBody: { flex: 1, gap: 4 },
  lessonTitle: { fontWeight: '800', color: '#0F172A' },
  textLight: { color: '#F8FAFC' },
  lessonMetaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 7,
  },
  lessonMeta: { fontSize: 11, fontWeight: '700', color: '#64748B' },
  textMutedDark: { color: '#94A3B8' },
  itemProgressBg: { height: 3.5, borderRadius: 2, backgroundColor: '#E2E8F0', marginTop: 3, width: '100%', overflow: 'hidden' },
  itemProgressFill: { height: '100%', borderRadius: 2 },
  lessonActions: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  actionIcon: { padding: 4 },
  playCircle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginLeft: 3 },
  emptyWrap: { alignItems: 'center', paddingVertical: 42, gap: 10 },
  emptyText: { fontSize: 13.5, color: '#64748B', fontWeight: '600', textAlign: 'center' },
});
