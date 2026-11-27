import type { LucideIcon } from 'lucide-react'
import { Carte } from './Carte'
import { cn } from '@/lib/utils'

interface CarteStatProps {
  libelle: string
  valeur: number
  Icone: LucideIcon
  /** Couleur de fond / texte de l'icône (ex. `bg-brand-50 text-brand-600`). */
  accent?: string
}

/** Carte statistique utilisée sur les tableaux de bord. */
export function CarteStat({
  libelle,
  valeur,
  Icone,
  accent = 'bg-brand-50 text-brand-600',
}: CarteStatProps) {
  return (
    <Carte className="flex items-center gap-4 p-5">
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-xl',
          accent,
        )}
      >
        <Icone className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl leading-tight font-semibold text-slate-900">
          {valeur}
        </p>
        <p className="truncate text-sm text-slate-500">{libelle}</p>
      </div>
    </Carte>
  )
}