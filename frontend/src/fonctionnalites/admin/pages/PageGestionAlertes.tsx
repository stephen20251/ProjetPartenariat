import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Archive, Check, CircleCheckBig, Eye, RefreshCw } from 'lucide-react'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { CarteStat } from '@/composants/ui/CarteStat'
import { IndicateurChargement } from '@/composants/ui/IndicateurChargement'
import { environnement } from '@/config/environnement'
import { formaterDate } from '@/lib/dates'
import {
  archiverAlerteMaquette,
  marquerAlerteLue,
  obtenirAlertesAdmin,
  traiterAlerteAdmin,
  verifierAlertesAdmin,
} from '../api/admin.api'
import type { AlerteAdmin } from '../types'

type FiltreAlerte = 'TOUTES' | 'NON_LUES' | 'NON_TRAITEES' | 'TRAITEES'

const COULEUR_PRIORITE = {
  HAUTE: 'rouge',
  MOYENNE: 'ambre',
  BASSE: 'gris',
} as const

export default function PageGestionAlertes() {
  const [alertes, setAlertes] = useState<AlerteAdmin[]>([])
  const [filtre, setFiltre] = useState<FiltreAlerte>('TOUTES')
  const [chargement, setChargement] = useState(true)
  const [actionEnCours, setActionEnCours] = useState<number | null>(null)
  const [verificationEnCours, setVerificationEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)
  const modeMaquette = environnement.modeMaquette

  async function charger() {
    try {
      setAlertes(await obtenirAlertesAdmin())
      setErreur(null)
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Chargement des alertes impossible.')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    let actif = true
    obtenirAlertesAdmin()
      .then((liste) => { if (actif) setAlertes(liste) })
      .catch((cause: unknown) => {
        if (actif) setErreur(cause instanceof Error ? cause.message : 'Chargement des alertes impossible.')
      })
      .finally(() => { if (actif) setChargement(false) })
    return () => { actif = false }
  }, [])

  const listeVisible = useMemo(() => {
    const resultat = alertes.filter((alerte) => {
      if (filtre === 'NON_LUES') return !alerte.lue
      if (filtre === 'NON_TRAITEES') return !alerte.traitee
      if (filtre === 'TRAITEES') return alerte.traitee
      return true
    })
    return resultat.sort((a, b) => a.dateFinContrat.localeCompare(b.dateFinContrat))
  }, [alertes, filtre])
  const alertesNonLues = alertes.filter((alerte) => !alerte.lue).length
  const alertesNonTraitees = alertes.filter((alerte) => !alerte.traitee).length
  const alertesPrioritaires = alertes.filter((alerte) => alerte.priorite === 'HAUTE').length

  async function executerAction(id: number, action: (id: number) => Promise<unknown>) {
    setActionEnCours(id)
    setErreur(null)
    setSucces(null)
    try {
      await action(id)
      await charger()
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Action impossible.')
    } finally {
      setActionEnCours(null)
    }
  }

  async function verifierAlertes() {
    setVerificationEnCours(true)
    setErreur(null)
    setSucces(null)
    try {
      const resultat = await verifierAlertesAdmin()
      await charger()
      setSucces(
        modeMaquette
          ? 'Simulation de vérification terminée : aucune nouvelle alerte créée.'
          : resultat.alertesCreees === 0
          ? 'La vérification est terminée : aucune nouvelle alerte créée.'
          : `La vérification est terminée : ${resultat.alertesCreees} nouvelle(s) alerte(s) créée(s).`,
      )
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Vérification des alertes impossible.')
    } finally {
      setVerificationEnCours(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Alertes de conventions</h1>
          <p className="mt-1 text-sm text-slate-500">Échéances et demandes nécessitant un suivi.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Bouton variante="secondaire" chargement={verificationEnCours} onClick={() => void verifierAlertes()}>
            <RefreshCw className="size-4" aria-hidden="true" /> {modeMaquette ? 'Simuler la vérification' : 'Vérifier les alertes'}
          </Bouton>
          <Bouton variante="secondaire" chargement={chargement} onClick={() => { setChargement(true); void charger() }}>
            <RefreshCw className="size-4" aria-hidden="true" /> Actualiser
          </Bouton>
        </div>
      </div>
      <section aria-label="Indicateurs des alertes" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CarteStat libelle="Alertes ouvertes" valeur={alertes.length} Icone={AlertTriangle} accent="bg-amber-50 text-amber-600" />
        {modeMaquette && <CarteStat libelle="Non lues" valeur={alertesNonLues} Icone={Eye} accent="bg-sky-50 text-sky-600" />}
        <CarteStat libelle="À traiter" valeur={alertesNonTraitees} Icone={CircleCheckBig} accent="bg-red-50 text-red-600" />
        {modeMaquette && <CarteStat libelle="Priorité haute" valeur={alertesPrioritaires} Icone={AlertTriangle} accent="bg-orange-50 text-orange-600" />}
      </section>

      <Carte className="flex flex-wrap items-center gap-2 p-4">
        <label htmlFor="filtre-alertes" className="mr-1 text-sm font-medium text-slate-700">Afficher</label>
        <select id="filtre-alertes" value={filtre} onChange={(event) => setFiltre(event.target.value as FiltreAlerte)} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
          <option value="TOUTES">Toutes les alertes</option>
          {modeMaquette && <option value="NON_LUES">Non lues</option>}
          <option value="NON_TRAITEES">Non traitées</option>
          <option value="TRAITEES">Traitées</option>
        </select>
        <span className="ml-auto text-sm text-slate-500">{listeVisible.length} alerte(s)</span>
      </Carte>

      {erreur && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{erreur}</p>}
      {succes && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{succes}</p>}
      {chargement && alertes.length === 0 ? (
        <IndicateurChargement texte="Chargement des alertes…" className="py-16" />
      ) : listeVisible.length === 0 ? (
        <Carte className="py-12 text-center text-sm text-slate-500">Aucune alerte pour ce filtre.</Carte>
      ) : (
        <ul className="space-y-3">
          {listeVisible.map((alerte) => (
            <li key={alerte.id}>
              <Carte className="p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-slate-900">{alerte.nomPartenaire}</h2>
                      {modeMaquette && alerte.priorite && <BadgeEtat couleur={COULEUR_PRIORITE[alerte.priorite]}>Priorité {alerte.priorite.toLowerCase()}</BadgeEtat>}
                      <BadgeEtat couleur={alerte.traitee ? 'vert' : 'ambre'}>{alerte.traitee ? 'Traitée' : 'À traiter'}</BadgeEtat>
                      {modeMaquette && !alerte.lue && <BadgeEtat couleur="bleu">Non lue</BadgeEtat>}
                    </div>
                    <p className="text-sm text-slate-600">{alerte.message}</p>
                    <dl className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
                      <div><dt className="inline font-medium">Échéance : </dt><dd className="inline">{formaterDate(alerte.dateFinContrat)}</dd></div>
                      <div><dt className="inline font-medium">Convention : </dt><dd className="inline">#{alerte.idContrat}</dd></div>
                      {modeMaquette && <div><dt className="inline font-medium">Responsable (maquette) : </dt><dd className="inline">{alerte.responsable ?? 'Non assigné'}</dd></div>}
                    </dl>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {modeMaquette && !alerte.lue && <Bouton taille="petit" variante="secondaire" disabled={actionEnCours === alerte.id} onClick={() => void executerAction(alerte.id, marquerAlerteLue)}><Eye className="size-4" aria-hidden="true" /> Marquer lue</Bouton>}
                    {!alerte.traitee && <Bouton taille="petit" disabled={actionEnCours === alerte.id} onClick={() => void executerAction(alerte.id, traiterAlerteAdmin)}><Check className="size-4" aria-hidden="true" /> Traiter</Bouton>}
                    {modeMaquette && <Bouton taille="petit" variante="fantome" disabled={actionEnCours === alerte.id} onClick={() => void executerAction(alerte.id, archiverAlerteMaquette)}><Archive className="size-4" aria-hidden="true" /> Archiver</Bouton>}
                  </div>
                </div>
              </Carte>
            </li>
          ))}
        </ul>
      )}
      {modeMaquette && <p className="text-xs text-slate-500">Le marquage comme lu et l’archivage sont des interactions de démonstration ; l’API documente uniquement le traitement des alertes.</p>}
       </div>
  )
}
