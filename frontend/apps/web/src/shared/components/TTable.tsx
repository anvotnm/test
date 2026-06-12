'use client'

import React from 'react'
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    RowData,
    SortingState,
    useReactTable,
} from '@tanstack/react-table'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/Table'
import { Button } from '@workspace/ui/components/Button'
import { Spinner } from '@workspace/ui/components/Spinner'
import { cn } from '@workspace/ui/lib/utils'
import { ArrowDownIcon, ArrowUpIcon, FileSearch, MoreVertical } from 'lucide-react'
import dayjs from 'dayjs'
import { Menu, MenuItem, MenuPopover, MenuTrigger } from '@workspace/ui/components/Menu'
import { Badge } from '@workspace/ui/components/Badge'

declare module '@tanstack/react-table' {
    interface ColumnMeta<TData extends RowData, TValue> {
        className?: string
    }
}

/**
 * Column type definitions for TTable
 */
export type TTableColumnType = 'text' | 'number' | 'date' | 'process' | 'custom'

/**
 * Process/Status configuration
 */
export interface ProcessConfig {
    value: string
    label: string
    variant?: 'default' | 'secondary' | 'destructive' | 'danger' | 'success' | 'warning' | 'info' | 'outline'
}

/**
 * Number format configuration
 */
export interface NumberFormatConfig {
    style?: 'decimal' | 'currency' | 'percent'
    currency?: string
    minimumFractionDigits?: number
    maximumFractionDigits?: number
}

/**
 * Date format configuration using dayjs
 */
export interface DateFormatConfig {
    format?: string // dayjs format string, default: 'YYYY-MM-DD'
    invalidDateText?: string
}

/**
 * Action definition for row actions
 */
export interface TTableAction<TData> {
    label: string
    icon?: React.ComponentType<{ className?: string }>
    onClick: (row: TData) => void
    variant?: 'default' | 'destructive'
    show?: (row: TData) => boolean
}

/**
 * Column definition for TTable
 */
export interface TTableColumn<TData> {
    id: string
    header: string
    accessorKey?: keyof TData
    type?: TTableColumnType
    sortable?: boolean
    className?: string

    // Type-specific configurations
    numberFormat?: NumberFormatConfig
    dateFormat?: DateFormatConfig
    processConfig?: ProcessConfig[]

    // Custom render function
    cell?: (row: TData) => React.ReactNode

    // Column size
    size?: number
}

/**
 * Props for TTable component
 */
export interface TTableProps<TData extends Record<string, any>> {
    /**
     * Column definitions
     */
    columns: TTableColumn<TData>[]

    /**
     * Data to display
     */
    data: TData[]

    /**
     * Actions to display in action column
     */
    actions?: TTableAction<TData>[]

    /**
     * Whether to show actions column
     */
    showActions?: boolean

    /**
     * Loading state
     */
    isLoading?: boolean

    /**
     * Empty state message
     */
    emptyMessage?: string

    /**
     * Container class name for styling
     */
    containerClassName?: string

    /**
     * Enable sorting
     */
    enableSorting?: boolean

    /**
     * Custom empty state component
     */
    emptyState?: React.ReactNode
}

/**
 * Format number based on configuration
 */
function formatNumber(value: number, config?: NumberFormatConfig): string {
    if (value === null || value === undefined || isNaN(value)) return '-'

    const { style = 'decimal', currency = 'USD', minimumFractionDigits = 0, maximumFractionDigits = 2 } = config || {}

    return new Intl.NumberFormat('en-US', {
        style,
        currency: style === 'currency' ? currency : undefined,
        minimumFractionDigits,
        maximumFractionDigits,
    }).format(value)
}

/**
 * Format date based on configuration using dayjs
 */
function formatDate(value: any, config?: DateFormatConfig): string {
    const { format = 'YYYY-MM-DD', invalidDateText = '-' } = config || {}

    if (!value) return invalidDateText

    const date = dayjs(value)
    return date.isValid() ? date.format(format) : invalidDateText
}

/**
 * Render process/status badge
 */
function renderProcess(value: string, config?: ProcessConfig[]): React.ReactNode {
    if (!value || !config) return value

    const processItem = config.find(item => item.value === value)

    if (!processItem) return value

    return <Badge variant={processItem.variant || 'default'}>{processItem.label}</Badge>
}

/**
 * Create cell renderer based on column type
 */
function createCellRenderer<TData>(column: TTableColumn<TData>) {
    return (row: TData) => {
        // Use custom cell renderer if provided
        if (column.cell) {
            return column.cell(row)
        }

        // Get value from row
        const value = column.accessorKey ? row[column.accessorKey] : null

        // Handle different column types
        switch (column.type) {
            case 'number':
                return formatNumber(value as number, column.numberFormat)

            case 'date':
                return formatDate(value, column.dateFormat)

            case 'process':
                return renderProcess(value as string, column.processConfig)

            case 'text':
            default:
                return value !== null && value !== undefined ? String(value) : '-'
        }
    }
}

