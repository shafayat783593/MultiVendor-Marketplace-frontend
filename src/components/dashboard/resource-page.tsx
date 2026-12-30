'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { apiFetch, getApiErrorMessage } from '@/lib/apiClient';

// biome-ignore lint/suspicious/noExplicitAny: rows differ per resource
export type Row = any;
export interface Field {
  name: string;
  label: string;
  type?: string;
  options?: string[];
  from?: string;
  optional?: boolean;
}
export interface Action {
  label: string;
  show?: (r: Row) => boolean;
  path: (r: Row) => string;
  body: (r: Row) => object;
  method?: 'PATCH' | 'POST';
}
interface Props {
  title: string;
  endpoint: string;
  columns: [string, (r: Row) => React.ReactNode][];
  actions?: Action[];
  edit?: {
    path: (r: Row) => string;
    fields: Field[];
    map?: (v: Record<string, string>, r: Row) => object;
  };
  create?: {
    label: string;
    path: string;
    fields: Field[];
    map?: (v: Record<string, string>) => object;
  };
}

const box = 'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm';
const btn =
  'rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50';

function ImageField({ value }: { value?: string }) {
  const [file, setFile] = useState<{ url: string; publicId: string }>();
  const pick = async (list: FileList | null) => {
    if (!list?.[0]) return;
    const body = new FormData();
    body.append('files', list[0]);
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? ''}/api/v1/uploads?folder=products`,
      { method: 'POST', body, credentials: 'include' }
    );
    const json = await res.json().catch(() => null);
    if (res.ok) setFile(json.data[0]);
    else toast.error(json?.message ?? 'Upload failed');
  };
  return (
    <label className="space-y-1 text-sm">
      <span>Product image</span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className={box}
        onChange={(e) => pick(e.target.files)}
      />
      {(file?.url ?? value) && (
        <img src={file?.url ?? value} alt="" className="size-16 rounded-lg object-cover" />
      )}
      {file && (
        <>
          <input type="hidden" name="imageUrl" value={file.url} />
          <input type="hidden" name="imagePublicId" value={file.publicId} />
        </>
      )}
    </label>
  );
}

function Input({ field: f, value }: { field: Field; value?: string }) {
  const { data } = useQuery({
    queryKey: ['options', f.from],
    queryFn: () => apiFetch<Row>(f.from as string, { query: { limit: 100 } }),
    enabled: Boolean(f.from),
  });
  const options: [string, string][] = f.from
    ? (data?.data?.data ?? []).map((o: Row) => [
        o.id,
        o.name ?? o.businessName ?? o.order?.orderNumber,
      ])
    : (f.options ?? []).map((o) => [o, o]);
  if (f.type === 'image') return <ImageField value={value} />;
  return (
    <label className="space-y-1 text-sm">
      <span>{f.label}</span>
      {f.from || f.options ? (
        <select
          key={options.length}
          defaultValue={value}
          name={f.name}
          required={!f.optional}
          className={box}
        >
          <option value="">Choose one</option>
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      ) : (
        <input
          defaultValue={value}
          name={f.name}
          type={f.type ?? 'text'}
          required={!f.optional}
          className={box}
        />
      )}
    </label>
  );
}

export function ResourcePage({ title, endpoint, columns, actions = [], create, edit }: Props) {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row>(null);
  const [search, setSearch] = useState('');
  const list = useQuery({
    queryKey: [endpoint, page],
    queryFn: () => apiFetch<Row>(endpoint, { query: { page, limit: 20 } }),
  });
  const save = useMutation({
    mutationFn: (v: { path: string; body: object; method?: 'PATCH' | 'POST' }) =>
      apiFetch(v.path, { method: v.method ?? 'PATCH', body: v.body }),
    onSuccess: () => {
      toast.success('Saved');
      setOpen(false);
      setEditing(null);
      client.invalidateQueries();
    },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });
  const rows: Row[] = (list.data?.data?.data ?? []).filter((r: Row) =>
    JSON.stringify(r).toLowerCase().includes(search.toLowerCase())
  );
  const pages: number = list.data?.data?.meta?.totalPages ?? 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {create && (
          <button type="button" className={btn} onClick={() => setOpen(!open)}>
            {open ? 'Close' : create.label}
          </button>
        )}
      </div>
      {create && open && (
        <form
          className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = Object.fromEntries(
              [...new FormData(e.currentTarget)].filter(([, x]) => x !== '')
            ) as Record<string, string>;
            save.mutate({
              path: create.path,
              method: 'POST',
              body: create.map ? create.map(v) : v,
            });
          }}
        >
          {create.fields.map((f) => (
            <Input key={f.name} field={f} />
          ))}
          <button
            type="submit"
            disabled={save.isPending}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground sm:col-span-2"
          >
            {create.label}
          </button>
        </form>
      )}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search this page"
        aria-label="Search this page"
        className={box}
      />
      {edit && editing && (
        <form
          key={editing.id}
          className="grid gap-3 rounded-xl border border-primary bg-card p-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = Object.fromEntries(
              [...new FormData(e.currentTarget)].filter(([, x]) => x !== '')
            ) as Record<string, string>;
            save.mutate({ path: edit.path(editing), body: edit.map ? edit.map(v, editing) : v });
          }}
        >
          {edit.fields.map((f) => (
            <Input key={f.name} field={f} value={String(editing[f.name] ?? '')} />
          ))}
          <button type="submit" className={btn}>
            Save changes
          </button>
          <button type="button" className={btn} onClick={() => setEditing(null)}>
            Cancel
          </button>
        </form>
      )}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted text-muted-foreground">
            <tr>
              {columns.map(([h]) => (
                <th key={h} className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
              {(actions.length > 0 || edit) && <th className="px-4 py-3 font-medium">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border last:border-0">
                {columns.map(([h, get]) => (
                  <td key={h} className="px-4 py-3">
                    {get(r)}
                  </td>
                ))}
                {(actions.length > 0 || edit) && (
                  <td className="flex gap-2 px-4 py-3">
                    {edit && (
                      <button type="button" className={btn} onClick={() => setEditing(r)}>
                        Edit
                      </button>
                    )}
                    {actions
                      .filter((a) => a.show?.(r) ?? true)
                      .map((a) => (
                        <button
                          type="button"
                          key={a.label}
                          className={btn}
                          disabled={save.isPending}
                          onClick={() =>
                            save.mutate({ path: a.path(r), body: a.body(r), method: a.method })
                          }
                        >
                          {a.label}
                        </button>
                      ))}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-6 text-sm text-muted-foreground">
            {list.isLoading
              ? 'Loading…'
              : list.error
                ? getApiErrorMessage(list.error)
                : 'Nothing here yet.'}
          </p>
        )}
      </div>
      {pages > 1 && (
        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            className={btn}
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          Page {page} of {pages}
          <button
            type="button"
            className={btn}
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
