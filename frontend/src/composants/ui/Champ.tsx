import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ChampProps extends InputHTMLAttributes<HTMLInputElement> {}

/** Champ de saisie aux styles cohérents avec l'application. */
export function Champ({ className, ...proprietes }: ChampProps) {
  return (
    <input
      className={cn(
        'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 focus:outline-none',
        className,
      )}
      {...proprietes}
    />
  )
}