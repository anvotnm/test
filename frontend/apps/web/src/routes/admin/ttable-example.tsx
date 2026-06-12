import { createFileRoute } from '@tanstack/react-router'
import { ProcessConfig, TTable, TTableAction, TTableColumn } from '@/shared/components/TTable'
import { Edit, Eye, Trash2 } from 'lucide-react'

export const Route = createFileRoute('/admin/ttable-example')({
    component: TTableExample,
})

// Example data type
interface User {
    id: number
    name: string
    email: string
    status: string
    joinDate: string
    balance: number
    progress: number
}

// Example data
const sampleData: User[] = [
    {
        id: 1,
        name: 'John Doe',
        email: 'john.doe@example.com',
        status: 'active',
        joinDate: '2023-01-15',
        balance: 1234.56,
        progress: 75,
    },
    {
        id: 2,
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        status: 'pending',
        joinDate: '2023-02-20',
        balance: 2500.0,
        progress: 50,
    },
    {
        id: 3,
        name: 'Bob Johnson',
        email: 'bob.johnson@example.com',
        status: 'inactive',
        joinDate: '2023-03-10',
        balance: 500.25,
        progress: 25,
    },
    {
        id: 4,
        name: 'Alice Williams',
        email: 'alice.williams@example.com',
        status: 'error',
        joinDate: '2023-04-05',
        balance: 0.0,
        progress: 0,
    },
    {
        id: 5,
        name: 'Charlie Brown',
        email: 'charlie.brown@example.com',
        status: 'warning',
        joinDate: '2023-05-12',
        balance: 150.75,
        progress: 30,
    },
    {
        id: 6,
        name: 'Diana Prince',
        email: 'diana.prince@example.com',
        status: 'info',
        joinDate: '2023-06-18',
        balance: 3200.0,
        progress: 90,
    },
]

// Process configuration for status column
const statusConfig: ProcessConfig[] = [
    { value: 'active', label: 'Active', variant: 'success' },
    { value: 'pending', label: 'Pending', variant: 'warning' },
    { value: 'inactive', label: 'Inactive', variant: 'secondary' },
    { value: 'error', label: 'Error', variant: 'danger' },
    { value: 'warning', label: 'Warning', variant: 'warning' },
    { value: 'info', label: 'Info', variant: 'info' },
]

export function TTableExample() {
    // Define columns
    const columns: TTableColumn<User>[] = [
        {
            id: 'id',
            header: 'ID',
            accessorKey: 'id',
            type: 'number',
            sortable: true,
            size: 80,
        },
        {
            id: 'name',
            header: 'Name',
            accessorKey: 'name',
            type: 'text',
            sortable: true,
            size: 200,
        },
        {
            id: 'email',
            header: 'Email',
            accessorKey: 'email',
            type: 'text',
            sortable: true,
            size: 250,
        },
        {
            id: 'status',
            header: 'Status',
            accessorKey: 'status',
            type: 'process',
            processConfig: statusConfig,
            sortable: true,
            size: 120,
        },
        {
            id: 'joinDate',
            header: 'Join Date',
            accessorKey: 'joinDate',
            type: 'date',
            dateFormat: {
                format: 'MMM DD, YYYY',
            },
            sortable: true,
            size: 150,
        },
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
            sortable: true,
            size: 150,
        },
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
            // Custom cell renderer for progress with percentage
            cell: row => (
                <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${row.progress}%` }}></div>
                    </div>
                    <span className="text-sm">{row.progress}%</span>
                </div>
            ),
            sortable: true,
            size: 200,
        },
    ]

    // Define actions
    const actions: TTableAction<User>[] = [
        {
            label: 'View',
            icon: Eye,
            onClick: row => {
                console.log('View user:', row)
                alert(`Viewing user: ${row.name}`)
            },
        },
        {
            label: 'Edit',
            icon: Edit,
            onClick: row => {
                console.log('Edit user:', row)
                alert(`Editing user: ${row.name}`)
            },
            // Only show edit for active and pending users
            show: row => row.status !== 'inactive',
        },
        {
            label: 'Delete',
            icon: Trash2,
            onClick: row => {
                console.log('Delete user:', row)
                if (confirm(`Are you sure you want to delete ${row.name}?`)) {
                    alert(`Deleted user: ${row.name}`)
                }
            },
            variant: 'destructive',
        },
    ]

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-bold">TTable Example</h1>
                <p className="text-muted-foreground mt-2">
                    Demonstrates the usage of TTable with different column types and actions
                </p>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Basic Usage</h2>
                <TTable columns={columns} data={sampleData} actions={actions} />
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Without Actions</h2>
                <TTable columns={columns} data={sampleData} showActions={false} />
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Loading State</h2>
                <TTable columns={columns} data={[]} isLoading={true} />
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Empty State</h2>
                <TTable columns={columns} data={[]} emptyMessage="No users found" />
            </div>
        </div>
    )
}
