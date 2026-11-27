import { useEffect, useState } from 'react'
import { ArrowRight, Building2, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import type { Partenaire } from '@/domaine'
import { LIBELLES_STATUT_PARTENAIRE } from '@/domaine'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Squelette } from '@/composants/ui/Squelette'
import { useAuth } from '@/fonctionnalites/authentification/contexte/AuthContext'
import { obtenirPartenaire } from '@/fonctionnalites/portailPartenaire/api/partenaire.api'
import { cn } from '@/lib/utils'

const STYLES_ROLE = {
  administrateur: 'bg-brand-50 text-brand-700 ring-brand-200',
  partenaire: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  etudiant: 'bg-sky-50 text-sky-700 ring-sky-200',
} as const

const LIBELLES_ROLE = {
  administrateur: 'Administrateur',
  partenaire: 'Partenaire',
  etudiant: 'Étudiant',
} as const

const COULEURS_STATUT_PARTENAIRE = {
  ACTIF: 'vert',
  INACTIF: 'gris',
} as const

/** Page « Mon profil » : informations du compte connecté. */
export default function PageProfil() {
  const { utilisateur, deconnexion: seDeconnecter } = useAuth()
  const naviguer = useNavigate()
  const [partenaire, setPartenaire] = useState<Partenaire | null>(null)
  const [erreurPartenaire, setErreurPartenaire] = useState<string | null>(null)

  useEffect(() => {
    if (utilisateur?.role !== 'partenaire') return

    let actif = true
    obtenirPartenaire()
      .then((fiche) => {
        if (actif) setPartenaire(fiche)
      })
      .catch(() => {
        if (actif) {
          setErreurPartenaire('Les informations de votre entreprise sont indisponibles.')
        }
      })

    return () => {
      actif = false
    }
  }, [utilisateur?.role])

  async function gererDeconnexion() {
    await seDeconnecter()
    naviguer('/connexion', { replace: true })
  }

  if (!utilisateur) return null

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Mon profil
      </h1>

      <Carte className="space-y-5">
        <div className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
            {utilisateur.nom
              .split(' ')
              .filter(Boolean)
              .map((mot) => mot[0] ?? '')
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div>
            <p className="font-semibold text-slate-900">{utilisateur.nom}</p>
            <span
              className={cn(
                'mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
                STYLES_ROLE[utilisateur.role],
              )}
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {LIBELLES_ROLE[utilisateur.role]}
            </span>
          </div>
        </div>

        {utilisateur.role === 'partenaire' && (
          <section className="space-y-4 border-t border-slate-100 pt-5" aria-labelledby="titre-entreprise">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="size-5 text-brand-700" aria-hidden="true" />
                <h2 id="titre-entreprise" className="font-semibold text-slate-900">
                  Mon entreprise
                </h2>
              </div>
              {partenaire && (
                <BadgeEtat couleur={COULEURS_STATUT_PARTENAIRE[partenaire.statut]}>
                  {LIBELLES_STATUT_PARTENAIRE[partenaire.statut]}
                </BadgeEtat>
              )}
            </div>

            {erreurPartenaire ? (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {erreurPartenaire}
              </p>
            ) : partenaire ? (
              <>
                <p className="text-lg font-semibold text-slate-900">{partenaire.nomEntreprise}</p>
                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="space-y-1.5 py-4">
                    <dt className="text-slate-500">Secteur</dt>
                    <dd className="font-medium text-slate-900">{partenaire.secteur}</dd>
                  </div>
                  <div className="space-y-1.5 py-4">
                    <dt className="flex items-center gap-2 text-slate-500">
                      <Mail className="size-4" aria-hidden="true" />
                      Email de contact
                    </dt>
                    <dd className="break-all font-medium text-slate-900">{partenaire.emailContact}</dd>
                  </div>
                  <div className="space-y-1.5 py-4">
                    <dt className="flex items-center gap-2 text-slate-500">
                      <Phone className="size-4" aria-hidden="true" />
                      Téléphone
                    </dt>
                    <dd className="font-medium text-slate-900">{partenaire.telephone}</dd>
                  </div>
                  {partenaire.adresse && (
                    <div className="space-y-1.5 py-4">
                      <dt className="flex items-center gap-2 text-slate-500">
                        <MapPin className="size-4" aria-hidden="true" />
                        Adresse
                      </dt>
                      <dd className="font-medium text-slate-900">{partenaire.adresse}</dd>
                    </div>
                  )}
                </dl>
                <Link
                  to="/espace-partenaire/entreprise"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
                >
                  Gérer mon entreprise
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <div className="space-y-3" aria-label="Chargement des informations de l’entreprise">
                <Squelette className="h-6 w-40" />
                <Squelette className="h-16 rounded-xl" />
                <Squelette className="h-16 rounded-xl" />
              </div>
            )}
          </section>
        )}

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <Bouton variante="danger" onClick={gererDeconnexion}>
            Se déconnecter
          </Bouton>
        </div>
      </Carte>
    </div>
  )
}