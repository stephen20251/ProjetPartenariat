import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import { CheckCircle2, Download, FileText, Search, Upload, X } from 'lucide-react'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Etiquette } from '@/composants/ui/Etiquette'
import { Squelette } from '@/composants/ui/Squelette'
import { ZoneDeTexte } from '@/composants/ui/ZoneDeTexte'
import { cn } from '@/lib/utils'
import { etudiantApi, messageErreur, validerFichierCv } from '../api/etudiant.api'
import { Bandeau, EnTetePage } from '../composants/Elements'
import type { CompetenceEtudiant, EtudiantProfil, ResultatDepotCv } from '../types'

export default function PageProfilEtudiant() {
  const [profil, setProfil] = useState<EtudiantProfil | null>(null)
  const [referentiel, setReferentiel] = useState<CompetenceEtudiant[]>([])
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')
  const [enregistrement, setEnregistrement] = useState(false)
  const [depot, setDepot] = useState(false)
  const [glisser, setGlisser] = useState(false)
  const [resultatCv, setResultatCv] = useState<ResultatDepotCv | null>(null)
  const [selection, setSelection] = useState<Set<number>>(new Set())
  const [filtre, setFiltre] = useState('')
  const [majCompetences, setMajCompetences] = useState(false)
  const fichierRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let actif = true
    Promise.all([etudiantApi.getProfil(), etudiantApi.getReferentielCompetences()])
      .then(([p, r]) => {
        if (!actif) return
        setProfil(p)
        setSelection(new Set(p.competences.map((c) => c.id)))
        setReferentiel([...r].sort((a, b) => a.nom.localeCompare(b.nom)))
      })
      .catch((cause) => actif && setErreur(messageErreur(cause, 'Impossible de charger le profil.')))
    return () => {
      actif = false
    }
  }, [])

  function annoncer(message: string) {
    setErreur('')
    setSucces(message)
    window.setTimeout(() => setSucces(''), 4000)
  }

  async function enregistrerInfos(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const f = new FormData(event.currentTarget)
    const champ = (nom: string) => String(f.get(nom) ?? '').trim()
    setEnregistrement(true)
    try {
      const maj = await etudiantApi.modifierProfil({
        nom: champ('nom'),
        prenom: champ('prenom'),
        email: champ('email'),
        filiere: champ('filiere'),
        niveau: champ('niveau'),
        bio: champ('bio'),
      })
      setProfil(maj)
      annoncer('Profil mis à jour.')
    } catch (cause) {
      setSucces('')
      setErreur(messageErreur(cause, 'Erreur lors de la mise à jour du profil.'))
    } finally {
      setEnregistrement(false)
    }
  }

  async function deposer(fichier: File) {
    const invalide = validerFichierCv(fichier)
    if (invalide) {
      setSucces('')
      setErreur(invalide)
      return
    }
    setDepot(true)
    try {
      const resultat = await etudiantApi.uploaderCv(fichier)
      setResultatCv(resultat)
      const p = await etudiantApi.getProfil()
      setProfil(p)
      setSelection(new Set(p.competences.map((c) => c.id)))
      annoncer(`CV « ${resultat.nomFichier} » déposé : ${resultat.competencesDetectees.length} compétence(s) détectée(s).`)
    } catch (cause) {
      setSucces('')
      setErreur(messageErreur(cause, 'Erreur lors du dépôt du CV.'))
    } finally {
      setDepot(false)
    }
  }

  function surChoixFichier(event: ChangeEvent<HTMLInputElement>) {
    const fichier = event.target.files?.[0]
    event.target.value = ''
    if (fichier) void deposer(fichier)
  }

  function surDepot(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setGlisser(false)
    const fichier = event.dataTransfer.files?.[0]
    if (fichier) void deposer(fichier)
  }

  async function telechargerCv() {
    if (!profil) return
    try {
      const blob = await etudiantApi.telechargerCv(profil.id)
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank', 'noopener')
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible d’ouvrir le CV.'))
    }
  }

  function basculer(id: number) {
    setSelection((actuelle) => {
      const suivante = new Set(actuelle)
      if (suivante.has(id)) suivante.delete(id)
      else suivante.add(id)
      return suivante
    })
  }

  async function enregistrerCompetences() {
    setMajCompetences(true)
    try {
      const maj = await etudiantApi.majCompetences([...selection])
      setProfil(maj)
      setSelection(new Set(maj.competences.map((c) => c.id)))
      annoncer('Compétences enregistrées. Vos recommandations sont mises à jour.')
    } catch (cause) {
      setErreur(messageErreur(cause, 'Erreur lors de l’enregistrement des compétences.'))
    } finally {
      setMajCompetences(false)
    }
  }

  const competencesFiltrees = useMemo(() => {
    const q = filtre.trim().toLowerCase()
    return q ? referentiel.filter((c) => c.nom.toLowerCase().includes(q)) : referentiel
  }, [filtre, referentiel])

  const selectionModifiee =
    profil !== null &&
    (selection.size !== profil.competences.length ||
      profil.competences.some((c) => !selection.has(c.id)))

  const nomsSelection = referentiel.filter((c) => selection.has(c.id))

  return (
    <div className="space-y-6">
      <EnTetePage
        titre="Mon profil & CV"
        description="Tenez votre profil à jour : il sert au matching avec les projets et offres des partenaires."
      />

      {succes && <Bandeau type="succes" onFermer={() => setSucces('')}>{succes}</Bandeau>}
      {erreur && <Bandeau type="erreur" onFermer={() => setErreur('')}>{erreur}</Bandeau>}

      <div className="grid gap-6 lg:grid-cols-3">
        <Carte className="lg:col-span-2">
          <h2 className="mb-4 border-b border-slate-100 pb-3 text-lg font-semibold text-slate-900">
            Informations personnelles
          </h2>
          {!profil ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }, (_, i) => <Squelette key={i} className="h-14" />)}
            </div>
          ) : (
            <form onSubmit={(e) => void enregistrerInfos(e)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <Etiquette htmlFor="matricule">Matricule</Etiquette>
                  <Champ id="matricule" defaultValue={profil.numeroMatricule} disabled />
                </div>
                <div className="space-y-1">
                  <Etiquette htmlFor="email">Email</Etiquette>
                  <Champ id="email" name="email" type="email" defaultValue={profil.email} required />
                </div>
                <div className="space-y-1">
                  <Etiquette htmlFor="nom">Nom</Etiquette>
                  <Champ id="nom" name="nom" defaultValue={profil.nom} required />
                </div>
                <div className="space-y-1">
                  <Etiquette htmlFor="prenom">Prénom</Etiquette>
                  <Champ id="prenom" name="prenom" defaultValue={profil.prenom} required />
                </div>
                <div className="space-y-1">
                  <Etiquette htmlFor="filiere">Filière</Etiquette>
                  <Champ id="filiere" name="filiere" defaultValue={profil.filiere ?? ''} placeholder="Informatique" />
                </div>
                <div className="space-y-1">
                  <Etiquette htmlFor="niveau">Niveau</Etiquette>
                  <Champ id="niveau" name="niveau" defaultValue={profil.niveau ?? ''} placeholder="L3, M1…" />
                </div>
              </div>
              <div className="space-y-1">
                <Etiquette htmlFor="bio">Bio (visible sur le réseau social)</Etiquette>
                <ZoneDeTexte
                  id="bio"
                  name="bio"
                  rows={4}
                  defaultValue={profil.bio ?? ''}
                  placeholder="Décrivez votre parcours, vos centres d’intérêt et vos objectifs…"
                />
              </div>
              <div className="flex justify-end">
                <Bouton type="submit" chargement={enregistrement}>Enregistrer</Bouton>
              </div>
            </form>
          )}
        </Carte>

        <Carte>
          <h2 className="mb-4 border-b border-slate-100 pb-3 text-lg font-semibold text-slate-900">Dépôt de CV</h2>
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setGlisser(true)
            }}
            onDragLeave={() => setGlisser(false)}
            onDrop={surDepot}
            className={cn(
              'flex flex-col items-center rounded-xl border-2 border-dashed p-6 text-center transition-colors',
              glisser ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-slate-50',
            )}
          >
            {profil?.cvDepose ? (
              <CheckCircle2 className="mb-2 size-8 text-emerald-600" aria-hidden="true" />
            ) : (
              <Upload className="mb-2 size-8 text-slate-400" aria-hidden="true" />
            )}
            <p className="font-medium text-slate-800">
              {profil?.cvDepose ? 'CV en ligne' : 'Aucun CV déposé'}
            </p>
            <p className="mt-1 mb-4 text-xs text-slate-500">Glissez votre fichier ici ou choisissez-le.</p>
            <input
              ref={fichierRef}
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              onChange={surChoixFichier}
              className="sr-only"
              aria-label="Choisir un CV"
            />
            <Bouton variante="secondaire" chargement={depot} disabled={!profil} onClick={() => fichierRef.current?.click()}>
              {profil?.cvDepose ? 'Remplacer le CV' : 'Téléverser mon CV'}
            </Bouton>
            <p className="mt-3 text-xs text-slate-500">PDF ou TXT, 5 Mo maximum</p>
          </div>
          {profil?.cvDepose && (
            <Bouton variante="fantome" taille="petit" className="mt-3 w-full" onClick={() => void telechargerCv()}>
              <Download className="size-4" aria-hidden="true" /> Consulter mon CV
            </Bouton>
          )}
          {resultatCv && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
              <p className="flex items-center gap-2 font-medium text-emerald-800">
                <FileText className="size-4" aria-hidden="true" /> Analyse de {resultatCv.nomFichier}
              </p>
              <p className="mt-1 text-emerald-700">
                {resultatCv.competencesDetectees.length > 0
                  ? `Détectées : ${resultatCv.competencesDetectees.map((c) => c.nom).join(', ')}`
                  : 'Aucune compétence du référentiel détectée. Ajoutez-les manuellement ci-dessous.'}
              </p>
            </div>
          )}
        </Carte>
      </div>

      <Carte>
        <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Mes compétences</h2>
            <p className="text-sm text-slate-500">
              Détectées depuis votre CV ou déclarées manuellement. Elles sont utilisées pour le matching (RG4) et l’affectation aux équipes (RG8).
            </p>
          </div>
          <Bouton
            onClick={() => void enregistrerCompetences()}
            chargement={majCompetences}
            disabled={!selectionModifiee}
          >
            Enregistrer ({selection.size})
          </Bouton>
        </div>

        {nomsSelection.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {nomsSelection.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => basculer(c.id)}
                className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-800 hover:bg-brand-100"
                title="Retirer"
              >
                {c.nom} <X className="size-3" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        <div className="relative mb-3 max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <Champ
            value={filtre}
            onChange={(e) => setFiltre(e.target.value)}
            placeholder="Rechercher une compétence…"
            className="pl-9"
            aria-label="Rechercher une compétence"
          />
        </div>

        {referentiel.length === 0 ? (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 12 }, (_, i) => <Squelette key={i} className="h-8 w-24 rounded-full" />)}
          </div>
        ) : (
          <div className="flex max-h-64 flex-wrap gap-2 overflow-y-auto">
            {competencesFiltrees.map((c) => {
              const choisie = selection.has(c.id)
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={choisie}
                  onClick={() => basculer(c.id)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-sm transition-colors',
                    choisie
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-brand-400',
                  )}
                >
                  {c.nom}
                </button>
              )
            })}
            {competencesFiltrees.length === 0 && (
              <p className="text-sm text-slate-500">Aucune compétence ne correspond à « {filtre} ».</p>
            )}
          </div>
        )}
      </Carte>
    </div>
  )
}
