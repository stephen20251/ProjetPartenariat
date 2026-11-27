import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  FileText,
  RefreshCw,
} from 'lucide-react'
import type { Contrat, EtatContrat } from '@/domaine'
import { LIBELLES_ETAT_CONTRAT } from '@/domaine'
import { BadgeEtat, type CouleurBadge } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Etiquette } from '@/composants/ui/Etiquette'
import { Squelette } from '@/composants/ui/Squelette'
import { ZoneDeTexte } from '@/composants/ui/ZoneDeTexte'
import { formaterDate, joursRestants } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { demanderRenouvellement, obtenirContrats } from '../api/contrat.api'
import { obtenirPartenaire } from '../api/partenaire.api'

/** Seuil (en jours) à partir duquel un contrat est signalé proche de l'expiration (RG3). */
const SEUIL_ALERTE_JOURS = 60

const COULEURS_ETAT: Record<EtatContrat, CouleurBadge> = {
  ACTIF: 'vert',
  RENOUVELLEMENT_DEMANDE: 'ambre',
  EXPIRE: 'rouge',
  RESILIE: 'gris',
}

/** Couleur d'alerte selon l'échéance d'un contrat actif, sinon `null`. */
function couleurEcheance(contrat: Contrat): CouleurBadge | null {
  if (contrat.etat !== 'ACTIF') return null
  const restant = joursRestants(contrat.dateFin)
  if (restant <= 30) return 'rouge'
  if (restant <= SEUIL_ALERTE_JOURS) return 'ambre'
  return null
}

/** Une ligne de détail « libellé / valeur ». */
function LigneDetail({
  libelle,
  children,
}: {
  libelle: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-sm text-slate-500">{libelle}</dt>
      <dd className="text-right text-sm font-medium text-slate-900">
        {children}
      </dd>
    </div>
  )
}

