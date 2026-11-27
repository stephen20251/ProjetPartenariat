import { FileText, Handshake, Users } from 'lucide-react'
import { Carte } from '@/composants/ui/Carte'
import { useAuth } from '@/fonctionnalites/authentification/contexte/AuthContext'

const INDICATEURS = [
  { libelle: 'Partenaires actifs', valeur: '24', Icone: Handshake },
  { libelle: 'Conventions signées', valeur: '18', Icone: FileText },
  { libelle: 'Collaborateurs', valeur: '12', Icone: Users },
] as const

/** Tableau de bord : accueil de la zone protégée. */
export default function PageTableauDeBord() {
  const { utilisateur } = useAuth()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Bonjour, {utilisateur?.nom.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Bienvenue dans votre espace de gestion des partenariats.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INDICATEURS.map(({ libelle, valeur, Icone }) => (
          <Carte key={libelle} className="flex items-center gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Icone className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xl font-semibold text-slate-900">{valeur}</p>
              <p className="text-sm text-slate-500">{libelle}</p>
            </div>
          </Carte>
        ))}
      </div>

      <Carte>
        <h2 className="text-base font-semibold text-slate-900">
          Prochains chantiers
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Les modules de gestion (partenaires, conventions, documents) seront
          ajoutés ici au fil du développement.
        </p>
      </Carte>
    </div>
  )
}