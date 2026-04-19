import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { borderRadius, colors, fontSize, fontWeight, spacing } from '../theme';

type Item = { label: string; value: number; sublabel?: string };

type Props = {
  title: string;
  items: Item[];
  barColor: string;
};

function AnimatedBarRow({
  item,
  max,
  barColor,
  index,
}: {
  item: Item;
  max: number;
  barColor: string;
  index: number;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  const [trackWidth, setTrackWidth] = useState(0);
  const targetFraction = max > 0 ? item.value / max : 0;

  useEffect(() => {
    progress.setValue(0);
    if (trackWidth <= 0) return;

    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: 720,
      delay: index * 85,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [progress, trackWidth, targetFraction, index, item.value, max]);

  const onTrackLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && w !== trackWidth) {
      setTrackWidth(w);
    }
  };

  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, targetFraction * trackWidth],
  });

  return (
    <View style={styles.row}>
      <View style={styles.labelCol}>
        <Text style={styles.label} numberOfLines={2}>
          {item.label}
        </Text>
        {item.sublabel ? (
          <Text style={styles.sublabel} numberOfLines={1}>
            {item.sublabel}
          </Text>
        ) : null}
      </View>
      <View style={styles.barArea}>
        <View style={styles.barTrack} onLayout={onTrackLayout}>
          <Animated.View
            style={[
              styles.barFill,
              {
                width: trackWidth > 0 ? fillWidth : 0,
                backgroundColor: barColor,
              },
            ]}
          />
        </View>
        <Text style={styles.points}>{item.value} pts</Text>
      </View>
    </View>
  );
}

export function RankingBars({ title, items, barColor }: Props) {
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      {items.map((item, index) => (
        <AnimatedBarRow
          key={`${item.label}-${index}`}
          item={item}
          max={max}
          barColor={barColor}
          index={index}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.base,
  },
  row: {
    marginBottom: spacing.mdL,
  },
  labelCol: {
    marginBottom: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: fontSize.bodyLarge,
    fontWeight: fontWeight.semibold,
  },
  sublabel: {
    color: colors.textMuted,
    fontSize: fontSize.caption,
    marginTop: spacing.xxs,
  },
  barArea: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: borderRadius.sm,
  },
  points: {
    color: colors.textMuted,
    fontSize: fontSize.caption,
    width: 64,
    marginLeft: spacing.md,
    textAlign: 'right',
  },
});
