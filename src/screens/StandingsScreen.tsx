import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import {
  fetchConstructorStandings,
  fetchDriverStandings,
  fetchSeasonYears,
} from "../api/f1Api";
import { RankingBars } from "../components/RankingBars";
import {
  borderRadius,
  colors,
  fontSize,
  fontWeight,
  sizes,
  spacing,
} from "../theme";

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
  const [yearPickerOpen, setYearPickerOpen] = useState(false);
  const [draftYear, setDraftYear] = useState<number | null>(null);
  const [chartsAnimKey, setChartsAnimKey] = useState(0);
  const skipChartsFocusReplay = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (skipChartsFocusReplay.current) {
        skipChartsFocusReplay.current = false;
        return;
      }
      setChartsAnimKey((k) => k + 1);
    }, []),
  );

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
      setError(
        e instanceof Error
          ? e.message
          : "No se pudieron cargar las clasificaciones",
      );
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
        if (!cancelled)
          setError(
            e instanceof Error ? e.message : "Error al cargar temporadas",
          );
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
        <ActivityIndicator size="large" color={colors.white} />
      </View>
    );
  }

  return (
    <View style={styles.screenRoot}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.white}
            colors={[colors.white]}
          />
        }
      >
        <Text style={styles.screenTitle}>Top 5 · Pilotos y constructores</Text>
        <Text style={styles.screenSub}>
          Elegí el año para comparar puntos del campeonato (primeros cinco
          puestos).
        </Text>

        <Text style={styles.label}>Año</Text>
        {year != null ? (
          <>
            <Pressable
              onPress={() => {
                if (year != null) setDraftYear(year);
                setYearPickerOpen(true);
              }}
              style={({ pressed }) => [
                styles.yearField,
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
                  size={sizes.iconMd}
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
                      hitSlop={spacing.base}
                      accessibilityRole="button"
                      accessibilityLabel="Listo"
                    >
                      <Text style={styles.modalDone}>Listo</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.modalHelper}>
                    Deslizá para elegir el año
                  </Text>
                  <View style={styles.pickerWrap}>
                    <Picker
                      selectedValue={draftYear ?? year}
                      onValueChange={(v) => setDraftYear(Number(v))}
                      dropdownIconColor={colors.text}
                      style={styles.picker}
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

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Fragment key={chartsAnimKey}>
          <RankingBars
            title={`Pilotos — ${year ?? ""}`}
            items={driverItems}
            barColor={colors.barDrivers}
          />
          <RankingBars
            title={`Constructores — ${year ?? ""}`}
            items={constructorItems}
            barColor={colors.barConstructors}
          />
        </Fragment>
      </ScrollView>
      {standingsLoading ? (
        <View style={styles.fullScreenLoader} pointerEvents="auto">
          <ActivityIndicator size="large" color={colors.white} />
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
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fullScreenLoader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.overlayLoader,
    zIndex: 20,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.screenBottom,
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    width: "100%",
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  screenTitle: {
    color: colors.text,
    fontSize: fontSize.headline,
    fontWeight: fontWeight.extrabold,
    marginBottom: spacing.smd,
  },
  screenSub: {
    color: colors.textMuted,
    fontSize: fontSize.bodyLarge,
    lineHeight: spacing.xl,
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.textMuted,
    fontSize: fontSize.caption,
    marginBottom: spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  yearField: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.mdL,
    marginBottom: spacing.base,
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
    fontSize: fontSize.hero,
    fontWeight: fontWeight.extrabold,
    letterSpacing: 0.5,
  },
  yearFieldHint: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    marginTop: spacing.xs,
  },
  yearFieldChevronWrap: {
    marginLeft: spacing.smd,
    padding: spacing.xs,
    borderRadius: borderRadius.md,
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
    backgroundColor: colors.modalBackdrop,
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.sheet,
    borderTopRightRadius: borderRadius.sheet,
    paddingBottom: spacing.sheetBottom,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.mdL,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    color: colors.text,
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
  },
  modalDone: {
    color: colors.white,
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
  },
  modalHelper: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  pickerWrap: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginBottom: spacing.xs,
    overflow: "hidden",
  },
  picker: {
    color: colors.text,
  },
  error: {
    color: colors.error,
    marginBottom: spacing.base,
  },
});
