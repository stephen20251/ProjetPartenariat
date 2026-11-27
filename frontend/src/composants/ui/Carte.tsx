import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CarteProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

/** Conteneur blanc arrondi avec bordure, base des pages et des statistiques. */
export function Carte({ className, children, ...proprietes }: CarteProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200 bg-white p-6 shadow-xs',
        className,
      )}
      {...proprietes}
    >
      {children}
    </div>
  )
}