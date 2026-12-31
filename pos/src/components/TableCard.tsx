import { type MouseEvent } from 'react';
import { Eye, Loader2, Printer, Users } from 'lucide-react';
import { cn } from '@ury/ui';
import { formatInvoiceTime } from '@ury/core';
import type { Table } from '../lib/table-api';
import { Badge } from '@ury/ui';
import { TableShapeIcon } from './TableShapeIcon';
import TableActionsMenu from './TableActionsMenu';
import { t } from '../i18n';

interface TableCardProps {
  table: Table;
  mergeGroupLabel?: string;
  className?: string;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onMerge: () => void;
  onUnmerge: () => void;
  onTransferTable?: () => void;
  onTransferCaptain?: () => void;
  showCaptainTransfer?: boolean;
  onNavigate: () => void;
  onPreview: (event: MouseEvent<HTMLButtonElement>) => void;
  onPrint: (event: MouseEvent<HTMLButtonElement>) => void;
  isPrinting: boolean;
}

const TableCard = ({
  table,
  mergeGroupLabel,
  className,
  menuOpen,
  onMenuOpenChange,
  onMerge,
  onUnmerge,
  onTransferTable,
  onTransferCaptain,
  showCaptainTransfer = false,
  onNavigate,
  onPreview,
  onPrint,
  isPrinting,
}: TableCardProps) => {
  const isOccupied = table.occupied === 1;

  return (
    <div
      role={isOccupied ? 'group' : 'button'}
      tabIndex={isOccupied ? -1 : 0}
      onClick={() => {
        if (!isOccupied) {
          onNavigate();
        }
      }}
      className={cn(
        'relative flex min-h-[9.5rem] flex-col rounded-lg border bg-white p-3 transition-[border-color,box-shadow] duration-100',
        isOccupied
          ? 'border-amber-400'
          : 'cursor-pointer border-gray-200 hover:border-blue-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        menuOpen ? 'z-20' : 'z-0',
        className
      )}
    >
      <div className="flex flex-1 flex-col">
        <div className="mb-3 flex items-start gap-2.5">
          <span
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg',
              isOccupied ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
            )}
          >
            <TableShapeIcon shape={table.table_shape || 'Rectangle'} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-bold leading-tight text-gray-900" title={mergeGroupLabel ?? table.name}>
              {table.name}
            </h3>
            <span
              className={cn(
                'mt-1 inline-flex items-center gap-1.5 text-xs font-semibold',
                isOccupied ? 'text-amber-700' : 'text-green-700'
              )}
            >
              <span className={cn('h-2 w-2 rounded-full', isOccupied ? 'bg-amber-500' : 'bg-green-500')} />
              {isOccupied ? t('tables.occupied') : t('tables.available')}
            </span>
          </div>
          <div className="-me-1.5 -mt-1.5">
            <TableActionsMenu
              table={table}
              isOpen={menuOpen}
              onOpenChange={onMenuOpenChange}
              onMerge={onMerge}
              onUnmerge={onUnmerge}
              onTransferTable={onTransferTable}
              onTransferCaptain={onTransferCaptain}
              showCaptainTransfer={showCaptainTransfer}
            />
          </div>
        </div>

        {mergeGroupLabel && mergeGroupLabel !== table.name && (
          <p className="mb-2 truncate text-xs font-medium text-primary-700" title={mergeGroupLabel}>
            {t('tables.merged_with_list', { tables: mergeGroupLabel })}
          </p>
        )}

        <div className="space-y-1.5 text-xs text-gray-600">
          <div className="flex items-center justify-between">
            <span>{t('tables.room')}</span>
            <span className="font-semibold text-gray-900">{table.restaurant_room}</span>
          </div>
          <div className="flex min-h-[1.25rem] items-center justify-between">
            <span>{t('tables.started_at')}</span>
            <span className="font-semibold text-gray-900">{isOccupied ? formatInvoiceTime(table.latest_invoice_time) : '—'}</span>
          </div>
          {typeof table.no_of_seats === 'number' && (
            <div className="flex items-center justify-between">
              <span>{t('tables.seats')}</span>
              <span className="flex items-center gap-1 font-semibold text-gray-900">
                <Users className="h-3 w-3" />
                {table.no_of_seats}
              </span>
            </div>
          )}
          {table.is_take_away === 1 && (
            <Badge variant="pending" className="mt-2">
              Take away
            </Badge>
          )}
        </div>
      </div>

      <div
        className={cn(
          'flex gap-2',
          isOccupied && 'mt-3 border-t border-gray-200 pt-3'
        )}
      >
        {isOccupied ? (
          <>
            <button
              onClick={onPreview}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gray-100 py-2.5 text-xs font-semibold text-gray-800 transition-colors hover:bg-gray-200"
            >
              <Eye className="h-3 w-3" />
              Preview
            </button>
            <button
              onClick={onPrint}
              disabled={isPrinting}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gray-100 py-2.5 text-xs font-semibold text-gray-800 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPrinting ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Printing...
                </>
              ) : (
                <>
                  <Printer className="h-3 w-3" />
                  Print
                </>
              )}
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default TableCard;
