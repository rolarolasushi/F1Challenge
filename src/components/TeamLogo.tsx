import { StyleSheet, Text, View } from 'react-native';
import { TEAM_LOGO_COMPONENTS } from '../constants/teamLogoAssets';
import { colors } from '../theme';

/** Tamaño del SVG dentro del área clara */
const LOGO_SIZE = 56;
/** Padding alrededor del logo + radio del “badge” */
const WELL_PADDING = 10;

type Props = {
  teamId: string;
  teamName: string;
};

function initials(teamName: string) {
  const parts = teamName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return teamName.slice(0, 2).toUpperCase() || 'F1';
}

export function TeamLogo({ teamId, teamName }: Props) {
  const Logo = TEAM_LOGO_COMPONENTS[teamId];

  const inner = !Logo ? (
    <View style={styles.placeholderInner}>
      <Text style={styles.placeholderText}>{initials(teamName)}</Text>
    </View>
  ) : (
    <View style={styles.logoInner}>
      <Logo width={LOGO_SIZE} height={LOGO_SIZE} />
    </View>
  );

  return (
    <View
      style={styles.well}
      accessibilityLabel={`Logo ${teamName}`}
      accessibilityRole="image"
    >
      {inner}
    </View>
  );
}

const styles = StyleSheet.create({
  well: {
    backgroundColor: colors.logoWell,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.logoWellBorder,
    padding: WELL_PADDING,
    alignItems: 'center',
    justifyContent: 'center',
    // Sombra suave para separar del fondo de la card
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2,
  },
  logoInner: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderInner: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
