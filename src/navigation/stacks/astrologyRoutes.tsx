import React from 'react';
import {
  AstroChatScreen,
  KpHoraryScreen,
  KpRectifyScreen,
  KpScreen,
  KundaliFormScreen,
  KundaliScreen,
  MilanScreen,
  VarshphalScreen,
} from '@/screens/astrology';
import { reportScreen } from '../options';
import { ROUTES } from '../routes';
import { MainStack } from './MainStack';

export const astrologyRoutes = (
  <MainStack.Group key="astrology">
    <MainStack.Screen
      name={ROUTES.KUNDALI_FORM}
      component={KundaliFormScreen}
    />
    <MainStack.Screen
      name={ROUTES.KUNDALI}
      component={KundaliScreen}
      options={reportScreen}
    />
    <MainStack.Screen
      name={ROUTES.KP_CHART}
      component={KpScreen}
      options={reportScreen}
    />
    <MainStack.Screen
      name={ROUTES.KP_RECTIFY}
      component={KpRectifyScreen}
      options={reportScreen}
    />
    <MainStack.Screen
      name={ROUTES.KP_HORARY}
      component={KpHoraryScreen}
      options={reportScreen}
    />
    <MainStack.Screen
      name={ROUTES.VARSHPHAL}
      component={VarshphalScreen}
      options={reportScreen}
    />
    <MainStack.Screen name={ROUTES.ASTRO_CHAT} component={AstroChatScreen} />
    <MainStack.Screen
      name={ROUTES.KUNDLI_MILAN}
      component={MilanScreen}
      options={reportScreen}
    />
  </MainStack.Group>
);
