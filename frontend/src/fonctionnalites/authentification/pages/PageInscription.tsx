import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Building2, UserRoundPlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Etiquette } from '@/composants/ui/Etiquette'
import { useAuth } from '../contexte/AuthContext'
import type { InscriptionEtudiant, InscriptionPartenaire } from '../types'

type TypeInscription = 'etudiant' | 'partenaire'

const VALEURS_INITIALES: InscriptionEtudiant = {
  numeroMatricule: '',
  nom: '',
  prenom: '',
  email: '',
  filiere: '',
  niveau: '',
  motDePasse: '',
}

const VALEURS_PARTENAIRE_INITIALES: InscriptionPartenaire = {
  nomEntreprise: '',
  secteur: '',
  contactEmail: '',
  telephone: '',
  adresse: '',
  description: '',
  motDePasse: '',
}

/** Formulaires d'inscription étudiant ou partenaire. */
export default function PageInscription() {
  const { inscrireEtudiant, inscrirePartenaire } = useAuth()
  const naviguer = useNavigate()
  const [typeInscription, setTypeInscription] = useState<TypeInscription>('etudiant')
  const [formulaire, setFormulaire] = useState(VALEURS_INITIALES)
  const [formulairePartenaire, setFormulairePartenaire] = useState(
    VALEURS_PARTENAIRE_INITIALES,
  )
  const [confirmationMotDePasse, setConfirmationMotDePasse] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  function modifier(champ: keyof InscriptionEtudiant, valeur: string) {
    setFormulaire((courant) => ({ ...courant, [champ]: valeur }))
  }

  function modifierPartenaire(champ: keyof InscriptionPartenaire, valeur: string) {
    setFormulairePartenaire((courant) => ({ ...courant, [champ]: valeur }))
  }

  async function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault()
    setErreur(null)

    if (typeInscription === 'etudiant') {
      if (
        !formulaire.numeroMatricule.trim() ||
        !formulaire.nom.trim() ||
        !formulaire.prenom.trim() ||
        !formulaire.email.trim()
      ) {
        setErreur('Veuillez remplir tous les champs obligatoires.')
        return
      }

      if (formulaire.motDePasse !== confirmationMotDePasse) {
        setErreur('Les deux mots de passe ne correspondent pas.')
        return
      }
    } else if (
      !formulairePartenaire.nomEntreprise.trim() ||
      !formulairePartenaire.contactEmail.trim() ||
      !formulairePartenaire.motDePasse.trim()
    ) {
      setErreur('Veuillez remplir tous les champs obligatoires.')
      return
    } else if (
      formulairePartenaire.motDePasse !== confirmationMotDePasse
    ) {
      setErreur('Les deux mots de passe ne correspondent pas.')
      return
    }

    setEnvoi(true)
    try {
      if (typeInscription === 'etudiant') {
        await inscrireEtudiant({
          ...formulaire,
          numeroMatricule: formulaire.numeroMatricule.trim().toUpperCase(),
          nom: formulaire.nom.trim(),
          prenom: formulaire.prenom.trim(),
          email: formulaire.email.trim().toLowerCase(),
          filiere: formulaire.filiere.trim(),
          niveau: formulaire.niveau.trim(),
        })
        naviguer('/espace-etudiant', { replace: true })
      } else {
        await inscrirePartenaire({
          ...formulairePartenaire,
          nomEntreprise: formulairePartenaire.nomEntreprise.trim(),
          secteur: formulairePartenaire.secteur.trim(),
          contactEmail: formulairePartenaire.contactEmail.trim().toLowerCase(),
          telephone: formulairePartenaire.telephone.trim(),
          adresse: formulairePartenaire.adresse.trim(),
          description: formulairePartenaire.description.trim(),
        })
        naviguer('/espace-partenaire', { replace: true })
      }
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'Impossible de créer votre compte pour le moment.',
      )
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <Carte className="w-full max-w-xl space-y-6 p-5 sm:p-8">
        <header>
          <Link
            to="/connexion"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:text-brand-900"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Retour à la connexion
          </Link>
          <div className="mt-6 flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <UserRoundPlus className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-brand-700">Créer un compte</p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                Inscription
              </h1>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Choisissez le type de compte à créer. Les champs marqués d’un
            astérisque sont obligatoires.
          </p>
        </header>

        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Type de compte">
          <Bouton
            type="button"
            variante={typeInscription === 'etudiant' ? 'primaire' : 'secondaire'}
            aria-pressed={typeInscription === 'etudiant'}
            onClick={() => {
              setTypeInscription('etudiant')
              setErreur(null)
              setConfirmationMotDePasse('')
            }}
            className="w-full !rounded-full"
          >
            <UserRoundPlus className="size-4" aria-hidden="true" />
            Étudiant
          </Bouton>
          <Bouton
            type="button"
            variante={typeInscription === 'partenaire' ? 'primaire' : 'secondaire'}
            aria-pressed={typeInscription === 'partenaire'}
            onClick={() => {
              setTypeInscription('partenaire')
              setErreur(null)
              setConfirmationMotDePasse('')
            }}
            className="w-full !rounded-full"
          >
            <Building2 className="size-4" aria-hidden="true" />
            Partenaire
          </Bouton>
        </div>

        {typeInscription === 'etudiant' ? (
          <form onSubmit={soumettre} className="space-y-4">
            <p className="text-sm text-slate-600">
              Utilisez le matricule validé par l’EMIT.
            </p>
          <div>
            <Etiquette htmlFor="numeroMatricule">Numéro matricule *</Etiquette>
            <Champ
              id="numeroMatricule"
              autoComplete="username"
              required
              value={formulaire.numeroMatricule}
              onChange={(event) => modifier('numeroMatricule', event.target.value)}
              className="mt-1.5 min-h-11 rounded-full px-4"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Etiquette htmlFor="prenom">Prénom *</Etiquette>
              <Champ
                id="prenom"
                autoComplete="given-name"
                required
                value={formulaire.prenom}
                onChange={(event) => modifier('prenom', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>
            <div>
              <Etiquette htmlFor="nom">Nom *</Etiquette>
              <Champ
                id="nom"
                autoComplete="family-name"
                required
                value={formulaire.nom}
                onChange={(event) => modifier('nom', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>
          </div>

          <div>
            <Etiquette htmlFor="email">Adresse email *</Etiquette>
            <Champ
              id="email"
              type="email"
              autoComplete="email"
              required
              value={formulaire.email}
              onChange={(event) => modifier('email', event.target.value)}
              className="mt-1.5 min-h-11 rounded-full px-4"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Etiquette htmlFor="filiere">Filière (facultatif)</Etiquette>
              <Champ
                id="filiere"
                value={formulaire.filiere}
                onChange={(event) => modifier('filiere', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>
            <div>
              <Etiquette htmlFor="niveau">Niveau (facultatif)</Etiquette>
              <Champ
                id="niveau"
                value={formulaire.niveau}
                onChange={(event) => modifier('niveau', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>
          </div>

          <div>
            <Etiquette htmlFor="motDePasseInscription">Mot de passe *</Etiquette>
            <Champ
              id="motDePasseInscription"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={formulaire.motDePasse}
              onChange={(event) => modifier('motDePasse', event.target.value)}
              className="mt-1.5 min-h-11 rounded-full px-4"
              aria-describedby="aide-mot-de-passe"
            />
            <p id="aide-mot-de-passe" className="mt-1.5 text-xs text-slate-500">
              6 caractères minimum.
            </p>
          </div>

          <div>
            <Etiquette htmlFor="confirmationMotDePasse">
              Confirmer le mot de passe *
            </Etiquette>
            <Champ
              id="confirmationMotDePasse"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={confirmationMotDePasse}
              onChange={(event) => setConfirmationMotDePasse(event.target.value)}
              className="mt-1.5 min-h-11 rounded-full px-4"
            />
          </div>

          {erreur && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {erreur}
            </p>
          )}

          <Bouton type="submit" chargement={envoi} className="w-full !rounded-full">
            {envoi ? 'Création du compte…' : 'Créer mon compte étudiant'}
          </Bouton>
          </form>
        ) : (
          <form onSubmit={soumettre} className="space-y-4">
            <p className="text-sm text-slate-600">
              Renseignez les informations de votre entreprise.
            </p>

            <div>
              <Etiquette htmlFor="nomEntreprise">Nom de l’entreprise *</Etiquette>
              <Champ
                id="nomEntreprise"
                autoComplete="organization"
                required
                value={formulairePartenaire.nomEntreprise}
                onChange={(event) => modifierPartenaire('nomEntreprise', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Etiquette htmlFor="secteur">Secteur d’activité</Etiquette>
                <Champ
                  id="secteur"
                  autoComplete="organization-title"
                  value={formulairePartenaire.secteur}
                  onChange={(event) => modifierPartenaire('secteur', event.target.value)}
                  className="mt-1.5 min-h-11 rounded-full px-4"
                />
              </div>
              <div>
                <Etiquette htmlFor="telephone">Téléphone</Etiquette>
                <Champ
                  id="telephone"
                  type="tel"
                  autoComplete="tel"
                  value={formulairePartenaire.telephone}
                  onChange={(event) => modifierPartenaire('telephone', event.target.value)}
                  className="mt-1.5 min-h-11 rounded-full px-4"
                />
              </div>
            </div>

            <div>
              <Etiquette htmlFor="contactEmail">Email de contact *</Etiquette>
              <Champ
                id="contactEmail"
                type="email"
                autoComplete="email"
                required
                value={formulairePartenaire.contactEmail}
                onChange={(event) => modifierPartenaire('contactEmail', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>

            <div>
              <Etiquette htmlFor="adresse">Adresse</Etiquette>
              <Champ
                id="adresse"
                autoComplete="street-address"
                value={formulairePartenaire.adresse}
                onChange={(event) => modifierPartenaire('adresse', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>

            <div>
              <Etiquette htmlFor="description">Description de l’entreprise</Etiquette>
              <Champ
                id="description"
                value={formulairePartenaire.description}
                onChange={(event) => modifierPartenaire('description', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>

            <div>
              <Etiquette htmlFor="motDePassePartenaire">Mot de passe *</Etiquette>
              <Champ
                id="motDePassePartenaire"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={formulairePartenaire.motDePasse}
                onChange={(event) => modifierPartenaire('motDePasse', event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
                aria-describedby="aide-mot-de-passe"
              />
              <p id="aide-mot-de-passe" className="mt-1.5 text-xs text-slate-500">
                6 caractères minimum.
              </p>
            </div>

            <div>
              <Etiquette htmlFor="confirmationMotDePasse">
                Confirmer le mot de passe *
              </Etiquette>
              <Champ
                id="confirmationMotDePasse"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={confirmationMotDePasse}
                onChange={(event) => setConfirmationMotDePasse(event.target.value)}
                className="mt-1.5 min-h-11 rounded-full px-4"
              />
            </div>

            {erreur && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {erreur}
              </p>
            )}

            <Bouton type="submit" chargement={envoi} className="w-full !rounded-full">
              {envoi ? 'Création du compte…' : 'Créer mon compte partenaire'}
            </Bouton>
          </form>
        )}
      </Carte>
    </main>
  )
}
