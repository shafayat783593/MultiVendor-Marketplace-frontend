import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch, getApiErrorMessage } from '@/lib/apiClient';

// biome-ignore lint/suspicious/noExplicitAny: API payloads are validated by the server
export type Any = any;

export interface Page {
  data: Any[];
  meta?: { total?: number; totalPages: number };
}

/** Contact details an admin saves in Settings; empty means hidden. */
export interface SiteSettings {
  supportEmail: string;
  supportPhone: string;
  address: string;
}

/** Every endpoint answers { success, data }. This returns `data`. */
export const get = async <T = Any>(
  path: string,
  query?: Record<string, string | number | undefined>,
) => (await apiFetch<{ data: T }>(`/api/v1${path}`, { query })).data;

export function useData<T = Any>(
  path: string,
  query?: Record<string, string | number | undefined>,
  enabled = true,
) {
  return useQuery({ queryKey: [path, query ?? {}], queryFn: () => get<T>(path, query), enabled });
}

export interface Change {
  path: string;
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: object;
  success?: string;
}

/** Writes, then refreshes every list on screen. */
export function useChange(onDone?: (data: Any, change: Change) => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ path, method = 'POST', body = {} }: Change) =>
      (await apiFetch<{ data?: Any }>(`/api/v1${path}`, { method, body })).data,
    onSuccess: async (data, change) => {
      if (change.success) toast.success(change.success);
      await client.invalidateQueries();
      onDone?.(data, change);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

/** Non-empty values of a submitted form. */
export const formValues = (form: HTMLFormElement) =>
  Object.fromEntries([...new FormData(form)].filter(([, v]) => v !== '')) as Record<string, string>;
