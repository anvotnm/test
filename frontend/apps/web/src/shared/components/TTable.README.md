# TTable Component

A reusable, flexible table component for the frontend web application with support for dynamic column types and actions.

## Features

- **Dynamic Column Types**: Support for text, number, date, and process/status columns
- **Number Formatting**: Currency, percentage, and decimal formatting with Intl.NumberFormat
- **Date Formatting**: Flexible date formatting using dayjs
- **Process/Status Badges**: Display status indicators with customizable variants
- **Dynamic Actions**: Configurable row actions with dropdown menu
- **Sorting**: Built-in column sorting functionality
- **Loading States**: Built-in loading spinner
- **Empty States**: Customizable empty state message and component
- **Custom Cell Renderers**: Support for custom cell rendering functions

## Installation

The TTable component is located in `apps/web/src/shared/components/TTable.tsx` and requires the following dependencies:

- `@tanstack/react-table` - For table functionality
- `dayjs` - For date formatting
- `@workspace/ui` components (Table, Badge, Button, Menu, Spinner)

## Basic Usage

```tsx
import { TTable, TTableColumn, TTableAction } from '@/shared/components/TTable'

interface User {
    id: number
    name: string
    email: string
    status: string
    balance: number
}

const columns: TTableColumn<User>[] = [
    {
        id: 'name',
        header: 'Name',
        accessorKey: 'name',
        type: 'text',
        sortable: true,
    },
    {
        id: 'email',
        header: 'Email',
        accessorKey: 'email',
        type: 'text',
    },
    {
        id: 'balance',
        header: 'Balance',
        accessorKey: 'balance',
        type: 'number',
        numberFormat: {
            style: 'currency',
            currency: 'USD',
        },
    },
]

const actions: TTableAction<User>[] = [
    {
        label: 'Edit',
        onClick: (row) => console.log('Edit', row),
    },
    {
        label: 'Delete',
        onClick: (row) => console.log('Delete', row),
        variant: 'destructive',
    },
]

const data: User[] = [/* your data */]

function MyComponent() {
    return <TTable columns={columns} data={data} actions={actions} />
}
```

## Column Types

### Text Column

```tsx
{
    id: 'name',
    header: 'Name',
    accessorKey: 'name',
    type: 'text',
    sortable: true,
}
```

### Number Column

```tsx
// Currency
{
    id: 'balance',
    header: 'Balance',
    accessorKey: 'balance',
    type: 'number',
    numberFormat: {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    },
}

// Percentage
{
    id: 'progress',
    header: 'Progress',
    accessorKey: 'progress',
    type: 'number',
    numberFormat: {
        style: 'percent',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    },
}
```

### Date Column

```tsx
{
    id: 'createdAt',
    header: 'Created At',
    accessorKey: 'createdAt',
    type: 'date',
    dateFormat: {
        format: 'MMM DD, YYYY',  // dayjs format string
        invalidDateText: 'N/A',
    },
}
```

Common date formats:
- `'YYYY-MM-DD'` - 2023-01-15
- `'MMM DD, YYYY'` - Jan 15, 2023
- `'DD/MM/YYYY'` - 15/01/2023
- `'YYYY-MM-DD HH:mm:ss'` - 2023-01-15 14:30:00

### Process/Status Column

```tsx
const statusConfig: ProcessConfig[] = [
    { value: 'active', label: 'Active', variant: 'default' },
    { value: 'pending', label: 'Pending', variant: 'outline' },
    { value: 'inactive', label: 'Inactive', variant: 'secondary' },
]

{
    id: 'status',
    header: 'Status',
    accessorKey: 'status',
    type: 'process',
    processConfig: statusConfig,
}
```

Badge variants: `'default' | 'secondary' | 'destructive' | 'outline'`

### Custom Column

```tsx
{
    id: 'custom',
    header: 'Custom',
    type: 'custom',
    cell: (row) => (
        <div className="flex items-center gap-2">
            <img src={row.avatar} alt={row.name} />
            <span>{row.name}</span>
        </div>
    ),
}
```

## Actions

### Basic Actions

