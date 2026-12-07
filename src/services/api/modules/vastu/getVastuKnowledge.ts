import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { KnowledgeArticle } from './types';

/** GET /vastu/knowledge — knowledge cards (served from the CMS; free tier). */
export const getVastuKnowledgeApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuKnowledge: build.query<KnowledgeArticle[], { category?: KnowledgeArticle['category'] } | void>({
      query: args => ({ url: '/vastu/knowledge', params: args?.category ? { category: args.category } : undefined }),
      transformResponse: (res: ApiEnvelope<KnowledgeArticle[]>) => unwrap(res),
      providesTags: ['VastuKnowledge'],
    }),
  }),
});

export const { useGetVastuKnowledgeQuery } = getVastuKnowledgeApi;
