import { environnement } from '@/config/environnement'
import { appelerApi, ErreurApi, obtenirFichier } from '@/lib/api'
import type {
  Commentaire,
  CompetenceEtudiant,
  ConnexionSociale,
  Contact,
  Correspondance,
  Equipe,
  EtudiantMiseAJour,
  EtudiantProfil,
  MessageEtudiant,
  Offre,
  Projet,
  ProfilPublic,
  Publication,
  ResultatDepotCv,
  StatutTache,
  Tache,
  TypeOffre,
  Auteur,
} from '../types'

// Compatibilité avec les anciens noms exportés
export type EtudiantProfilResponse = EtudiantProfil
export type MatchResponse = Correspondance
export type EtudiantUpdateRequest = EtudiantMiseAJour
export type CvUploadResponse = ResultatDepotCv

const TAILLE_MAX_CV = 5 * 1024 * 1024
const EXTENSIONS_CV = ['.pdf', '.txt']

/**
 * L'espace étudiant s'appuie uniquement sur le backend : en mode maquette,
 * on renvoie une erreur explicite plutôt que de fausses données.
 */
function appeler<T>(chemin: string, options?: RequestInit): Promise<T> {
  if (environnement.modeMaquette) {
    return Promise.reject(
      new ErreurApi(
        "L'espace étudiant nécessite le backend : désactivez VITE_MODE_MAQUETTE.",
      ),
    )
  }
  return appelerApi<T>(chemin, options)
}

function json(methode: string, corps?: unknown): RequestInit {
  return {
    method: methode,
    body: corps === undefined ? undefined : JSON.stringify(corps),
  }
}

/** Vérifie le fichier côté interface avant l'envoi (format et taille, cf. API). */
export function validerFichierCv(fichier: File): string | null {
  const nom = fichier.name.toLowerCase()
  if (!EXTENSIONS_CV.some((extension) => nom.endsWith(extension))) {
    return 'Format non accepté : déposez un fichier PDF ou TXT.'
  }
  if (fichier.size > TAILLE_MAX_CV) {
    return 'Le fichier dépasse la taille maximale de 5 Mo.'
  }
  if (fichier.size === 0) {
    return 'Le fichier est vide.'
  }
  return null
}

export const etudiantApi = {
  // ——— Profil, CV et compétences ———
  getProfil(): Promise<EtudiantProfil> {
    return appeler('/etudiants/me')
  },

  modifierProfil(data: EtudiantMiseAJour): Promise<EtudiantProfil> {
    return appeler('/etudiants/me', json('PUT', data))
  },

  majCompetences(ids: number[]): Promise<EtudiantProfil> {
    return appeler('/etudiants/me/competences', json('PUT', { competences: ids }))
  },

  uploaderCv(fichier: File): Promise<ResultatDepotCv> {
    const formData = new FormData()
    formData.append('fichier', fichier)
    return appeler('/etudiants/me/cv', { method: 'POST', body: formData })
  },

  telechargerCv(idEtudiant: number): Promise<Blob> {
    return obtenirFichier(`/etudiants/${idEtudiant}/cv`)
  },

  getReferentielCompetences(): Promise<CompetenceEtudiant[]> {
    return appeler('/competences')
  },

  // ——— Matching (RG4) ———
  getOffresCompatibles(): Promise<Correspondance[]> {
    return appeler('/etudiants/me/matching/offres')
  },

  getProjetsCompatibles(): Promise<Correspondance[]> {
    return appeler('/etudiants/me/matching/projets')
  },

  // ——— Offres et projets ———
  getOffres(type?: TypeOffre): Promise<Offre[]> {
    const requete = type ? `?type=${encodeURIComponent(type)}` : ''
    return appeler(`/offres${requete}`)
  },

  getOffre(id: number): Promise<Offre> {
    return appeler(`/offres/${id}`)
  },

  getProjets(): Promise<Projet[]> {
    return appeler('/projets')
  },

  getProjet(id: number): Promise<Projet> {
    return appeler(`/projets/${id}`)
  },

  // ——— Équipes et tâches ———
  getMesEquipes(): Promise<Equipe[]> {
    return appeler('/equipes')
  },

  getTachesProjet(idProjet: number): Promise<Tache[]> {
    return appeler(`/taches?idProjet=${idProjet}`)
  },

  getMesTaches(): Promise<Tache[]> {
    return appeler('/taches/mes-taches')
  },

  changerStatutTache(id: number, statut: StatutTache): Promise<Tache> {
    return appeler(`/taches/${id}/statut`, json('PATCH', { statut }))
  },

  // ——— Messagerie ———
  getContacts(): Promise<Contact[]> {
    return appeler('/messages/contacts')
  },

  getConversation(idUtilisateur: number): Promise<MessageEtudiant[]> {
    return appeler(`/messages/conversation/${idUtilisateur}`)
  },

  getMessagesRecus(): Promise<MessageEtudiant[]> {
    return appeler('/messages/recus')
  },

  envoyerMessage(destinataireId: number, contenu: string): Promise<MessageEtudiant> {
    return appeler('/messages', json('POST', { destinataireId, contenu }))
  },

  // ——— Réseau social ———
  getFil(idAuteur?: number): Promise<Publication[]> {
    const requete = idAuteur ? `?idAuteur=${idAuteur}` : ''
    return appeler(`/social/publications${requete}`)
  },

  publier(contenu: string): Promise<Publication> {
    return appeler('/social/publications', json('POST', { contenu }))
  },

  modifierPublication(id: number, contenu: string): Promise<Publication> {
    return appeler(`/social/publications/${id}`, json('PUT', { contenu }))
  },

  supprimerPublication(id: number): Promise<void> {
    return appeler(`/social/publications/${id}`, { method: 'DELETE' })
  },

  getCommentaires(idPublication: number): Promise<Commentaire[]> {
    return appeler(`/social/publications/${idPublication}/commentaires`)
  },

  commenter(idPublication: number, contenu: string): Promise<Commentaire> {
    return appeler(
      `/social/publications/${idPublication}/commentaires`,
      json('POST', { contenu }),
    )
  },

  supprimerCommentaire(id: number): Promise<void> {
    return appeler(`/social/commentaires/${id}`, { method: 'DELETE' })
  },

  getConnexions(): Promise<ConnexionSociale[]> {
    return appeler('/social/connexions')
  },

  getDemandesRecues(): Promise<ConnexionSociale[]> {
    return appeler('/social/connexions/demandes')
  },

  demanderConnexion(idEtudiant: number): Promise<ConnexionSociale> {
    return appeler('/social/connexions', json('POST', { idEtudiant }))
  },

  repondreConnexion(id: number, accepter: boolean): Promise<ConnexionSociale> {
    return appeler(
      `/social/connexions/${id}/${accepter ? 'accepter' : 'refuser'}`,
      { method: 'PATCH' },
    )
  },

  supprimerConnexion(id: number): Promise<void> {
    return appeler(`/social/connexions/${id}`, { method: 'DELETE' })
  },

  getProfilPublic(idEtudiant: number): Promise<ProfilPublic> {
    return appeler(`/social/profils/${idEtudiant}`)
  },

  rechercherEtudiants(q: string): Promise<Auteur[]> {
    const requete = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
    return appeler(`/social/etudiants${requete}`)
  },
}

/** Message lisible à partir d'une erreur quelconque. */
export function messageErreur(cause: unknown, defaut: string): string {
  return cause instanceof Error && cause.message ? cause.message : defaut
}
