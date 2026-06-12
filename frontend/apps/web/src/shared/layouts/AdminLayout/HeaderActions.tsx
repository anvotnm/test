import { ThemeSwitcher } from '@/shared/components/ThemeSwitcher'
import React from 'react'

export function HeaderActions() {
    return (
        <div className="flex items-center gap-2">
            <ThemeSwitcher />
        </div>
    )
}
