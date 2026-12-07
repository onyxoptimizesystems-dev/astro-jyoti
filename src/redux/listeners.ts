import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { storage } from '@/utils/storage';
import { baseApi } from '@/services/api/baseApi';
import { logout, setCredentials, setOnboarded } from './slices/authSlice';

/** Side effects that react to actions: persisting the session, clearing caches. */
export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  matcher: isAnyOf(setCredentials),
  effect: async action => {
    const { token, user } = (action as ReturnType<typeof setCredentials>).payload;
    await storage.setSession({ accessToken: token, userId: user.id });
  },
});

listenerMiddleware.startListening({
  actionCreator: logout,
  effect: async (_action, api) => {
    await storage.clearSession();
    // Never show the previous user's data to the next one.
    api.dispatch(baseApi.util.resetApiState());
  },
});

listenerMiddleware.startListening({
  actionCreator: setOnboarded,
  effect: async () => {
    await storage.setOnboarded();
  },
});
