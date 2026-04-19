import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

type Item = { label: string; value: number; sublabel?: string };

type Props = {
  title: string;
  items: Item[];
  barColor: string;
};

export function RankingBars({ title, items, barColor }: Props) {
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      {items.map((item, index) => (
        <View key={`${item.label}-${index}`} style={styles.row}>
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
            <View style={[styles.barTrack]}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${(item.value / max) * 100}%`,
                    backgroundColor: barColor,
                  },
                ]}
              />
            </View>
            <Text style={styles.points}>{item.value} pts</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 20,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  row: {
    marginBottom: 14,
  },
  labelCol: {
    marginBottom: 6,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  sublabel: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  barArea: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 6,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 6,
  },
  points: {
    color: colors.textMuted,
    fontSize: 12,
    width: 64,
    marginLeft: 10,
    textAlign: 'right',
  },
});
