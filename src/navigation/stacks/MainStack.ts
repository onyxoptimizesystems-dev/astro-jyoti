import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { MainStackParamList } from '../types';

/** Shared navigator instance — each module registers its screens as a group on it. */
export const MainStack = createNativeStackNavigator<MainStackParamList>();
