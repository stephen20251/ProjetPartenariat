import { createBrowserRouter, Outlet } from 'react-router'
import { EnveloppeApp } from '@/composants/miseEnPage/EnveloppeApp'
import EnveloppeEtudiant from '@/composants/miseEnPage/EnveloppeEtudiant'
import { EnveloppePartenaire } from '@/composants/miseEnPage/EnveloppePartenaire'
import { ExigerAuthentification } from '@/fonctionnalites/authentification/gardes/ExigerAuthentification'
import { ExigerInvite } from '@/fonctionnalites/authentification/gardes/ExigerInvite'
import { ExigerRole } from '@/fonctionnalites/authentification/gardes/ExigerRole'
import { PageConnexion } from '@/fonctionnalites/authentification/pages/PageConnexion'
import { PageErreur } from '@/pages/PageErreur'
import { PageIntrouvable } from '@/pages/PageIntrouvable'

/**
 * Déclaration centralisée des routes de l'application.
 *
 * Sécurité :
 * - `ExigerAuthentification` protège la zone active (redirection +
 *   mémorisation de la page d'origine).
 * - `ExigerRole` réserve chaque espace à son rôle (admin / partenaire / étudiant).
 * - `ExigerInvite` réserve /connexion aux visiteurs anonymes.
 * - Les pages métier sont chargées paresseusement (`lazy`) : chaque page
 *   n'est téléchargée qu'à la première visite (bundle découpé).
 * - `errorElement` intercepte les erreurs de rendu.
 */
export const routeur = createBrowserRouter([
  {
    errorElement: <PageErreur />,
    children: [
      {
        path: '/connexion',
        element: (
          <ExigerInvite>
            <PageConnexion />
          </ExigerInvite>
        ),
      },
      {
        path: '/register',
        element: (
          <ExigerInvite>
            <Outlet />
          </ExigerInvite>
        ),
        children: [
          {
            index: true,
            lazy: async () => {
              const module = await import(
                '@/fonctionnalites/authentification/pages/PageInscription'
              )
              return { Component: module.default }
            },
          },
        ],
      },
      {
        path: '/forgot-password',
        element: (
          <ExigerInvite>
            <Outlet />
          </ExigerInvite>
        ),
        children: [
          {
            index: true,
            lazy: async () => {
              const module = await import(
                '@/fonctionnalites/authentification/pages/PageMotDePasseOublie'
              )
              return { Component: module.default }
            },
          },
        ],
      },

      // Zone protégée : tout ce qui suit exige une session active
      {
        element: <ExigerAuthentification />,
        children: [
          // ——— Espace administrateur ———
          {
            element: <ExigerRole role="administrateur" />,
            children: [
              {
                element: <EnveloppeApp />,
                children: [
                  {
                    index: true,
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/tableauDeBord/pages/PageTableauDeBord'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'admin',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/admin/pages/PageTableauDeBordAdmin'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'admin/alertes',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/admin/pages/PageGestionAlertes'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'admin/partenaires',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/admin/pages/PageGestionPartenaires'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'admin/conventions',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/admin/pages/PageGestionConventions'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'admin/projets',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/admin/pages/PageGestionProjets'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'admin/utilisateurs',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/admin/pages/PageGestionUtilisateurs'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'profil',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/profil/pages/PageProfil'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'matricules',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/administration/pages/PageMatricules'
                      )
                      return { Component: module.default }
                    },
                  },
                ],
              },
            ],
          },

          // ——— Portail partenaire ———
          {
            path: 'espace-partenaire',
            element: <ExigerRole role="partenaire" />,
            children: [
              {
                element: <EnveloppePartenaire />,
                children: [
                  {
                    index: true,
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PageTableauDeBordPartenaire'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'entreprise',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PageMonEntreprise'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'contrats',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PageContrats'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'projets',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PageProjets'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'evaluations',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PageEvaluations'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'propositions',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PagePropositions'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'propositions/nouvelle',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PagePropositions'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'propositions/:propositionId/modifier',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PagePropositions'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'messagerie',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/portailPartenaire/pages/PageMessagerie'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'profil',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/profil/pages/PageProfil'
                      )
                      return { Component: module.default }
                    },
                  },
                ],
              },

            ],
          },

          // ——— Portail étudiant ———
          {
            path: 'espace-etudiant',
            element: <ExigerRole role="etudiant" />,
            children: [
              {
                element: <EnveloppeEtudiant />,
                children: [
                  {
                    index: true,
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/etudiant/pages/PageAccueilEtudiant'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'profil',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/etudiant/pages/PageProfil'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'reseau',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/social/pages/PageReseauSocial'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'opportunites',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/etudiant/pages/PageOpportunites'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'projets',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/etudiant/pages/PageProjets'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'equipes',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/etudiant/pages/PageEquipes'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'taches',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/etudiant/pages/PageTaches'
                      )
                      return { Component: module.default }
                    },
                  },
                  {
                    path: 'messagerie',
                    lazy: async () => {
                      const module = await import(
                        '@/fonctionnalites/etudiant/pages/PageMessagerie'
                      )
                      return { Component: module.default }
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
      // Route inconnue
      {
        path: '*',
        element: <PageIntrouvable />,
      },
    ],
  },
])
