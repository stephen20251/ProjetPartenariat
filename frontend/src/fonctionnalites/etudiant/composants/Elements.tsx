import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Titre et sous-titre d'une page de l'espace étudiant. */
export function EnTetePage({
  titre,
  description,
  actions,
}: {
  titre: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{titre}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

/** Bandeau d'erreur ou de succès, avec fermeture facultative. */
export function Bandeau({
  type,
  children,
  onFermer,
}: {
  type: 'erreur' | 'succes'
  children: ReactNode
  onFermer?: () => void
}) {
  const Icone = type === 'erreur' ? AlertCircle : CheckCircle2
  return (
    <div
      role={type === 'erreur' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2 rounded-xl border p-3 text-sm',
        type === 'erreur'
          ? 'border-red-200 bg-red-50 text-red-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800',
      )}
    >
      <Icone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="flex-1">{children}</div>
      {onFermer && (
        <button
          type="button"
          onClick={onFermer}
          className="rounded p-0.5 opacity-70 hover:opacity-100"
          aria-label="Fermer le message"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

/** Zone affichée quand une liste est vide. */
export function EtatVide({
  Icone,
  titre,
  children,
}: {
  Icone: LucideIcon
  titre: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Icone className="size-6" aria-hidden="true" />
      </span>
      <p className="font-medium text-slate-700">{titre}</p>
      {children && <div className="mt-1 max-w-md text-sm text-slate-500">{children}</div>}
    </div>
  )
}

/** Pastille de score de matching colorée selon le niveau d'adéquation. */
export function BadgeScore({ score }: { score: number }) {
  const couleur =
    score >= 80
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      : score >= 50
        ? 'bg-amber-50 text-amber-700 ring-amber-200'
        : 'bg-slate-100 text-slate-600 ring-slate-200'
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        couleur,
      )}
    >
      {score} % compatible
    </span>
  )
}

/** Liste de compétences sous forme de pastilles. */
export function ListeCompetences({
  competences,
  ton = 'neutre',
}: {
  competences: string[]
  ton?: 'neutre' | 'acquise' | 'manquante'
}) {
  if (competences.length === 0) {
    return <span className="text-xs text-slate-400 italic">Aucune</span>
  }
  const styles = {
    neutre: 'border-sky-200 bg-sky-50 text-sky-800',
    acquise: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    manquante: 'border-red-200 bg-red-50 text-red-700',
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {competences.map((nom) => (
        <span
          key={nom}
          className={cn('rounded-md border px-2 py-0.5 text-xs font-medium', styles[ton])}
        >
          {nom}
        </span>
      ))}
    </div>
  )
}

/** Barre de progression horizontale (taux d'avancement). */
export function BarreProgression({ valeur }: { valeur: number }) {
  const borne = Math.max(0, Math.min(100, valeur))
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={borne}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${borne}%` }} />
      </div>
      <span className="w-10 text-right text-xs font-medium text-slate-600">{borne} %</span>
    </div>
  )
}

/** Avatar à initiales. */
export function Avatar({ nom, taille = 'moyen' }: { nom: string; taille?: 'petit' | 'moyen' }) {
  const initiales =
    nom
      .split(' ')
      .filter(Boolean)
      .map((mot) => mot[0] ?? '')
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700',
        taille === 'petit' ? 'size-8 text-xs' : 'size-10 text-sm',
      )}
      aria-hidden="true"
    >
      {initiales}
    </span>
  )
}
