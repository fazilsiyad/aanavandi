import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider } from './src/context/AppContext';
import { COLORS } from './src/constants/config';

import HomeScreen        from './src/screens/HomeScreen';
import QRScannerScreen   from './src/screens/QRScannerScreen';
import StopDetailScreen  from './src/screens/StopDetailScreen';
import TrackingScreen    from './src/screens/TrackingScreen';
import PlannerScreen     from './src/screens/PlannerScreen';
import FavouritesScreen  from './src/screens/FavouritesScreen';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ name, focused }) => {
  const icons = { Home: '⌂', Tracking: '◉', Planner: '⑆', Favourites: '♥' };
  return <Text style={{ fontSize: 20, color: focused ? COLORS.primary : COLORS.textMuted }}>{icons[name]}</Text>;
};

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain"   component={HomeScreen} />
      <Stack.Screen name="QRScanner"  component={QRScannerScreen} />
      <Stack.Screen name="StopDetail" component={StopDetailScreen} />
    </Stack.Navigator>
  );
}

function TrackingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TrackingMain" component={TrackingScreen} initialParams={{ busId: 11 }} />
      <Stack.Screen name="StopDetail"   component={StopDetailScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
              tabBarActiveTintColor: COLORS.primary,
              tabBarInactiveTintColor: COLORS.textMuted,
              tabBarStyle: { borderTopColor: COLORS.border, paddingTop: 6, paddingBottom: 8, height: 62 },
              tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
            })}
          >
            <Tab.Screen name="Home"       component={HomeStack} />
            <Tab.Screen name="Tracking"   component={TrackingStack} />
            <Tab.Screen name="Planner"    component={PlannerScreen} />
            <Tab.Screen name="Favourites" component={FavouritesScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}