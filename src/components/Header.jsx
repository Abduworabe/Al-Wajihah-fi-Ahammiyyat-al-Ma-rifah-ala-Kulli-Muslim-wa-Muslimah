import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../utils/responsive';

export const Header = () => {
  const { course, palette, language, setLanguage, isRTL, theme, setTheme, t } = useApp();
  const { isSmallPhone, isTablet, horizontalPadding } = useResponsive();
  const isDark = theme === 'dark';

  const hijriLabel = useMemo(() => {
    const now = new Date();
    try {
      const locale = language === 'ar' ? 'ar-SA-u-ca-islamic-umalqura' : 'en-u-ca-islamic-umalqura';
      const fmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(now);
      if (fmt && fmt !== 'Invalid Date') return fmt;
    } catch {
      // fallback
    }
    return now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }, [language]);

  const cycleLanguage = () => {
    if (language === 'am') setLanguage('ar');
    else if (language === 'ar') setLanguage('en');
    else setLanguage('am');
  };

  const title =
    language === 'ar' ? course.shortTitle_ar : language === 'en' ? course.shortTitle_en : course.shortTitle_am;
  const thumbSize = isSmallPhone ? 36 : isTablet ? 44 : 40;

  return (
    <View style={[styles.outer, isDark && { backgroundColor: palette.surfaceDark, borderBottomColor: '#1E293B' }]}>
      <LinearGradient
        colors={palette.buttonGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.accentStrip}
      />
      <View
        style={[
          styles.container,
          { paddingHorizontal: horizontalPadding },
          isRTL && styles.rtlRow,
        ]}
      >
        <View style={[styles.left, isRTL && styles.rtlRow]}>
          <View style={[styles.thumbWrap, { borderColor: palette.accentBright }]}>
            <Image
              source={course.coverImage}
              style={{ width: thumbSize, height: thumbSize, borderRadius: 10 }}
            />
          </View>
          <View style={[styles.titleCol, isRTL && { alignItems: 'flex-end' }]}>
            <Text style={[styles.title, isSmallPhone && { fontSize: 14.5 }, isDark && styles.textLight]} numberOfLines={1}>
              {title}
            </Text>
            <View style={[styles.metaRow, isRTL && styles.rtlRow]}>
              <View style={[styles.offlinePill, isDark && styles.offlinePillDark]}>
                <View style={styles.offlineDot} />
                <Text style={[styles.offlinePillText, isDark && { color: '#34D399' }]} numberOfLines={1}>
                  {isSmallPhone ? t.offlineShort : t.offlineReady}
                </Text>
              </View>
              <Text style={[styles.sub, isDark && styles.subDark]} numberOfLines={1}>
                {hijriLabel}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.actions, isRTL && styles.rtlRow]}>
          <TouchableOpacity
            style={[
              styles.langBtn,
              {
                backgroundColor: isDark ? palette.primarySoftDark : palette.primarySoft,
                borderColor: isDark ? palette.primaryBright : palette.primary,
              },
            ]}
            onPress={cycleLanguage}
            activeOpacity={0.75}
            hitSlop={6}
          >
            <Ionicons name="globe-outline" size={14} color={isDark ? '#E0E7FF' : palette.primary} />
            <Text style={[styles.langText, { color: isDark ? '#F8FAFC' : palette.primary }]}>
              {language === 'am' ? 'አማ' : language === 'ar' ? 'عربي' : 'EN'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.iconBtn,
              { backgroundColor: isDark ? '#1E293B' : '#FEF3C7' },
            ]}
            onPress={() => setTheme(isDark ? 'light' : 'dark')}
            activeOpacity={0.75}
            hitSlop={6}
          >
            <Ionicons
              name={isDark ? 'sunny' : 'moon'}
              size={17}
              color={isDark ? '#FBBF24' : '#D97706'}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  accentStrip: {
    height: 3,
    width: '100%',
  },
  container: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    gap: 8,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  left: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumbWrap: {
    borderRadius: 12,
    borderWidth: 1.8,
    padding: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 3,
  },
  titleCol: { flex: 1, justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '900', color: '#0F172A', letterSpacing: -0.2 },
  textLight: { color: '#F8FAFC' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2.5 },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.13)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  offlinePillDark: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  offlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  offlinePillText: { fontSize: 10.5, fontWeight: '800', color: '#059669' },
  sub: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  subDark: { color: '#94A3B8' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6.5,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  langText: { fontSize: 12, fontWeight: '800' },
  iconBtn: {
    width: 35,
    height: 35,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
