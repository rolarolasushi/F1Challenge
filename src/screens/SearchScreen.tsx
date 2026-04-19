import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { fetchSeasonDrivers, fetchSeasonYears } from "../api/f1Api";
import { colors } from "../theme";
import type { DriverCore } from "../types/f1";

const MIN_CHARS = 4;

function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function filterDrivers(
  list: (DriverCore & { teamId: string })[],
  nameInput: string,
  surnameInput: string,
) {
  const nameQ = nameInput.trim();
  const surnameQ = surnameInput.trim();
  const useName = nameQ.length >= MIN_CHARS;
  const useSurname = surnameQ.length >= MIN_CHARS;

  return list.filter((d) => {
    if (useName && !normalize(d.name).includes(normalize(nameQ))) return false;
    if (useSurname && !normalize(d.surname).includes(normalize(surnameQ)))
      return false;
    return true;
  });
}

export function SearchScreen() {
  const [years, setYears] = useState<number[]>([]);
  const [year, setYear] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [allDrivers, setAllDrivers] = useState<
    (DriverCore & { teamId: string })[]
  >([]);
  const [loadingYears, setLoadingYears] = useState(true);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [yearPickerOpen, setYearPickerOpen] = useState(false);
  const [draftYear, setDraftYear] = useState<number | null>(null);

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
        if (!cancelled)
          setError(
            e instanceof Error ? e.message : "Error al cargar temporadas",
          );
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
      setError(e instanceof Error ? e.message : "Error al cargar pilotos");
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
  const surnameShort =
    surname.trim().length > 0 && surname.trim().length < MIN_CHARS;

  if (loadingYears) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  const yearBar = (
    <View style={styles.yearBar}>
      <Text style={styles.label}>Año</Text>
      {year != null ? (
        <>
          <Pressable
            onPress={() => {
              setDraftYear(year);
              setYearPickerOpen(true);
            }}
            style={({ pressed }) => [
              styles.yearField,
              styles.yearFieldInBar,
              pressed && styles.yearFieldPressed,
            ]}
            accessibilityRole="button"
            accessibilityHint="Abre el selector de temporada"
            accessibilityLabel={`Año ${year}`}
          >
            <View style={styles.yearFieldTextWrap}>
              <Text style={styles.yearFieldValue}>{year}</Text>
              <Text style={styles.yearFieldHint}>
                Tocá para elegir otra temporada
              </Text>
            </View>
            <View style={styles.yearFieldChevronWrap}>
              <Ionicons
                name="chevron-down"
                size={20}
                color={colors.textMuted}
              />
            </View>
          </Pressable>

          <Modal
            visible={yearPickerOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setYearPickerOpen(false)}
          >
            <View style={styles.modalRoot}>
              <Pressable
                style={styles.modalBackdrop}
                onPress={() => setYearPickerOpen(false)}
                accessibilityLabel="Cerrar sin aplicar"
              />
              <View style={styles.modalSheet}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Temporada</Text>
                  <Pressable
                    onPress={() => {
                      if (draftYear != null) setYear(draftYear);
                      setYearPickerOpen(false);
                    }}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel="Listo"
                  >
                    <Text style={styles.modalDone}>Listo</Text>
                  </Pressable>
                </View>
                <Text style={styles.modalHelper}>
                  Deslizá para elegir el año
                </Text>
                <View style={styles.modalPickerWrap}>
                  <Picker
                    selectedValue={draftYear ?? year}
                    onValueChange={(v) => setDraftYear(Number(v))}
                    dropdownIconColor={colors.text}
                    style={styles.modalPicker}
                  >
                    {years.map((y) => (
                      <Picker.Item
                        key={y}
                        label={String(y)}
                        value={y}
                        color={colors.text}
                      />
                    ))}
                  </Picker>
                </View>
              </View>
            </View>
          </Modal>
        </>
      ) : null}
    </View>
  );

  const listHeader = (
    <>
      <View style={styles.form}>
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
            Escribí al menos {MIN_CHARS} caracteres para filtrar por nombre (o
            dejá vacío).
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
            Escribí al menos {MIN_CHARS} caracteres para filtrar por apellido (o
            dejá vacío).
          </Text>
        ) : null}
      </View>

      {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

      {year != null ? (
        <Text style={styles.resultHeader}>
          {results.length} resultado(s) · Año {year}
        </Text>
      ) : null}
    </>
  );

  return (
    <View style={styles.screenRoot}>
      {yearBar}

      <FlatList
        style={styles.list}
        data={results}
        keyExtractor={(item) => item.driverId}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !loadingDrivers ? (
            <Text style={styles.empty}>
              No hay pilotos que coincidan con los filtros.
            </Text>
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
              style={({ pressed }) => [
                styles.linkBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.linkText}>Abrir Wikipedia</Text>
            </Pressable>
          </View>
        )}
      />

      {loadingDrivers ? (
        <View style={styles.fullScreenLoader} pointerEvents="auto">
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    width: "100%",
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  fullScreenLoader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(11, 15, 26, 0.65)",
    zIndex: 20,
  },
  list: {
    flex: 1,
  },
  yearBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  form: {
    paddingBottom: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  yearField: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  yearFieldInBar: {
    marginBottom: 0,
  },
  yearFieldPressed: {
    opacity: 0.92,
    backgroundColor: colors.surfaceMuted,
  },
  yearFieldTextWrap: {
    flex: 1,
  },
  yearFieldValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  yearFieldHint: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  yearFieldChevronWrap: {
    marginLeft: 8,
    padding: 4,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 28,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  modalDone: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
  },
  modalHelper: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 10,
    marginBottom: 4,
  },
  modalPickerWrap: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginBottom: 4,
    overflow: "hidden",
  },
  modalPicker: {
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
    color: "#fbbf24",
    fontSize: 12,
    marginBottom: 10,
  },

  errorBanner: {
    color: "#fca5a5",
    marginBottom: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  resultHeader: {
    color: colors.textMuted,
    marginBottom: 12,
    fontSize: 14,
  },
  empty: {
    color: colors.textMuted,
    textAlign: "center",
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
    fontWeight: "700",
  },
  yearTag: {
    color: colors.accent,
    fontWeight: "800",
  },
  sub: {
    color: colors.textMuted,
    marginTop: 6,
    fontSize: 14,
  },
  linkBtn: {
    alignSelf: "flex-start",
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linkText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});
