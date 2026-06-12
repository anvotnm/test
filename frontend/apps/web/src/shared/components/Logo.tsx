import { cn } from '@workspace/ui/lib/utils'
import { Link } from '@tanstack/react-router'

export function Logo({
    className,
    withName = true,
    withDescription = true,
}: {
    className?: string
    withName?: boolean
    withDescription?: boolean
}) {
    return (
        <Link to="/" className={cn('flex-shrink-0 flex items-center gap-2 w-fit', className)}>
            <img src="/logo.png" alt="Admin Panel Logo" className="w-10 h-10" />
            {(withName || withDescription) && (
                <div className="flex flex-col justify-center">
                    {withName && <span className="font-bold text-sm leading-[1.43] text-[#262626]">Quản lý Hồ sơ</span>}
                    {withDescription && (
                        <span className="font-medium text-xs leading-[1.33] text-[#737373]">Super Document System</span>
                    )}
                </div>
            )}
        </Link>
    )
}
