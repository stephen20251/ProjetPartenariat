import {
  CircleUserRound,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessagesSquare,
  Sparkles,
  UserRound,
  Users,
  UsersRound,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '@/fonctionnalites/authentification/contexte/AuthContext'
import { CentreNotifications } from '@/fonctionnalites/portailPartenaire/composants/CentreNotifications'
import { cn } from '@/lib/utils'

const LIENS_NAVIGATION = [
  { vers: '/espace-etudiant', fin: true, libelle: 'Tableau de bord', Icone: LayoutDashboard },
  { vers: '/espace-etudiant/profil', fin: false, libelle: 'Mon profil & CV', Icone: UserRound },
  { vers: '/espace-etudiant/opportunites', fin: false, libelle: 'Opportunités', Icone: Sparkles },
  { vers: '/espace-etudiant/projets', fin: false, libelle: 'Projets', Icone: FolderKanban },
  { vers: '/espace-etudiant/equipes', fin: false, libelle: 'Mes équipes', Icone: Users },
  { vers: '/espace-etudiant/taches', fin: false, libelle: 'Mes tâches', Icone: ListChecks },
  { vers: '/espace-etudiant/messagerie', fin: false, libelle: 'Messagerie', Icone: MessagesSquare },
  { vers: '/espace-etudiant/reseau', fin: false, libelle: 'Réseau social', Icone: UsersRound },
] as const

/**
 * Enveloppe du portail étudiant : navigation latérale (bureau) ou barre
 * supérieure défilante (mobile), centre de notifications et déconnexion.
 */
export default function EnveloppeEtudiant() {
  const navigate = useNavigate()
  const { utilisateur, deconnexion } = useAuth()

  const initiales =
    utilisateur?.nom
      ?.split(' ')
      .filter(Boolean)
      .map((mot) => mot[0] ?? '')
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? '?'

  async function gererDeconnexion() {
    await deconnexion()
    navigate('/connexion', { replace: true })
  }

  return (
    <div className="min-h-svh bg-slate-50 lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Navigation latérale (bureau) */}
      <aside className="hidden border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col">
        <div className="flex flex-col items-center border-b border-slate-200 px-6 py-6">
          <img src="/emit-bridge.png" alt="Logo EMIT Bridge" height={60} className="max-h-16 object-contain" />
          <p className="mt-2 text-xs font-medium tracking-wide text-slate-500 uppercase">Espace étudiant</p>
        </div>

        <nav className="mt-4 flex flex-1 flex-col gap-1 overflow-y-auto px-3" aria-label="Navigation étudiant">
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

        <div className="space-y-1 border-t border-slate-200 p-3">
          <NavLink
            to="/espace-etudiant/profil"
            title="Voir mon profil"
            className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-slate-100"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              {initiales}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-slate-900">{utilisateur?.nom}</span>
              <span className="block truncate text-xs text-slate-500">Étudiant</span>
            </span>
            <CircleUserRound className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          </NavLink>
          <button
            type="button"
            onClick={() => void gererDeconnexion()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="flex min-h-svh min-w-0 flex-col">
        {/* Barre supérieure (mobile) */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <img src="/emit-bridge.png" alt="Logo EMIT Bridge" width={32} height={32} className="size-8 object-contain" />
            <p className="text-sm font-semibold text-slate-900">Espace étudiant</p>
          </div>
          <div className="flex items-center gap-2">
            <CentreNotifications />
            <button
              type="button"
              onClick={() => void gererDeconnexion()}
              className="rounded-lg p-2 text-red-700 hover:bg-red-50"
              aria-label="Déconnexion"
              title="Déconnexion"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Navigation mobile */}
        <nav
          className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 lg:hidden"
          aria-label="Navigation étudiant"
        >
          {LIENS_NAVIGATION.map(({ vers, fin, libelle, Icone }) => (
            <NavLink
              key={vers}
              to={vers}
              end={fin}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100',
                )
              }
            >
              <Icone className="size-4" aria-hidden="true" />
              {libelle}
            </NavLink>
          ))}
        </nav>

        <div className="hidden justify-end px-8 pt-4 lg:flex">
          <CentreNotifications />
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8 lg:pt-2">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
