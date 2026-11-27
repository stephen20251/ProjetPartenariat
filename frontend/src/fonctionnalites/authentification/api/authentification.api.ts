import { environnement } from '@/config/environnement'
import type {
  IdentifiantsConnexion,
  InscriptionEtudiant,
  InscriptionPartenaire,
  Session,
  Utilisateur,
} from '../types'

/** Erreur métier levée par l'API d'authentification. */
export class ErreurAuthentification extends Error {
  code:
    | 'identifiants_invalides'
    | 'indisponible'
    | 'inscription_refusee'
    | 'inscription_partenaire_refusee'
    | 'requete_refusee'

  constructor(
    code:
      | 'identifiants_invalides'
      | 'indisponible'
      | 'inscription_refusee'
      | 'inscription_partenaire_refusee'
      | 'requete_refusee',
    message?: string,
  ) {
    super(message)
    this.name = 'ErreurAuthentification'
    this.code = code
  }
}

interface CompteDemonstration {
  identifiant: string
  motDePasse: string
  utilisateur: Utilisateur
}

/** Comptes disponibles en mode maquette. */
const COMPTES_DEMONSTRATION: CompteDemonstration[] = [
  {
    identifiant: 'admin@emit.mg',
    motDePasse: 'admin123',
    utilisateur: {
      id: 'u-admin',
      nom: 'Ihantsa RAKOTONDRANAIVO',
      email: 'admin@emit.mg',
      role: 'administrateur',
    },
  },
  {
    identifiant: 'partenaire@emit.mg',
    motDePasse: 'partenaire123',
    utilisateur: {
      id: 'u-partenaire',
      nom: 'Ihantsa RAKOTONDRANAIVO',
      email: 'partenaire@emit.mg',
      role: 'partenaire',
    },
  },
  {
    identifiant: 'EMIT001',
    motDePasse: 'etudiant123',
    utilisateur: {
      id: 'u-etudiant',
      nom: 'Jean RAKOTO',
      email: 'jean@emit.mg',
      role: 'etudiant',
    },
  },
]

const MATRICULES_AUTORISES_MAQUETTE = ['EMIT002', 'EMIT003']
const EMAILS_PARTENAIRES_DEMONSTRATION = new Set(['contact@technova.mg'])
const DELAI_MAQUETTE = 700

interface ReponseAuthentificationApi {
  token: string
  expireDans: number
  utilisateur: {
    id: number
    login: string
    email: string
    role: 'ADMIN' | 'PARTENAIRE' | 'ETUDIANT'
    nomAffiche: string
  }
}

interface ErreurApi {
  message?: string
}

function estReponseAuthentificationApi(
  valeur: unknown,
): valeur is ReponseAuthentificationApi {
  if (!valeur || typeof valeur !== 'object') return false

  const donnees = valeur as Record<string, unknown>
  const utilisateur = donnees.utilisateur
  if (!utilisateur || typeof utilisateur !== 'object') return false

  const informationsUtilisateur = utilisateur as Record<string, unknown>
  return (
    typeof donnees.token === 'string' &&
    donnees.token.length > 0 &&
    typeof donnees.expireDans === 'number' &&
    Number.isFinite(donnees.expireDans) &&
    donnees.expireDans > 0 &&
    Number.isSafeInteger(informationsUtilisateur.id) &&
    typeof informationsUtilisateur.login === 'string' &&
    typeof informationsUtilisateur.email === 'string' &&
    (informationsUtilisateur.role === 'ADMIN' ||
      informationsUtilisateur.role === 'PARTENAIRE' ||
      informationsUtilisateur.role === 'ETUDIANT') &&
    typeof informationsUtilisateur.nomAffiche === 'string'
  )
}

