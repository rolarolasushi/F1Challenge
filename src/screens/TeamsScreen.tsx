import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { fetchCurrentTeams } from '../api/f1Api';
import { TeamLogo } from '../components/TeamLogo';
import { borderRadius, colors, fontSize, fontWeight, spacing } from '../theme';
import type { Team } from '../types/f1';
import type { TeamsStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<TeamsStackParamList, 'TeamsList'>;

type Props = { navigation: Nav };

export function TeamsScreen({ navigation }: Props) {
  const [season, setSeason] = useState<number | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchCurrentTeams();
      setSeason(data.season);
      setTeams(data.teams);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los equipos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.white} />
        <Text style={styles.hint}>Cargando equipos de la temporada actual…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.retry} onPress={() => { setLoading(true); load(); }}>
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {season !== null ? (
        <Text style={styles.seasonBanner}>Temporada {season}</Text>
      ) : null}
      <FlatList
        data={teams}
        keyExtractor={(item) => item.teamId}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.white}
            colors={[colors.white]}
          />
        }
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() =>
              navigation.navigate('TeamDrivers', {
                teamId: item.teamId,
                teamName: item.teamName,
              })
            }
          >
            <View style={styles.cardRow}>
              <View style={styles.cardTextCol}>
                <Text style={styles.teamName}>{item.teamName}</Text>
                <Text style={styles.meta}>
                  {item.teamNationality}
                  {item.firstAppeareance ? ` · Desde ${item.firstAppeareance}` : ''}
                </Text>
                <View style={styles.statsRow}>
                  <Text style={styles.stat}>
                    CC: {item.constructorsChampionships ?? '—'}
                  </Text>
                  <Text style={styles.stat}>
                    PC: {item.driversChampionships ?? '—'}
                  </Text>
                </View>
              </View>
              <View style={styles.logoCol}>
                <TeamLogo teamId={item.teamId} teamName={item.teamName} />
              </View>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  hint: {
    color: colors.textMuted,
    marginTop: spacing.base,
    textAlign: 'center',
  },
  error: {
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retry: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  retryText: {
    color: colors.white,
    fontWeight: fontWeight.semibold,
  },
  seasonBanner: {
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.xs,
    fontSize: fontSize.body,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTextCol: {
    flex: 1,
    minWidth: 0,
  },
  logoCol: {
    flexShrink: 0,
    marginLeft: spacing.base,
    justifyContent: 'center',
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  teamName: {
    color: colors.text,
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
  },
  meta: {
    color: colors.textMuted,
    marginTop: spacing.sm,
    fontSize: fontSize.bodyLarge,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: spacing.base,
  },
  stat: {
    color: colors.textMuted,
    fontSize: fontSize.caption,
    marginRight: spacing.lg,
  },
});
