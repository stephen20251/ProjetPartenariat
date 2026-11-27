import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type SqueletteProps = HTMLAttributes<HTMLDivElement>

/** Placeholder visuel qui conserve la mise en page pendant un chargement réseau. */
export function Squelette({ className, ...proprietes }: SqueletteProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-lg bg-slate-200/80', className)}
      {...proprietes}
    />
  )
}