```tsx
const actions: TTableAction<User>[] = [
    {
        label: 'View',
        icon: Eye,
        onClick: (row) => console.log('View', row),
    },
    {
        label: 'Edit',
        icon: Edit,
        onClick: (row) => console.log('Edit', row),
    },
    {
        label: 'Delete',
        icon: Trash2,
        onClick: (row) => console.log('Delete', row),
        variant: 'destructive',
    },
]
```

### Conditional Actions

```tsx
const actions: TTableAction<User>[] = [
    {
        label: 'Activate',
        onClick: (row) => activateUser(row),
        show: (row) => row.status === 'inactive',
    },
    {
        label: 'Deactivate',
        onClick: (row) => deactivateUser(row),
        show: (row) => row.status === 'active',
    },
]
```

## Props

### TTableProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `columns` | `TTableColumn<TData>[]` | - | **Required.** Column definitions |
| `data` | `TData[]` | - | **Required.** Data to display |
| `actions` | `TTableAction<TData>[]` | `[]` | Row actions |
| `showActions` | `boolean` | `true` | Whether to show actions column |
| `isLoading` | `boolean` | `false` | Loading state |
| `emptyMessage` | `string` | `'No data available'` | Empty state message |
| `containerClassName` | `string` | - | Container class name |
| `enableSorting` | `boolean` | `true` | Enable sorting |
| `emptyState` | `React.ReactNode` | - | Custom empty state component |

### TTableColumn

| Property | Type | Description |
|----------|------|-------------|
| `id` | `string` | **Required.** Unique column identifier |
| `header` | `string` | **Required.** Column header text |
| `accessorKey` | `keyof TData` | Key to access data from row object |
| `type` | `TTableColumnType` | Column type: `'text' \| 'number' \| 'date' \| 'process' \| 'custom'` |
| `sortable` | `boolean` | Enable sorting for this column |
| `className` | `string` | CSS class name for column cells |
| `size` | `number` | Column width in pixels |
| `numberFormat` | `NumberFormatConfig` | Number formatting configuration |
| `dateFormat` | `DateFormatConfig` | Date formatting configuration |
| `processConfig` | `ProcessConfig[]` | Process/status badge configuration |
| `cell` | `(row: TData) => React.ReactNode` | Custom cell renderer function |

### TTableAction

| Property | Type | Description |
|----------|------|-------------|
| `label` | `string` | **Required.** Action label text |
| `onClick` | `(row: TData) => void` | **Required.** Action click handler |
| `icon` | `React.ComponentType` | Icon component |
| `variant` | `'default' \| 'destructive'` | Action variant |
| `show` | `(row: TData) => boolean` | Conditional rendering function |

## Examples

### Simple Text Table

```tsx
<TTable
    columns={[
        { id: 'id', header: 'ID', accessorKey: 'id', type: 'text' },
        { id: 'name', header: 'Name', accessorKey: 'name', type: 'text' },
    ]}
    data={users}
    showActions={false}
/>
```

### Table with Loading State

```tsx
const { data, isLoading } = useQuery(['users'], fetchUsers)

<TTable
    columns={columns}
    data={data || []}
    isLoading={isLoading}
/>
```

### Table with Custom Empty State

```tsx
<TTable
    columns={columns}
    data={[]}
    emptyState={
        <div>
            <h3>No users yet</h3>
            <Button onClick={addUser}>Add User</Button>
        </div>
    }
/>
```

### Full-Featured Example

See the complete example at `/admin/ttable-example` or check the source code at `apps/web/src/routes/admin/ttable-example.tsx`.

## Accessibility

The TTable component uses React Aria Components for accessibility, including:
- Keyboard navigation
- Screen reader support
- ARIA labels and roles
- Focus management

## Performance Considerations

- The component uses `React.useMemo` to optimize column definitions
- Sorting is handled by TanStack Table for efficient updates
- Consider pagination for large datasets (to be implemented in future versions)

## Future Enhancements

- Pagination support
- Column filtering
- Column resizing
- Column visibility toggle
- Export functionality
- Bulk actions
- Row selection

## License

This component is part of the frontend project.
