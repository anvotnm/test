'use client'

import { SidebarHeader } from '@/shared/layouts/AdminLayout/SidebarHeader'
import { SidebarMenu } from '@/shared/layouts/AdminLayout/SidebarMenu'
import React from 'react'
import { HamburgerMenu } from '@/shared/layouts/AdminLayout/HamburgerMenu'
import { HeaderActions } from '@/shared/layouts/AdminLayout/HeaderActions'
import { useIsMobile } from '@workspace/ui/hooks/use-mobile'

export function AdminLayout({ children }: { children: React.ReactNode }) {
    const isMobile = useIsMobile({ breakpoint: 1024 })

    return (
        <>
            <div className="container w-full max-w-[1400px] mx-auto">
                {/* header  */}
                <div className="fixed h-16 max-w-[1400px] w-full z-20">
                    {/* desktop header  */}
                    {!isMobile && (
                        <div className="max-lg:hidden grid grid-cols-[260px_1fr] h-full">
                            <div className="border-l h-full">
                                <SidebarHeader />
                            </div>
                            <div className="flex items-center border-x px-10">
                                <div className="flex-1" />
                                <HeaderActions />
                            </div>
                        </div>
                    )}

                    {/* mobile header  */}
                    {isMobile && (
                        <div className="lg:hidden h-full flex items-center gap-4 pr-5 pl-3">
                            <HamburgerMenu />
                            <div className="flex-1" />
                            <HeaderActions />
                        </div>
                    )}
                </div>
                {/* header background */}
                <div className="fixed h-16 left-0 w-full border-b z-[19] bg-background"></div>

                {/* content layout */}
                <div className="min-h-screen grid lg:grid-cols-[260px_1fr]">
                    <div className="h-full max-lg:hidden">
                        <div className="w-[260px] h-full fixed border-l pt-16">
                            <SidebarMenu />
                        </div>
                    </div>

                    {/* main content */}
                    <div className="h-full pt-16 lg:border-x bg-background-secondary/80">
                        <div className="p-6 lg:p-10">{children}</div>
                    </div>
                </div>
            </div>
        </>
    )
}
