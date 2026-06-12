import { Logo } from '@/shared/components/Logo'
import { Button } from '@workspace/ui/components/Button'
import { DialogContent, DialogOverlay, DialogTrigger } from '@workspace/ui/components/Dialog'
import { MenuIcon } from 'lucide-react'
import { useRouterState } from '@tanstack/react-router'
import React from 'react'
import { SidebarMenu } from '@/shared/layouts/AdminLayout/SidebarMenu'

export function HamburgerMenu() {
    const [isOpen, setIsOpen] = React.useState(false)
    const router = useRouterState()
    const pathname = router.location.pathname

    React.useEffect(() => {
        setIsOpen(false)
    }, [pathname])

    return (
        <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
            <Button variant="ghost" size="icon" className="size-10 [&>svg]:size-6">
                <MenuIcon />
            </Button>
            <DialogOverlay>
                <DialogContent className="pl-0">
                    <div>
                        <div className="px-6">
                            <Logo withName={false} />
                        </div>
                        <div className="h-[400px]">
                            <SidebarMenu />
                        </div>
                    </div>
                </DialogContent>
            </DialogOverlay>
        </DialogTrigger>
    )
}