/** Module Contrats : liste, détail et demande de renouvellement. */
export default function PageContrats() {
  const [contrats, setContrats] = useState<Contrat[] | null>(null)
  const [selectionId, setSelectionId] = useState<string | null>(null)

  const [demandeOuverte, setDemandeOuverte] = useState(false)
  const [motif, setMotif] = useState('')
  const [enCours, setEnCours] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    let actif = true
    obtenirPartenaire()
      .then((partenaire) => obtenirContrats(partenaire.id))
      .then((liste) => {
        if (!actif) return
        const triees = [...liste].sort((a, b) =>
          b.dateDebut.localeCompare(a.dateDebut),
        )
        setContrats(triees)
        setSelectionId(triees[0]?.id ?? null)
      })
      .catch((cause: unknown) => {
        if (actif) {
          setErreur(
            cause instanceof Error
              ? cause.message
              : 'Impossible de charger vos contrats. Réessayez plus tard.',
          )
        }
      })
    return () => {
      actif = false
    }
  }, [])

  const contrat = useMemo(
    () => contrats?.find((c) => c.id === selectionId) ?? null,
    [contrats, selectionId],
  )

  function selectionner(cible: Contrat) {
    setSelectionId(cible.id)
    setDemandeOuverte(false)
    setMotif('')
    setErreur(null)
  }

  async function envoyerDemande() {
    if (!contrat) return
    setEnCours(true)
    setErreur(null)
    try {
      const maj = await demanderRenouvellement(contrat.id, motif)
      setContrats((liste) =>
        liste ? liste.map((c) => (c.id === maj.id ? maj : c)) : liste,
      )
      setDemandeOuverte(false)
      setMotif('')
      setMessage(
        'Votre demande de renouvellement a bien été transmise à l’administration.',
      )
    } catch (cause: unknown) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'La demande de renouvellement n’a pas pu être envoyée.',
      )
    } finally {
      setEnCours(false)
    }
  }

  if (!contrats && erreur) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Contrats</h1>
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur}
        </p>
      </div>
    )
  }

  if (!contrats) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Contrats</h1>
          <p className="mt-1 text-sm text-slate-600">Consultez vos conventions avec l’EMIT.</p>
        </header>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
          <div className="space-y-3">
            {[0, 1, 2].map((ligne) => (
              <Squelette key={ligne} className="h-24 rounded-xl" />
            ))}
          </div>
          <Squelette className="min-h-72 rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Contrats
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Vos conventions de partenariat et leurs échéances.
        </p>
      </div>

      {message && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-emerald-200 ring-inset"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {message}
        </div>
      )}

      {contrats.length === 0 ? (
        <Carte>
          <p className="text-sm text-slate-500">
            Aucun contrat n’est associé à votre compte pour le moment.
          </p>
        </Carte>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Liste des contrats */}
          <ul className="space-y-2 lg:col-span-2">
            {contrats.map((element) => {
              const selectionne = element.id === selectionId
              const echeance = couleurEcheance(element)
              return (
                <li key={element.id}>
                  <Bouton
                    type="button"
                    variante="personnalisee"
                    taille="moyen"
                    onClick={() => selectionner(element)}
                    aria-pressed={selectionne}
                    className={cn(
                      '!flex !w-full !justify-start cursor-pointer rounded-xl border p-4 text-left transition-colors',
                      selectionne
                        ? 'border-brand-300 bg-brand-50/60 ring-1 ring-brand-200 ring-inset'
                        : 'border-slate-200 bg-white hover:bg-slate-50',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-slate-900">
                        {element.intitule}
                      </p>
                      <BadgeEtat couleur={COULEURS_ETAT[element.etat]}>
                        {LIBELLES_ETAT_CONTRAT[element.etat]}
                      </BadgeEtat>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarDays className="size-3.5" aria-hidden="true" />
                      {formaterDate(element.dateDebut)} →{' '}
                      {formaterDate(element.dateFin)}
                    </p>
                    {echeance && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-700">
                        <AlertTriangle className="size-3.5" aria-hidden="true" />
                        Expire dans {joursRestants(element.dateFin)} jours
                      </p>
                    )}
                  </Bouton>
                </li>
              )
            })}
          </ul>

          {/* Détail du contrat sélectionné */}
          <div className="lg:col-span-3">
            {contrat && (
              <Carte className="space-y-5">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      {contrat.intitule}
                    </h2>
                    <div className="mt-1">
                      <BadgeEtat couleur={COULEURS_ETAT[contrat.etat]}>
                        {LIBELLES_ETAT_CONTRAT[contrat.etat]}
                      </BadgeEtat>
                    </div>
                  </div>
                </div>

                <dl className="divide-y divide-slate-100 border-y border-slate-100">
                  <LigneDetail libelle="Date de début">
                    {formaterDate(contrat.dateDebut)}
                  </LigneDetail>
                  <LigneDetail libelle="Date de fin">
                    {formaterDate(contrat.dateFin)}
                  </LigneDetail>
                  <LigneDetail libelle="Échéance">
                    {contrat.etat === 'ACTIF'
                      ? `Dans ${joursRestants(contrat.dateFin)} jours`
                      : LIBELLES_ETAT_CONTRAT[contrat.etat]}
                  </LigneDetail>
                  {contrat.dateDemandeRenouvellement && (
                    <LigneDetail libelle="Demande envoyée le">
                      {formaterDate(contrat.dateDemandeRenouvellement)}
                    </LigneDetail>
                  )}
                </dl>

                {/* Renouvellement */}
                {(contrat.etat === 'ACTIF' || contrat.etat === 'EXPIRE') && (
                  <div className="rounded-xl bg-slate-50 p-4">
                    {!demandeOuverte ? (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            Renouvellement
                          </p>
                          <p className="text-xs text-slate-500">
                            Vous souhaitez poursuivre ce partenariat ?
                          </p>
                        </div>
                        <Bouton
                          variante="secondaire"
                          onClick={() => {
                            setDemandeOuverte(true)
                            setErreur(null)
                          }}
                        >
                          <RefreshCw className="size-4" aria-hidden="true" />
                          Demander un renouvellement
                        </Bouton>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <Etiquette htmlFor="motif-renouvellement">
                            Motif (facultatif)
                          </Etiquette>
                          <ZoneDeTexte
                            id="motif-renouvellement"
                            rows={3}
                            value={motif}
                            onChange={(evenement) =>
                              setMotif(evenement.target.value)
                            }
                            placeholder="Précisez les raisons de votre demande…"
                          />
                        </div>
                        {erreur && (
                          <p className="text-sm text-red-600">{erreur}</p>
                        )}
                        <div className="flex gap-2">
                          <Bouton
                            onClick={envoyerDemande}
                            chargement={enCours}
                          >
                            Envoyer la demande
                          </Bouton>
                          <Bouton
                            variante="secondaire"
                            onClick={() => {
                              setDemandeOuverte(false)
                              setMotif('')
                              setErreur(null)
                            }}
                          >
                            Annuler
                          </Bouton>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {contrat.etat === 'RENOUVELLEMENT_DEMANDE' && (
                  <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200 ring-inset">
                    <p className="font-medium">
                      Demande de renouvellement en cours d’examen.
                    </p>
                    {contrat.motifRenouvellement && (
                      <p className="mt-1 text-amber-700">
                        Motif : {contrat.motifRenouvellement}
                      </p>
                    )}
                  </div>
                )}

                {contrat.etat === 'RESILIE' && (
                  <p className="text-sm text-slate-500">
                    Ce contrat est résilié et ne peut pas être renouvelé.
                    Contactez l’administration pour toute question.
                  </p>
                )}
              </Carte>
            )}
          </div>
        </div>
      )}
    </div>
  )
}