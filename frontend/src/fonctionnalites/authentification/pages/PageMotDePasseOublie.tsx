import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Mail } from 'lucide-react'
import { Link } from 'react-router'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Etiquette } from '@/composants/ui/Etiquette'

/** Demande de réinitialisation en attente de l'endpoint backend dédié. */
export default function PageMotDePasseOublie() {
  const [email, setEmail] = useState('')
  const [soumise, setSoumise] = useState(false)

  function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault()
    setSoumise(true)
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <Carte className="w-full max-w-lg space-y-6 p-5 sm:p-8">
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
              <Mail className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-brand-700">Aide à la connexion</p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                Mot de passe oublié ?
              </h1>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Saisissez l’adresse email associée à votre compte pour préparer
            une demande de réinitialisation.
          </p>
        </header>

        <form onSubmit={soumettre} className="space-y-4">
          <div>
            <Etiquette htmlFor="emailRecuperation">Adresse email</Etiquette>
            <Champ
              id="emailRecuperation"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setSoumise(false)
              }}
              className="mt-1.5 min-h-11 rounded-full px-4"
            />
          </div>
          <Bouton type="submit" className="w-full !rounded-full">
            Demander la réinitialisation
          </Bouton>
        </form>

        {soumise && (
          <p
            role="status"
            className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
          >
            La demande n’a pas été envoyée : l’API de réinitialisation n’est pas
            encore disponible. L’équipe backend doit l’intégrer avant que nous
            puissions envoyer un email.
          </p>
        )}
      </Carte>
    </main>
  )
}
