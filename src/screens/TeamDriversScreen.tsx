import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { fetchCurrentTeamDrivers } from '../api/f1Api';
import { TeamLogo } from '../components/TeamLogo';
import { borderRadius, colors, fontSize, fontWeight, spacing } from '../theme';
import type { TeamsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<TeamsStackParamList, 'TeamDrivers'>;

export function TeamDriversScreen({ route }: Props) {
  const { teamId, teamName } = route.params;
  const [season, setSeason] = useState<number | null>(null);
  const [teamMeta, setTeamMeta] = useState<{
    teamNationality: string;
    constructorsChampionships: number | null;
    driversChampionships: number | null;
    position?: number | null;
    points?: number | null;
  } | null>(null);
  const [drivers, setDrivers] = useState<
    {
      driverId: string;
      name: string;
      surname: string;
      nationality: string;
      number: number | null;
      url: string;
      points?: number | null;
      position?: number | null;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchCurrentTeamDrivers(teamId);
      setSeason(data.season);
      setTeamMeta({
        teamNationality: data.team.teamNationality,
        constructorsChampionships: data.team.constructorsChampionships,
        driversChampionships: data.team.driversChampionships,
        position: data.team.position,
        points: data.team.points,
      });
      setDrivers(
        data.drivers.map((d) => ({
          ...d.driver,
        }))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar pilotos');
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.white} />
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
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextCol}>
            <Text style={styles.title}>{teamName}</Text>
            {teamMeta ? (
              <>
                <Text style={styles.sub}>
                  {teamMeta.teamNationality}
                  {season ? ` · ${season}` : ''}
                </Text>
                <View style={styles.statsRow}>
                  <Text style={styles.stat}>CC: {teamMeta.constructorsChampionships ?? '—'}</Text>
                  <Text style={styles.stat}>PC: {teamMeta.driversChampionships ?? '—'}</Text>
                </View>
                {teamMeta.position != null && teamMeta.points != null ? (
                  <Text style={styles.standings}>
                    Clasificación constructores: P{teamMeta.position} · {teamMeta.points} pts
                  </Text>
                ) : null}
              </>
            ) : null}
          </View>
          <View style={styles.headerLogoCol}>
            <TeamLogo teamId={teamId} teamName={teamName} />
          </View>
        </View>
      </View>
      <FlatList
        data={drivers}
        keyExtractor={(item) => item.driverId}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.empty}>No hay pilotos registrados para este equipo.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.rowTop}>
              <Text style={styles.driverName}>
                {item.name} {item.surname}
              </Text>
              {item.number != null ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.number}</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.nationality}>{item.nationality}</Text>
            {item.position != null && item.points != null ? (
              <Text style={styles.miniStandings}>
                P{item.position} · {item.points} pts en {season}
              </Text>
            ) : null}
            <Pressable
              onPress={() => Linking.openURL(item.url)}
              style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.linkText}>Wikipedia</Text>
            </Pressable>
          </View>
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
  error: {
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.base,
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
  header: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTextCol: {
    flex: 1,
    minWidth: 0,
  },
  headerLogoCol: {
    flexShrink: 0,
    marginLeft: spacing.base,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.hero,
    fontWeight: fontWeight.extrabold,
  },
  sub: {
    color: colors.textMuted,
    marginTop: spacing.sm,
    fontSize: fontSize.bodyLarge,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  stat: {
    color: colors.textMuted,
    fontSize: fontSize.caption,
    marginRight: spacing.lg,
  },
  standings: {
    color: colors.textMuted,
    marginTop: spacing.smd,
    fontSize: fontSize.body,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  driverName: {
    color: colors.text,
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
    flex: 1,
    marginRight: spacing.smd,
  },
  badge: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: {
    color: colors.text,
    fontWeight: fontWeight.bold,
  },
  nationality: {
    color: colors.textMuted,
    marginTop: spacing.sm,
    fontSize: fontSize.bodyLarge,
  },
  miniStandings: {
    color: colors.textMuted,
    marginTop: spacing.smd,
    fontSize: fontSize.body,
  },
  linkBtn: {
    alignSelf: 'flex-start',
    marginTop: spacing.base,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linkText: {
    color: colors.white,
    fontWeight: fontWeight.semibold,
    fontSize: fontSize.bodyLarge,
  },
});
