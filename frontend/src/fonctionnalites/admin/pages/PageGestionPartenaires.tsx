import { useEffect, useMemo, useState } from 'react'
import { Clock3, Pencil, Search, Trash2, UserCheck, UserX, UsersRound, X } from 'lucide-react'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { CarteStat } from '@/composants/ui/CarteStat'
import { Champ } from '@/composants/ui/Champ'
import { IndicateurChargement } from '@/composants/ui/IndicateurChargement'
import { Tableau } from '@/composants/ui/Tableau'
import { environnement } from '@/config/environnement'
import {
  changerEtatCompteMaquette,
  modifierPartenaireAdmin,
  obtenirPartenairesAdmin,
  supprimerPartenaireAdmin,
} from '../api/admin.api'
import type { EntreePartenaireAdmin, PartenaireAdmin } from '../types'

type EtatComptePartenaire = NonNullable<PartenaireAdmin['etatCompte']>

const LIBELLES_COMPTE: Record<EtatComptePartenaire, string> = {
  VALIDE: 'Validé',
  EN_ATTENTE: 'En attente',
  DESACTIVE: 'Désactivé',
  ARCHIVE: 'Archivé',
}

const COULEURS_COMPTE = {
  VALIDE: 'vert',
  EN_ATTENTE: 'ambre',
  DESACTIVE: 'gris',
  ARCHIVE: 'gris',
} as const

