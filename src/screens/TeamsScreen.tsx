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
import { colors } from '../theme';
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
        <ActivityIndicator size="large" color="#ffffff" />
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
            tintColor="#ffffff"
            colors={['#ffffff']}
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
    padding: 24,
  },
  hint: {
    color: colors.textMuted,
    marginTop: 12,
    textAlign: 'center',
  },
  error: {
    color: '#fca5a5',
    textAlign: 'center',
    marginBottom: 16,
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
  seasonBanner: {
    color: colors.textMuted,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    fontSize: 13,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
    marginLeft: 12,
    justifyContent: 'center',
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  teamName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    marginTop: 6,
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  stat: {
    color: colors.textMuted,
    fontSize: 12,
    marginRight: 16,
  },
});
