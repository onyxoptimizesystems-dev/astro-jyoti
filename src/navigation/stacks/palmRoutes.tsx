import React from 'react';
import {
  PalmHomeScreen,
  PalmReportScreen,
  PalmScanScreen,
} from '@/screens/hastRekha';
import { reportScreen } from '../options';
import { ROUTES } from '../routes';
import { MainStack } from './MainStack';

export const palmRoutes = (
  <MainStack.Group key="palm">
    <MainStack.Screen name={ROUTES.PALM_HOME} component={PalmHomeScreen} />
    <MainStack.Screen
      name={ROUTES.PALM_SCAN}
      component={PalmScanScreen}
      options={{ animation: 'fade' }}
    />
    <MainStack.Screen
      name={ROUTES.PALM_REPORT}
      component={PalmReportScreen}
      options={reportScreen}
    />
  </MainStack.Group>
);
