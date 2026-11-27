import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type VarianteBouton =
  | 'primaire'
  | 'secondaire'
  | 'fantome'
  | 'danger'
  | 'personnalisee'
type TailleBouton = 'petit' | 'moyen' | 'grand'

interface BoutonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBouton
  taille?: TailleBouton
  /** Affiche un indicateur de chargement et désactive le bouton. */
  chargement?: boolean
  children: ReactNode
}

const STYLES: Record<VarianteBouton, string> = {
  primaire:
    'bg-brand-700 text-white shadow-md shadow-brand-900/15 hover:bg-brand-800',
  secondaire:
    'bg-white text-brand-800 shadow-sm ring-1 ring-brand-300 ring-inset hover:bg-brand-50',
  fantome: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700',
  personnalisee: '',
}

const TAILLES: Record<TailleBouton, string> = {
  petit: 'min-h-9 px-3 py-1.5 text-sm',
  moyen: 'min-h-11 px-5 py-2.5 text-sm',
  grand: 'min-h-12 px-6 py-3 text-base',
}

export function Bouton({
  variante = 'primaire',
  taille = 'moyen',
  chargement = false,
  className,
  children,
  disabled,
  type = 'button',
  'aria-busy': ariaBusy,
  ...proprietes
}: BoutonProps) {
  return (
    <button
      type={type}
      disabled={disabled || chargement}
      aria-busy={chargement || ariaBusy}
      className={cn(
        'inline-flex w-fit cursor-pointer items-center justify-center gap-2 rounded-xl font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-60',
        STYLES[variante],
        TAILLES[taille],
        className,
      )}
      {...proprietes}
    >
      {chargement && (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      )}
      {children}
    </button>
  )
}