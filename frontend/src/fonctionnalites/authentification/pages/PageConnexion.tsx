import { useState } from 'react'
import type { FormEvent } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Bouton } from '@/composants/ui/Bouton'
import { Champ } from '@/composants/ui/Champ'
import { Etiquette } from '@/composants/ui/Etiquette'
import {
  ErreurAuthentification,
} from '../api/authentification.api'
import { useAuth } from '../contexte/AuthContext'
import { ACCUEIL_PAR_ROLE } from '../types'

/** Page publique de connexion, protégée par la garde ExigerInvite. */
export function PageConnexion() {
  const { connexion } = useAuth()
  const naviguer = useNavigate()
  const emplacement = useLocation()

  const [identifiant, setIdentifiant] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [motDePasseVisible, setMotDePasseVisible] = useState(false)
  const [enChargement, setEnChargement] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  // Page d'origine mémorisée par la garde, pour y revenir après connexion
  const depuis = (emplacement.state as { depuis?: string } | null)?.depuis

  async function gererSoumission(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault()
    setEnChargement(true)
    setErreur(null)

    try {
      const utilisateur = await connexion({ identifiant, motDePasse })
      naviguer(depuis ?? ACCUEIL_PAR_ROLE[utilisateur.role], { replace: true })
    } catch (e) {
      setErreur(
        e instanceof ErreurAuthentification &&
          e.code === 'identifiants_invalides'
          ? 'Adresse email, matricule ou mot de passe incorrect.'
          : e instanceof ErreurAuthentification && e.message
            ? e.message
            : 'La connexion est temporairement indisponible. Réessayez plus tard.',
      )
    } finally {
      setEnChargement(false)
    }
  }

  return (
    <main className="grid h-svh grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-white font-inter lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)]">
      <header className="col-span-full flex justify-center pt-[7svh] pb-6 sm:pt-8 sm:pb-4 lg:pt-6 lg:pb-0">
        <img
          src="/emit-bridge.png"
          alt="Logo EMIT Bridge"
          width={216}
          height={113}
          className="h-auto w-[72vw] max-w-[320px] object-contain sm:h-20 sm:w-auto lg:h-14"
        />
      </header>

      <section className="hidden min-h-0 flex-col items-center justify-center overflow-hidden p-12 lg:flex">
        <img
          src="/illustration/hola.gif"
          alt=""
          className="max-h-full w-full max-w-[min(100%,720px)] object-contain"
        />
      </section>

      <section className="flex min-h-0 items-center justify-center bg-white px-5 py-1 sm:px-10 sm:py-6 lg:px-12 lg:py-4 xl:px-16">
        <div className="w-full max-w-md lg:max-w-2xl">
          <header className="mb-3 sm:mb-7 lg:mb-8">
            <p className="text-sm font-semibold text-brand-700 lg:text-base">
              Espace de connexion
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:mt-2 sm:text-4xl lg:text-4xl">
              Heureux de vous revoir
            </h2>
            <p className="mt-2 text-xs leading-5 text-slate-600 sm:mt-3 sm:text-base sm:leading-6 lg:text-base">
              Étudiants, partenaires et administration : connectez-vous avec vos identifiants.
            </p>
          </header>

          <form
            onSubmit={gererSoumission}
            className="space-y-2 rounded-2xl sm:space-y-5 lg:space-y-6 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0"
            noValidate
          >
            <div className="space-y-1.5 sm:space-y-2">
              <Etiquette htmlFor="email" className="lg:text-2xl">Identifiant</Etiquette>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-400 lg:size-6"
                  aria-hidden="true"
                />
                <Champ
                  id="email"
                  type="text"
                  autoComplete="username"
                  required
                  placeholder="email ou matricule"
                  className="min-h-11 !rounded-full border-slate-300 pl-11 text-base focus:border-brand-600 focus:ring-brand-600/20 sm:min-h-12 lg:min-h-[72px] lg:border-brand-400 lg:pl-14 lg:text-lg lg:focus:border-brand-600 lg:focus:ring-brand-600/20"
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Etiquette htmlFor="motDePasse" className="lg:text-2xl">Mot de passe</Etiquette>
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-brand-700 underline-offset-4 transition-colors hover:text-brand-900 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 lg:text-lg"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="relative">
                <LockKeyhole
                  className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-400 lg:left-5 lg:right-auto lg:size-6"
                  aria-hidden="true"
                />
                <Champ
                  id="motDePasse"
                  type={motDePasseVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Saisissez votre mot de passe"
                  className="min-h-11 !rounded-full border-slate-300 px-11 pr-12 text-base focus:border-brand-600 focus:ring-brand-600/20 sm:min-h-12 lg:min-h-[72px] lg:border-brand-400 lg:pl-14 lg:pr-16 lg:text-lg lg:focus:border-brand-600 lg:focus:ring-brand-600/20"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                />
                <Bouton
                  type="button"
                  variante="fantome"
                  taille="petit"
                  onClick={() => setMotDePasseVisible((visible) => !visible)}
                  aria-label={motDePasseVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  aria-pressed={motDePasseVisible}
                  className="!absolute top-1/2 right-3.5 !size-8 !min-h-0 -translate-y-1/2 !rounded-full !p-0 text-slate-500 hover:text-slate-800 lg:right-5 lg:!size-10"
                >
                  {motDePasseVisible ? (
                    <EyeOff className="size-5 lg:size-6" aria-hidden="true" />
                  ) : (
                    <Eye className="size-5 lg:size-6" aria-hidden="true" />
                  )}
                </Bouton>
              </div>
            </div>

            {erreur && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {erreur}
              </p>
            )}

            <Bouton
              type="submit"
              taille="grand"
              chargement={enChargement}
              className="mt-1 w-full !rounded-full sm:mt-2 lg:min-h-[74px] lg:bg-brand-400 lg:text-3xl lg:font-normal lg:text-slate-950 lg:shadow-none lg:hover:bg-brand-500"
            >
              {enChargement ? 'Connexion en cours…' : 'Se connecter'}
            </Bouton>
          </form>

          <p className="mt-2 text-center text-xs text-slate-600 sm:mt-7 sm:text-sm lg:text-base">
            Vous n’avez pas encore de compte ?{' '}
            <Link
              to="/register"
              className="font-semibold text-brand-700 underline-offset-4 transition-colors hover:text-brand-900 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}