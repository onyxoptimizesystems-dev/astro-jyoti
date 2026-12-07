import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { AstroChatReply, AstroChatRequest } from './types';

/** POST /astrology/profiles/:id/chat — Claude answers from this profile's chart (server-side key). */
export const askAstroChatApi = baseApi.injectEndpoints({
  endpoints: build => ({
    askAstroChat: build.mutation<AstroChatReply, AstroChatRequest>({
      query: ({ profileId, messages }) => ({
        url: `/astrology/profiles/${profileId}/chat`,
        method: 'POST',
        body: { messages },
      }),
      transformResponse: (res: ApiEnvelope<AstroChatReply>) => unwrap(res),
    }),
  }),
});

export const { useAskAstroChatMutation } = askAstroChatApi;
