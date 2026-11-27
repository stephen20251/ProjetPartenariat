import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Check, LoaderCircle, Plus, Trash2 } from 'lucide-react'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Etiquette } from '@/composants/ui/Etiquette'
import { appelerApi, ErreurApi } from '@/lib/api'

interface MatriculeAutorise {
  id: number
  numeroMatricule: string
  utilise: boolean
  dateAjout: string
}

/** Gère les matricules validés requis pour l'inscription étudiant (RG1). */
export default function PageMatricules() {
  const [matricules, setMatricules] = useState<MatriculeAutorise[] | null>(null)
  const [saisie, setSaisie] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [suppression, setSuppression] = useState<number | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const chargerMatricules = useCallback(async () => {
    try {
      const resultats =
        await appelerApi<MatriculeAutorise[]>('/admin/matricules')
      setMatricules(resultats)
    } catch (cause) {
      setMatricules((courants) => courants ?? [])
      setErreur(
        cause instanceof ErreurApi
          ? cause.message
          : 'Impossible de charger les matricules.',
      )
    }
  }, [])

  // Synchronize this page with the backend-owned matricule list.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void chargerMatricules()
  }, [chargerMatricules])

  async function ajouterMatricules(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const numeros = [
      ...new Set(
        saisie
          .split(/[\s,;]+/)
          .map((numero) => numero.trim().toUpperCase())
          .filter(Boolean),
      ),
    ]
    if (numeros.length === 0) {
      setErreur('Saisissez au moins un numéro matricule.')
      return
    }

    setEnvoi(true)
    setErreur(null)
    setMessage(null)
    try {
      const ajoutes = await appelerApi<MatriculeAutorise[]>(
        '/admin/matricules',
        {
          method: 'POST',
          body: JSON.stringify({ matricules: numeros }),
        },
      )
      setSaisie('')
      setMessage(
        ajoutes.length === 0
          ? 'Tous ces matricules étaient déjà autorisés.'
          : `${ajoutes.length} matricule${ajoutes.length > 1 ? 's' : ''} ajouté${ajoutes.length > 1 ? 's' : ''}.`,
      )
      await chargerMatricules()
    } catch (cause) {
      setErreur(
        cause instanceof ErreurApi
          ? cause.message
          : 'Impossible d’ajouter les matricules.',
      )
    } finally {
      setEnvoi(false)
    }
  }

  async function supprimerMatricule(matricule: MatriculeAutorise) {
    setSuppression(matricule.id)
    setErreur(null)
    setMessage(null)
    try {
      await appelerApi<void>(`/admin/matricules/${matricule.id}`, {
        method: 'DELETE',
      })
      setMessage(`Le matricule ${matricule.numeroMatricule} a été supprimé.`)
      await chargerMatricules()
    } catch (cause) {
      setErreur(
        cause instanceof ErreurApi
          ? cause.message
          : 'Impossible de supprimer ce matricule.',
      )
    } finally {
      setSuppression(null)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-sm font-semibold text-brand-700">
          Administration
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          Matricules étudiants
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Autorisez les matricules validés par l’établissement. Un étudiant
          pourra ensuite créer son compte avec l’un de ces numéros (RG1).
        </p>
      </header>

      <Carte className="space-y-4">
        <div>
          <h2 className="font-semibold text-slate-900">
            Ajouter des matricules autorisés
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Vous pouvez en saisir plusieurs, séparés par une virgule, un espace
            ou un retour à la ligne.
          </p>
        </div>

        <form onSubmit={ajouterMatricules} className="space-y-3">
          <div>
            <Etiquette htmlFor="matricules">Numéro(s) matricule</Etiquette>
            <Champ
              id="matricules"
              value={saisie}
              onChange={(event) => setSaisie(event.target.value)}
              placeholder="Ex. EMIT002"
              autoComplete="off"
              className="mt-1.5 min-h-11 rounded-xl"
            />
          </div>
          <Bouton type="submit" chargement={envoi}>
            <Plus className="size-4" aria-hidden="true" />
            Ajouter
          </Bouton>
        </form>

        {erreur && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {erreur}
          </p>
        )}
        {message && (
          <p
            role="status"
            className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          >
            {message}
          </p>
        )}
      </Carte>

      <Carte className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold text-slate-900">
            Liste des matricules
          </h2>
          {matricules !== null && (
            <span className="text-sm text-slate-500">
              {matricules.length} au total
            </span>
          )}
        </div>

        {matricules === null ? (
          <p className="flex items-center gap-2 py-4 text-sm text-slate-600">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Chargement des matricules…
          </p>
        ) : erreur && matricules.length === 0 ? (
          <p className="text-sm text-slate-600">
            La liste ne peut pas être affichée pour le moment.
          </p>
        ) : matricules.length === 0 ? (
          <p className="py-4 text-sm text-slate-600">
            Aucun matricule validé. Ajoutez-en un pour permettre les
            inscriptions étudiantes.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {matricules.map((matricule) => (
              <li
                key={matricule.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-medium text-slate-900">
                    {matricule.numeroMatricule}
                  </span>
                  {matricule.utilise ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      <Check className="size-3.5" aria-hidden="true" />
                      Compte créé
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
                      En attente d’inscription
                    </span>
                  )}
                </div>
                <Bouton
                  variante="danger"
                  taille="petit"
                  disabled={matricule.utilise || suppression !== null}
                  chargement={suppression === matricule.id}
                  aria-label={`Supprimer ${matricule.numeroMatricule}`}
                  onClick={() => void supprimerMatricule(matricule)}
                  title={
                    matricule.utilise
                      ? 'Un compte étudiant utilise déjà ce matricule'
                      : 'Supprimer ce matricule autorisé'
                  }
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Supprimer
                </Bouton>
              </li>
            ))}
          </ul>
        )}
      </Carte>
    </div>
  )
}