export default function PageGestionPartenaires() {
  const [partenaires, setPartenaires] = useState<PartenaireAdmin[]>([])
  const [recherche, setRecherche] = useState('')
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)
  const [partenaireEdite, setPartenaireEdite] = useState<PartenaireAdmin | null>(null)
  const [formulaire, setFormulaire] = useState<EntreePartenaireAdmin | null>(null)
  const modeMaquette = environnement.modeMaquette

  useEffect(() => {
    obtenirPartenairesAdmin()
      .then(setPartenaires)
      .catch((cause: unknown) => setErreur(cause instanceof Error ? cause.message : 'Chargement impossible.'))
      .finally(() => setChargement(false))
  }, [])

  const listeVisible = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase('fr')
    return partenaires.filter((partenaire) =>
      `${partenaire.nomEntreprise} ${partenaire.secteur} ${partenaire.contactEmail}`
        .toLocaleLowerCase('fr')
        .includes(terme),
    )
  }, [partenaires, recherche])
  const partenairesActifs = partenaires.filter((partenaire) => partenaire.statut === 'ACTIF').length
  const comptesEnAttente = partenaires.filter((partenaire) => partenaire.etatCompte === 'EN_ATTENTE').length
  const comptesDesactives = partenaires.filter((partenaire) => partenaire.etatCompte === 'DESACTIVE').length

  async function changerEtat(partenaire: PartenaireAdmin) {
    const prochainEtat: EtatComptePartenaire =
      partenaire.etatCompte === 'EN_ATTENTE'
        ? 'VALIDE'
        : partenaire.etatCompte === 'VALIDE'
          ? 'DESACTIVE'
          : partenaire.etatCompte === 'DESACTIVE'
            ? 'ARCHIVE'
            : 'VALIDE'
    try {
      const misAJour = await changerEtatCompteMaquette(partenaire.id, prochainEtat)
      setPartenaires((courants) => courants.map((element) => element.id === misAJour.id ? misAJour : element))
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Mise à jour impossible.')
    }
  }

  function commencerModification(partenaire: PartenaireAdmin) {
    setPartenaireEdite(partenaire)
    setFormulaire({
      nomEntreprise: partenaire.nomEntreprise,
      secteur: partenaire.secteur,
      contactEmail: partenaire.contactEmail,
      telephone: partenaire.telephone,
      adresse: partenaire.adresse ?? null,
      description: partenaire.description ?? null,
    })
    setErreur(null)
    setSucces(null)
  }

  async function enregistrerModification(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!partenaireEdite || !formulaire) return
    setEnvoi(true)
    setErreur(null)
    setSucces(null)
    try {
      const misAJour = await modifierPartenaireAdmin(partenaireEdite.id, formulaire)
      setPartenaires((courants) => courants.map((element) =>
        element.id === misAJour.id ? misAJour : element,
      ))
      setPartenaireEdite(null)
      setFormulaire(null)
      setSucces(`Le partenaire ${misAJour.nomEntreprise} a été modifié.`)
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Modification impossible.')
    } finally {
      setEnvoi(false)
    }
  }

  async function supprimerPartenaire(partenaire: PartenaireAdmin) {
    if (!window.confirm(
      `Supprimer définitivement ${partenaire.nomEntreprise} ? Cette action n’est pas un archivage.${partenaire.nombreProjets > 0 ? ` Le partenaire a ${partenaire.nombreProjets} projet(s) et le backend peut refuser la suppression.` : ''}`,
    )) return
    setEnvoi(true)
    setErreur(null)
    setSucces(null)
    try {
      await supprimerPartenaireAdmin(partenaire.id)
      setPartenaires((courants) => courants.filter((element) => element.id !== partenaire.id))
      setSucces(`Le partenaire ${partenaire.nomEntreprise} a été supprimé.`)
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Suppression impossible.')
    } finally {
      setEnvoi(false)
    }
  }

  const colonnes = [
    {
      libelle: 'Partenaire',
      rendu: (partenaire: PartenaireAdmin) => <div><p className="font-medium text-slate-900">{partenaire.nomEntreprise}</p><p className="text-xs text-slate-500">{partenaire.secteur}</p></div>,
    },
    { libelle: 'Contact', rendu: (partenaire: PartenaireAdmin) => <div><p>{partenaire.contactEmail}</p><p className="text-xs text-slate-500">{partenaire.telephone ?? 'Téléphone non renseigné'}</p></div> },
    {
      libelle: 'Statut serveur',
      rendu: (partenaire: PartenaireAdmin) => <BadgeEtat couleur={partenaire.statut === 'ACTIF' ? 'vert' : 'gris'}>{partenaire.statut === 'ACTIF' ? 'Actif' : 'Inactif'}</BadgeEtat>,
    },
    { libelle: 'Compte (maquette)', rendu: (partenaire: PartenaireAdmin) => modeMaquette ? <BadgeEtat couleur={COULEURS_COMPTE[partenaire.etatCompte ?? 'EN_ATTENTE']}>{LIBELLES_COMPTE[partenaire.etatCompte ?? 'EN_ATTENTE']}</BadgeEtat> : '—' },
    { libelle: 'Projets', rendu: (partenaire: PartenaireAdmin) => partenaire.nombreProjets },
    {
      libelle: modeMaquette ? 'Action (maquette)' : 'Actions',
      rendu: (partenaire: PartenaireAdmin) => modeMaquette
        ? <Bouton taille="petit" variante="secondaire" onClick={() => void changerEtat(partenaire)}>{partenaire.etatCompte === 'EN_ATTENTE' ? 'Valider' : partenaire.etatCompte === 'VALIDE' ? 'Désactiver' : partenaire.etatCompte === 'DESACTIVE' ? 'Archiver' : 'Réactiver'}</Bouton>
        : <div className="flex flex-wrap gap-2">
          <Bouton taille="petit" variante="secondaire" disabled={envoi} onClick={() => commencerModification(partenaire)}><Pencil className="size-4" aria-hidden="true" /> Modifier</Bouton>
          <Bouton taille="petit" variante="danger" disabled={envoi} onClick={() => void supprimerPartenaire(partenaire)}><Trash2 className="size-4" aria-hidden="true" /> Supprimer</Bouton>
        </div>,
    },
  ] as const

  return (
    <div className="space-y-6">
      <div>
        {modeMaquette && <span className="mb-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">Mode maquette · données fictives</span>}
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Partenaires</h1>
        <p className="mt-1 text-sm text-slate-500">Recherche et suivi des comptes partenaires.</p>
      </div>
      <section aria-label="Indicateurs des partenaires" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CarteStat libelle="Partenaires" valeur={partenaires.length} Icone={UsersRound} />
        <CarteStat libelle="Partenaires actifs" valeur={partenairesActifs} Icone={UserCheck} accent="bg-emerald-50 text-emerald-600" />
        <CarteStat libelle="Comptes en attente" valeur={comptesEnAttente} Icone={Clock3} accent="bg-amber-50 text-amber-600" />
        <CarteStat libelle="Comptes désactivés" valeur={comptesDesactives} Icone={UserX} accent="bg-slate-100 text-slate-600" />
      </section>
      <Carte className="p-4">
        <label htmlFor="recherche-partenaires" className="mb-2 block text-sm font-medium text-slate-700">Rechercher un partenaire</label>
        <div className="relative max-w-lg">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-slate-400" aria-hidden="true" />
          <Champ id="recherche-partenaires" value={recherche} onChange={(event) => setRecherche(event.target.value)} placeholder="Nom, secteur ou email" className="pl-9" />
        </div>
      </Carte>
      {erreur && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{erreur}</p>}
      {succes && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{succes}</p>}
      {chargement ? <IndicateurChargement texte="Chargement des partenaires…" className="py-16" /> : <Tableau donnees={listeVisible} colonnes={colonnes} cle={(partenaire) => String(partenaire.id)} vide="Aucun partenaire trouvé." />}
      {partenaireEdite && formulaire && <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !envoi) {
            setPartenaireEdite(null)
            setFormulaire(null)
          }
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="titre-modification-partenaire"
          className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="titre-modification-partenaire" className="text-lg font-semibold text-slate-900">Modifier {partenaireEdite.nomEntreprise}</h2>
              <p className="mt-1 text-sm text-slate-500">L’adresse email de contact synchronise le login du compte partenaire.</p>
            </div>
            <Bouton
              variante="fantome"
              taille="petit"
              aria-label="Fermer la modification"
              disabled={envoi}
              onClick={() => { setPartenaireEdite(null); setFormulaire(null) }}
            >
              <X className="size-4" aria-hidden="true" />
            </Bouton>
          </div>
          <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={(event) => void enregistrerModification(event)}>
            <label className="text-sm font-medium text-slate-700">Nom de l’entreprise
              <Champ className="mt-1" value={formulaire.nomEntreprise} onChange={(event) => setFormulaire({ ...formulaire, nomEntreprise: event.target.value })} required disabled={envoi} />
            </label>
            <label className="text-sm font-medium text-slate-700">Secteur
              <Champ className="mt-1" value={formulaire.secteur ?? ''} onChange={(event) => setFormulaire({ ...formulaire, secteur: event.target.value })} disabled={envoi} />
            </label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">Email de contact
              <Champ className="mt-1" type="email" value={formulaire.contactEmail} onChange={(event) => setFormulaire({ ...formulaire, contactEmail: event.target.value })} required disabled={envoi} />
            </label>
            <label className="text-sm font-medium text-slate-700">Téléphone
              <Champ className="mt-1" type="tel" value={formulaire.telephone ?? ''} onChange={(event) => setFormulaire({ ...formulaire, telephone: event.target.value || null })} disabled={envoi} />
            </label>
            <label className="text-sm font-medium text-slate-700">Adresse
              <Champ className="mt-1" value={formulaire.adresse ?? ''} onChange={(event) => setFormulaire({ ...formulaire, adresse: event.target.value || null })} disabled={envoi} />
            </label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">Description
              <textarea className="mt-1 block min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 focus:outline-none" value={formulaire.description ?? ''} onChange={(event) => setFormulaire({ ...formulaire, description: event.target.value || null })} disabled={envoi} />
            </label>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Bouton type="button" variante="secondaire" disabled={envoi} onClick={() => { setPartenaireEdite(null); setFormulaire(null) }}>Annuler</Bouton>
              <Bouton type="submit" chargement={envoi}>Enregistrer</Bouton>
            </div>
          </form>
        </section>
      </div>}
      {modeMaquette && <p className="text-xs text-slate-500">Les états de compte, la validation, la désactivation et l’archivage sont simulés. L’API ne documente pas ces transitions ; son statut ACTIF/INACTIF est calculé côté serveur. Aucun partenaire n’est supprimé.</p>}
    </div>
  )
}
