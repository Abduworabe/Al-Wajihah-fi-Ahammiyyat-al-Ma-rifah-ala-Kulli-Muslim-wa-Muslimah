import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../utils/responsive';

export const TabBar = () => {
  const { activeTab, setActiveTab, t, theme, palette, isRTL } = useApp();
  const { isSmallPhone } = useResponsive();
  const isDark = theme === 'dark';

  const tabs = [
    {
      key: 'lessons',
      label: t.lessonsTab,
      icon: 'headset-outline',
      activeIcon: 'headset',
      gradient: ['#059669', '#0D9488'],
    },
    {
      key: 'kitab',
      label: t.kitabTab,
      icon: 'book-outline',
      activeIcon: 'book',
      gradient: ['#D97706', '#F59E0B'],
    },
    {
      key: 'about',
      label: t.aboutTab,
      icon: 'stats-chart-outline',
      activeIcon: 'stats-chart',
      gradient: ['#4F46E5', '#06B6D4'],
    },
  ];

  return (
    <SafeAreaView
      style={[
        styles.safe,
        isDark && { backgroundColor: palette.surfaceDark, borderTopColor: '#1E293B' },
      ]}
      edges={['bottom']}
    >
      <View style={[styles.bar, isRTL && styles.rtlRow]}>
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          const inactiveColor = isDark ? '#94A3B8' : '#64748B';

          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabBtn}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.8}
            >
              {active ? (
                <LinearGradient
                  colors={tab.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.iconPillActive}
                >
                  <Ionicons name={tab.activeIcon} size={isSmallPhone ? 18 : 20} color="#FFFFFF" />
                </LinearGradient>
              ) : (
                <View style={styles.iconPill}>
                  <Ionicons name={tab.icon} size={isSmallPhone ? 19 : 21} color={inactiveColor} />
                </View>
              )}
              <Text
                style={[
                  styles.label,
                  isSmallPhone && { fontSize: 10.5 },
                  { color: active ? (isDark ? '#F8FAFC' : '#0F172A') : inactiveColor },
                  active && styles.labelActive,
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
  },
  bar: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    paddingTop: 7,
    paddingBottom: 7,
    paddingHorizontal: 10,
    gap: 6,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  tabBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  iconPill: {
    paddingHorizontal: 20,
    paddingVertical: 5,
    borderRadius: 16,
  },
  iconPillActive: {
    paddingHorizontal: 22,
    paddingVertical: 5.5,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#059669',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  label: { fontSize: 11.5, fontWeight: '600' },
  labelActive: { fontWeight: '900' },
});
