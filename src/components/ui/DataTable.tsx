import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3, Download, Inbox } from 'lucide-react';
import { cn, exportCsv } from '@/lib/utils';
import { Button, SearchInput } from './primitives';
import { Dropdown } from './overlays';
import { EmptyState, Skeleton } from './feedback';

export interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  csvValue?: (row: T) => string | number;
  className?: string;
  headerClassName?: string;
  hiddenByDefault?: boolean;
  alwaysVisible?: boolean;
}

export interface DataTableProps<T extends { id: string }> {
  data: T[];
  columns: Column<T>[];
  searchKeys?: Array<keyof T | ((row: T) => string)>;
  searchPlaceholder?: string;
  pageSize?: number;
  selectable?: boolean;
  bulkActions?: (selected: T[], clear: () => void) => ReactNode;
  toolbar?: ReactNode;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  csvName?: string;
  loading?: boolean;
  hideSearch?: boolean;
  className?: string;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchKeys,
  searchPlaceholder = 'Search…',
  pageSize = 8,
  selectable,
  bulkActions,
  toolbar,
  onRowClick,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyAction,
  csvName,
  loading,
  hideSearch,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(
    new Set(columns.filter((column) => column.hiddenByDefault).map((column) => column.key)),
  );

  const visibleColumns = columns.filter((column) => !hidden.has(column.key));

