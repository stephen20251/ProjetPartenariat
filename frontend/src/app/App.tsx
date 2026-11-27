import { RouterProvider } from 'react-router'
import { FournisseursApplication } from './fournisseurs'
import { routeur } from './routeur'

/** Racine de l'application : fournisseurs globaux puis routeur. */
export default function App() {
  return (
    <FournisseursApplication>
      <RouterProvider router={routeur} />
    </FournisseursApplication>
  )
}