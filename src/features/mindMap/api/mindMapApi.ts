import { baseApi } from '../../../services/baseApi';
import {
  appendAttachments,
  type AttachmentDraft,
  type CategoryRef,
  type ItemResponse,
  type ListResponse,
  type PublishFields,
  type PublishInput,
  type ResourceAttachmentMeta,
} from '../../content/types';
import type { ResourceAccessBody, ResourceAccessResult } from '../../../lib/resourceAccess';

export interface IMindMap extends Partial<PublishFields> {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: CategoryRef;
  topic: string;
  keywords: string[];
  seoTitle: string;
  seoDescription: string;
  accessCount: number;
  publishedAt?: string | null;
  createdAt: string;
  /** Public API exposes only the format and size – never the file location. */
  file?: {
    size?: number;
    mimeType?: string;
    extension?: string;
    pages?: number;
    originalName?: string;
    url?: string;
  };
  /** Notes, practice sheet… (labels are public, locations are not). */
  attachments?: ResourceAttachmentMeta[];
}

export interface MindMapQuery {
  category?: string;
  search?: string;
  status?: 'draft' | 'published' | 'scheduled';
  page?: number;
  limit?: number;
}

export interface MindMapFormValues extends PublishInput {
  title: string;
  slug?: string;
  description: string;
  category: string;
  topic: string;
  keywords: string;
  seoTitle: string;
  seoDescription: string;
}

/** Builds the multipart body the API expects (text fields, optional `file`, additional files). */
export const buildMindMapFormData = (
  values: Partial<MindMapFormValues>,
  file?: File | null,
  attachments?: AttachmentDraft,
): FormData => {
  const fd = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    fd.append(key, String(value));
  });
  if (file) fd.append('file', file);
  appendAttachments(fd, attachments);
  return fd;
};

const api = baseApi.enhanceEndpoints({ addTagTypes: ['MindMap'] });

export const mindMapApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMindMaps: builder.query<ListResponse<IMindMap>, MindMapQuery | void>({
      query: (params) => ({ url: '/mind-maps', params: params || {} }),
      providesTags: [{ type: 'MindMap', id: 'PUBLIC' }],
    }),
    getMindMapBySlug: builder.query<ItemResponse<IMindMap>, string>({
      query: (slug) => ({ url: `/mind-maps/slug/${slug}` }),
      providesTags: (_r, _e, slug) => [{ type: 'MindMap', id: `slug:${slug}` }],
    }),
    requestMindMapAccess: builder.mutation<ItemResponse<ResourceAccessResult>, { id: string } & ResourceAccessBody>({
      query: ({ id, ...body }) => ({ url: `/mind-maps/${id}/access`, method: 'POST', body }),
      invalidatesTags: [{ type: 'lead' as never, id: 'LIST' }, { type: 'lead' as never, id: 'STATS' }],
    }),

    getAdminMindMaps: builder.query<ListResponse<IMindMap>, MindMapQuery | void>({
      query: (params) => ({ url: '/mind-maps/admin', params: params || {} }),
      providesTags: [{ type: 'MindMap', id: 'LIST' }],
    }),
    getAdminMindMap: builder.query<ItemResponse<IMindMap>, string>({
      query: (id) => ({ url: `/mind-maps/admin/${id}` }),
      providesTags: (_r, _e, id) => [{ type: 'MindMap', id }],
    }),
    createMindMap: builder.mutation<ItemResponse<IMindMap>, FormData>({
      query: (body) => ({ url: '/mind-maps', method: 'POST', body }),
      invalidatesTags: [{ type: 'MindMap', id: 'LIST' }, { type: 'MindMap', id: 'PUBLIC' }],
    }),
    updateMindMap: builder.mutation<ItemResponse<IMindMap>, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/mind-maps/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'MindMap', id },
        { type: 'MindMap', id: 'LIST' },
        { type: 'MindMap', id: 'PUBLIC' },
      ],
    }),
    updateMindMapStatus: builder.mutation<ItemResponse<IMindMap>, { id: string } & PublishInput>({
      query: ({ id, ...body }) => ({ url: `/mind-maps/${id}/status`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'MindMap', id },
        { type: 'MindMap', id: 'LIST' },
        { type: 'MindMap', id: 'PUBLIC' },
      ],
    }),
    deleteMindMap: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({ url: `/mind-maps/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'MindMap', id: 'LIST' }, { type: 'MindMap', id: 'PUBLIC' }],
    }),
    bulkDeleteMindMaps: builder.mutation<{ success: boolean }, string[]>({
      query: (ids) => ({ url: '/mind-maps/bulk-delete', method: 'POST', body: { ids } }),
      invalidatesTags: [{ type: 'MindMap', id: 'LIST' }, { type: 'MindMap', id: 'PUBLIC' }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetMindMapsQuery,
  useGetMindMapBySlugQuery,
  useRequestMindMapAccessMutation,
  useGetAdminMindMapsQuery,
  useGetAdminMindMapQuery,
  useCreateMindMapMutation,
  useUpdateMindMapMutation,
  useUpdateMindMapStatusMutation,
  useDeleteMindMapMutation,
  useBulkDeleteMindMapsMutation,
} = mindMapApi;
