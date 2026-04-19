import { StyleSheet, Text, View } from 'react-native';
import { TEAM_LOGO_COMPONENTS } from '../constants/teamLogoAssets';
import { borderRadius, colors, fontSize, fontWeight, sizes } from '../theme';

const LOGO_SIZE = sizes.logo;
const WELL_PADDING = sizes.logoWellPadding;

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
    borderRadius: borderRadius.xxl,
    borderWidth: 1,
    borderColor: colors.logoWellBorder,
    padding: WELL_PADDING,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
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
    borderRadius: borderRadius.md,
    backgroundColor: colors.logoPlaceholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: colors.surface,
    fontSize: fontSize.title,
    fontWeight: fontWeight.extrabold,
    letterSpacing: 0.5,
  },
});
