import React from 'react';
import { stackDefaults } from './options';
import { ROUTES } from './routes';
import { astrologyRoutes } from './stacks/astrologyRoutes';
import { MainStack } from './stacks/MainStack';
import { palmRoutes } from './stacks/palmRoutes';
import { prashnaRoutes } from './stacks/prashnaRoutes';
import { samudrikRoutes } from './stacks/samudrikRoutes';
import { rulesRoutes } from './stacks/rulesRoutes';
import { sharedRoutes } from './stacks/sharedRoutes';
import { vastuRoutes } from './stacks/vastuRoutes';
import { TabNavigator } from './TabNavigator';

/** Signed-in app: the tabs, with every module flow stacked on top of them. */
export function MainNavigator() {
  return (
    <MainStack.Navigator screenOptions={stackDefaults}>
      <MainStack.Screen
        name={ROUTES.TABS}
        component={TabNavigator}
        options={{ animation: 'fade' }}
      />
      {vastuRoutes}
      {astrologyRoutes}
      {prashnaRoutes}
      {palmRoutes}
      {samudrikRoutes}
      {rulesRoutes}
      {sharedRoutes}
    </MainStack.Navigator>
  );
}
