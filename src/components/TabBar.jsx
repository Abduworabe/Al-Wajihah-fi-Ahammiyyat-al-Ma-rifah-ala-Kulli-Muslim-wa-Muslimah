import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../utils/responsive';

export const TabBar = () => {
  const { activeTab, setActiveTab, t, theme, palette, isRTL } = useApp();
  const { isSmallPhone } = useResponsive();
  const isDark = theme === 'dark';

  const tabs = [
    { key: 'lessons', label: t.lessonsTab, icon: 'headset-outline', activeIcon: 'headset' },
    { key: 'kitab', label: t.kitabTab, icon: 'book-outline', activeIcon: 'book' },
    { key: 'about', label: t.aboutTab, icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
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
          const color = active ? (isDark ? palette.accentBright : palette.primary) : isDark ? '#94A3B8' : '#64748B';
          const pillBg = active
            ? isDark
              ? palette.primarySoftDark
              : palette.primarySoft
            : 'transparent';

          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabBtn}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.75}
            >
              <View style={[styles.iconPill, { backgroundColor: pillBg }]}>
                <Ionicons name={active ? tab.activeIcon : tab.icon} size={isSmallPhone ? 19 : 21} color={color} />
              </View>
              <Text
                style={[styles.label, isSmallPhone && { fontSize: 10.5 }, { color }, active && styles.labelActive]}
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
  safe: { backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  bar: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    paddingTop: 6,
    paddingBottom: 6,
    paddingHorizontal: 10,
    gap: 6,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  tabBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  iconPill: {
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 14,
  },
  label: { fontSize: 11.5, fontWeight: '600' },
  labelActive: { fontWeight: '900' },
});