  const filtered = useMemo(() => {
    let rows = data;
    const q = query.trim().toLowerCase();
    if (q) {
      rows = rows.filter((row) => {
        if (searchKeys?.length) {
          return searchKeys.some((key) => {
            const value = typeof key === 'function' ? key(row) : String((row as Record<string, unknown>)[key as string] ?? '');
            return value.toLowerCase().includes(q);
          });
        }
        return JSON.stringify(row).toLowerCase().includes(q);
      });
    }
    if (sort) {
      const column = columns.find((entry) => entry.key === sort.key);
      rows = [...rows].sort((a, b) => {
        const aValue = column?.sortValue ? column.sortValue(a) : String((a as Record<string, unknown>)[column?.key ?? ''] ?? '');
        const bValue = column?.sortValue ? column.sortValue(b) : String((b as Record<string, unknown>)[column?.key ?? ''] ?? '');
        const compare =
          typeof aValue === 'number' && typeof bValue === 'number'
            ? aValue - bValue
            : String(aValue).localeCompare(String(bValue), undefined, { numeric: true });
        return sort.dir === 'asc' ? compare : -compare;
      });
    }
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, query, sort, columns, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const selectedRows = data.filter((row) => selected.has(row.id));
  const allOnPageSelected = pageRows.length > 0 && pageRows.every((row) => selected.has(row.id));

  const toggleAllOnPage = () => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (allOnPageSelected) pageRows.forEach((row) => next.delete(row.id));
      else pageRows.forEach((row) => next.add(row.id));
      return next;
    });
  };

  const toggleRow = (id: string) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSort = (column: Column<T>) => {
    if (!column.sortable) return;
    setSort((previous) => {
      if (!previous || previous.key !== column.key) return { key: column.key, dir: 'asc' };
      if (previous.dir === 'asc') return { key: column.key, dir: 'desc' };
      return null;
    });
  };

  const handleExport = () => {
    if (!csvName) return;
    const rows = filtered.map((row) =>
      Object.fromEntries(
        columns.map((column) => [
          column.header,
          column.csvValue
            ? column.csvValue(row)
            : column.sortValue
              ? column.sortValue(row)
              : String((row as Record<string, unknown>)[column.key] ?? ''),
        ]),
      ),
    );
    exportCsv(csvName, rows);
  };

  const pageNumbers = getPageNumbers(safePage, totalPages);

  return (
    <div className={cn('overflow-hidden rounded-xl border border-line bg-surface shadow-card', className)}>
      <div className="flex flex-col gap-2 border-b border-line p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {!hideSearch && (
            <SearchInput
              value={query}
              onChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="w-full sm:max-w-[230px]"
            />
          )}
          {toolbar}
        </div>
        <div className="flex items-center justify-end gap-1.5">
          {csvName && (
            <Button variant="ghost" size="sm" leftIcon={<Download className="h-3.5 w-3.5" />} onClick={handleExport} disabled={!filtered.length}>
              Export
            </Button>
          )}
          <Dropdown
            width="w-44"
            closeOnContentClick={false}
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label="Toggle columns">
                <Columns3 className="h-3.5 w-3.5" />
              </Button>
            }
          >
            <p className="px-2 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">Columns</p>
            {columns.map((column) => (
              <label
                key={column.key}
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-fg hover:bg-fg/[0.05]"
              >
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 accent-brand"
                  checked={!hidden.has(column.key)}
                  disabled={column.alwaysVisible}
                  onChange={() =>
                    setHidden((previous) => {
                      const next = new Set(previous);
                      if (next.has(column.key)) next.delete(column.key);
                      else next.add(column.key);
                      return next;
                    })
                  }
                />
                {column.header}
              </label>
            ))}
          </Dropdown>
        </div>
      </div>

      {selectable && selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-brand/[0.06] px-3 py-2">
          <span className="text-xs font-medium text-brand">{selectedRows.length} selected</span>
          <div className="flex items-center gap-1.5">
            {bulkActions?.(selectedRows, () => setSelected(new Set()))}
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-bg/50">
              {selectable && (
                <th className="w-10 px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label="Select all rows on this page"
                    className="h-3.5 w-3.5 accent-brand"
                    checked={allOnPageSelected}
                    onChange={toggleAllOnPage}
                  />
                </th>
              )}
              {visibleColumns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={sort?.key === column.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cn('whitespace-nowrap px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted', column.headerClassName)}
                >
                  {column.sortable ? (
                    <button
                      onClick={() => handleSort(column)}
                      className={cn('inline-flex items-center gap-1 transition-colors hover:text-fg', sort?.key === column.key && 'text-fg')}
                    >
                      {column.header}
                      {sort?.key === column.key ? (
                        sort.dir === 'asc' ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : (
                          <ArrowDown className="h-3 w-3" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-50" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index}>
                  {selectable && (
                    <td className="px-3 py-3">
                      <Skeleton className="h-3.5 w-3.5" />
                    </td>
                  )}
                  {visibleColumns.map((column) => (
                    <td key={column.key} className="px-3 py-3">
                      <Skeleton className="h-3.5 w-full max-w-[160px]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : pageRows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0)}>
                  <EmptyState
                    icon={<Inbox className="h-5 w-5" />}
                    title={query ? 'No results found' : emptyTitle}
                    description={query ? 'Try adjusting your search or filters.' : emptyDescription}
                    action={
                      query ? (
                        <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                          Clear search
                        </Button>
                      ) : (
                        emptyAction
                      )
                    }
                  />
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr
                  key={row.id}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={() => onRowClick?.(row)}
                  onKeyDown={(event) => {
                    if (onRowClick && event.key === 'Enter') onRowClick(row);
                  }}
                  className={cn(
                    'transition-colors hover:bg-fg/[0.02]',
                    onRowClick && 'cursor-pointer focus-visible:bg-fg/[0.03]',
                    selected.has(row.id) && 'bg-brand/[0.03]',
                  )}
                >
                  {selectable && (
                    <td className="w-10 px-3 py-2.5" onClick={(event) => event.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label="Select row"
                        className="h-3.5 w-3.5 accent-brand"
                        checked={selected.has(row.id)}
                        onChange={() => toggleRow(row.id)}
                      />
                    </td>
                  )}
                  {visibleColumns.map((column) => (
                    <td key={column.key} className={cn('px-3 py-2.5 align-middle', column.className)}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-line px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-muted">
            Showing <span className="font-medium text-fg">{(safePage - 1) * pageSize + 1}</span>–
            <span className="font-medium text-fg">{Math.min(safePage * pageSize, filtered.length)}</span> of{' '}
            <span className="font-medium text-fg">{filtered.length}</span>
          </p>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="icon-sm" aria-label="Previous page" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            {pageNumbers.map((pageNumber, index) =>
              pageNumber === '…' ? (
                <span key={`ellipsis-${index}`} className="px-1 text-[11px] text-faint">
                  …
                </span>
              ) : (
                <button
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                  aria-current={safePage === pageNumber ? 'page' : undefined}
                  className={cn(
                    'h-8 min-w-8 rounded-lg px-2 text-[11px] font-medium transition-colors',
                    safePage === pageNumber ? 'bg-brand/10 text-brand' : 'text-muted hover:bg-fg/5 hover:text-fg',
                  )}
                >
                  {pageNumber}
                </button>
              ),
            )}
            <Button variant="ghost" size="icon-sm" aria-label="Next page" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function getPageNumbers(current: number, total: number): Array<number | '…'> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: Array<number | '…'> = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push('…');
    result.push(page);
  });
  return result;
}
