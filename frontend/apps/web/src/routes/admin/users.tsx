import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/users')({
    component: AdminUsers,
})

function AdminUsers() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Users</h1>
                <p className="text-muted-foreground mt-2">Manage users and their permissions</p>
            </div>
            <div className="rounded-lg border bg-card p-6">
                <p className="text-sm text-muted-foreground">User management interface will be displayed here</p>
            </div>
        </div>
    )
}
