import { useEffect, useState, type FormEvent } from 'react'
import { Check, Plus, RefreshCw, X } from 'lucide-react'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { IndicateurChargement } from '@/composants/ui/IndicateurChargement'
import { Tableau } from '@/composants/ui/Tableau'
import { environnement } from '@/config/environnement'
import { formaterDate } from '@/lib/dates'
import {
  accepterRenouvellementContratAdmin,
  creerContratAdmin,
  obtenirContratsAdmin,
  refuserRenouvellementContratAdmin,
} from '../api/admin.api'
import type { ContratAdmin, EntreeContratAdmin, StatutContratAdmin } from '../types'

const STATUTS: StatutContratAdmin[] = ['ACTIF', 'RENOUVELLEMENT_DEMANDE', 'EXPIRE', 'RESILIE']

const formulaireInitial: EntreeContratAdmin = {
  idPartenaire: 0,
  objet: '',
  dateDebut: '',
  dateFin: '',
  statut: 'ACTIF',
}

export default function PageGestionConventions() {
  const [contrats, setContrats] = useState<ContratAdmin[]>([])
  const [formulaire, setFormulaire] = useState(formulaireInitial)
  const [afficherFormulaire, setAfficherFormulaire] = useState(false)
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)
  const modeMaquette = environnement.modeMaquette

  async function charger() {
    try {
      setContrats(await obtenirContratsAdmin())
      setErreur(null)
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Chargement des conventions impossible.')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => { void charger() }, [])

  async function creerConvention(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setEnvoi(true)
    setErreur(null)
    try {
      await creerContratAdmin(formulaire)
      setFormulaire(formulaireInitial)
      setAfficherFormulaire(false)
      setSucces('Convention créée.')
      await charger()
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Création de la convention impossible.')
    } finally {
      setEnvoi(false)
    }
  }

  async function deciderRenouvellement(contrat: ContratAdmin, accepter: boolean) {
    setEnvoi(true)
    setErreur(null)
    try {
      if (accepter) {
        const nouvelleDateFin = window.prompt('Nouvelle date de fin (AAAA-MM-JJ)')
        if (!nouvelleDateFin) return
        await accepterRenouvellementContratAdmin(contrat.id, nouvelleDateFin)
      } else {
        await refuserRenouvellementContratAdmin(contrat.id)
      }
      setSucces(accepter ? 'Renouvellement accepté.' : 'Renouvellement refusé.')
      await charger()
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Décision sur le renouvellement impossible.')
    } finally {
      setEnvoi(false)
    }
  }

  const colonnes = [
    { libelle: 'Partenaire', rendu: (contrat: ContratAdmin) => contrat.nomPartenaire },
    { libelle: 'Objet', rendu: (contrat: ContratAdmin) => contrat.objet ?? 'Convention de partenariat' },
    { libelle: 'Début', rendu: (contrat: ContratAdmin) => formaterDate(contrat.dateDebut) },
    { libelle: 'Fin', rendu: (contrat: ContratAdmin) => formaterDate(contrat.dateFin) },
    { libelle: 'Statut', rendu: (contrat: ContratAdmin) => <BadgeEtat couleur={contrat.statut === 'ACTIF' ? 'vert' : contrat.statut === 'RENOUVELLEMENT_DEMANDE' ? 'ambre' : 'gris'}>{contrat.statut.replaceAll('_', ' ')}</BadgeEtat> },
    {
      libelle: 'Action',
      rendu: (contrat: ContratAdmin) => contrat.statut === 'RENOUVELLEMENT_DEMANDE' && !modeMaquette ? (
        <div className="flex gap-2">
          <Bouton taille="petit" disabled={envoi} onClick={() => void deciderRenouvellement(contrat, true)}><Check className="size-4" /> Accepter</Bouton>
          <Bouton taille="petit" variante="secondaire" disabled={envoi} onClick={() => void deciderRenouvellement(contrat, false)}><X className="size-4" /> Refuser</Bouton>
        </div>
      ) : '—',
    },
  ] as const

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {modeMaquette && <span className="mb-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">Mode maquette</span>}
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Conventions</h1>
          <p className="mt-1 text-sm text-slate-500">Suivi des conventions et demandes de renouvellement.</p>
        </div>
        <div className="flex gap-2">
          {!modeMaquette && <Bouton onClick={() => setAfficherFormulaire((visible) => !visible)}><Plus className="size-4" /> Nouvelle convention</Bouton>}
          <Bouton variante="secondaire" chargement={chargement} onClick={() => { setChargement(true); void charger() }}><RefreshCw className="size-4" /> Actualiser</Bouton>
        </div>
      </div>
      {erreur && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{erreur}</p>}
      {succes && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{succes}</p>}
      {afficherFormulaire && <Carte className="p-5">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => void creerConvention(event)}>
          <label className="text-sm font-medium text-slate-700">Identifiant partenaire<Champ required type="number" min="1" value={formulaire.idPartenaire || ''} onChange={(event) => setFormulaire({ ...formulaire, idPartenaire: Number(event.target.value) })} /></label>
          <label className="text-sm font-medium text-slate-700">Objet<Champ required value={formulaire.objet} onChange={(event) => setFormulaire({ ...formulaire, objet: event.target.value })} /></label>
          <label className="text-sm font-medium text-slate-700">Date de début<Champ required type="date" value={formulaire.dateDebut} onChange={(event) => setFormulaire({ ...formulaire, dateDebut: event.target.value })} /></label>
          <label className="text-sm font-medium text-slate-700">Date de fin<Champ required type="date" value={formulaire.dateFin} onChange={(event) => setFormulaire({ ...formulaire, dateFin: event.target.value })} /></label>
          <label className="text-sm font-medium text-slate-700">Statut<select className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" value={formulaire.statut} onChange={(event) => setFormulaire({ ...formulaire, statut: event.target.value as StatutContratAdmin })}>{STATUTS.map((statut) => <option key={statut}>{statut}</option>)}</select></label>
          <div className="flex items-end gap-2"><Bouton type="submit" chargement={envoi}>Créer</Bouton><Bouton type="button" variante="secondaire" onClick={() => setAfficherFormulaire(false)}>Annuler</Bouton></div>
        </form>
      </Carte>}
      {chargement && contrats.length === 0 ? <IndicateurChargement texte="Chargement des conventions…" className="py-16" /> : <Tableau donnees={contrats} colonnes={colonnes} cle={(contrat) => String(contrat.id)} vide="Aucune convention à afficher." />}
      <p className="text-xs text-slate-500">Une convention signée doit être versionnée côté backend avant toute modification en place.</p>
    </div>
  )
}
