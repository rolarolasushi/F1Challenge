import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
  fetchConstructorStandings,
  fetchDriverStandings,
  fetchSeasonYears,
} from '../api/f1Api';
import { RankingBars } from '../components/RankingBars';
import { colors } from '../theme';

export function StandingsScreen() {
  const [years, setYears] = useState<number[]>([]);
  const [year, setYear] = useState<number | null>(null);
  const [booting, setBooting] = useState(true);
  const [standingsLoading, setStandingsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [driverItems, setDriverItems] = useState<
    { label: string; sublabel?: string; value: number }[]
  >([]);
  const [constructorItems, setConstructorItems] = useState<
    { label: string; sublabel?: string; value: number }[]
  >([]);

  const loadStandings = useCallback(async (y: number) => {
    setError(null);
    try {
      const [dRes, cRes] = await Promise.all([
        fetchDriverStandings(y),
        fetchConstructorStandings(y),
      ]);
      const topD = dRes.drivers_championship.slice(0, 5).map((row) => ({
        label: `${row.driver.name} ${row.driver.surname}`,
        sublabel: row.team.teamName,
        value: row.points,
      }));
      const topC = cRes.constructors_championship.slice(0, 5).map((row) => ({
        label: row.team.teamName,
        sublabel: row.team.country,
        value: row.points,
      }));
      setDriverItems(topD);
      setConstructorItems(topC);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las clasificaciones');
      setDriverItems([]);
      setConstructorItems([]);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const ys = await fetchSeasonYears();
        if (cancelled) return;
        setYears(ys);
        setYear(ys[0] ?? null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Error al cargar temporadas');
      } finally {
        if (!cancelled) setBooting(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (year == null) return;
    let cancelled = false;
    (async () => {
      setStandingsLoading(true);
      await loadStandings(year);
      if (!cancelled) setStandingsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [year, loadStandings]);

  const onRefresh = async () => {
    if (year == null) return;
    setRefreshing(true);
    await loadStandings(year);
    setRefreshing(false);
  };

  if (booting) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
      }
    >
      <Text style={styles.screenTitle}>Top 5 · Pilotos y constructores</Text>
      <Text style={styles.screenSub}>
        Elegí el año para comparar puntos del campeonato (primeros cinco puestos).
      </Text>

      <Text style={styles.label}>Año</Text>
      {year != null ? (
        <View style={styles.pickerWrap}>
          <Picker
            selectedValue={year}
            onValueChange={(v) => setYear(Number(v))}
            dropdownIconColor={colors.text}
            style={styles.picker}
          >
            {years.map((y) => (
              <Picker.Item key={y} label={String(y)} value={y} color={colors.text} />
            ))}
          </Picker>
        </View>
      ) : null}

      {standingsLoading ? (
        <View style={styles.inlineLoad}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <RankingBars
        title={`Pilotos — ${year ?? ''}`}
        items={driverItems}
        barColor={colors.barDrivers}
      />
      <RankingBars
        title={`Constructores — ${year ?? ''}`}
        items={constructorItems}
        barColor={colors.barConstructors}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  screenSub: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  pickerWrap: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginBottom: 12,
    overflow: 'hidden',
  },
  picker: {
    color: colors.text,
  },
  inlineLoad: {
    paddingVertical: 8,
    alignItems: 'flex-start',
  },
  error: {
    color: '#fca5a5',
    marginBottom: 12,
  },
});
