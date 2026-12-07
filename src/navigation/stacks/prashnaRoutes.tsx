import React from 'react';
import {
  AskQuestionScreen,
  PrashnaAnswerScreen,
  PrashnaDreamsScreen,
  PrashnaHomeScreen,
} from '@/screens/prashna';
import { reportScreen } from '../options';
import { ROUTES } from '../routes';
import { MainStack } from './MainStack';

export const prashnaRoutes = (
  <MainStack.Group key="prashna">
    <MainStack.Screen
      name={ROUTES.PRASHNA_HOME}
      component={PrashnaHomeScreen}
    />
    <MainStack.Screen name={ROUTES.PRASHNA_ASK} component={AskQuestionScreen} />
    <MainStack.Screen
      name={ROUTES.PRASHNA_ANSWER}
      component={PrashnaAnswerScreen}
      options={reportScreen}
    />
    <MainStack.Screen name={ROUTES.PRASHNA_DREAMS} component={PrashnaDreamsScreen} />
  </MainStack.Group>
);
