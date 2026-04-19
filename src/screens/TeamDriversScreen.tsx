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
import { colors } from '../theme';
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
        <ActivityIndicator size="large" color="#ffffff" />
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
    padding: 24,
  },
  error: {
    color: '#fca5a5',
    textAlign: 'center',
    marginBottom: 12,
  },
  retry: {
    backgroundColor: colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
  header: {
    padding: 16,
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
    marginLeft: 12,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  sub: {
    color: colors.textMuted,
    marginTop: 6,
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  stat: {
    color: colors.textMuted,
    fontSize: 12,
    marginRight: 16,
  },
  standings: {
    color: colors.textMuted,
    marginTop: 8,
    fontSize: 13,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  badge: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: {
    color: colors.text,
    fontWeight: '700',
  },
  nationality: {
    color: colors.textMuted,
    marginTop: 6,
    fontSize: 14,
  },
  miniStandings: {
    color: colors.textMuted,
    marginTop: 8,
    fontSize: 13,
  },
  linkBtn: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linkText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
});
