import {
  Building2,
  CircleUserRound,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Lightbulb,
  MessagesSquare,
  Star,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '@/fonctionnalites/authentification/contexte/AuthContext'
import { cn } from '@/lib/utils'
import { CentreNotifications } from '@/fonctionnalites/portailPartenaire/composants/CentreNotifications'

const LIENS_NAVIGATION = [
  {
    vers: '/espace-partenaire',
    fin: true,
    libelle: 'Tableau de bord',
    Icone: LayoutDashboard,
  },
  {
    vers: '/espace-partenaire/entreprise',
    fin: false,
    libelle: 'Mon entreprise',
    Icone: Building2,
  },
  {
    vers: '/espace-partenaire/contrats',
    fin: false,
    libelle: 'Contrats',
    Icone: FileText,
  },
  {
    vers: '/espace-partenaire/projets',
    fin: false,
    libelle: 'Projets',
    Icone: FolderKanban,
  },
  {
    vers: '/espace-partenaire/evaluations',
    fin: false,
    libelle: 'Évaluations',
    Icone: Star,
  },
  {
    vers: '/espace-partenaire/propositions',
    fin: false,
    libelle: 'Propositions',
    Icone: Lightbulb,
  },
  {
    vers: '/espace-partenaire/messagerie',
    fin: false,
    libelle: 'Messagerie',
    Icone: MessagesSquare,
  },
] as const

/**
 * Enveloppe du portail partenaire : navigation latérale (bureau) ou barre
 * supérieure (mobile). L'utilisateur connecté, en bas de la sidebar, mène
 * à sa page de profil.
 */
export function EnveloppePartenaire() {
  const { utilisateur } = useAuth()

  const initiales =
    utilisateur?.nom
      ?.split(' ')
      .filter(Boolean)
      .map((mot) => mot[0] ?? '')
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? '?'

  return (
    <div className="min-h-svh bg-slate-50 lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Navigation latérale (bureau) */}
      <aside className="hidden border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="flex justify-center border-b border-slate-200 px-6 py-7">
          <img
            src="/emit-bridge.png"
            alt="Logo EMIT Bridge"
            height={70}
            className="object-contain"
          />
        </div>

        <nav className="mt-4 flex flex-1 flex-col gap-1 px-3">
          {LIENS_NAVIGATION.map(({ vers, fin, libelle, Icone }) => (
            <NavLink
              key={vers}
              to={vers}
              end={fin}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              <Icone className="size-4" aria-hidden="true" />
              {libelle}
            </NavLink>
          ))}
        </nav>

        {/* Utilisateur connecté, cliquable vers « Mon profil » */}
        <div className="border-t border-slate-200 p-3">
          <NavLink
            to="/espace-partenaire/profil"
            title="Voir mon profil"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl p-3 transition-colors',
                isActive ? 'bg-brand-50' : 'hover:bg-slate-100',
              )
            }
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              {initiales}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-slate-900">
                {utilisateur?.nom}
              </span>
              <span className="block truncate text-xs text-slate-500">Partenaire</span>
            </span>
            <CircleUserRound
              className="size-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
          </NavLink>
        </div>
      </aside>

      {/* Barre supérieure compacte (mobile) */}
      <div className="flex min-h-svh flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <img
              src="/emit-bridge.png"
              alt="Logo EMIT Bridge"
              width={32}
              height={32}
              className="size-8 object-contain"
            />
            <p className="text-sm font-semibold text-slate-900">Portail Partenaire</p>
          </div>
          <div className="flex items-center gap-2">
            <CentreNotifications />
            <NavLink
              to="/espace-partenaire/profil"
              title="Mon profil"
              className="flex size-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700"
            >
              {initiales}
            </NavLink>
          </div>
        </header>

        {/* Navigation mobile */}
        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 lg:hidden">
          {LIENS_NAVIGATION.map(({ vers, fin, libelle, Icone }) => (
            <NavLink
              key={vers}
              to={vers}
              end={fin}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100',
                )
              }
            >
              <Icone className="size-4" aria-hidden="true" />
              {libelle}
            </NavLink>
          ))}
        </nav>

        {/* Zone de notifications (Bureau) */}
        <div className="hidden justify-end px-8 pt-4 lg:flex">
          <CentreNotifications />
        </div>
        {/* Contenu de la page */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}