import React from 'react';
import {
  FaceScanScreen,
  SamudrikHomeScreen,
  SamudrikReportScreen,
} from '@/screens/samudrik';
import { reportScreen } from '../options';
import { ROUTES } from '../routes';
import { MainStack } from './MainStack';

export const samudrikRoutes = (
  <MainStack.Group key="samudrik">
    <MainStack.Screen
      name={ROUTES.SAMUDRIK_HOME}
      component={SamudrikHomeScreen}
    />
    <MainStack.Screen
      name={ROUTES.SAMUDRIK_SCAN}
      component={FaceScanScreen}
      options={{ animation: 'fade' }}
    />
    <MainStack.Screen
      name={ROUTES.SAMUDRIK_REPORT}
      component={SamudrikReportScreen}
      options={reportScreen}
    />
  </MainStack.Group>
);
