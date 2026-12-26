'use client';

import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Any } from '@/lib/api';

export interface Column {
  header: string;
  cell: (row: Any) => React.ReactNode;
  className?: string;
}

interface Props {
  columns: Column[];
  rows: Any[] | undefined;
  loading?: boolean;
  error?: boolean;
  empty?: string;
  /** text used by the search box; omit to hide search */
  searchText?: (row: Any) => string;
  toolbar?: React.ReactNode;
}

const PER_PAGE = 10;

export function DataTable({
  columns,
  rows = [],
  loading,
  error,
  empty = 'Nothing here yet.',
  searchText,
  toolbar,
}: Props) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const filtered =
    query && searchText
      ? rows.filter((r) => searchText(r).toLowerCase().includes(query.toLowerCase()))
      : rows;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * PER_PAGE, (current + 1) * PER_PAGE);

  return (
    <Card className="overflow-hidden">
      {(searchText || toolbar) && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          {searchText && (
            <div className="relative min-w-52 flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Search"
                aria-label="Search table"
                className="pl-9"
              />
            </div>
          )}
          {toolbar}
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((c) => (
              <TableHead key={c.header} className={c.className}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading &&
            Array.from({ length: 5 }, (_, i) => (
              <TableRow key={i}>
                {columns.map((c) => (
                  <TableCell key={c.header}>
                    <Skeleton className="h-5 w-full min-w-16" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          {!loading &&
            visible.map((row) => (
              <TableRow key={row.id ?? row.productId}>
                {columns.map((c) => (
                  <TableCell key={c.header} className={c.className}>
                    {c.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          {!loading && !visible.length && (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="py-12 text-center text-muted-foreground"
              >
                {error ? 'Could not load data. Please refresh.' : empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {filtered.length > PER_PAGE && (
        <div className="flex items-center justify-between border-t border-border p-3 text-sm text-muted-foreground">
          <span>
            Page {current + 1} of {pages} · {filtered.length} rows
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous page"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next page"
              disabled={current >= pages - 1}
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
