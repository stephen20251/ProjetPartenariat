import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ColonneTableau<T> {
  libelle: string
  /** Rendu de la cellule pour un élément de la liste. */
  rendu: (element: T) => ReactNode
  classe?: string
}

interface TableauProps<T> {
  donnees: readonly T[]
  colonnes: readonly ColonneTableau<T>[]
  /** Message affiché quand la table est vide. */
  vide: string
  /** Fournit une clé stable par ligne (sinon index). */
  cle?: (element: T) => string
}

/** Tableau responsive, réutilisé par les pages de listes du portail. */
export function Tableau<T>({
  donnees,
  colonnes,
  vide,
  cle,
}: TableauProps<T>) {
  return (
    <div className="min-w-0 max-w-full overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {colonnes.map((colonne) => (
              <th
                key={colonne.libelle}
                className={cn('px-4 py-2.5 font-medium', colonne.classe)}
              >
                {colonne.libelle}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {donnees.map((element, index) => (
            <tr
              key={cle ? cle(element) : index}
              className="transition-colors hover:bg-slate-50"
            >
              {colonnes.map((colonne) => (
                <td
                  key={colonne.libelle}
                  className={cn('px-4 py-3 align-top', colonne.classe)}
                >
                  {colonne.rendu(element)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {donnees.length === 0 && (
        <p className="bg-white py-8 text-center text-sm text-slate-500">
          {vide}
        </p>
      )}
    </div>
  )
}