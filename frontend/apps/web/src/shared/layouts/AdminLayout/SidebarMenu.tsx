'use client'
import React, { useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import {
    ChevronDown,
    ClipboardIcon,
    FileTextIcon,
    FolderIcon,
    FolderPlusIcon,
    LayoutDashboardIcon,
    SettingsIcon,
} from 'lucide-react'
import { ScrollArea } from '@workspace/ui/components/ScrollArea'
import { cn } from '@workspace/ui/lib/utils'

interface MenuItem {
    title: string
    href: string
    icon?: React.ReactElement
    children?: MenuItem[]
}

interface MenuGroup {
    title?: string
    items: MenuItem[]
}

const menuGroups: MenuGroup[] = [
    {
        items: [
            {
                title: 'Tổng quan',
                href: '/admin/',
                icon: <LayoutDashboardIcon size={16} strokeWidth={1.5} />,
            },
            {
                title: 'Dự án của tôi',
                href: '/admin/my-projects',
                icon: <FolderIcon size={16} strokeWidth={1.5} />,
            },
            {
                title: 'Hồ sơ chờ khởi tạo',
                href: '/admin/pending-records',
                icon: <FolderPlusIcon size={16} strokeWidth={1.5} />,
            },
            {
                title: 'Quản lý vòng đời dự án - hồ sơ',
                href: '/admin/project-lifecycle',
                icon: <ClipboardIcon size={16} strokeWidth={1.5} />,
                children: [
                    {
                        title: 'Dự án',
                        href: '/admin/projects',
                    },
                    {
                        title: 'Hồ sơ',
                        href: '/admin/records',
                    },
                ],
            },
            {
                title: 'Quản lý Công việc & Tương tác',
                href: '/admin/tasks',
                icon: <LayoutDashboardIcon size={16} strokeWidth={1.5} />,
                children: [
                    {
                        title: 'Cấu hình Workflow',
                        href: '/admin/workflow',
                    },
                    {
                        title: 'Chỉ đạo và giao việc',
                        href: '/admin/assignments',
                    },
                ],
            },
            {
                title: 'Quản trị hệ thống',
                href: '/admin/system',
                icon: <SettingsIcon size={16} strokeWidth={1.5} />,
                children: [
                    {
                        title: 'Người dùng & Phân quyền',
                        href: '/admin/users',
                    },
                    {
                        title: 'Danh mục',
                        href: '/admin/categories',
                    },
                    {
                        title: 'Nhật ký hệ thống',
                        href: '/admin/logs',
                    },
                ],
            },
            {
                title: 'Example',
                href: '/admin/ttable-example',
                icon: <FileTextIcon size={16} strokeWidth={1.5} />,
                children: [
                    {
                        title: 'TTable Example',
                        href: '/admin/ttable-example',
                        icon: <FileTextIcon size={16} strokeWidth={1.5} />,
                    },
                ],
            },
        ],
    },
]

export function SidebarMenu() {
    return (
        <div className="relative h-full z-[1]">
            <div className="absolute z-[1] top-0 left-0 right-6 h-7 bg-gradient-to-b from-background to-transparent pointer-events-none"></div>
            <div className="absolute inset-0">
                <ScrollArea className="h-full -translate-x-px">
                    <div className="pb-24">
                        <div className="h-6" />
                        {menuGroups.map((group, groupIndex) => (
                            <div className="space-y-1 px-4" key={groupIndex}>
                                {group.items.map(item => (
                                    <MenuItem {...item} key={item.title} />
                                ))}
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </div>
        </div>
    )
}

function MenuItem({ title, href, icon, children }: MenuItem) {
    const router = useRouterState()
    const pathname = router.location.pathname
    const [isExpanded, setIsExpanded] = useState(true)

    // Check if current path or any child path is active
    const isActive = pathname === href
    const hasActiveChild = children?.some(child => pathname === child.href)

    const hasChildren = children && children.length > 0

    return (
        <div className="space-y-1">
            {/* Main menu item */}
            {hasChildren ? (
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className={cn(
                        'flex items-center gap-2 text-sm px-2 py-1.5 transition-colors w-full rounded-lg',
                        'text-foreground hover:bg-accent focus-visible:outline-none focus-visible:bg-accent cursor-pointer',
                        (isActive || hasActiveChild) && 'bg-accent',
                    )}
                >
                    {icon}
                    <span className="flex-1 text-left">{title}</span>
                    <ChevronDown
                        size={16}
                        strokeWidth={1.5}
                        className={cn('transition-transform duration-300 ease-in-out', isExpanded && 'rotate-180')}
                    />
                </button>
            ) : (
                <Link
                    to={href}
                    className={cn(
                        'flex items-center gap-2 text-sm px-2 py-1.5 transition-colors rounded-lg',
                        'text-foreground hover:bg-accent focus-visible:outline-none focus-visible:bg-accent',
                        isActive && '!bg-primary',
                    )}
                >
                    {icon}
                    <span>{title}</span>
                </Link>
            )}

            {/* Submenu items with animation */}
            {hasChildren && (
                <div
                    className={cn(
                        'relative pl-6 space-y-1 overflow-hidden transition-all duration-300 ease-linear',
                        isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0',
                    )}
                >
                    {/* Vertical connecting line */}
                    <div className="absolute left-4 top-0 bottom-0 w-px bg-[#E5E7EB]" />

                    {children.map(child => {
                        const isChildActive = pathname === child.href
                        return (
                            <Link
                                key={child.title}
                                to={child.href}
                                className={cn(
                                    'flex items-center gap-2 text-sm px-2 py-1.5 transition-colors rounded-lg relative',
                                    'text-foreground hover:bg-accent focus-visible:outline-none focus-visible:bg-primary',
                                    isChildActive && '!bg-primary',
                                )}
                            >
                                <span>{child.title}</span>
                            </Link>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
