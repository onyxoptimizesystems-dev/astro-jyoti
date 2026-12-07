import React from 'react';
import { RuleDetailScreen, RuleEditScreen, RulesScreen } from '@/screens/rules';
import { modalScreen } from '../options';
import { ROUTES } from '../routes';
import { MainStack } from './MainStack';

/** Rule library (expert / admin only; reached from Profile). */
export const rulesRoutes = (
  <MainStack.Group key="rules">
    <MainStack.Screen name={ROUTES.RULES} component={RulesScreen} />
    <MainStack.Screen name={ROUTES.RULE_DETAIL} component={RuleDetailScreen} />
    <MainStack.Screen
      name={ROUTES.RULE_EDIT}
      component={RuleEditScreen}
      options={modalScreen}
    />
  </MainStack.Group>
);
