import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TeamsScreen } from '../screens/TeamsScreen';
import { TeamDriversScreen } from '../screens/TeamDriversScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { StandingsScreen } from '../screens/StandingsScreen';
import { colors, fontWeight } from '../theme';
import type { RootTabParamList, TeamsStackParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const TeamsStack = createNativeStackNavigator<TeamsStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
  },
};

function TeamsStackNavigator() {
  return (
    <TeamsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: fontWeight.bold },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <TeamsStack.Screen
        name="TeamsList"
        component={TeamsScreen}
        options={{ title: 'Equipos actuales' }}
      />
      <TeamsStack.Screen
        name="TeamDrivers"
        component={TeamDriversScreen}
        options={({ route }) => ({ title: route.params.teamName })}
      />
    </TeamsStack.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: fontWeight.bold },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarIcon: ({ color, size }) => {
            const map: Record<string, keyof typeof Ionicons.glyphMap> = {
              EquiposTab: 'people',
              BuscarTab: 'search',
              ClasificacionTab: 'trophy',
            };
            const name = map[route.name] ?? 'ellipse';
            return <Ionicons name={name} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="EquiposTab"
          component={TeamsStackNavigator}
          options={{ title: 'Equipos', headerShown: false }}
        />
        <Tab.Screen
          name="BuscarTab"
          component={SearchScreen}
          options={{ title: 'Buscar pilotos' }}
        />
        <Tab.Screen
          name="ClasificacionTab"
          component={StandingsScreen}
          options={{ title: 'Clasificación' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
