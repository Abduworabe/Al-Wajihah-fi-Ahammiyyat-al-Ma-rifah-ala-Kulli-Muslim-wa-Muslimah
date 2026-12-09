import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

const BAR_COLORS = ['#10B981', '#06B6D4', '#FBBF24', '#6366F1', '#F43F5E'];

export const AudioVisualizer = ({ isPlaying = false, height = 22, barWidth = 3.5, gap = 3, colors = BAR_COLORS }) => {
  const [anims] = useState(() => colors.map((_, idx) => new Animated.Value(0.35 + (idx % 3) * 0.15)));

  useEffect(() => {
    if (!isPlaying) {
      anims.forEach((a, idx) => {
        Animated.timing(a, {
          toValue: 0.28 + (idx % 2) * 0.14,
          duration: 240,
          useNativeDriver: true,
        }).start();
      });
      return undefined;
    }

    const loops = anims.map((a, idx) => {
      const duration = 260 + idx * 75;
      return Animated.loop(
        Animated.sequence([
          Animated.timing(a, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(a, {
            toValue: 0.25 + (idx % 2) * 0.12,
            duration: duration + 60,
            useNativeDriver: true,
          }),
        ])
      );
    });

    loops.forEach((l) => l.start());
    return () => {
      loops.forEach((l) => l.stop());
    };
  }, [isPlaying, anims]);

  return (
    <View style={[styles.row, { height, gap }]}>
      {anims.map((anim, idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.bar,
            {
              width: barWidth,
              height,
              borderRadius: barWidth,
              backgroundColor: colors[idx % colors.length],
              transform: [{ scaleY: anim }],
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    alignSelf: 'center',
  },
});
