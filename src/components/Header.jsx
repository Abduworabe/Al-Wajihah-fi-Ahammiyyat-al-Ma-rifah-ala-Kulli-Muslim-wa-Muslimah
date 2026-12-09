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
  const thumbSize = isSmallPhone ? 38 : isTablet ? 46 : 42;

  return (
    <View style={[styles.outer, isDark && { backgroundColor: palette.surfaceDark, borderBottomColor: '#1E293B' }]}>
      <LinearGradient
        colors={['#059669', '#06B6D4', '#6366F1', '#F59E0B']}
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
          <LinearGradient colors={palette.goldGradient} style={styles.thumbGradientBorder}>
            <Image
              source={course.coverImage}
              style={{ width: thumbSize, height: thumbSize, borderRadius: 11 }}
            />
          </LinearGradient>
          <View style={[styles.titleCol, isRTL && { alignItems: 'flex-end' }]}>
            <Text style={[styles.title, isSmallPhone && { fontSize: 14.5 }, isDark && styles.textLight]} numberOfLines={1}>
              {title}
            </Text>
            <View style={[styles.metaRow, isRTL && styles.rtlRow]}>
              <LinearGradient
                colors={isDark ? ['#064E3B', '#0F766E'] : ['#ECFDF5', '#CCFBF1']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.offlinePill}
              >
                <View style={styles.offlineDot} />
                <Text style={[styles.offlinePillText, isDark && { color: '#6EE7B7' }]} numberOfLines={1}>
                  {isSmallPhone ? t.offlineShort : t.offlineReady}
                </Text>
              </LinearGradient>
              <View style={[styles.datePill, isDark && { backgroundColor: '#1E293B' }]}>
                <Ionicons name="moon-outline" size={10} color={isDark ? '#FBBF24' : '#D97706'} />
                <Text style={[styles.sub, isDark && styles.subDark]} numberOfLines={1}>
                  {hijriLabel}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.actions, isRTL && styles.rtlRow]}>
          <TouchableOpacity onPress={cycleLanguage} activeOpacity={0.8} hitSlop={6}>
            <LinearGradient
              colors={isDark ? ['#312E81', '#1E1B4B'] : ['#EEF2FF', '#E0F2FE']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.langBtn, { borderColor: isDark ? '#6366F1' : '#818CF8' }]}
            >
              <Ionicons name="globe-outline" size={14} color={isDark ? '#A5B4FC' : '#4F46E5'} />
              <Text style={[styles.langText, { color: isDark ? '#E0E7FF' : '#4338CA' }]}>
                {language === 'am' ? 'አማ' : language === 'ar' ? 'عربي' : 'EN'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setTheme(isDark ? 'light' : 'dark')} activeOpacity={0.8} hitSlop={6}>
            <LinearGradient
              colors={isDark ? ['#1E293B', '#0F172A'] : ['#FEF3C7', '#FDE68A']}
              style={[styles.iconBtn, { borderColor: isDark ? '#334155' : '#FBBF24' }]}
            >
              <Ionicons
                name={isDark ? 'sunny' : 'moon'}
                size={17}
                color={isDark ? '#FBBF24' : '#B45309'}
              />
            </LinearGradient>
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
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  accentStrip: { height: 4, width: '100%' },
  container: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 10,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  left: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 },
  thumbGradientBorder: {
    borderRadius: 13,
    padding: 2,
    elevation: 3,
  },
  titleCol: { flex: 1, minWidth: 0 },
  title: { fontSize: 16, fontWeight: '900', color: '#0F172A', letterSpacing: -0.2 },
  textLight: { color: '#F8FAFC' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
  },
  offlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  offlinePillText: { fontSize: 10.5, fontWeight: '800', color: '#047857' },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 10,
  },
  sub: { fontSize: 10.5, fontWeight: '700', color: '#92400E' },
  subDark: { color: '#FDE68A' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  langText: { fontSize: 11.5, fontWeight: '800' },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
