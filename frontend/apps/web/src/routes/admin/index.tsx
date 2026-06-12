import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/')({
    component: AdminDashboard,
})

function AdminDashboard() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground mt-2">Welcome to the admin dashboard</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <DashboardCard title="Total Users" value="1,234" description="+12% from last month" />
                <DashboardCard title="Total Orders" value="456" description="+8% from last month" />
                <DashboardCard title="Revenue" value="$12,345" description="+15% from last month" />
                <DashboardCard title="Active Products" value="89" description="+3% from last month" />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border bg-card p-6">
                    <h3 className="font-semibold mb-2">Recent Activity</h3>
                    <p className="text-sm text-muted-foreground">Latest updates and activities</p>
                </div>
                <div className="rounded-lg border bg-card p-6">
                    <h3 className="font-semibold mb-2">Quick Actions</h3>
                    <p className="text-sm text-muted-foreground">Common administrative tasks</p>
                </div>
            </div>
        </div>
    )
}

function DashboardCard({ title, value, description }: { title: string; value: string; description: string }) {
    return (
        <div className="rounded-lg border bg-card p-6">
            <div className="text-sm font-medium text-muted-foreground">{title}</div>
            <div className="text-2xl font-bold mt-2">{value}</div>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
        </div>
    )
}