function convertirReponseApi(valeur: unknown): Session {
  if (!estReponseAuthentificationApi(valeur)) {
    throw new ErreurAuthentification(
      'indisponible',
      'La réponse du serveur est incomplète.',
    )
  }

  const reponse = valeur
  const roles = {
    ADMIN: 'administrateur',
    PARTENAIRE: 'partenaire',
    ETUDIANT: 'etudiant',
  } as const
  const utilisateur = reponse.utilisateur

  return {
    jeton: reponse.token,
    expireLe: Date.now() + reponse.expireDans * 1000,
    utilisateur: {
      id: String(utilisateur.id),
      nom: utilisateur.nomAffiche,
      email: utilisateur.email,
      role: roles[utilisateur.role],
    },
  }
}

async function appelerApi(
  chemin: string,
  donnees: unknown,
  typeOperation: 'connexion' | 'inscription_etudiant' | 'inscription_partenaire',
): Promise<unknown> {
  const baseApi = environnement.urlApi.replace(/\/+$/, '')
  let reponse: Response
  try {
    reponse = await fetch(`${baseApi}/auth${chemin}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(donnees),
    })
  } catch (cause) {
    if (cause instanceof TypeError) {
      throw new ErreurAuthentification(
        'indisponible',
        'Le serveur est injoignable. Vérifiez que le backend est démarré.',
      )
    }
    throw cause
  }

  let corps: unknown
  try {
    corps = await reponse.json()
  } catch {
    throw new ErreurAuthentification(
      'indisponible',
      'Le serveur a renvoyé une réponse illisible.',
    )
  }

  if (!reponse.ok) {
    const message =
      corps && typeof corps === 'object' && 'message' in corps &&
      typeof (corps as ErreurApi).message === 'string'
        ? (corps as ErreurApi).message
        : undefined

    if (reponse.status === 401 && typeOperation === 'connexion') {
      throw new ErreurAuthentification('identifiants_invalides', message)
    }
    if (typeOperation === 'inscription_etudiant') {
      throw new ErreurAuthentification(
        'inscription_refusee',
        message ?? 'Impossible de créer le compte étudiant.',
      )
    }
    if (typeOperation === 'inscription_partenaire') {
      throw new ErreurAuthentification(
        'inscription_partenaire_refusee',
        message ?? 'Impossible de créer le compte partenaire.',
      )
    }
    throw new ErreurAuthentification(
      reponse.status < 500 ? 'requete_refusee' : 'indisponible',
      message ?? 'La connexion est temporairement indisponible.',
    )
  }

  return corps
}

function attendre(delai: number): Promise<void> {
  return new Promise((resoudre) => setTimeout(resoudre, delai))
}

/** Authentifie un utilisateur via l'API ou les comptes de démonstration. */
export async function connexion(
  identifiants: IdentifiantsConnexion,
): Promise<Session> {
  if (!environnement.modeMaquette) {
    const identifiant = identifiants.identifiant.trim()
    const estEmail = identifiant.includes('@')
    const reponse = await appelerApi(
      estEmail ? '/login' : '/etudiant/login',
      estEmail
        ? { email: identifiant.toLowerCase(), motDePasse: identifiants.motDePasse }
        : {
            numeroMatricule: identifiant.toUpperCase(),
            motDePasse: identifiants.motDePasse,
          },
      'connexion',
    )
    return convertirReponseApi(reponse)
  }

  await attendre(DELAI_MAQUETTE)

  const identifiantNormalise = identifiants.identifiant.trim().toLowerCase()
  const compte = COMPTES_DEMONSTRATION.find(
    (c) =>
      c.identifiant.toLowerCase() === identifiantNormalise &&
      c.motDePasse === identifiants.motDePasse,
  )

  if (!compte) {
    throw new ErreurAuthentification('identifiants_invalides')
  }

  return {
    jeton: `maquette-${crypto.randomUUID()}`,
    utilisateur: compte.utilisateur,
  }
}

/** Crée un compte étudiant en maquette, en appliquant les règles de champs du backend. */
export async function inscrireEtudiant(
  inscription: InscriptionEtudiant,
): Promise<Session> {
  if (!environnement.modeMaquette) {
    const reponse = await appelerApi(
      '/etudiant/inscription',
      inscription,
      'inscription_etudiant',
    )
    return convertirReponseApi(reponse)
  }

  await attendre(DELAI_MAQUETTE)

  const numeroMatricule = inscription.numeroMatricule.trim().toUpperCase()
  const email = inscription.email.trim().toLowerCase()
  const champObligatoireManquant = [
    numeroMatricule,
    inscription.nom.trim(),
    inscription.prenom.trim(),
    email,
    inscription.motDePasse,
  ].some((valeur) => valeur.length === 0)
  if (champObligatoireManquant || inscription.motDePasse.length < 6) {
    throw new ErreurAuthentification(
      'inscription_refusee',
      'Vérifiez les champs obligatoires et utilisez un mot de passe de 6 caractères minimum.',
    )
  }

  const matriculeDejaUtilise = COMPTES_DEMONSTRATION.some(
    (compte) => compte.identifiant.toUpperCase() === numeroMatricule,
  )
  const emailDejaUtilise = COMPTES_DEMONSTRATION.some(
    (compte) => compte.utilisateur.email.toLowerCase() === email,
  )

  if (
    !MATRICULES_AUTORISES_MAQUETTE.includes(numeroMatricule) ||
    matriculeDejaUtilise ||
    emailDejaUtilise
  ) {
    throw new ErreurAuthentification(
      'inscription_refusee',
      'Le matricule n’est pas autorisé ou est déjà utilisé.',
    )
  }

  const utilisateur: Utilisateur = {
    id: `u-etudiant-${crypto.randomUUID()}`,
    nom: `${inscription.prenom.trim()} ${inscription.nom.trim()}`,
    email,
    role: 'etudiant',
  }

  COMPTES_DEMONSTRATION.push({
    identifiant: numeroMatricule,
    motDePasse: inscription.motDePasse,
    utilisateur,
  })

  return {
    jeton: `maquette-${crypto.randomUUID()}`,
    utilisateur,
  }
}

/** Crée un compte partenaire en mode maquette. */
export async function inscrirePartenaire(
  inscription: InscriptionPartenaire,
): Promise<Session> {
  if (!environnement.modeMaquette) {
    const reponse = await appelerApi(
      '/partenaire/inscription',
      inscription,
      'inscription_partenaire',
    )
    return convertirReponseApi(reponse)
  }

  await attendre(DELAI_MAQUETTE)

  const nomEntreprise = inscription.nomEntreprise.trim()
  const contactEmail = inscription.contactEmail.trim().toLowerCase()
  const champsObligatoiresManquants =
    !nomEntreprise || !contactEmail || !inscription.motDePasse.trim()
  if (champsObligatoiresManquants || inscription.motDePasse.length < 6) {
    throw new ErreurAuthentification(
      'inscription_partenaire_refusee',
      'Le nom de l’entreprise, un email valide et un mot de passe de 6 caractères minimum sont requis.',
    )
  }

  const emailDejaUtilise =
    EMAILS_PARTENAIRES_DEMONSTRATION.has(contactEmail) ||
    COMPTES_DEMONSTRATION.some(
      (compte) => compte.utilisateur.email.toLowerCase() === contactEmail,
    )
  if (emailDejaUtilise) {
    throw new ErreurAuthentification(
      'inscription_partenaire_refusee',
      'Cette adresse email est déjà utilisée.',
    )
  }

  EMAILS_PARTENAIRES_DEMONSTRATION.add(contactEmail)
  const utilisateur: Utilisateur = {
    id: `u-partenaire-${crypto.randomUUID()}`,
    nom: nomEntreprise,
    email: contactEmail,
    role: 'partenaire',
  }
  COMPTES_DEMONSTRATION.push({
    identifiant: contactEmail,
    motDePasse: inscription.motDePasse,
    utilisateur,
  })

  return {
    jeton: `maquette-${crypto.randomUUID()}`,
    utilisateur,
  }
}

/** Le JWT est stateless : supprimer le jeton local suffit pour la déconnexion. */
export async function deconnexion(): Promise<void> {
  return
}