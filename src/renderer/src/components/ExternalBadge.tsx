import { Badge } from '@renderer/components/ui/badge'
import { cn } from '@renderer/lib/utils'
import { isExternalEmail } from '@renderer/lib/borrowers'

/** Small "External" marker rendered next to borrowers who are not school members. */
export function ExternalBadge({
  email,
  className
}: {
  email: string | null | undefined
  className?: string
}): React.JSX.Element | null {
  if (!isExternalEmail(email)) return null
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[10px] px-1.5 py-0 font-normal border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-900/40 dark:text-amber-200',
        className
      )}
      title="External borrower (not a school member)"
    >
      External
    </Badge>
  )
}