/**
 * TTable - Reusable table component with dynamic column types and actions
 */
export function TTable<TData extends Record<string, any>>({
    columns,
    data,
    actions = [],
    showActions = true,
    isLoading = false,
    emptyMessage = 'No data available',
    containerClassName,
    enableSorting = true,
    emptyState,
}: TTableProps<TData>) {
    const [sorting, setSorting] = React.useState<SortingState>([])

    // Convert TTableColumn to TanStack Table ColumnDef
    const tableColumns = React.useMemo<ColumnDef<TData>[]>(() => {
        const cols: ColumnDef<TData>[] = columns.map(col => ({
            id: col.id,
            accessorKey: col.accessorKey as string,
            header: col.header,
            cell: info => createCellRenderer(col)(info.row.original),
            enableSorting: col.sortable !== false && enableSorting,
            size: col.size || 180,
            meta: {
                className: col.className,
            },
        }))

        // Add actions column if actions are provided
        if (showActions && actions.length > 0) {
            cols.push({
                id: 'actions',
                header: 'Actions',
                cell: info => <ActionsCell row={info.row.original} actions={actions} />,
                enableSorting: false,
                size: 80,
                meta: {
                    className: 'text-right',
                },
            })
        }

        return cols
    }, [columns, actions, showActions, enableSorting])

    const table = useReactTable({
        data,
        columns: tableColumns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onSortingChange: setSorting,
        state: {
            sorting,
        },
    })

    return (
        <Table containerClassName={cn('relative min-h-[280px]', containerClassName)}>
            <TableHeader>
                {table.getHeaderGroups().map(headerGroup => (
                    <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map(header => (
                            <TableHead
                                key={header.id}
                                style={{
                                    minWidth: header.column.columnDef.size,
                                    maxWidth: header.column.columnDef.size,
                                }}
                                className={cn(header.column.columnDef.meta?.className)}
                            >
                                {header.isPlaceholder ? null : (
                                    <div
                                        className={cn(
                                            'flex items-center gap-1',
                                            header.column.getCanSort() ? 'cursor-pointer select-none' : '',
                                        )}
                                        onClick={header.column.getToggleSortingHandler()}
                                    >
                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                        {header.column.getCanSort() && (
                                            <div className="inline-block">
                                                {{
                                                    asc: <ArrowUpIcon className="size-4" />,
                                                    desc: <ArrowDownIcon className="size-4" />,
                                                }[header.column.getIsSorted() as string] ?? (
                                                    <ArrowUpIcon className="size-4 opacity-0" />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </TableHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>
            <TableBody>
                {isLoading ? (
                    <tr className="h-20">
                        <td
                            colSpan={tableColumns.length}
                            className="absolute inset-0 top-10 flex items-center justify-center"
                        >
                            <Spinner className="text-primary-foreground size-6" />
                        </td>
                    </tr>
                ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map(row => (
                        <TableRow key={row.id}>
                            {row.getVisibleCells().map(cell => (
                                <TableCell
                                    key={cell.id}
                                    style={{
                                        minWidth: cell.column.columnDef.size,
                                        maxWidth: cell.column.columnDef.size,
                                    }}
                                    className={cn(cell.column.columnDef.meta?.className)}
                                >
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))
                ) : (
                    <tr className="h-20">
                        <td
                            colSpan={tableColumns.length}
                            className="absolute inset-0 top-10 flex items-center justify-center"
                        >
                            {emptyState || <EmptyState message={emptyMessage} />}
                        </td>
                    </tr>
                )}
            </TableBody>
        </Table>
    )
}

/**
 * Actions cell component with dropdown menu
 */
function ActionsCell<TData>({ row, actions }: { row: TData; actions: TTableAction<TData>[] }) {
    const visibleActions = actions.filter(action => (action.show ? action.show(row) : true))

    if (visibleActions.length === 0) return null

    return (
        <div className="flex justify-end">
            <MenuTrigger>
                <Button variant="ghost" size="iconSm">
                    <MoreVertical className="size-4" />
                </Button>
                <MenuPopover>
                    <Menu>
                        {visibleActions.map((action, index) => (
                            <MenuItem
                                key={index}
                                onAction={() => action.onClick(row)}
                                className={cn(action.variant === 'destructive' && 'text-destructive')}
                            >
                                {action.icon && <action.icon className="size-4 mr-2" />}
                                {action.label}
                            </MenuItem>
                        ))}
                    </Menu>
                </MenuPopover>
            </MenuTrigger>
        </div>
    )
}

/**
 * Empty state component
 */
function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center gap-2">
            <div className="bg-background-tertiary rounded-lg p-3">
                <FileSearch className="size-6" />
            </div>
            <div className="flex flex-col items-center gap-1">
                <span className="text-foreground font-semibold text-base">{message}</span>
                <span className="text-muted-foreground text-sm">Try adjusting your filters or search criteria</span>
            </div>
        </div>
    )
}

export default TTable
