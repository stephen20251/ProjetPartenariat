import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Building2,
  CheckCircle2,
  Pencil,
  Star,
} from 'lucide-react'
import type { Evaluation, Partenaire, Projet } from '@/domaine'
import { LIBELLES_STATUT_PARTENAIRE } from '@/domaine'
import { BadgeEtat, type CouleurBadge } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Etiquette } from '@/composants/ui/Etiquette'
import { Squelette } from '@/composants/ui/Squelette'
import { Tableau } from '@/composants/ui/Tableau'
import { formaterDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import {
  mettreAJourPartenaire,
  obtenirPartenaire,
  type ModificationsPartenaire,
} from '../api/partenaire.api'
import { obtenirEvaluations } from '../api/evaluation.api'
import { obtenirProjets } from '../api/projet.api'

const COULEURS_STATUT: Record<Partenaire['statut'], CouleurBadge> = {
  ACTIF: 'vert',
  INACTIF: 'gris',
}

/** Note visuelle en étoiles (1 à 5). */
function Etoiles({ note }: { note: number }) {
  return (
    <span
      className="flex items-center gap-0.5"
      aria-label={`Note : ${note} sur 5`}
    >
      {[1, 2, 3, 4, 5].map((valeur) => (
        <Star
          key={valeur}
          className={cn(
            'size-3.5',
            valeur <= note
              ? 'fill-amber-400 text-amber-400'
              : 'text-slate-300',
          )}
          aria-hidden="true"
        />
      ))}
      <span className="ml-1 text-xs font-medium text-slate-600">
        {note}/5
      </span>
    </span>
  )
}

/** Fiche de l'entreprise partenaire, modifiable, + historique des collaborations. */
export default function PageMonEntreprise() {
  const [partenaire, setPartenaire] = useState<Partenaire | null>(null)
  const [projets, setProjets] = useState<Projet[]>([])
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])

  const [enEdition, setEnEdition] = useState(false)
  const [formulaire, setFormulaire] = useState<ModificationsPartenaire>({
    nomEntreprise: '',
    secteur: '',
    telephone: '',
    emailContact: '',
  })
  const [enSauvegarde, setEnSauvegarde] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    let actif = true
    obtenirPartenaire()
      .then(async (p) => {
        const [pr, ev] = await Promise.all([
          obtenirProjets(p.id),
          obtenirEvaluations(p.id),
        ])
        if (!actif) return
        setPartenaire(p)
        setProjets(pr)
        setEvaluations(ev)
      })
      .catch((cause: unknown) => {
        if (actif) {
          setErreur(
            cause instanceof Error
              ? cause.message
              : 'Impossible de charger votre fiche entreprise. Réessayez plus tard.',
          )
        }
      })
    return () => {
      actif = false
    }
  }, [])

  function demarrerEdition() {
    if (!partenaire) return
    setFormulaire({
      nomEntreprise: partenaire.nomEntreprise,
      secteur: partenaire.secteur,
      telephone: partenaire.telephone,
      emailContact: partenaire.emailContact,
    })
    setMessage(null)
    setErreur(null)
    setEnEdition(true)
  }

  async function enregistrer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault()
    if (!partenaire) return
    setEnSauvegarde(true)
    setErreur(null)
    try {
      const misAJour = await mettreAJourPartenaire(
        partenaire.id,
        formulaire,
        partenaire.adresse,
        partenaire.description,
      )
      setPartenaire(misAJour)
      setEnEdition(false)
      setMessage('Votre fiche entreprise a bien été mise à jour.')
      window.setTimeout(() => setMessage(null), 3000)
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'La mise à jour a échoué. Réessayez plus tard.',
      )
    } finally {
      setEnSauvegarde(false)
    }
  }

  if (!partenaire && erreur) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Mon entreprise</h1>
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur}
        </p>
      </div>
    )
  }

  if (!partenaire) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Mon entreprise</h1>
          <p className="mt-1 text-sm text-slate-600">Gérez les informations de votre entreprise partenaire.</p>
        </header>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Squelette className="min-h-80 rounded-2xl" />
          <Squelette className="min-h-80 rounded-2xl" />
        </div>
      </div>
    )
  }

  const projetsTermines = projets
    .filter((projet) => projet.etat === 'TERMINE')
    .sort((a, b) => (b.dateFin ?? '').localeCompare(a.dateFin ?? ''))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Mon entreprise
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Votre fiche de collaboration avec l'EMIT et l'historique de vos
          projets réalisés.
        </p>
      </div>

      {message && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Fiche entreprise */}
        <Carte className="h-fit space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Building2 className="size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-slate-900">
                  {partenaire.nomEntreprise}
                </p>
                <BadgeEtat couleur={COULEURS_STATUT[partenaire.statut]}>
                  {LIBELLES_STATUT_PARTENAIRE[partenaire.statut]}
                </BadgeEtat>
              </div>
            </div>
            {!enEdition && (
              <Bouton variante="secondaire" taille="petit" onClick={demarrerEdition}>
                <Pencil className="size-3.5" aria-hidden="true" />
                Modifier
              </Bouton>
            )}
          </div>

          {enEdition ? (
            <form onSubmit={enregistrer} className="space-y-4">
              <div className="space-y-1.5">
                <Etiquette htmlFor="nomEntreprise">Nom de l'entreprise</Etiquette>
                <Champ
                  id="nomEntreprise"
                  required
                  value={formulaire.nomEntreprise}
                  onChange={(e) =>
                    setFormulaire({ ...formulaire, nomEntreprise: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Etiquette htmlFor="secteur">Secteur d'activité</Etiquette>
                <Champ
                  id="secteur"
                  value={formulaire.secteur}
                  onChange={(e) =>
                    setFormulaire({ ...formulaire, secteur: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Etiquette htmlFor="telephone">Téléphone</Etiquette>
                <Champ
                  id="telephone"
                  type="tel"
                  value={formulaire.telephone}
                  onChange={(e) =>
                    setFormulaire({ ...formulaire, telephone: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Etiquette htmlFor="emailContact">Email de contact</Etiquette>
                <Champ
                  id="emailContact"
                  type="email"
                  required
                  autoComplete="email"
                  value={formulaire.emailContact}
                  onChange={(e) =>
                    setFormulaire({ ...formulaire, emailContact: e.target.value })
                  }
                />
              </div>

              {erreur && (
                <p role="alert" className="text-sm text-red-600">
                  {erreur}
                </p>
              )}

              <div className="flex gap-2 pt-1">
                <Bouton type="submit" chargement={enSauvegarde}>
                  {enSauvegarde ? 'Sauvegarde…' : 'Enregistrer'}
                </Bouton>
                <Bouton
                  variante="secondaire"
                  onClick={() => setEnEdition(false)}
                  disabled={enSauvegarde}
                >
                  Annuler
                </Bouton>
              </div>
            </form>
          ) : (
            <dl className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-500">Secteur</dt>
                <dd className="font-medium text-slate-900">{partenaire.secteur || 'Non renseigné'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-500">Téléphone</dt>
                <dd className="font-medium text-slate-900">{partenaire.telephone || 'Non renseigné'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-500">Email de contact</dt>
                <dd className="font-medium text-slate-900">
                  {partenaire.emailContact}
                </dd>
              </div>
            </dl>
          )}
        </Carte>

        {/* Historique des collaborations */}
        <Carte className="min-w-0 space-y-4 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            Historique des collaborations
          </h2>
          <Tableau<Projet>
            donnees={projetsTermines}
            vide="Aucun projet réalisé pour le moment."
            cle={(projet) => projet.id}
            colonnes={[
              {
                libelle: 'Projet',
                rendu: (projet) => (
                  <span className="font-medium text-slate-900">
                    {projet.titre}
                  </span>
                ),
              },
              {
                libelle: 'Période',
                rendu: (projet) => (
                  <span className="text-slate-600">
                    {formaterDate(projet.dateDebut)} → {formaterDate(projet.dateFin)}
                  </span>
                ),
              },
              {
                libelle: 'Évaluation',
                rendu: (projet) => {
                  const evaluation = evaluations.find(
                    (e) => e.projetId === projet.id,
                  )
                  if (!evaluation) {
                    return <span className="text-sm text-slate-400">Non évalué</span>
                  }
                  return (
                    <div className="space-y-0.5">
                      <Etoiles note={evaluation.note} />
                      <p className="max-w-xs truncate text-xs text-slate-500">
                        {evaluation.commentaire}
                      </p>
                    </div>
                  )
                },
              },
            ]}
          />
        </Carte>
      </div>
    </div>
  )
}