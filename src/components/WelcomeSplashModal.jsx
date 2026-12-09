import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../utils/responsive';

export const WelcomeSplashModal = ({ palette }) => {
  const { course, language, hasSeenSplash, markSplashSeen } = useApp();
  const { isSmallPhone, height } = useResponsive();
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(0.94));
  const [progressAnim] = useState(() => new Animated.Value(0));
  const dismissedRef = useRef(false);

  const visible = !hasSeenSplash;

  useEffect(() => {
    if (!visible) return;
    dismissedRef.current = false;
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.94);
    progressAnim.setValue(0);

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 7, tension: 45, useNativeDriver: true }),
      Animated.timing(progressAnim, { toValue: 1, duration: 5000, useNativeDriver: false }),
    ]).start();

    const timer = setTimeout(() => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;
      Animated.timing(fadeAnim, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => {
        markSplashSeen();
      });
    }, 5000);

    return () => clearTimeout(timer);
  }, [visible, fadeAnim, scaleAnim, progressAnim, markSplashSeen]);

  if (!visible) return null;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const title = language === 'ar' ? course.title_ar : language === 'en' ? course.title_en : course.title_am;
  const ustaz = language === 'ar' ? course.ustaz_ar : language === 'en' ? course.ustaz_en : course.ustaz_am;
  const coverSize = Math.min(162, Math.max(112, Math.round(height * 0.2)));

  return (
    <Modal visible={visible} animationType="fade" transparent={false} onRequestClose={markSplashSeen}>
      <LinearGradient
        colors={palette.splashGradient || [palette.splashBg, palette.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.root}
      >
        <View pointerEvents="none" style={[styles.orbTop, { backgroundColor: palette.primaryBright }]} />
        <View pointerEvents="none" style={[styles.orbBottom, { backgroundColor: palette.secondary }]} />

        <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
          <ScrollView contentContainerStyle={styles.scrollCenter} showsVerticalScrollIndicator={false}>
            <Animated.View style={[styles.inner, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
              <View style={[styles.bismillahPill, { borderColor: palette.accentBright }]}>
                <Text style={[styles.bismillahText, isSmallPhone && { fontSize: 15 }]}>
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </Text>
              </View>

              <View style={[styles.coverHalo, { borderColor: 'rgba(255,255,255,0.22)' }]}>
                <Image
                  source={course.coverImage}
                  style={{
                    width: coverSize,
                    height: coverSize,
                    borderRadius: 24,
                    borderWidth: 2.2,
                    borderColor: palette.accentBright,
                  }}
                  resizeMode="cover"
                />
              </View>

              <Text style={[styles.salamAr, isSmallPhone && { fontSize: 14 }]}>
                السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
              </Text>
              <Text style={[styles.title, isSmallPhone && { fontSize: 18 }]}>{title}</Text>
              <View style={styles.ustazPill}>
                <Ionicons name="mic-outline" size={14} color={palette.accentBright} />
                <Text style={[styles.ustaz, { color: palette.accentBright }]}>{ustaz}</Text>
              </View>

              <View style={styles.quoteCard}>
                <Ionicons name="sparkles" size={16} color="#FDE68A" />
                <Text style={styles.quoteAr}>
                  «إِنَّ هَٰذَا الْعِلْمَ دِينٌ فَانْظُرُوا عَمَّنْ تَأْخُذُونَ دِينَكُمْ»
                </Text>
                <Text style={styles.quoteSub}>
                  {language === 'en'
                    ? '"Indeed this knowledge is religion, so look from whom you take your religion." — Ibn Sirin'
                    : language === 'ar'
                      ? '«إن هذا العلم دين فانظروا عمن تأخذون دينكم» — ابن سيرين'
                      : '«ይህ ዕውቀት ዲን ነው፤ ዲናችሁን ከማን እንደምትወስዱ ተመልከቱ።» — ኢብኑ ሲሪን'}
                </Text>
              </View>

              <View style={styles.progressSection}>
                <View style={styles.progressTrack}>
                  <Animated.View style={[styles.progressFill, { width: progressWidth, backgroundColor: palette.accentBright }]} />
                </View>
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => {
                    dismissedRef.current = true;
                    markSplashSeen();
                  }}
                  style={styles.enterBtnWrap}
                >
                  <LinearGradient
                    colors={palette.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.enterBtn}
                  >
                    <Text style={styles.enterText}>
                      {language === 'ar' ? 'ابدأ التعلم الآن' : language === 'en' ? 'Start Learning →' : 'ወደ ትምህርቱ ግባ →'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  safe: { flex: 1 },
  orbTop: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    top: -90,
    left: -80,
    opacity: 0.2,
  },
  orbBottom: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    bottom: -110,
    right: -90,
    opacity: 0.18,
  },
  scrollCenter: { flexGrow: 1, justifyContent: 'center', paddingVertical: 24 },
  inner: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    gap: 11,
  },
  bismillahPill: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.2,
  },
  bismillahText: { fontSize: 17, fontWeight: '700', color: '#FEF08A', textAlign: 'center' },
  coverHalo: {
    padding: 6,
    borderRadius: 28,
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.06)',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
  },
  salamAr: { fontSize: 16, fontWeight: '800', color: '#FDE68A', textAlign: 'center', marginTop: 2 },
  title: { fontSize: 21, fontWeight: '900', color: '#FFFFFF', textAlign: 'center' },
  ustazPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  ustaz: { fontSize: 13.5, fontWeight: '800', textAlign: 'center' },
  quoteCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    padding: 15,
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  quoteAr: { fontSize: 14.5, fontWeight: '700', color: '#FFFFFF', textAlign: 'center', lineHeight: 22 },
  quoteSub: { fontSize: 12, color: '#E2E8F0', textAlign: 'center', lineHeight: 18 },
  progressSection: { width: '100%', marginTop: 8, gap: 13, alignItems: 'center' },
  progressTrack: { width: '74%', height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  enterBtnWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
  },
  enterBtn: { paddingHorizontal: 32, paddingVertical: 13, borderRadius: 16 },
  enterText: { fontSize: 15, fontWeight: '900', color: '#FFFFFF' },
});
