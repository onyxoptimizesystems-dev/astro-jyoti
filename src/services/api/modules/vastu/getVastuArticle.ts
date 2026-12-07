import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { KnowledgeArticle } from './types';

/** GET /vastu/knowledge/:id — one article with its full body. */
export const getVastuArticleApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuArticle: build.query<KnowledgeArticle, string>({
      query: id => `/vastu/knowledge/${id}`,
      transformResponse: (res: ApiEnvelope<KnowledgeArticle>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'VastuKnowledge', id }],
    }),
  }),
});

export const { useGetVastuArticleQuery } = getVastuArticleApi;
