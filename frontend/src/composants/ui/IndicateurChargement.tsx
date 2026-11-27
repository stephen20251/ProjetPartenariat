import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface IndicateurChargementProps {
  texte?: string
  taille?: 'petit' | 'moyen' | 'grand'
  className?: string
}

const TAILLES = {
  petit: 'size-4',
  moyen: 'size-6',
  grand: 'size-8',
} as const

/** Spinner accessible, utilisé pendant les chargements et les restaurations de session. */
export function IndicateurChargement({
  texte,
  taille = 'moyen',
  className,
}: IndicateurChargementProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex flex-col items-center gap-3 text-slate-500', className)}
    >
      <LoaderCircle
        className={cn('animate-spin text-brand-600', TAILLES[taille])}
        aria-hidden="true"
      />
      {texte && <p className="text-sm">{texte}</p>}
      <span className="sr-only">Chargement…</span>
    </div>
  )
}