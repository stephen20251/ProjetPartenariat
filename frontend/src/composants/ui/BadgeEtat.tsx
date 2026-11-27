import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Palette de couleurs disponibles pour un badge d'état. */
export type CouleurBadge =
  | 'vert'
  | 'ambre'
  | 'rouge'
  | 'bleu'
  | 'violet'
  | 'gris'

const COULEURS: Record<CouleurBadge, string> = {
  vert: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  ambre: 'bg-amber-50 text-amber-700 ring-amber-200',
  rouge: 'bg-red-50 text-red-700 ring-red-200',
  bleu: 'bg-sky-50 text-sky-700 ring-sky-200',
  violet: 'bg-brand-50 text-brand-700 ring-brand-200',
  gris: 'bg-slate-100 text-slate-600 ring-slate-200',
}

interface BadgeEtatProps {
  couleur?: CouleurBadge
  children: ReactNode
}

/** Étiquette colorée représentant un statut métier. */
export function BadgeEtat({ couleur = 'gris', children }: BadgeEtatProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        COULEURS[couleur],
      )}
    >
      {children}
    </span>
  )
}