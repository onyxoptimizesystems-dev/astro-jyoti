import React from 'react';
import { NotificationsScreen } from '@/screens/home';
import { PricingScreen } from '@/screens/pricing';
import { EditProfileScreen } from '@/screens/profile';
import { modalScreen } from '../options';
import { ROUTES } from '../routes';
import { MainStack } from './MainStack';

export const sharedRoutes = (
  <MainStack.Group key="shared">
    <MainStack.Screen
      name={ROUTES.PRICING}
      component={PricingScreen}
      options={modalScreen}
    />
    <MainStack.Screen
      name={ROUTES.EDIT_PROFILE}
      component={EditProfileScreen}
      options={modalScreen}
    />
    <MainStack.Screen
      name={ROUTES.NOTIFICATIONS}
      component={NotificationsScreen}
    />
  </MainStack.Group>
);
