import type { Ref, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ZoneDeTexteProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>
}

/** Zone de saisie multiligne (notes, motifs) aux styles de l'application. */
export function ZoneDeTexte({ className, ref, ...proprietes }: ZoneDeTexteProps) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 focus:outline-none',
        className,
      )}
      {...proprietes}
    />
  )
}