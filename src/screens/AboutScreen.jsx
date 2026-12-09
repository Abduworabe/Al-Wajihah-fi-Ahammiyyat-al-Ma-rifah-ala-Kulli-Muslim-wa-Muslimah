import React from 'react';
import { Alert, Linking, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../utils/responsive';

export const AboutScreen = () => {
  const {
    course,
    lessons,
    palette,
    language,
    setLanguage,
    theme,
    setTheme,
    fontSizeMode,
    setFontSizeMode,
    t,
    isRTL,
    completedIds,
    favoriteIds,
    lastPdfPage,
    totalListenedSec,
    openSplashAgain,
    resetProgress,
  } = useApp();

  const { isTablet, horizontalPadding } = useResponsive(760);
  const isDark = theme === 'dark';
  const listenedMinutes = Math.floor(totalListenedSec / 60);
  const progressPct = lessons.length > 0 ? Math.round((completedIds.size / lessons.length) * 100) : 0;

  const title = language === 'ar' ? course.title_ar : language === 'en' ? course.title_en : course.title_am;
  const author = language === 'ar' ? course.author_ar : language === 'en' ? course.author_en : course.author_am;
  const ustaz = language === 'ar' ? course.ustaz_ar : language === 'en' ? course.ustaz_en : course.ustaz_am;
  const description =
    language === 'ar' ? course.description_ar : language === 'en' ? course.description_en : course.description_am;

  const statCardBasis = isTablet ? '23.5%' : '48%';

  const onShareApp = async () => {
    try {
      await Share.share({
        title,
        message: `${title}\n${ustaz}\nhttps://t.me/selefiacom\nhttps://t.me/UmmahTechEthiopia`,
      });
    } catch {
      // ignore
    }
  };

  const confirmReset = () => {
    Alert.alert(t.resetConfirmTitle, t.resetConfirmMsg, [
      { text: t.cancel, style: 'cancel' },
      { text: t.confirm, style: 'destructive', onPress: resetProgress },
    ]);
  };

  const openUrl = (url) => Linking.openURL(url).catch(() => {});

  const statCards = [
    {
      key: 'completed',
      icon: 'checkmark-done-circle',
      color: palette.emerald,
      bg: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
      value: `${completedIds.size} / ${lessons.length}`,
      label: t.completed,
    },
    {
      key: 'listened',
      icon: 'time',
      color: palette.primaryBright,
      bg: isDark ? palette.primarySoftDark : palette.primarySoft,
      value: `${listenedMinutes} ${t.minutes}`,
      label: t.totalListened,
    },
    {
      key: 'favorites',
      icon: 'heart',
      color: palette.rose,
      bg: isDark ? 'rgba(244,63,94,0.18)' : '#FFF1F2',
      value: `${favoriteIds.size}`,
      label: t.favorites,
    },
    {
      key: 'page',
      icon: 'book',
      color: palette.accent,
      bg: isDark ? 'rgba(245,158,11,0.18)' : '#FFFBEB',
      value: `${lastPdfPage} / ${course.pdfPages}`,
      label: t.lastPageRead,
    },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: isDark ? palette.surfaceDark : palette.surfaceLight }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={palette.heroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.masteryCard}
      >
        <View style={[styles.masteryRow, isRTL && styles.rtlRow]}>
          <View style={[{ flex: 1 }, isRTL && { alignItems: 'flex-end' }]}>
            <Text style={styles.masteryTitle}>{t.courseProgress}</Text>
            <Text style={styles.masterySub}>
              {completedIds.size} / {lessons.length} {t.lessonsCountLabel}
            </Text>
          </View>
          <View style={styles.masteryPctCircle}>
            <Text style={[styles.masteryPctText, { color: palette.accentBright }]}>{progressPct}%</Text>
          </View>
        </View>
        <View style={styles.masteryTrack}>
          <LinearGradient
            colors={[palette.accentBright, palette.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.masteryFill, { width: `${progressPct}%` }]}
          />
        </View>
      </LinearGradient>

      <Text style={[styles.sectionTitle, isDark && styles.textLight, isRTL && { textAlign: 'right' }]}>
        {t.studyProgress}
      </Text>
      <View style={styles.statsGrid}>
        {statCards.map((st) => (
          <View
            key={st.key}
            style={[
              styles.statCard,
              { width: statCardBasis },
              isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
            ]}
          >
            <View style={[styles.statIconWrap, { backgroundColor: st.bg }]}>
              <Ionicons name={st.icon} size={20} color={st.color} />
            </View>
            <Text style={[styles.statValue, isDark && styles.textLight]}>{st.value}</Text>
            <Text style={[styles.statLabel, isDark && styles.textMutedDark]}>{st.label}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.sectionTitle, isDark && styles.textLight, isRTL && { textAlign: 'right' }]}>
        {t.settings}
      </Text>
      <View style={[styles.card, isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' }]}>
        <Text style={[styles.fieldLabel, isDark && styles.textMutedDark, isRTL && { textAlign: 'right' }]}>
          {t.language}
        </Text>
        <View style={[styles.optionRow, isRTL && styles.rtlRow]}>
          {[
            { code: 'am', label: 'አማርኛ' },
            { code: 'ar', label: 'العربية' },
            { code: 'en', label: 'English' },
          ].map((lang) => {
            const active = language === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.optionBtn,
                  isDark && { backgroundColor: palette.surfaceDark, borderColor: '#334155' },
                  active && { backgroundColor: palette.primary, borderColor: palette.primary },
                ]}
                onPress={() => setLanguage(lang.code)}
              >
                <Text style={[styles.optionText, isDark && styles.textLight, active && { color: '#FFFFFF' }]}>
                  {lang.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.fieldLabel, isDark && styles.textMutedDark, isRTL && { textAlign: 'right' }, { marginTop: 12 }]}>
          {t.theme}
        </Text>
        <View style={[styles.optionRow, isRTL && styles.rtlRow]}>
          {[
            { code: 'light', label: t.light, icon: 'sunny-outline' },
            { code: 'dark', label: t.dark, icon: 'moon-outline' },
          ].map((mode) => {
            const active = theme === mode.code;
            return (
              <TouchableOpacity
                key={mode.code}
                style={[
                  styles.optionBtn,
                  styles.optionBtnRow,
                  isDark && { backgroundColor: palette.surfaceDark, borderColor: '#334155' },
                  active && { backgroundColor: palette.primary, borderColor: palette.primary },
                ]}
                onPress={() => setTheme(mode.code)}
              >
                <Ionicons name={mode.icon} size={15} color={active ? '#FFFFFF' : isDark ? '#94A3B8' : '#475569'} />
                <Text style={[styles.optionText, isDark && styles.textLight, active && { color: '#FFFFFF' }]}>
                  {mode.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.fieldLabel, isDark && styles.textMutedDark, isRTL && { textAlign: 'right' }, { marginTop: 12 }]}>
          {t.fontSize}
        </Text>
        <View style={[styles.optionRow, isRTL && styles.rtlRow]}>
          {[
            { code: 'compact', label: t.fontCompact },
            { code: 'normal', label: t.fontNormal },
            { code: 'large', label: t.fontLarge },
          ].map((sz) => {
            const active = fontSizeMode === sz.code;
            return (
              <TouchableOpacity
                key={sz.code}
                style={[
                  styles.optionBtn,
                  isDark && { backgroundColor: palette.surfaceDark, borderColor: '#334155' },
                  active && { backgroundColor: palette.primary, borderColor: palette.primary },
                ]}
                onPress={() => setFontSizeMode(sz.code)}
              >
                <Text style={[styles.optionText, isDark && styles.textLight, active && { color: '#FFFFFF' }]}>
                  {sz.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={[styles.sectionTitle, isDark && styles.textLight, isRTL && { textAlign: 'right' }]}>
        {t.aboutKitab}
      </Text>
      <View style={[styles.card, isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' }, { gap: 9 }]}>
        <Text style={[styles.kitabTitle, isDark && styles.textLight, isRTL && { textAlign: 'right' }]}>{title}</Text>
        <Text style={[styles.kitabDesc, isDark && styles.textMutedDark, isRTL && { textAlign: 'right' }]}>
          {description}
        </Text>

        <View style={[styles.offlineNoteBox, isRTL && styles.rtlRow]}>
          <Ionicons name="shield-checkmark" size={17} color="#10B981" />
          <Text style={[styles.offlineNoteText, isDark && styles.textLight, isRTL && { textAlign: 'right' }]}>
            {t.offlineStorageNote}
          </Text>
        </View>

        <View style={[styles.infoRow, isRTL && styles.rtlRow]}>
          <Text style={[styles.infoKey, isDark && styles.textMutedDark]}>{t.author}</Text>
          <Text style={[styles.infoVal, isDark && styles.textLight]}>{author}</Text>
        </View>
        <View style={[styles.infoRow, isRTL && styles.rtlRow]}>
          <Text style={[styles.infoKey, isDark && styles.textMutedDark]}>{t.teacher}</Text>
          <Text style={[styles.infoVal, isDark && styles.textLight]}>{ustaz}</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => openUrl('https://t.me/selefiacom')}
          style={styles.telegramBtnWrap}
        >
          <LinearGradient
            colors={palette.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.linkBtn}
          >
            <Ionicons name="paper-plane" size={16} color="#FFFFFF" />
            <Text style={styles.linkBtnText}>
              {t.telegramContact}: @selefiacom
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, isDark && styles.textLight, isRTL && { textAlign: 'right' }]}>
        {t.developerSection}
      </Text>
      <View style={[styles.card, isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' }, { gap: 8 }]}>
        <View style={[styles.devHeader, isRTL && styles.rtlRow]}>
          <LinearGradient colors={palette.buttonGradient} style={styles.devBadge}>
            <Ionicons name="code-slash" size={18} color="#FFFFFF" />
          </LinearGradient>
          <View style={[{ flex: 1 }, isRTL && { alignItems: 'flex-end' }]}>
            <Text style={[styles.devName, isDark && styles.textLight]}>Abdilkerim Juhar</Text>
            <Text style={[styles.devSub, isDark && styles.textMutedDark]}>Ummah Tech Ethiopia</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.actionItem, isRTL && styles.rtlRow]}
          onPress={() => openUrl('https://t.me/UmmahTechEthiopia')}
        >
          <Ionicons name="paper-plane-outline" size={18} color={palette.primaryBright} />
          <Text style={[styles.actionLabel, isDark && styles.textLight]}>https://t.me/UmmahTechEthiopia</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionItem, isRTL && styles.rtlRow]}
          onPress={() => openUrl('mailto:abdilkerimjuhar@gmail.com')}
        >
          <Ionicons name="mail-outline" size={18} color={palette.secondary} />
          <Text style={[styles.actionLabel, isDark && styles.textLight]}>abdilkerimjuhar@gmail.com</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionItem, isRTL && styles.rtlRow]} onPress={onShareApp}>
          <Ionicons name="share-social-outline" size={18} color={palette.emerald} />
          <Text style={[styles.actionLabel, isDark && styles.textLight]}>{t.shareApp}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionItem, isRTL && styles.rtlRow]} onPress={openSplashAgain}>
          <Ionicons name="sparkles-outline" size={18} color={palette.accent} />
          <Text style={[styles.actionLabel, isDark && styles.textLight]}>{t.replaySplash}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionItem, isRTL && styles.rtlRow]} onPress={confirmReset}>
          <Ionicons name="refresh-outline" size={18} color={palette.rose} />
          <Text style={[styles.actionLabel, { color: palette.rose }]}>{t.resetProgress}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingTop: 14,
    paddingBottom: 36,
    gap: 12,
  },
  masteryCard: {
    borderRadius: 20,
    padding: 16,
    gap: 11,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
  },
  masteryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  masteryTitle: { fontSize: 15, fontWeight: '900', color: '#FFFFFF' },
  masterySub: { fontSize: 12.5, fontWeight: '700', color: '#E2E8F0', marginTop: 2 },
  masteryPctCircle: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  masteryPctText: { fontSize: 15, fontWeight: '900' },
  masteryTrack: { height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  masteryFill: { height: '100%', borderRadius: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '900', color: '#0F172A', marginTop: 4 },
  rtlRow: { flexDirection: 'row-reverse' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  statIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statValue: { fontSize: 17.5, fontWeight: '900', color: '#0F172A' },
  statLabel: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  fieldLabel: { fontSize: 12.5, fontWeight: '700', color: '#64748B', marginBottom: 8 },
  optionRow: { flexDirection: 'row', gap: 8 },
  optionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBtnRow: { flexDirection: 'row', gap: 6 },
  optionText: { fontSize: 13, fontWeight: '800', color: '#0F172A' },
  kitabTitle: { fontSize: 16.5, fontWeight: '900', color: '#0F172A' },
  kitabDesc: { fontSize: 12.5, color: '#475569', lineHeight: 19 },
  offlineNoteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    padding: 11,
    borderRadius: 12,
    marginTop: 2,
  },
  offlineNoteText: { flex: 1, fontSize: 12, fontWeight: '700', color: '#065F46', lineHeight: 17 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingTop: 6 },
  infoKey: { fontSize: 12.5, fontWeight: '600', color: '#64748B' },
  infoVal: { flex: 1, fontSize: 12.5, fontWeight: '800', color: '#0F172A', textAlign: 'right' },
  telegramBtnWrap: { borderRadius: 13, overflow: 'hidden', marginTop: 4 },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
  },
  linkBtnText: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },
  devHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  devBadge: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  devName: { fontSize: 14.5, fontWeight: '900', color: '#0F172A' },
  devSub: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.2)',
  },
  actionLabel: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  textLight: { color: '#F8FAFC' },
  textMutedDark: { color: '#94A3B8' },
});
