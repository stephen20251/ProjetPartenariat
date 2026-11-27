import { FileQuestion } from 'lucide-react'
import { Link } from 'react-router'
import { Bouton } from '@/composants/ui/Bouton'

/** Page 404 affichée pour toute route inconnue (route « * »). */
export function PageIntrouvable() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
      <FileQuestion className="size-10 text-slate-400" aria-hidden="true" />
      <p className="text-sm font-semibold tracking-widest text-brand-600 uppercase">
        Erreur 404
      </p>
      <h1 className="text-3xl font-semibold text-slate-900">Page introuvable</h1>
      <p className="max-w-md text-sm text-slate-600">
        La page que vous recherchez n'existe pas ou a été déplacée.
      </p>
      <Link to="/">
        <Bouton>Revenir au tableau de bord</Bouton>
      </Link>
    </div>
  )
}