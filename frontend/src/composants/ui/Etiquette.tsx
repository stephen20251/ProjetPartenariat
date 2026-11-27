import type { LabelHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EtiquetteProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: ReactNode
}

/** Libellé de formulaire. */
export function Etiquette({ className, children, ...proprietes }: EtiquetteProps) {
  return (
    <label
      className={cn('block text-sm font-medium text-slate-700', className)}
      {...proprietes}
    >
      {children}
    </label>
  )
}