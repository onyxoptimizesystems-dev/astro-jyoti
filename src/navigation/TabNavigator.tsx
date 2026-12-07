import React from 'react';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import {
  FileText,
  House,
  LayoutGrid,
  LucideIcon,
  UserRound,
} from 'lucide-react-native';
import { AnimatedTabBar } from '@/components/navigation/AnimatedTabBar';
import { ExploreScreen, HomeScreen } from '@/screens/home';
import { ProfileScreen } from '@/screens/profile';
import { ReportsScreen } from '@/screens/reports';
import { ROUTES } from './routes';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

const icon =
  (Icon: LucideIcon) =>
  ({ color, size }: { color: string; size: number }) =>
    <Icon color={color} size={size} strokeWidth={2.2} />;

const renderTabBar = (props: BottomTabBarProps) => (
  <AnimatedTabBar {...props} />
);

export function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
        // Tab-to-tab screen transition (in addition to the animated bar).
        animation: 'shift',
        sceneStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Tab.Screen
        name={ROUTES.HOME}
        component={HomeScreen}
        options={{ title: 'Home', tabBarIcon: icon(House) }}
      />
      <Tab.Screen
        name={ROUTES.EXPLORE}
        component={ExploreScreen}
        options={{ title: 'Explore', tabBarIcon: icon(LayoutGrid) }}
      />
      <Tab.Screen
        name={ROUTES.REPORTS}
        component={ReportsScreen}
        options={{ title: 'Reports', tabBarIcon: icon(FileText) }}
      />
      <Tab.Screen
        name={ROUTES.PROFILE}
        component={ProfileScreen}
        options={{ title: 'Profile', tabBarIcon: icon(UserRound) }}
      />
    </Tab.Navigator>
  );
}
