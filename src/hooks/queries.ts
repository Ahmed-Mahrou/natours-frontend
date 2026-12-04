import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getList, getOne, toApiError } from '../lib/api';
import type { Review, Tour, User } from '../lib/types';

// 100 requests/hour on the API: cache aggressively, never refetch on focus/mount.
export const STALE = 10 * 60 * 1000;

export const useTours = (params: Record<string, unknown> = {}) =>
  useQuery({ queryKey: ['tours', params], queryFn: () => getList<Tour>('/tours', params), staleTime: STALE });

export const useTour = (id?: string) =>
  useQuery({ queryKey: ['tour', id], queryFn: () => getOne<Tour>(`/tours/${id}`), enabled: !!id, staleTime: STALE });

export const useTourReviews = (id?: string, enabled = true) =>
  useQuery({
    queryKey: ['tour-reviews', id],
    queryFn: () => getList<Review>(`/tours/${id}/reviews`),
    enabled: !!id && enabled,
    staleTime: STALE,
  });

export const useUsers = (enabled = true) =>
  useQuery({ queryKey: ['users'], queryFn: () => getList<User>('/users'), enabled, staleTime: STALE });

export const useReviews = (enabled = true) =>
  useQuery({ queryKey: ['reviews'], queryFn: () => getList<Review>('/reviews'), enabled, staleTime: STALE });

type TourInput = Partial<Omit<Tour, '_id' | 'id'>>;

export function useTourMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['tours'] });
    qc.invalidateQueries({ queryKey: ['tour'] });
  };
  const wrap = async <T,>(p: Promise<T>) => {
    try {
      return await p;
    } catch (e) {
      throw toApiError(e);
    }
  };
  return {
    create: useMutation({ mutationFn: (v: TourInput) => wrap(api.post('/tours', v)), onSuccess: invalidate }),
    update: useMutation({
      // PATCH /tours/:id runs multer, so it must be multipart/form-data.
      mutationFn: ({ id, body }: { id: string; body: FormData }) => wrap(api.patch(`/tours/${id}`, body)),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: (id: string) => wrap(api.delete(`/tours/${id}`)), onSuccess: invalidate }),
  };
}
