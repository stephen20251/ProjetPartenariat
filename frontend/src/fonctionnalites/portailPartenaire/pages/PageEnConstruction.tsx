import { Construction } from 'lucide-react'
import { Carte } from '@/composants/ui/Carte'

interface PageEnConstructionProps {
  titre: string
  description?: string
}

/**
 * Page provisoire affichée pour les modules en cours de réalisation.
 * Sera remplacée par la page maquette réelle de chaque module.
 */
export function PageEnConstruction({ titre, description }: PageEnConstructionProps) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {titre}
      </h1>
      <Carte className="flex flex-col items-center gap-3 py-16 text-center">
        <Construction className="size-10 text-slate-300" aria-hidden="true" />
        <div>
          <p className="font-medium text-slate-900">Module en construction</p>
          <p className="text-sm text-slate-500">
            {description ??
              'Ce module sera disponible dans une prochaine étape de la maquette.'}
          </p>
        </div>
      </Carte>
    </div>
  )
}