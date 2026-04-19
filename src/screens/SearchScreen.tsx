import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { fetchSeasonDrivers, fetchSeasonYears } from '../api/f1Api';
import { colors } from '../theme';
import type { DriverCore } from '../types/f1';

const MIN_CHARS = 4;

function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function filterDrivers(
  list: (DriverCore & { teamId: string })[],
  nameInput: string,
  surnameInput: string
) {
  const nameQ = nameInput.trim();
  const surnameQ = surnameInput.trim();
  const useName = nameQ.length >= MIN_CHARS;
  const useSurname = surnameQ.length >= MIN_CHARS;

  return list.filter((d) => {
    if (useName && !normalize(d.name).includes(normalize(nameQ))) return false;
    if (useSurname && !normalize(d.surname).includes(normalize(surnameQ))) return false;
    return true;
  });
}

export function SearchScreen() {
  const [years, setYears] = useState<number[]>([]);
  const [year, setYear] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [allDrivers, setAllDrivers] = useState<(DriverCore & { teamId: string })[]>([]);
  const [loadingYears, setLoadingYears] = useState(true);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const y = await fetchSeasonYears();
        if (!cancelled) {
          setYears(y);
          setYear(y[0] ?? null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Error al cargar temporadas');
      } finally {
        if (!cancelled) setLoadingYears(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadDriversForYear = useCallback(async (y: number) => {
    setLoadingDrivers(true);
    setError(null);
    try {
      const data = await fetchSeasonDrivers(y);
      setAllDrivers(data.drivers);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar pilotos');
      setAllDrivers([]);
    } finally {
      setLoadingDrivers(false);
    }
  }, []);

  useEffect(() => {
    if (year != null) loadDriversForYear(year);
  }, [year, loadDriversForYear]);

  const results = useMemo(() => {
    if (year == null) return [];
    return filterDrivers(allDrivers, name, surname);
  }, [allDrivers, year, name, surname]);

  const nameShort = name.trim().length > 0 && name.trim().length < MIN_CHARS;
  const surnameShort = surname.trim().length > 0 && surname.trim().length < MIN_CHARS;

  if (loadingYears) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.form}>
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

        <Text style={styles.label}>Nombre (opcional)</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ej. Charles"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCapitalize="words"
          autoCorrect={false}
        />
        {nameShort ? (
          <Text style={styles.warn}>
            Escribí al menos {MIN_CHARS} caracteres para filtrar por nombre (o dejá vacío).
          </Text>
        ) : null}

        <Text style={styles.label}>Apellido (opcional)</Text>
        <TextInput
          value={surname}
          onChangeText={setSurname}
          placeholder="Ej. Leclerc"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCapitalize="words"
          autoCorrect={false}
        />
        {surnameShort ? (
          <Text style={styles.warn}>
            Escribí al menos {MIN_CHARS} caracteres para filtrar por apellido (o dejá vacío).
          </Text>
        ) : null}

        <Text style={styles.help}>
          Con año solo se listan todos los pilotos de esa temporada. Nombre y apellido filtran
          cuando tenés {MIN_CHARS}+ caracteres en cada campo que quieras usar.
        </Text>
      </View>

      {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

      {loadingDrivers ? (
        <View style={styles.inlineLoad}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.driverId}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            year != null ? (
              <Text style={styles.resultHeader}>
                {results.length} resultado(s) · Año {year}
              </Text>
            ) : null
          }
          ListEmptyComponent={
            !loadingDrivers ? (
              <Text style={styles.empty}>No hay pilotos que coincidan con los filtros.</Text>
            ) : null
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.driverLine}>
                <Text style={styles.yearTag}>{year} · </Text>
                {item.name} {item.surname}
              </Text>
              <Text style={styles.sub}>{item.nationality}</Text>
              <Pressable
                onPress={() => Linking.openURL(item.url)}
                style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.linkText}>Abrir Wikipedia</Text>
              </Pressable>
            </View>
          )}
        />
      )}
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
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
    marginBottom: 14,
    overflow: 'hidden',
  },
  picker: {
    color: colors.text,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 16,
    marginBottom: 8,
  },
  warn: {
    color: '#fbbf24',
    fontSize: 12,
    marginBottom: 10,
  },
  help: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  errorBanner: {
    color: '#fca5a5',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  inlineLoad: {
    padding: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  resultHeader: {
    color: colors.textMuted,
    marginBottom: 12,
    fontSize: 14,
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
  driverLine: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  yearTag: {
    color: colors.accent,
    fontWeight: '800',
  },
  sub: {
    color: colors.textMuted,
    marginTop: 6,
    fontSize: 14,
  },
  linkBtn: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linkText: {
    color: colors.accent,
    fontWeight: '600',
  },
});
